import { describe, expect, it } from 'vitest';
import { dueForReminder } from './reminders';
import type { Deadline } from './schedule';

const mk = (id: string, at: string): Deadline => ({ id, kind: 'step', listingId: 'l', title: id, at });
describe('dueForReminder', () => {
  it('returns only unnotified deadlines inside the window', () => {
    const now = new Date('2026-03-01T10:00:00Z');
    const d = [mk('past', '2026-03-01T09:00:00Z'), mk('soon', '2026-03-01T10:30:00Z'),
      mk('seen', '2026-03-01T10:15:00Z'), mk('far', '2026-03-01T13:00:00Z')];
    expect(dueForReminder(d, now, new Set(['seen'])).map((x) => x.id)).toEqual(['soon']);
  });
});
