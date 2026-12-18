import { describe, it, expect } from 'vitest';
import { compareRows, type Listing, type LeaseOffer } from './index';

const a: Listing = { id: 'a', address: 'A', status: 'interested', rent: 2000, termMonths: 12 };
const b: Listing = { id: 'b', address: 'B', status: 'interested', rent: 1800, termMonths: 12, oneTimeFees: 1200 };
const offer: LeaseOffer = { id: 'o1', listingId: 'a', rent: 2000, termMonths: 24, freeMonths: 2 };

describe('compareRows', () => {
  it('sorts by true monthly cost and includes offers', () => {
    const rows = compareRows([a, b], [offer], ['a', 'b']);
    expect(rows.map((r) => [r.key, r.trueMonthly])).toEqual([['o1', 1833.33], ['b', 1900], ['a', 2000]]);
  });
  it('ignores unknown ids and rejects more than 4', () => {
    expect(compareRows([a], [], ['a', 'zzz'])).toHaveLength(1);
    expect(() => compareRows([a], [], ['1', '2', '3', '4', '5'])).toThrow(RangeError);
  });
});
