import { money } from './money';
import { allowedTransitions, trueMonthlyCost, type Listing, type ListingStatus } from '../domain';

export function ListingDetail({ listing, onStatus, onEdit, onDelete }: {
  listing: Listing;
  onStatus: (s: ListingStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const next = allowedTransitions(listing.status);
  return (
    <section className="detail" aria-label="Listing detail">
      <h2>{listing.address}</h2>
      <p><span className={`badge ${listing.status}`}>{listing.status}</span></p>
      <dl>
        <dt>Rent</dt><dd>{money(listing.rent)}/mo</dd>
        <dt>Estimated true monthly cost</dt><dd>{money(trueMonthlyCost(listing))}/mo (estimate from your entries)</dd>
        <dt>Lease term</dt><dd>{listing.termMonths} months</dd>
        {listing.notes && (<><dt>Notes</dt><dd>{listing.notes}</dd></>)}
      </dl>
      {next.length > 0 && (
        <div className="row" role="group" aria-label="Move to status">
          {next.map((s) => (<button key={s} onClick={() => onStatus(s)}>Mark {s}</button>))}
        </div>
      )}
      <div className="row">
        <button onClick={onEdit}>Edit</button>
        <button className="danger" onClick={onDelete}>Delete</button>
      </div>
    </section>
  );
}
