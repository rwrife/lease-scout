import type { Deadline } from './schedule';

/** Deadlines starting within `windowMs` from now (not past), excluding ids already notified. */
export function dueForReminder(
  deadlines: Deadline[], now: Date, notified: ReadonlySet<string>, windowMs = 3600_000,
): Deadline[] {
  const t = now.getTime();
  return deadlines.filter((d) => {
    const at = Date.parse(d.at);
    return at >= t && at - t <= windowMs && !notified.has(d.id);
  });
}
