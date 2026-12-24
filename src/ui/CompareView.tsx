import { money } from './money';
import { useState } from 'react';
import { compareRows, moveGap, MAX_COMPARE, type LeaseOffer, type Listing } from '../domain';
import type { SearchSettings } from '../storage';

export function CompareView({ listings, offers, settings, onSettings, onAddOffer }: {
  listings: Listing[];
  offers: LeaseOffer[];
  settings: SearchSettings;
  onSettings: (s: SearchSettings) => void;
  onAddOffer: (o: LeaseOffer) => void;
}) {
  const [ids, setIds] = useState<string[]>([]);
  const [offerFor, setOfferFor] = useState('');
  const [term, setTerm] = useState('24');
  const [rent, setRent] = useState('');
  const [free, setFree] = useState('0');
  const rows = compareRows(listings, offers, ids);
  const toggle = (id: string) => setIds((cur) => cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < MAX_COMPARE ? [...cur, id] : cur);

  let banner: string | undefined;
  if (settings.currentLeaseEnd && settings.targetMoveIn) {
    try {
      const g = moveGap(settings.currentLeaseEnd, settings.targetMoveIn);
      if (g.kind === 'gap') banner = `Gap: ${g.days} day(s) between your lease ending and move-in with no home.`;
      if (g.kind === 'overlap') banner = `Overlap: you would pay for two places for ${-g.days} day(s).`;
    } catch { banner = 'Check your dates.'; }
  }
  const offerValid = offerFor !== '' && rent !== '' && Number(rent) >= 0 && Number(term) > 0 && Number(free) >= 0 && Number(free) <= Number(term);

  return (
    <section className="compare" aria-label="Compare">
      <h2>Compare</h2>
      <fieldset className="dates">
        <legend>Move dates</legend>
        <label>Current lease ends<input type="date" value={settings.currentLeaseEnd ?? ''} onChange={(e) => onSettings({ ...settings, currentLeaseEnd: e.target.value || undefined })} /></label>
        <label>Target move-in<input type="date" value={settings.targetMoveIn ?? ''} onChange={(e) => onSettings({ ...settings, targetMoveIn: e.target.value || undefined })} /></label>
      </fieldset>
      {banner && <p className="banner" role="status">{banner}</p>}
      {listings.length === 0 ? <p className="empty">Add listings first.</p> : (
        <fieldset>
          <legend>Pick up to {MAX_COMPARE} listings</legend>
          {listings.map((l) => (
            <label key={l.id} className="check"><input type="checkbox" checked={ids.includes(l.id)} onChange={() => toggle(l.id)} /> {l.address}</label>
          ))}
        </fieldset>
      )}
      {rows.length > 0 && (
        <table>
          <caption>Sorted by estimated true monthly cost (estimates from your entries)</caption>
          <thead><tr><th>Listing</th><th>Terms</th><th>Rent</th><th>Est. true monthly</th></tr></thead>
          <tbody>{rows.map((r) => (<tr key={r.key}><td>{r.address}</td><td>{r.label}</td><td>{money(r.rent)}</td><td>{money(r.trueMonthly)}</td></tr>))}</tbody>
        </table>
      )}
      {listings.length > 0 && (
        <form className="form" aria-label="Add lease offer" onSubmit={(e) => {
          e.preventDefault();
          if (!offerValid) return;
          onAddOffer({ id: crypto.randomUUID(), listingId: offerFor, rent: Number(rent), termMonths: Math.trunc(Number(term)), freeMonths: Number(free) || undefined });
          setRent('');
        }}>
          <h3>Add a lease-term offer</h3>
          <label>Listing<select value={offerFor} onChange={(e) => setOfferFor(e.target.value)}><option value="">Choose…</option>{listings.map((l) => <option key={l.id} value={l.id}>{l.address}</option>)}</select></label>
          <label>Term (months)<input type="number" min="1" value={term} onChange={(e) => setTerm(e.target.value)} /></label>
          <label>Offer rent<input type="number" min="0" value={rent} onChange={(e) => setRent(e.target.value)} /></label>
          <label>Free months<input type="number" min="0" value={free} onChange={(e) => setFree(e.target.value)} /></label>
          <button type="submit" disabled={!offerValid}>Add offer</button>
        </form>
      )}
    </section>
  );
}
