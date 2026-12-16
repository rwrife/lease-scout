import { SCHEMA_VERSION, type Repository, type Snapshot } from './types';

export async function exportSnapshot(repo: Repository): Promise<Snapshot> {
  return {
    schemaVersion: SCHEMA_VERSION,
    listings: await repo.list('listings'),
    showings: await repo.list('showings'),
    steps: await repo.list('steps'),
    offers: await repo.list('offers'),
    settings: await repo.getSettings(),
  };
}

export function exportJson(s: Snapshot): string {
  return JSON.stringify(s, null, 2);
}

export function parseSnapshot(json: string): Snapshot {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new Error('Import file is not valid JSON');
  }
  const o = raw as Partial<Snapshot> | null;
  if (!o || typeof o !== 'object') throw new Error('Import file has the wrong shape');
  if (o.schemaVersion !== SCHEMA_VERSION) {
    throw new Error(`Unsupported schemaVersion ${String(o.schemaVersion)} (expected ${SCHEMA_VERSION})`);
  }
  for (const k of ['listings', 'showings', 'steps', 'offers'] as const) {
    if (!Array.isArray(o[k])) throw new Error(`Import file is missing "${k}"`);
  }
  return { ...(o as Snapshot), settings: o.settings ?? {} };
}

export async function importJson(repo: Repository, json: string): Promise<void> {
  await repo.replaceAll(parseSnapshot(json));
}

function cell(v: unknown): string {
  const s = v === undefined || v === null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const CSV_COLUMNS = [
  'id', 'address', 'status', 'rent', 'recurringFees', 'utilities', 'parking', 'pet',
  'oneTimeFees', 'termMonths', 'freeMonths', 'notes',
] as const;

/** Listings only, one row each. */
export function listingsToCsv(s: Snapshot): string {
  const rows = s.listings.map((l) => CSV_COLUMNS.map((c) => cell((l as unknown as Record<string, unknown>)[c])).join(','));
  return [CSV_COLUMNS.join(','), ...rows].join('\n') + '\n';
}
