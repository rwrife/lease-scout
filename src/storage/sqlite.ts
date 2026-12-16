import type { CollectionItem, CollectionName, Repository, SearchSettings, Snapshot } from './types';

/** Minimal surface shared by node:sqlite's DatabaseSync (bundled with Electron's Node). */
export interface SqliteDb {
  exec(sql: string): void;
  prepare(sql: string): {
    run(...p: unknown[]): unknown;
    get(...p: unknown[]): unknown;
    all(...p: unknown[]): unknown[];
  };
}

const TABLES: CollectionName[] = ['listings', 'showings', 'steps', 'offers'];

/** SQLite implementation for the Electron main process. Each item is stored as a JSON document. */
export class SqliteRepository implements Repository {
  constructor(private db: SqliteDb) {
    for (const t of TABLES) db.exec(`CREATE TABLE IF NOT EXISTS ${t} (id TEXT PRIMARY KEY, json TEXT NOT NULL)`);
    db.exec('CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, json TEXT NOT NULL)');
  }

  async list<C extends CollectionName>(c: C) {
    return this.db.prepare(`SELECT json FROM ${c} ORDER BY rowid`).all()
      .map((r) => JSON.parse((r as { json: string }).json)) as CollectionItem[C][];
  }
  async get<C extends CollectionName>(c: C, id: string) {
    const r = this.db.prepare(`SELECT json FROM ${c} WHERE id = ?`).get(id) as { json: string } | undefined;
    return r ? (JSON.parse(r.json) as CollectionItem[C]) : undefined;
  }
  async put<C extends CollectionName>(c: C, item: CollectionItem[C]) {
    this.db.prepare(`INSERT INTO ${c} (id, json) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json`)
      .run(item.id, JSON.stringify(item));
  }
  async remove(c: CollectionName, id: string) {
    this.db.prepare(`DELETE FROM ${c} WHERE id = ?`).run(id);
  }
  async getSettings(): Promise<SearchSettings> {
    const r = this.db.prepare("SELECT json FROM meta WHERE key = 'settings'").get() as { json: string } | undefined;
    return r ? JSON.parse(r.json) : {};
  }
  async saveSettings(s: SearchSettings) {
    this.db.prepare("INSERT INTO meta (key, json) VALUES ('settings', ?) ON CONFLICT(key) DO UPDATE SET json = excluded.json")
      .run(JSON.stringify(s));
  }
  async replaceAll(s: Snapshot) {
    this.db.exec('BEGIN');
    try {
      for (const c of TABLES) {
        this.db.exec(`DELETE FROM ${c}`);
        for (const i of s[c]) this.db.prepare(`INSERT INTO ${c} (id, json) VALUES (?, ?)`).run(i.id, JSON.stringify(i));
      }
      await this.saveSettings(s.settings);
      this.db.exec('COMMIT');
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
  }
}
