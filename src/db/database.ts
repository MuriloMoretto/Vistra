import * as SQLite from 'expo-sqlite';

const DB_NAME = 'vistra.db';
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/** Abre o banco (uma única vez) e aplica as migrações. */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await migrate(db);
      return db;
    })();
    // Se a abertura falhar, a próxima chamada tenta de novo.
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

const LATEST_VERSION = 3;

async function migrate(db: SQLite.SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current >= LATEST_VERSION) return;

  if (current < 1) {
    // Só guarda o que é preciso para não ler o arquivo de novo: nenhuma foto é copiada.
    await db.execAsync(`
      CREATE TABLE file_hashes (
        id TEXT PRIMARY KEY NOT NULL,
        size INTEGER NOT NULL,
        modified_at INTEGER NOT NULL,
        hash TEXT NOT NULL
      );
    `);
  }
  if (current < 2) {
    await db.execAsync(`
      CREATE TABLE file_sizes (
        id TEXT PRIMARY KEY NOT NULL,
        size INTEGER NOT NULL,
        modified_at INTEGER NOT NULL
      );
    `);
  }
  if (current < 3) {
    // Os tamanhos passaram a vir direto do índice do Android, sem precisar ser guardados.
    await db.execAsync(`
      DROP TABLE file_sizes;
      CREATE TABLE file_heads (
        id TEXT PRIMARY KEY NOT NULL,
        size INTEGER NOT NULL,
        modified_at INTEGER NOT NULL,
        hash TEXT NOT NULL
      );
    `);
  }
  await db.execAsync(`PRAGMA user_version = ${LATEST_VERSION};`);
}
