import type { Costs } from './types';

export interface CostInput extends Costs {
  termMonths: number;
  freeMonths?: number;
}

function nonNegative(name: string, v: number | undefined): number {
  const n = v ?? 0;
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${name} must be a non-negative number`);
  return n;
}

/**
 * Estimated true monthly cost: rent + recurring costs, plus one-time fees amortized over the
 * lease term, minus free-month concessions spread over the term. An estimate from user entries.
 */
export function trueMonthlyCost(input: CostInput): number {
  if (!Number.isInteger(input.termMonths) || input.termMonths <= 0) {
    throw new RangeError('termMonths must be a positive integer');
  }
  const free = nonNegative('freeMonths', input.freeMonths);
  if (free > input.termMonths) throw new RangeError('freeMonths cannot exceed termMonths');
  const rent = nonNegative('rent', input.rent);
  const recurring =
    nonNegative('recurringFees', input.recurringFees) +
    nonNegative('utilities', input.utilities) +
    nonNegative('parking', input.parking) +
    nonNegative('pet', input.pet);
  const oneTime = nonNegative('oneTimeFees', input.oneTimeFees);
  const effectiveRent = (rent * (input.termMonths - free)) / input.termMonths;
  return round2(effectiveRent + recurring + oneTime / input.termMonths);
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
