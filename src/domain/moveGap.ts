export interface MoveGap {
  /** Whole days between lease end and move-in (move-in minus lease end). */
  days: number;
  kind: 'gap' | 'overlap' | 'none';
}

const DAY_MS = 86_400_000;

function parseDate(name: string, iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new RangeError(`${name} must be a YYYY-MM-DD date`);
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if (new Date(t).toISOString().slice(0, 10) !== iso) throw new RangeError(`${name} is not a real date`);
  return t;
}

/**
 * Compares the current lease end with the target move-in. A positive gap means days with no
 * home; an overlap means days of paying for both places.
 */
export function moveGap(currentLeaseEnd: string, moveIn: string): MoveGap {
  const days = Math.round((parseDate('moveIn', moveIn) - parseDate('currentLeaseEnd', currentLeaseEnd)) / DAY_MS);
  if (days === 0) return { days: 0, kind: 'none' };
  return { days, kind: days > 0 ? 'gap' : 'overlap' };
}
