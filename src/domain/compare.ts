import { trueMonthlyCost } from './cost';
import type { LeaseOffer, Listing } from './types';

export const MAX_COMPARE = 4;

export interface CompareRow {
  key: string;
  listingId: string;
  address: string;
  label: string;
  termMonths: number;
  rent: number;
  /** Estimate from the user's entries. */
  trueMonthly: number;
}

/** One row per shortlisted listing plus one per lease-term offer on it, cheapest true monthly cost first. */
export function compareRows(listings: Listing[], offers: LeaseOffer[], ids: string[]): CompareRow[] {
  if (ids.length > MAX_COMPARE) throw new RangeError(`Compare at most ${MAX_COMPARE} listings`);
  const rows: CompareRow[] = [];
  for (const id of ids) {
    const l = listings.find((x) => x.id === id);
    if (!l) continue;
    rows.push({ key: l.id, listingId: l.id, address: l.address, label: 'Listed terms', termMonths: l.termMonths, rent: l.rent, trueMonthly: trueMonthlyCost(l) });
    for (const o of offers.filter((x) => x.listingId === id)) {
      rows.push({
        key: o.id, listingId: id, address: l.address, label: `${o.termMonths}-month offer`,
        termMonths: o.termMonths, rent: o.rent,
        // fall back to the listing's fees when the offer doesn't restate them
        trueMonthly: trueMonthlyCost({ ...l, ...stripUndefined(o) }),
      });
    }
  }
  return rows.sort((a, b) => a.trueMonthly - b.trueMonthly);
}

function stripUndefined<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}
