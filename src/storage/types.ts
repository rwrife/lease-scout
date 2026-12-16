import type { Listing, Showing, ApplicationStep, LeaseOffer } from '../domain';

export const SCHEMA_VERSION = 1;

export interface SearchSettings {
  currentLeaseEnd?: string;
  targetMoveIn?: string;
}

export interface Snapshot {
  schemaVersion: number;
  listings: Listing[];
  showings: Showing[];
  steps: ApplicationStep[];
  offers: LeaseOffer[];
  settings: SearchSettings;
}

export type CollectionName = 'listings' | 'showings' | 'steps' | 'offers';
export type CollectionItem = {
  listings: Listing;
  showings: Showing;
  steps: ApplicationStep;
  offers: LeaseOffer;
};

export interface Repository {
  list<C extends CollectionName>(c: C): Promise<CollectionItem[C][]>;
  get<C extends CollectionName>(c: C, id: string): Promise<CollectionItem[C] | undefined>;
  put<C extends CollectionName>(c: C, item: CollectionItem[C]): Promise<void>;
  remove(c: CollectionName, id: string): Promise<void>;
  getSettings(): Promise<SearchSettings>;
  saveSettings(s: SearchSettings): Promise<void>;
  /** Replace all stored data with the snapshot. */
  replaceAll(s: Snapshot): Promise<void>;
}
