import { useState } from 'react';
import {
  buildDeadlines, overdue, upcoming, toIcs, DEFAULT_TEMPLATES, stepsFromTemplate,
  type ApplicationStep, type Listing, type Showing,
} from '../domain';

interface Props {
  listings: Listing[];
  showings: Showing[];
  steps: ApplicationStep[];
  onSaveShowing: (s: Showing) => void;
  onRemoveShowing: (id: string) => void;
  onSaveStep: (s: ApplicationStep) => void;
  onRemoveStep: (id: string) => void;
}

function downloadIcs(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'lease-scout.ics'; a.click();
  URL.revokeObjectURL(url);
}

export function ScheduleView({ listings, showings, steps, onSaveShowing, onRemoveShowing, onSaveStep, onRemoveStep }: Props) {
  const [listingId, setListingId] = useState(listings[0]?.id ?? '');
  const [at, setAt] = useState('');
  const [stepTitle, setStepTitle] = useState('');
  const [due, setDue] = useState('');
  const [templateId, setTemplateId] = useState(DEFAULT_TEMPLATES[0].id);
  const now = new Date();
  const all = buildDeadlines(showings, steps, listings);
  const late = overdue(all, now);
  const soon = upcoming(all, now);
  const addr = (id: string) => listings.find((l) => l.id === id)?.address ?? 'Unknown listing';

  if (listings.length === 0) return <p className="empty">Add a listing first, then schedule showings and deadlines.</p>;

  return (
    <section className="detail" aria-label="Schedule">
      <h2>Showings and deadlines</h2>
      <label>Listing
        <select value={listingId} onChange={(e) => setListingId(e.target.value)}>
          {listings.map((l) => <option key={l.id} value={l.id}>{l.address}</option>)}
        </select>
      </label>

      <form className="row" aria-label="Add showing" onSubmit={(e) => {
        e.preventDefault();
        if (!at) return;
        onSaveShowing({ id: crypto.randomUUID(), listingId, at: new Date(at).toISOString() });
        setAt('');
      }}>
        <label>Showing time <input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} required /></label>
        <button type="submit">Add showing</button>
      </form>

      <form className="row" aria-label="Add deadline" onSubmit={(e) => {
        e.preventDefault();
        if (!stepTitle || !due) return;
        onSaveStep({ id: crypto.randomUUID(), listingId, title: stepTitle, due: new Date(due).toISOString(), done: false });
        setStepTitle(''); setDue('');
      }}>
        <label>Task <input value={stepTitle} onChange={(e) => setStepTitle(e.target.value)} required /></label>
        <label>Due <input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} required /></label>
        <button type="submit">Add deadline</button>
      </form>

      <div className="row">
        <label>Checklist template
          <select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
            {DEFAULT_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <button onClick={() => {
          const t = DEFAULT_TEMPLATES.find((x) => x.id === templateId)!;
          stepsFromTemplate(t, listingId, () => crypto.randomUUID()).forEach(onSaveStep);
        }}>Add checklist to listing</button>
      </div>

      {late.length > 0 && (
        <div role="alert" className="banner">Overdue: {late.map((d) => d.title).join(', ')}</div>
      )}

      <h3>Upcoming</h3>
      {soon.length === 0 ? <p className="empty">Nothing scheduled.</p> : (
        <ul>
          {soon.map((d) => (
            <li key={d.id}>
              {new Date(d.at).toLocaleString()} — {d.title} ({addr(d.listingId)})
              <button aria-label={`Remove ${d.title}`} onClick={() => (d.kind === 'showing' ? onRemoveShowing(d.id) : onRemoveStep(d.id))}>Remove</button>
            </li>
          ))}
        </ul>
      )}

      <h3>Checklists</h3>
      {steps.length === 0 ? <p className="empty">No checklist items yet.</p> : (
        <ul>
          {steps.map((s) => (
            <li key={s.id}>
              <label>
                <input type="checkbox" checked={s.done} onChange={() => onSaveStep({ ...s, done: !s.done })} />
                {s.title} ({addr(s.listingId)})
              </label>
              <button aria-label={`Remove ${s.title}`} onClick={() => onRemoveStep(s.id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}

      <div className="row">
        <button disabled={all.length === 0} onClick={() => downloadIcs(toIcs(all))}>Export calendar (.ics)</button>
      </div>
    </section>
  );
}
