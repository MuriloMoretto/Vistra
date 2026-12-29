import { getDb } from './database';

export type StoredSize = { id: string; size: number; modified_at: number };

export async function loadSizes(): Promise<Map<string, StoredSize>> {
  const db = await getDb();
  const rows = await db.getAllAsync<StoredSize>('SELECT id, size, modified_at FROM file_sizes');
  return new Map(rows.map((row) => [row.id, row]));
}

/** Grava vários de uma vez: em uma galeria grande, um comando por arquivo demoraria demais. */
export async function saveSizes(entries: StoredSize[]): Promise<void> {
  if (entries.length === 0) return;
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO file_sizes (id, size, modified_at)
     SELECT json_extract(value, '$.id'), json_extract(value, '$.size'), json_extract(value, '$.modified_at')
     FROM json_each(?)`,
    JSON.stringify(entries),
  );
}

/** Esquece arquivos que não estão mais na galeria. */
export async function removeSizes(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDb();
  await db.runAsync('DELETE FROM file_sizes WHERE id IN (SELECT value FROM json_each(?))', JSON.stringify(ids));
}
