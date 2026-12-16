import type { CollectionItem, CollectionName, Repository, SearchSettings, Snapshot } from './types';

const STORES: CollectionName[] = ['listings', 'showings', 'steps', 'offers'];

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((res, rej) => {
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function done(tx: IDBTransaction): Promise<void> {
  return new Promise((res, rej) => {
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error);
  });
}

/** IndexedDB implementation for web and Android (Capacitor WebView). */
export class IndexedDbRepository implements Repository {
  private constructor(private db: IDBDatabase) {}

  static open(name = 'lease-scout', factory: IDBFactory = indexedDB): Promise<IndexedDbRepository> {
    const r = factory.open(name, 1);
    r.onupgradeneeded = () => {
      for (const s of STORES) r.result.createObjectStore(s, { keyPath: 'id' });
      r.result.createObjectStore('meta');
    };
    return req(r).then((db) => new IndexedDbRepository(db));
  }

  async list<C extends CollectionName>(c: C) {
    return (await req(this.db.transaction(c).objectStore(c).getAll())) as CollectionItem[C][];
  }
  async get<C extends CollectionName>(c: C, id: string) {
    return (await req(this.db.transaction(c).objectStore(c).get(id))) as CollectionItem[C] | undefined;
  }
  async put<C extends CollectionName>(c: C, item: CollectionItem[C]) {
    const tx = this.db.transaction(c, 'readwrite');
    tx.objectStore(c).put(item);
    await done(tx);
  }
  async remove(c: CollectionName, id: string) {
    const tx = this.db.transaction(c, 'readwrite');
    tx.objectStore(c).delete(id);
    await done(tx);
  }
  async getSettings(): Promise<SearchSettings> {
    return ((await req(this.db.transaction('meta').objectStore('meta').get('settings'))) as SearchSettings) ?? {};
  }
  async saveSettings(s: SearchSettings) {
    const tx = this.db.transaction('meta', 'readwrite');
    tx.objectStore('meta').put(s, 'settings');
    await done(tx);
  }
  async replaceAll(s: Snapshot) {
    const tx = this.db.transaction([...STORES, 'meta'], 'readwrite');
    for (const c of STORES) {
      const st = tx.objectStore(c);
      st.clear();
      for (const i of s[c]) st.put(i);
    }
    tx.objectStore('meta').put(s.settings, 'settings');
    await done(tx);
  }
}
