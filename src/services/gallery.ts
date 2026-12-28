import { File } from 'expo-file-system';
import { Album, AssetField, MediaType, Query, type AssetMetadata } from 'expo-media-library';
import { IS_TEST_MODE, TEST_FOLDER } from '../constants/build';
import type { GallerySummary } from '../types';

const PAGE_SIZE = 500;
/** Tamanhos lidos antes de devolver o controle à tela, para ela não travar. */
const SIZE_BATCH = 25;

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

/**
 * Lê o tamanho de cada arquivo. A biblioteca não informa o tamanho na listagem, então ele é lido
 * um por um, em lotes. Devolve null se for interrompida por `isCancelled`.
 */
export async function readSizes(
  items: AssetMetadata[],
  onProgress: (progress: Progress) => void,
  isCancelled: () => boolean,
): Promise<Map<string, number | null> | null> {
  const sizes = new Map<string, number | null>();
  for (let i = 0; i < items.length; i += SIZE_BATCH) {
    if (isCancelled()) return null;
    for (const { id } of items.slice(i, i + SIZE_BATCH)) sizes.set(id, readSize(id));
    onProgress({ done: Math.min(i + SIZE_BATCH, items.length), total: items.length });
    await pause();
  }
  return isCancelled() ? null : sizes;
}

/** Conta os arquivos e soma o espaço. Devolve null se for interrompida por `isCancelled`. */
export async function summarizeGallery(
  onProgress: (progress: Progress) => void,
  isCancelled: () => boolean,
): Promise<GallerySummary | null> {
  const items = await listMedia();
  const sizes = await readSizes(items, onProgress, isCancelled);
  if (!sizes) return null;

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
  return summary;
}
