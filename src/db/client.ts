import Database from 'better-sqlite3';

let dbInstance: Database.Database | null = null;

function getDb(): Database.Database {
  if (!dbInstance) {
    const dbPath = process.env.DB_PATH || './finance.db';
    dbInstance = new Database(dbPath, { readonly: true });
  }
  return dbInstance;
}

export function getDatabaseSchema(): string {
  const db = getDb();
  const tables = db
    .prepare(
      `SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`
    )
    .all() as { name: string; sql: string }[];

  return tables.map((t) => t.sql).join(';\n\n');
}

export function executeReadOnlyQuery(sql: string): Record<string, unknown>[] {
  const db = getDb();
  return db.prepare(sql).all() as Record<string, unknown>[];
}