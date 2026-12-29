import { Asset } from 'expo-media-library';
import { CAN_DELETE } from '../constants/build';
import type { CopyGroup, DeletionResult } from '../types';
import { keepOf, type Choices } from '../utils/copies';
import { readHash } from './copies';
import { listMedia, markGalleryChanged, type Progress } from './gallery';

/** O Android abre uma confirmação por pedido. Listas maiores que isso são divididas. */
const MAX_PER_REQUEST = 1000;

type Leaving = { id: string; bytes: number };

/** O que sai do grupo, ou null se algum arquivo mudou ou sumiu desde a busca. */
async function recheck(group: CopyGroup, keepId: string, present: Set<string>): Promise<Leaving[] | null> {
  // Confere primeiro a cópia que fica: sem ela, nada do grupo pode sair.
  const ids = [keepId, ...group.items.map((item) => item.id).filter((id) => id !== keepId)];
  for (const id of ids) {
    if (!present.has(id) || (await readHash(id, true)) !== group.id) return null;
  }
  return ids.slice(1).map((id) => ({ id, bytes: group.bytes }));
}

/** O código do erro vem do nome de uma classe, que muda no APK final. Por isso o texto também vale. */
function isRefusal(e: unknown): boolean {
  const { code, message } = e as { code?: string; message?: string };
  return code === 'ERR_PERMISSIONS' || /did(n't| not) grant write permission/i.test(message ?? '');
}

/** Pede a exclusão ao Android. Devolve falso se a pessoa recusar. */
async function askAndroid(ids: string[]): Promise<boolean> {
  try {
    await Asset.delete(ids.map((id) => new Asset(id)));
    return true;
  } catch (e) {
    if (isRefusal(e)) return false;
    throw e;
  }
}

/**
 * Apaga de vez as cópias marcadas para sair. É o único lugar do app que apaga arquivos.
 *
 * Antes, lê de novo cada arquivo: o grupo só é apagado se a cópia que fica existir e todas ainda
 * forem idênticas. Depois, confere na galeria o que realmente saiu.
 */
export async function deleteCopies(
  groups: CopyGroup[],
  choices: Choices,
  onProgress: (progress: Progress) => void,
): Promise<DeletionResult> {
  if (!CAN_DELETE) throw new Error('Esta versão não apaga arquivos.');

  const chosen = groups.filter((group) => keepOf(group, choices) !== 'all');
  // listMedia só devolve o que o app pode ver: no modo de teste, só as pastas de teste.
  const present = new Set((await listMedia()).map((item) => item.id));

  const leaving: Leaving[] = [];
  let skippedGroups = 0;
  for (const [index, group] of chosen.entries()) {
    onProgress({ done: index, total: chosen.length });
    const files = await recheck(group, keepOf(group, choices), present);
    if (files) leaving.push(...files);
    else skippedGroups += 1;
  }

  let refused = false;
  let failure: unknown = null;
  for (let i = 0; i < leaving.length && !refused && !failure; i += MAX_PER_REQUEST) {
    try {
      refused = !(await askAndroid(leaving.slice(i, i + MAX_PER_REQUEST).map((file) => file.id)));
    } catch (e) {
      failure = e;
    }
  }
  if (leaving.length > 0) markGalleryChanged();

  const remaining = new Set((await listMedia()).map((item) => item.id));
  const deleted = leaving.filter((file) => !remaining.has(file.id));
  if (failure && deleted.length === 0) throw failure;
  return {
    deleted: deleted.length,
    freedBytes: deleted.reduce((sum, file) => sum + file.bytes, 0),
    notDeleted: leaving.length - deleted.length,
    skippedGroups,
    refused,
  };
}
