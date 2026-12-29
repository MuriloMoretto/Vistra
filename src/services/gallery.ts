import VistraMedia from '../../modules/vistra-media';
import { File } from 'expo-file-system';
import { Album, AssetField, MediaType, Query, type AssetMetadata } from 'expo-media-library';
import { IS_TEST_MODE, TEST_FOLDER } from '../constants/build';
import type { GallerySummary } from '../types';
import { recordCount } from './performance';

const PAGE_SIZE = 500;
/** Tempo máximo de leitura antes de devolver o controle à tela, para ela não travar. */
const SLICE_MS = 24;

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
 * Tamanho de cada arquivo, ou null se não puder ser lido. Vem todo de uma vez do índice do Android.
 * Só os poucos que o índice não souber são lidos um por um. Devolve null se for interrompida.
 */
export async function readSizes(
  items: AssetMetadata[],
  isCancelled: () => boolean,
): Promise<Map<string, number | null> | null> {
  const flat = await VistraMedia.getSizes();
  const indexed = new Map<number, number>();
  for (let i = 0; i < flat.length; i += 2) indexed.set(flat[i], flat[i + 1]);

  const sizes = new Map<string, number | null>();
  let sliceStart = Date.now();
  for (const { id } of items) {
    // O endereço termina com o número do arquivo no índice: content://media/.../media/123
    const number = Number(id.slice(id.lastIndexOf('/') + 1));
    sizes.set(id, indexed.get(number) || readSize(id));
    if (Date.now() - sliceStart < SLICE_MS) continue;
    await pause();
    if (isCancelled()) return null;
    sliceStart = Date.now();
  }
  return isCancelled() ? null : sizes;
}

/** Conta os arquivos e soma o espaço. Devolve null se for interrompida por `isCancelled`. */
export async function summarizeGallery(isCancelled: () => boolean): Promise<GallerySummary | null> {
  const start = Date.now();
  const items = await listMedia();
  const sizes = await readSizes(items, isCancelled);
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
  recordCount({ files: items.length, ms: Date.now() - start });
  return summary;
}
