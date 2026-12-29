import { File } from 'expo-file-system';
import { Asset, MediaType, type AssetMetadata } from 'expo-media-library';
import { loadHashes, removeHashes, saveHash } from '../db/hashes';
import type { CopyGroup, CopyItem, CopySearchResult } from '../types';
import { describeFolder, groupRepeated, pickSuggested } from '../utils/copies';
import { listMedia, readSizes, type Progress } from './gallery';
import { recordSearch } from './performance';
import { ensureMediaLocation } from './permissions';

export type SearchProgress = Progress & { step: 'sizes' | 'contents' };

type Candidate = { item: AssetMetadata; size: number };

/**
 * Impressão digital do conteúdo, ou null se o arquivo não puder ser lido.
 *
 * O Android apaga a localização da foto na leitura comum. Com "requireOriginal" (o mesmo que
 * MediaStore.setRequireOriginal), ele entrega o arquivo exato. A leitura é feita em blocos.
 */
export async function readHash(id: string, original: boolean): Promise<string | null> {
  try {
    return await new File(original ? `${id}?requireOriginal=1` : id).digest('SHA-256');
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
 * Procura arquivos idênticos: primeiro compara o tamanho e só lê o conteúdo de quem empata.
 * Não altera nem apaga nada. Devolve null se for interrompida por `isCancelled`.
 */
export async function findCopies(
  onProgress: (progress: SearchProgress) => void,
  isCancelled: () => boolean,
): Promise<CopySearchResult | null> {
  const original = await ensureMediaLocation();
  const start = Date.now();
  const items = await listMedia();
  const read = await readSizes(items, (p) => onProgress({ step: 'sizes', ...p }), isCancelled);
  if (!read) return null;
  const { sizes } = read;

  const known: Candidate[] = [];
  let unreadable = 0;
  for (const item of items) {
    const size = sizes.get(item.id);
    if (size) known.push({ item, size });
    else unreadable += 1;
  }
  const candidates = [...groupRepeated(known, (c) => c.size).values()].flat();

  // Um hash feito sem a localização não vale como o do arquivo exato, então não é guardado.
  const stored = original ? await loadHashes() : new Map();
  const present = new Set(items.map((item) => item.id));
  await removeHashes([...stored.keys()].filter((id) => !present.has(id)));

  let contentsRead = 0;
  let bytesRead = 0;
  const hashed: (Candidate & { hash: string })[] = [];
  for (const [index, { item, size }] of candidates.entries()) {
    if (isCancelled()) return null;
    onProgress({ step: 'contents', done: index, total: candidates.length });
    const modifiedAt = item.modificationTime ?? 0;
    const saved = stored.get(item.id);
    let hash: string | null;
    if (saved && saved.size === size && saved.modified_at === modifiedAt) {
      hash = saved.hash;
    } else {
      hash = await readHash(item.id, original);
      contentsRead += 1;
      bytesRead += size;
      // Salva a cada arquivo: se a busca for interrompida, a próxima continua daqui.
      if (hash && original) await saveHash({ id: item.id, size, modified_at: modifiedAt, hash });
    }
    if (hash) hashed.push({ item, size, hash });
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
  recordSearch({ files: items.length, contentsRead, bytesRead, ms: Date.now() - start });
  return isCancelled() ? null : { groups, unreadable, locationHidden: !original };
}
