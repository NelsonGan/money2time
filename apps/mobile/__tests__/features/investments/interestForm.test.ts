import {
  draftTerms,
  interestDraft,
  interestErrors,
  newInterest,
  withTerm,
  worthAtMaturity,
} from '~/features/investments/lib/interestForm';

const START = '2026-01-15';

describe('the interest form', () => {
  it('starts from how rates are advertised where the money is', () => {
    expect(newInterest('monthly', 'USD', false).effective).toBe(true);
    expect(newInterest('monthly', 'MYR', false).effective).toBe(false);
  });

  it('pays at the end of a term once one is picked, and by the month without', () => {
    const savings = newInterest('daily', 'MYR', false);
    const fixed = withTerm(savings, 6);
    expect(fixed).toMatchObject({ every: 'maturity', renews: true });
    expect(draftTerms(fixed, START)).toMatchObject({ startDate: START, maturesOn: '2026-07-15' });
    expect(withTerm(fixed, null)).toMatchObject({ every: 'monthly', term: null });
    expect(draftTerms(withTerm(fixed, null), START)).toMatchObject({
      startDate: null,
      maturesOn: null,
      renews: false,
    });
  });

  it('reads saved terms back as they were', () => {
    for (const term of [null, 12, 'date'] as const) {
      const draft = { ...newInterest('daily', 'MYR', false), term, maturesOn: '2026-05-05' };
      const terms = draftTerms(draft, START);
      expect(draftTerms(interestDraft(terms), START)).toEqual(terms);
    }
  });

  it('says what a deposit comes to on the day it matures', () => {
    const fixed = newInterest('maturity', 'MYR', true);
    expect(worthAtMaturity(draftTerms(fixed, START), 3.65, 10_000)).toBe(10_365);
    expect(worthAtMaturity(draftTerms(withTerm(fixed, null), START), 3.65, 10_000)).toBeNull();
  });

  it('refuses a rate that is a slip, a day before it starts and a tax of everything', () => {
    const draft = { ...newInterest('maturity', 'MYR', true), rate: '355', tax: '100' };
    const errors = interestErrors({ ...draft, term: 'date', maturesOn: START }, START, false);
    expect(Object.values(errors).every(Boolean)).toBe(true);
    const fine = interestErrors({ ...draft, rate: '', tax: '' }, START, false);
    expect(Object.values(fine).some(Boolean)).toBe(false);
  });
});
