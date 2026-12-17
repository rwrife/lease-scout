import { useState, type FormEvent } from 'react';
import type { Listing } from '../domain';

const num = (v: string) => (v.trim() === '' ? undefined : Number(v));

export function ListingForm({ initial, onSave, onCancel }: {
  initial?: Listing;
  onSave: (l: Listing) => void;
  onCancel: () => void;
}) {
  const [address, setAddress] = useState(initial?.address ?? '');
  const [rent, setRent] = useState(String(initial?.rent ?? ''));
  const [term, setTerm] = useState(String(initial?.termMonths ?? 12));
  const [utilities, setUtilities] = useState(String(initial?.utilities ?? ''));
  const [oneTime, setOneTime] = useState(String(initial?.oneTimeFees ?? ''));
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const valid = address.trim() !== '' && Number(rent) >= 0 && rent !== '' && Number(term) > 0;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    onSave({
      id: initial?.id ?? crypto.randomUUID(),
      status: initial?.status ?? 'interested',
      address: address.trim(),
      rent: Number(rent),
      termMonths: Math.trunc(Number(term)),
      utilities: num(utilities),
      oneTimeFees: num(oneTime),
      notes: notes.trim() || undefined,
    });
  }

  return (
    <form className="form" onSubmit={submit} aria-label={initial ? 'Edit listing' : 'Add listing'}>
      <label>Address<input value={address} onChange={(e) => setAddress(e.target.value)} required /></label>
      <label>Monthly rent<input type="number" min="0" inputMode="decimal" value={rent} onChange={(e) => setRent(e.target.value)} required /></label>
      <label>Lease term (months)<input type="number" min="1" inputMode="numeric" value={term} onChange={(e) => setTerm(e.target.value)} required /></label>
      <label>Utilities per month<input type="number" min="0" inputMode="decimal" value={utilities} onChange={(e) => setUtilities(e.target.value)} /></label>
      <label>One-time fees<input type="number" min="0" inputMode="decimal" value={oneTime} onChange={(e) => setOneTime(e.target.value)} /></label>
      <label>Notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} /></label>
      <div className="row">
        <button type="submit" className="primary" disabled={!valid}>Save</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
