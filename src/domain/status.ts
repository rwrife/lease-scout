import type { ListingStatus } from './types';

const TRANSITIONS: Record<ListingStatus, ListingStatus[]> = {
  interested: ['contacted', 'showing', 'withdrawn', 'rejected'],
  contacted: ['showing', 'toured', 'withdrawn', 'rejected'],
  showing: ['toured', 'withdrawn', 'rejected'],
  toured: ['applied', 'withdrawn', 'rejected'],
  applied: ['approved', 'withdrawn', 'rejected'],
  approved: ['signed', 'withdrawn', 'rejected'],
  signed: [],
  rejected: [],
  withdrawn: ['interested'],
};

export function allowedTransitions(from: ListingStatus): ListingStatus[] {
  return [...TRANSITIONS[from]];
}

export function canTransition(from: ListingStatus, to: ListingStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export class InvalidTransitionError extends Error {
  constructor(public from: ListingStatus, public to: ListingStatus) {
    super(`Invalid status transition: ${from} -> ${to}`);
  }
}

export function transition(from: ListingStatus, to: ListingStatus): ListingStatus {
  if (!canTransition(from, to)) throw new InvalidTransitionError(from, to);
  return to;
}
