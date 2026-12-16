import type { CollectionItem, CollectionName, Repository, SearchSettings, Snapshot } from './types';

export class MemoryRepository implements Repository {
  private data: Record<CollectionName, Map<string, { id: string }>> = {
    listings: new Map(), showings: new Map(), steps: new Map(), offers: new Map(),
  };
  private settings: SearchSettings = {};

  async list<C extends CollectionName>(c: C) {
    return [...this.data[c].values()] as CollectionItem[C][];
  }
  async get<C extends CollectionName>(c: C, id: string) {
    return this.data[c].get(id) as CollectionItem[C] | undefined;
  }
  async put<C extends CollectionName>(c: C, item: CollectionItem[C]) {
    this.data[c].set(item.id, structuredClone(item));
  }
  async remove(c: CollectionName, id: string) {
    this.data[c].delete(id);
  }
  async getSettings() { return { ...this.settings }; }
  async saveSettings(s: SearchSettings) { this.settings = { ...s }; }
  async replaceAll(s: Snapshot) {
    for (const c of ['listings', 'showings', 'steps', 'offers'] as const) {
      this.data[c] = new Map(s[c].map((i) => [i.id, structuredClone(i)]));
    }
    this.settings = { ...s.settings };
  }
}
