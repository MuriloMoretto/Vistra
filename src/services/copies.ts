import VistraMedia from '../../modules/vistra-media';
import { File } from 'expo-file-system';
import { Asset, MediaType, type AssetMetadata } from 'expo-media-library';
import { loadHashes, removeHashes, saveHashes, type StoredHash } from '../db/hashes';
import type { CopyGroup, CopyItem, CopySearchResult } from '../types';
import { describeFolder, groupRepeated, pickSuggested } from '../utils/copies';
import { listMedia, readSizes, type Progress } from './gallery';
import { recordSearch } from './performance';
import { ensureMediaLocation } from './permissions';

export type SearchProgress = Progress & { step: 'heads' | 'contents' };

type Candidate = { item: AssetMetadata; size: number };

/** Quanto do começo de cada arquivo é lido na peneira. */
const HEAD_BYTES = 64 * 1024;
/** Arquivos por pedido na peneira: o progresso anda e a busca pode ser interrompida entre eles. */
const HEAD_BATCH = 60;

/** Com "requireOriginal", o Android entrega o arquivo exato, sem apagar a localização da foto. */
const readableUri = (id: string, original: boolean) => (original ? `${id}?requireOriginal=1` : id);

/** O hash guardado ainda vale se o arquivo não mudou. */
function reuse(saved: StoredHash | undefined, { item, size }: Candidate): string | null {
  return saved && saved.size === size && saved.modified_at === item.modificationTime ? saved.hash : null;
}

const toStored = ({ item, size }: Candidate, hash: string): StoredHash => ({
  id: item.id, size, modified_at: item.modificationTime ?? 0, hash,
});

/**
 * Impressão digital do conteúdo, ou null se o arquivo não puder ser lido.
 *
 * Lê o arquivo inteiro, em blocos. É ela que decide se dois arquivos são cópias.
 */
export async function readHash(id: string, original: boolean): Promise<string | null> {
  try {
    return await new File(readableUri(id, original)).digest('SHA-256');
  } catch {
    return null;
  }
}

async function toCopyItem(item: AssetMetadata): Promise<CopyItem | null> {
  try {
    const uri = await new Asset(item.id).getUri();
    return {
      id: item.id,
      name: item.filename ?? '',
      isVideo: item.mediaType === MediaType.VIDEO,
      date: item.modificationTime ?? item.creationTime,
      ...describeFolder(uri),
    };
  } catch {
    return null; // o arquivo sumiu durante a busca
  }
}

/**
 * Procura arquivos idênticos, do mais rápido para o mais demorado: compara o tamanho, depois o
 * começo de quem empatou e só então lê por inteiro quem continua igual. A peneira só descarta: duas
 * fotos nunca viram cópias sem a leitura completa.
 *
 * Não altera nem apaga nada. Devolve null se for interrompida por `isCancelled`.
 */
export async function findCopies(
  onProgress: (progress: SearchProgress) => void,
  isCancelled: () => boolean,
): Promise<CopySearchResult | null> {
  const original = await ensureMediaLocation();
  const start = Date.now();
  const items = await listMedia();
  const sizes = await readSizes(items, isCancelled);
  if (!sizes) return null;

  // Um hash feito sem a localização não vale como o do arquivo exato, então não é guardado.
  const savedHeads = original ? await loadHashes('file_heads') : new Map<string, StoredHash>();
  const savedHashes = original ? await loadHashes('file_hashes') : new Map<string, StoredHash>();
  await removeHashes('file_heads', [...savedHeads.keys()].filter((id) => !sizes.has(id)));
  await removeHashes('file_hashes', [...savedHashes.keys()].filter((id) => !sizes.has(id)));

  // 1. Tamanho
  const known: Candidate[] = [];
  let unreadable = 0;
  for (const item of items) {
    const size = sizes.get(item.id);
    if (size) known.push({ item, size });
    else unreadable += 1;
  }
  const sameSize = [...groupRepeated(known, (c) => c.size).values()].flat();

  // 2. Começo do arquivo
  const heads = new Map<string, string>();
  const toRead: Candidate[] = [];
  for (const candidate of sameSize) {
    const head = reuse(savedHeads.get(candidate.item.id), candidate);
    if (head) heads.set(candidate.item.id, head);
    else toRead.push(candidate);
  }
  for (let i = 0; i < toRead.length; i += HEAD_BATCH) {
    if (isCancelled()) return null;
    onProgress({ step: 'heads', done: i, total: toRead.length });
    const batch = toRead.slice(i, i + HEAD_BATCH);
    const read = await VistraMedia.readHeads(batch.map((c) => readableUri(c.item.id, original)), HEAD_BYTES);
    const fresh: StoredHash[] = [];
    batch.forEach((candidate, index) => {
      const head = read[index];
      if (!head) {
        unreadable += 1;
        return;
      }
      heads.set(candidate.item.id, head);
      fresh.push(toStored(candidate, head));
    });
    // Salva a cada lote: se a busca for interrompida, a próxima continua daqui.
    if (original) await saveHashes('file_heads', fresh);
  }
  const withHead = sameSize.filter((c) => heads.has(c.item.id));
  const sameHead = [...groupRepeated(withHead, (c) => `${c.size}:${heads.get(c.item.id)}`).values()].flat();

  // 3. Arquivo inteiro
  let contentsRead = 0;
  let bytesRead = 0;
  const hashed: (Candidate & { hash: string })[] = [];
  for (const [index, candidate] of sameHead.entries()) {
    if (isCancelled()) return null;
    onProgress({ step: 'contents', done: index, total: sameHead.length });
    let hash = reuse(savedHashes.get(candidate.item.id), candidate);
    if (!hash) {
      hash = await readHash(candidate.item.id, original);
      contentsRead += 1;
      bytesRead += candidate.size;
      if (hash && original) await saveHashes('file_hashes', [toStored(candidate, hash)]);
    }
    if (hash) hashed.push({ ...candidate, hash });
    else unreadable += 1;
  }

  const groups: CopyGroup[] = [];
  for (const [hash, same] of groupRepeated(hashed, (h) => h.hash)) {
    if (isCancelled()) return null;
    const copies = (await Promise.all(same.map((s) => toCopyItem(s.item)))).filter((c) => c !== null);
    if (copies.length < 2) continue;
    const suggested = pickSuggested(copies);
    groups.push({
      id: hash,
      bytes: same[0].size,
      items: [suggested, ...copies.filter((c) => c !== suggested)],
      suggestedId: suggested.id,
    });
  }
  // Quem libera mais espaço vem primeiro.
  groups.sort((a, b) => b.bytes * (b.items.length - 1) - a.bytes * (a.items.length - 1));
  recordSearch({
    files: items.length, sameSize: sameSize.length, headsRead: toRead.length, contentsRead, bytesRead, ms: Date.now() - start,
  });
  return isCancelled() ? null : { groups, unreadable, locationHidden: !original };
}
