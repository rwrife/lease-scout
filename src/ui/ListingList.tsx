import { money } from './money';
import type { Listing } from '../domain';

export function ListingList({ listings, selectedId, onSelect, onContext }: {
  listings: Listing[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onContext?: (id: string, x: number, y: number) => void;
}) {
  if (listings.length === 0) return <p className="empty">No listings yet. Add the first one.</p>;
  return (
    <ul className="list" aria-label="Listings">
      {listings.map((l) => (
        <li key={l.id}>
          <button
            className={l.id === selectedId ? 'item selected' : 'item'}
            onClick={() => onSelect(l.id)}
            onContextMenu={(e) => { if (onContext) { e.preventDefault(); onContext(l.id, e.clientX, e.clientY); } }}
          >
            <strong>{l.address}</strong>
            <span>{money(l.rent)}/mo · {l.status}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
