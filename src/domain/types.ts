export type ListingStatus =
  | 'interested' | 'contacted' | 'showing' | 'toured' | 'applied'
  | 'approved' | 'signed' | 'rejected' | 'withdrawn';


export interface Costs {
  /** Monthly base rent. */
  rent: number;
  /** Recurring monthly fees (e.g. amenity, trash, internet bundle). */
  recurringFees?: number;
  utilities?: number;
  parking?: number;
  pet?: number;
  /** One-time fees (application, admin, deposit non-refundable portion) amortized over the lease term. */
  oneTimeFees?: number;
}

export interface LeaseOffer extends Costs {
  listingId?: string;
  id: string;
  termMonths: number;
  /** Months of free rent granted across the term. */
  freeMonths?: number;
}

export interface Listing extends Costs {
  id: string;
  address: string;
  status: ListingStatus;
  termMonths: number;
  freeMonths?: number;
  notes?: string;
}

export interface Showing { id: string; listingId: string; at: string; notes?: string }

export interface ApplicationStep {
  id: string;
  listingId: string;
  title: string;
  due?: string;
  done: boolean;
}
