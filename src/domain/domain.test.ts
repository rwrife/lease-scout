import { describe, it, expect } from 'vitest';
import { trueMonthlyCost, canTransition, transition, allowedTransitions, InvalidTransitionError, moveGap } from './index';

describe('trueMonthlyCost', () => {
  it('adds recurring costs to rent', () => {
    expect(trueMonthlyCost({ rent: 2000, utilities: 100, parking: 150, pet: 50, recurringFees: 25, termMonths: 12 })).toBe(2325);
  });
  it('amortizes one-time fees over the term', () => {
    expect(trueMonthlyCost({ rent: 1000, oneTimeFees: 600, termMonths: 12 })).toBe(1050);
    expect(trueMonthlyCost({ rent: 1000, oneTimeFees: 600, termMonths: 6 })).toBe(1100);
  });
  it('spreads free months over the term', () => {
    expect(trueMonthlyCost({ rent: 1200, freeMonths: 1, termMonths: 12 })).toBe(1100);
  });
  it('rounds to cents', () => {
    expect(trueMonthlyCost({ rent: 1000, oneTimeFees: 100, termMonths: 3 })).toBe(1033.33);
  });
  it('rejects invalid input', () => {
    expect(() => trueMonthlyCost({ rent: 1000, termMonths: 0 })).toThrow(RangeError);
    expect(() => trueMonthlyCost({ rent: -1, termMonths: 12 })).toThrow(RangeError);
    expect(() => trueMonthlyCost({ rent: 1000, freeMonths: 13, termMonths: 12 })).toThrow(RangeError);
  });
});

describe('status pipeline', () => {
  it('allows forward moves', () => {
    expect(transition('interested', 'contacted')).toBe('contacted');
    expect(canTransition('applied', 'approved')).toBe(true);
  });
  it('rejects skipping to signed and leaving terminal states', () => {
    expect(canTransition('interested', 'signed')).toBe(false);
    expect(() => transition('signed', 'interested')).toThrow(InvalidTransitionError);
    expect(allowedTransitions('rejected')).toEqual([]);
  });
  it('lets a withdrawn listing be revived', () => {
    expect(canTransition('withdrawn', 'interested')).toBe(true);
  });
});

describe('moveGap', () => {
  it('reports a gap', () => {
    expect(moveGap('2027-01-31', '2027-02-05')).toEqual({ days: 5, kind: 'gap' });
  });
  it('reports an overlap', () => {
    expect(moveGap('2027-02-10', '2027-02-01')).toEqual({ days: -9, kind: 'overlap' });
  });
  it('reports none for same day', () => {
    expect(moveGap('2027-03-01', '2027-03-01').kind).toBe('none');
  });
  it('handles leap years', () => {
    expect(moveGap('2028-02-28', '2028-03-01').days).toBe(2);
  });
  it('rejects bad dates', () => {
    expect(() => moveGap('2027-02-30', '2027-03-01')).toThrow(RangeError);
    expect(() => moveGap('x', '2027-03-01')).toThrow(RangeError);
  });
});
