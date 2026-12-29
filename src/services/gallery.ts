import { File } from 'expo-file-system';
import { Album, AssetField, MediaType, Query, type AssetMetadata } from 'expo-media-library';
import { IS_TEST_MODE, TEST_FOLDER } from '../constants/build';
import { loadSizes, removeSizes, saveSizes, type StoredSize } from '../db/sizes';
import type { GallerySummary } from '../types';
import { recordCount } from './performance';

const PAGE_SIZE = 500;
/** Tempo máximo de leitura antes de devolver o controle à tela, para ela não travar. */
const SLICE_MS = 24;
/** De quantos em quantos arquivos os tamanhos são guardados. */
const SAVE_EVERY = 500;

export type Progress = { done: number; total: number };

let version = 0;

/** Muda quando o Vistra apaga algo, para as telas saberem que os totais ficaram velhos. */
export const galleryVersion = () => version;
export const markGalleryChanged = () => {
  version += 1;
};

const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

async function listPages(album?: Album): Promise<AssetMetadata[]> {
  const found: AssetMetadata[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    let query = new Query()
      .within(AssetField.MEDIA_TYPE, [MediaType.IMAGE, MediaType.VIDEO])
      .orderBy(AssetField.MODIFICATION_TIME)
      .limit(PAGE_SIZE)
      .offset(offset);
    if (album) query = query.album(album);
    const page = await query.exeForMetadata();
    found.push(...page);
    if (page.length < PAGE_SIZE) return found;
  }
}

/**
 * Lista as fotos e os vídeos que o app pode ver. É a única porta de entrada para a galeria:
 * no modo de teste, só saem daqui arquivos das pastas de teste.
 */
export async function listMedia(): Promise<AssetMetadata[]> {
  if (!IS_TEST_MODE) return unique(await listPages());

  const albums = (await Album.getAlbumsMetadata()).filter((a) => a.title?.startsWith(TEST_FOLDER));
  const found: AssetMetadata[] = [];
  for (const { id } of albums) found.push(...(await listPages(new Album(id))));
  return unique(found);
}

/** Se a galeria mudar entre uma página e outra, o mesmo arquivo pode vir duas vezes. */
function unique(items: AssetMetadata[]): AssetMetadata[] {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}

/** Tamanho em bytes, ou null se o arquivo não puder ser lido. */
function readSize(id: string): number | null {
  try {
    return new File(id).size || null;
  } catch {
    return null;
  }
}

export type Sizes = { sizes: Map<string, number | null>; sizesRead: number };

/**
 * Tamanho de cada arquivo. A biblioteca não informa o tamanho na listagem, então ele é lido um por
 * um. O que já foi lido fica guardado, e só arquivos novos ou alterados são lidos de novo.
 * Devolve null se for interrompida por `isCancelled`.
 */
export async function readSizes(
  items: AssetMetadata[],
  onProgress: (progress: Progress) => void,
  isCancelled: () => boolean,
): Promise<Sizes | null> {
  // O banco só acelera: se ele falhar, os tamanhos são lidos dos arquivos.
  const stored = await loadSizes().catch(() => new Map<string, StoredSize>());
  const sizes = new Map<string, number | null>();
  let sizesRead = 0;
  let unsaved: StoredSize[] = [];
  const save = async () => {
    const entries = unsaved;
    unsaved = [];
    await saveSizes(entries).catch(() => {});
  };

  let sliceStart = Date.now();
  for (const [index, { id, modificationTime }] of items.entries()) {
    const saved = stored.get(id);
    if (saved && saved.modified_at === modificationTime) {
      sizes.set(id, saved.size);
    } else {
      const size = readSize(id);
      sizes.set(id, size);
      sizesRead += 1;
      if (size && modificationTime) unsaved.push({ id, size, modified_at: modificationTime });
    }
    if (Date.now() - sliceStart < SLICE_MS) continue;

    onProgress({ done: index + 1, total: items.length });
    if (unsaved.length >= SAVE_EVERY) await save();
    await pause();
    if (isCancelled()) {
      await save(); // a próxima leitura continua daqui
      return null;
    }
    sliceStart = Date.now();
  }
  await save();
  await removeSizes([...stored.keys()].filter((id) => !sizes.has(id))).catch(() => {});
  return isCancelled() ? null : { sizes, sizesRead };
}

/** Conta os arquivos e soma o espaço. Devolve null se for interrompida por `isCancelled`. */
export async function summarizeGallery(
  onProgress: (progress: Progress) => void,
  isCancelled: () => boolean,
): Promise<GallerySummary | null> {
  const start = Date.now();
  const items = await listMedia();
  const read = await readSizes(items, onProgress, isCancelled);
  if (!read) return null;
  const { sizes, sizesRead } = read;

  const summary: GallerySummary = {
    photos: { count: 0, bytes: 0 },
    videos: { count: 0, bytes: 0 },
    unreadable: 0,
  };
  for (const item of items) {
    const totals = item.mediaType === MediaType.VIDEO ? summary.videos : summary.photos;
    const size = sizes.get(item.id);
    totals.count += 1;
    if (size) totals.bytes += size;
    else summary.unreadable += 1;
  }
  recordCount({ files: items.length, sizesRead, ms: Date.now() - start });
  return summary;
}
