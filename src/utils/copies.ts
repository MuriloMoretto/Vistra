import type { CopyGroup, CopyItem, Keep } from '../types';

/** Junta por chave e devolve só os grupos com dois itens ou mais. */
export function groupRepeated<T, K>(items: T[], keyOf: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  for (const [key, group] of groups) if (group.length < 2) groups.delete(key);
  return groups;
}

/**
 * Cópia sugerida para ficar: a da câmera ou, se não houver, a mais antiga. No empate, prefere a
 * que não é do WhatsApp e a de nome mais curto ("foto" em vez de "foto (1)").
 */
export function pickSuggested(items: CopyItem[]): CopyItem {
  return [...items].sort(
    (a, b) =>
      Number(b.isCamera) - Number(a.isCamera) ||
      (a.date ?? Number.MAX_SAFE_INTEGER) - (b.date ?? Number.MAX_SAFE_INTEGER) ||
      Number(a.isWhatsApp) - Number(b.isWhatsApp) ||
      a.name.length - b.name.length,
  )[0];
}

/** Pasta do arquivo, a partir do endereço dele no celular. */
export function describeFolder(uri: string): Pick<CopyItem, 'folder' | 'isCamera' | 'isWhatsApp'> {
  let path = uri;
  try {
    path = decodeURIComponent(uri);
  } catch {
    // Nome com "%" solto: usa o endereço como veio.
  }
  const isCamera = /\/DCIM\/Camera\//i.test(path);
  const name = path.split('/').slice(-2, -1)[0] || 'Pasta desconhecida';
  return { folder: isCamera ? 'Câmera' : name, isCamera, isWhatsApp: /whatsapp/i.test(path) };
}

export type Choices = Record<string, Keep>;

/** O que fica no grupo: a escolha da pessoa ou a sugestão do app. */
export function keepOf(group: CopyGroup, choices: Choices): Keep {
  return choices[group.id] ?? group.suggestedId;
}

/** Quantas cópias sairiam, quantas delas são do WhatsApp e quanto espaço isso liberaria. */
export function reclaimable(groups: CopyGroup[], choices: Choices) {
  const total = { count: 0, bytes: 0, whatsApp: 0 };
  for (const group of groups) {
    const keep = keepOf(group, choices);
    if (keep === 'all') continue;
    const leaving = group.items.length - 1;
    total.count += leaving;
    total.bytes += leaving * group.bytes;
    total.whatsApp += group.items.filter((item) => item.isWhatsApp && item.id !== keep).length;
  }
  return total;
}
