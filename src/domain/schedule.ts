import type { ApplicationStep, Listing, Showing } from './types';

export type DeadlineKind = 'showing' | 'step';

export interface Deadline {
  id: string;
  kind: DeadlineKind;
  listingId: string;
  title: string;
  /** ISO date or date-time string. */
  at: string;
}

/** Combine upcoming showings and open steps with due dates into one list ordered by time. */
export function buildDeadlines(
  showings: Showing[],
  steps: ApplicationStep[],
  listings: Listing[] = [],
): Deadline[] {
  const addr = new Map(listings.map((l) => [l.id, l.address]));
  const out: Deadline[] = [];
  for (const s of showings) {
    out.push({
      id: s.id, kind: 'showing', listingId: s.listingId, at: s.at,
      title: `Showing${addr.has(s.listingId) ? ` at ${addr.get(s.listingId)}` : ''}`,
    });
  }
  for (const st of steps) {
    if (st.done || !st.due) continue;
    out.push({ id: st.id, kind: 'step', listingId: st.listingId, at: st.due, title: st.title });
  }
  return out.sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || a.id.localeCompare(b.id));
}

/** Deadlines not yet passed relative to `now`. */
export function upcoming(deadlines: Deadline[], now: Date): Deadline[] {
  return deadlines.filter((d) => Date.parse(d.at) >= now.getTime());
}

export function overdue(deadlines: Deadline[], now: Date): Deadline[] {
  return deadlines.filter((d) => d.kind === 'step' && Date.parse(d.at) < now.getTime());
}

export interface ChecklistTemplate {
  id: string;
  name: string;
  items: string[];
}

export const DEFAULT_TEMPLATES: ChecklistTemplate[] = [
  {
    id: 'standard-application',
    name: 'Standard application',
    items: [
      'Photo ID', 'Proof of income (recent pay stubs)', 'Rental history / landlord references',
      'Application fee', 'Bank statements', 'Pet records (if applicable)',
    ],
  },
];

/** Instantiate a template as application steps for a listing. */
export function stepsFromTemplate(
  template: ChecklistTemplate,
  listingId: string,
  newId: (index: number) => string,
  due?: string,
): ApplicationStep[] {
  return template.items.map((title, i) => ({
    id: newId(i), listingId, title, done: false, ...(due ? { due } : {}),
  }));
}

const icsEscape = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const icsStamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** Build an RFC 5545 calendar with one event per deadline (1 hour long). */
export function toIcs(deadlines: Deadline[], now: Date = new Date()): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lease Scout//EN', 'CALSCALE:GREGORIAN'];
  for (const d of deadlines) {
    const start = new Date(d.at);
    if (Number.isNaN(start.getTime())) continue;
    const end = new Date(start.getTime() + 3600_000);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${icsEscape(d.id)}@leasescout`,
      `DTSTAMP:${icsStamp(now)}`,
      `DTSTART:${icsStamp(start)}`,
      `DTEND:${icsStamp(end)}`,
      `SUMMARY:${icsEscape(d.title)}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
