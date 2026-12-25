import { getDb } from './database';

export type StoredHash = { id: string; size: number; modified_at: number; hash: string };

export async function loadHashes(): Promise<Map<string, StoredHash>> {
  const db = await getDb();
  const rows = await db.getAllAsync<StoredHash>('SELECT id, size, modified_at, hash FROM file_hashes');
  return new Map(rows.map((row) => [row.id, row]));
}

export async function saveHash(entry: StoredHash): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO file_hashes (id, size, modified_at, hash) VALUES (?, ?, ?, ?)',
    entry.id, entry.size, entry.modified_at, entry.hash,
  );
}

/** Esquece arquivos que não estão mais na galeria. */
export async function removeHashes(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (const id of ids) await db.runAsync('DELETE FROM file_hashes WHERE id = ?', id);
  });
}
