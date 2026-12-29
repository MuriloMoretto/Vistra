import { getDb } from './database';

export type StoredHash = { id: string; size: number; modified_at: number; hash: string };

/** "file_heads" guarda o hash do começo de cada arquivo, e "file_hashes", o do arquivo inteiro. */
export type HashTable = 'file_heads' | 'file_hashes';

export async function loadHashes(table: HashTable): Promise<Map<string, StoredHash>> {
  const db = await getDb();
  const rows = await db.getAllAsync<StoredHash>(`SELECT id, size, modified_at, hash FROM ${table}`);
  return new Map(rows.map((row) => [row.id, row]));
}

export async function saveHashes(table: HashTable, entries: StoredHash[]): Promise<void> {
  if (entries.length === 0) return;
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO ${table} (id, size, modified_at, hash)
     SELECT json_extract(value, '$.id'), json_extract(value, '$.size'),
            json_extract(value, '$.modified_at'), json_extract(value, '$.hash')
     FROM json_each(?)`,
    JSON.stringify(entries),
  );
}

/** Esquece arquivos que não estão mais na galeria. */
export async function removeHashes(table: HashTable, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDb();
  await db.runAsync(`DELETE FROM ${table} WHERE id IN (SELECT value FROM json_each(?))`, JSON.stringify(ids));
}
