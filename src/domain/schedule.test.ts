import { describe, expect, it } from 'vitest';
import {
  buildDeadlines, upcoming, overdue, DEFAULT_TEMPLATES, stepsFromTemplate, toIcs,
} from './schedule';
import type { ApplicationStep, Listing, Showing } from './types';

const listing = { id: 'l1', address: '1 Main St' } as Listing;
const showings: Showing[] = [
  { id: 's2', listingId: 'l1', at: '2026-03-10T15:00:00Z' },
  { id: 's1', listingId: 'l1', at: '2026-03-01T10:00:00Z' },
];
const steps: ApplicationStep[] = [
  { id: 'a', listingId: 'l1', title: 'Pay fee', due: '2026-03-05T00:00:00Z', done: false },
  { id: 'b', listingId: 'l1', title: 'Done thing', due: '2026-03-02T00:00:00Z', done: true },
  { id: 'c', listingId: 'l1', title: 'No due', done: false },
];

describe('deadlines', () => {
  it('orders showings and open dated steps by time, skipping done/undated', () => {
    const d = buildDeadlines(showings, steps, [listing]);
    expect(d.map((x) => x.id)).toEqual(['s1', 'a', 's2']);
    expect(d[0].title).toBe('Showing at 1 Main St');
  });
  it('splits upcoming and overdue', () => {
    const d = buildDeadlines(showings, steps);
    const now = new Date('2026-03-06T00:00:00Z');
    expect(upcoming(d, now).map((x) => x.id)).toEqual(['s2']);
    expect(overdue(d, now).map((x) => x.id)).toEqual(['a']);
  });
});

describe('checklist templates', () => {
  it('creates undone steps for a listing', () => {
    const t = DEFAULT_TEMPLATES[0];
    const s = stepsFromTemplate(t, 'l1', (i) => `n${i}`, '2026-04-01');
    expect(s).toHaveLength(t.items.length);
    expect(s[0]).toMatchObject({ id: 'n0', listingId: 'l1', done: false, due: '2026-04-01' });
  });
});

describe('ics export', () => {
  it('emits valid events with escaping', () => {
    const ics = toIcs(
      [{ id: 'x', kind: 'step', listingId: 'l1', title: 'Fee, forms; ID', at: '2026-03-05T10:00:00Z' }],
      new Date('2026-01-01T00:00:00Z'),
    );
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART:20260305T100000Z');
    expect(ics).toContain('DTEND:20260305T110000Z');
    expect(ics).toContain('SUMMARY:Fee\\, forms\\; ID');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });
});
