import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { DatabaseSync } from 'node:sqlite';
import { describe, it, expect } from 'vitest';
import {
  MemoryRepository, IndexedDbRepository, SqliteRepository, exportSnapshot, exportJson, importJson,
  parseSnapshot, listingsToCsv, SCHEMA_VERSION, type Repository,
} from './index';
import type { Listing } from '../domain';

const listing: Listing = {
  id: 'l1', address: '1 Main St, "Unit" 2', status: 'interested', rent: 1500, termMonths: 12, notes: 'line1\nline2',
};

const factories: [string, () => Promise<Repository>][] = [
  ['memory', async () => new MemoryRepository()],
  ['indexeddb', () => IndexedDbRepository.open('t' + Math.random(), new IDBFactory())],
  ['sqlite', async () => new SqliteRepository(new DatabaseSync(':memory:') as never)],
];

describe.each(factories)('%s repository', (_n, make) => {
  it('supports CRUD and settings', async () => {
    const r = await make();
    await r.put('listings', listing);
    expect(await r.get('listings', 'l1')).toEqual(listing);
    await r.put('listings', { ...listing, rent: 1600 });
    expect((await r.list('listings')).map((l) => l.rent)).toEqual([1600]);
    await r.remove('listings', 'l1');
    expect(await r.list('listings')).toEqual([]);
    await r.saveSettings({ currentLeaseEnd: '2027-01-31' });
    expect(await r.getSettings()).toEqual({ currentLeaseEnd: '2027-01-31' });
  });

  it('round-trips export/import', async () => {
    const a = await make();
    await a.put('listings', listing);
    await a.put('showings', { id: 's1', listingId: 'l1', at: '2027-01-02T10:00:00Z' });
    await a.saveSettings({ targetMoveIn: '2027-02-01' });
    const json = exportJson(await exportSnapshot(a));
    const b = await make();
    await b.put('listings', { ...listing, id: 'stale' });
    await importJson(b, json);
    expect(await exportSnapshot(b)).toEqual(await exportSnapshot(a));
    expect(JSON.parse(json).schemaVersion).toBe(SCHEMA_VERSION);
  });
});

describe('import validation and csv', () => {
  it('rejects bad input', () => {
    expect(() => parseSnapshot('nope')).toThrow(/not valid JSON/);
    expect(() => parseSnapshot('{"schemaVersion":99}')).toThrow(/Unsupported schemaVersion/);
    expect(() => parseSnapshot(`{"schemaVersion":${SCHEMA_VERSION}}`)).toThrow(/missing "listings"/);
  });
  it('escapes csv', async () => {
    const r = new MemoryRepository();
    await r.put('listings', listing);
    const csv = listingsToCsv(await exportSnapshot(r));
    expect(csv.split('\n')[0]).toContain('address');
    expect(csv).toContain('"1 Main St, ""Unit"" 2"');
    expect(csv).toContain('"line1\nline2"');
  });
});
