import {
  instalmentAfterRateChange,
  instalmentForContract,
  loanRateHistoryIsStale,
  pendingLoanRateChange,
  totalRepayableFor,
} from '~/features/loans/lib/loanMath';

const TODAY = '2026-09-02';

/** A reducing balance loan of 100,000 over 120 months at `rate`, as its row reads. */
function loan(rate: number, extra: Record<string, unknown> = {}) {
  return {
    type: 'loan',
    loanInterestModel: 'reducing' as const,
    loanOriginalPrincipal: 100000,
    loanTermMonths: 120,
    loanTotalRepayable: totalRepayableFor(100000, rate, 120),
    loanInterestRate: rate,
    createdAt: '2026-01-15T03:00:00.000Z',
    ...extra,
  };
}

/** The same contract as the editor would submit it at `rate`. */
function saveAt(rate: number | null, model: 'reducing' | 'flat' = 'reducing') {
  return {
    loanInterestModel: model,
    loanOriginalPrincipal: 100000,
    loanTermMonths: 120,
    loanTotalRepayable: rate == null ? null : totalRepayableFor(100000, rate, 120),
    loanInterestRate: rate,
  };
}

describe('pendingLoanRateChange', () => {
  it('asks when the rate moves on a loan with interest behind it', () => {
    const decision = pendingLoanRateChange(loan(4.2), saveAt(4.7), TODAY)!;
    expect(decision.previousRatePercent).toBeCloseTo(4.2, 2);
    expect(decision.nextRatePercent).toBeCloseTo(4.7, 2);
    // The old rate is pinned from the anchor, the new one from today.
    expect(decision.changes.map((c) => c.from)).toEqual(['2026-01-15', TODAY]);
    expect(decision.changes[0]!.annualRatePercent).toBeCloseTo(4.2, 2);
    expect(decision.changes[1]!.annualRatePercent).toBeCloseTo(4.7, 2);
  });

  it('says nothing when the rate is unchanged', () => {
    expect(pendingLoanRateChange(loan(4.2), saveAt(4.2), TODAY)).toBeNull();
  });

  it('says nothing on a loan set up today, where both answers are the same', () => {
    expect(
      pendingLoanRateChange(loan(4.2, { createdAt: `${TODAY}T08:00:00.000Z` }), saveAt(4.7), TODAY),
    ).toBeNull();
  });

  it('prefers the recorded anchor over the creation day', () => {
    const decision = pendingLoanRateChange(
      loan(4.2, { loanLedgerAnchorDate: '2025-12-20' }),
      saveAt(4.7),
      TODAY,
    )!;
    expect(decision.changes[0]!.from).toBe('2025-12-20');
  });

  it('never asks on a flat contract, whose rate is fixed at signing', () => {
    expect(
      pendingLoanRateChange(loan(4.2, { loanInterestModel: 'flat' }), saveAt(4.7), TODAY),
    ).toBeNull();
    expect(pendingLoanRateChange(loan(4.2), saveAt(4.7, 'flat'), TODAY)).toBeNull();
    expect(pendingLoanRateChange(loan(4.2, { type: 'credit' }), saveAt(4.7), TODAY)).toBeNull();
  });

  it('treats a loan going interest-free as a rate change to zero', () => {
    // Left unasked, the old history would go on charging a rate the field no
    // longer shows.
    const decision = pendingLoanRateChange(loan(4.2), saveAt(0), TODAY)!;
    expect(decision.nextRatePercent).toBe(0);
    expect(decision.changes[1]).toEqual({ from: TODAY, annualRatePercent: 0 });
    const emptied = pendingLoanRateChange(loan(4.2), saveAt(null), TODAY)!;
    expect(emptied.nextRatePercent).toBe(0);
  });

  it('treats an interest-free loan gaining a rate as a change from zero', () => {
    const decision = pendingLoanRateChange(loan(0), saveAt(3.5), TODAY)!;
    expect(decision.previousRatePercent).toBe(0);
    expect(decision.changes[0]).toEqual({ from: '2026-01-15', annualRatePercent: 0 });
  });

  it('appends to a history the loan already has', () => {
    const decision = pendingLoanRateChange(
      loan(4.7, {
        loanRateChanges: [
          { from: '2026-01-15', annualRatePercent: 4.2 },
          { from: '2026-06-01', annualRatePercent: 4.7 },
        ],
      }),
      saveAt(5.1),
      TODAY,
    )!;
    expect(decision.changes.map((c) => c.from)).toEqual(['2026-01-15', '2026-06-01', TODAY]);
  });

  it('replaces a change recorded earlier today rather than stacking two', () => {
    const decision = pendingLoanRateChange(
      loan(4.7, {
        loanRateChanges: [
          { from: '2026-01-15', annualRatePercent: 4.2 },
          { from: TODAY, annualRatePercent: 4.7 },
        ],
      }),
      saveAt(5.1),
      TODAY,
    )!;
    expect(decision.changes).toHaveLength(2);
    expect(decision.changes[1]!.annualRatePercent).toBeCloseTo(5.1, 2);
  });
});

describe('loanRateHistoryIsStale', () => {
  const withHistory = { loanRateChanges: [{ from: '2026-01-15', annualRatePercent: 4.2 }] };

  it('is stale once the loan is saved as anything but reducing balance', () => {
    expect(loanRateHistoryIsStale(withHistory, 'flat')).toBe(true);
    expect(loanRateHistoryIsStale(withHistory, 'reducing')).toBe(false);
  });

  it('is nothing to clear when there is no history', () => {
    expect(loanRateHistoryIsStale({ loanRateChanges: null }, 'flat')).toBe(false);
  });
});

describe('pendingLoanRateChange on a rest day', () => {
  // Anchored on the 1st: every 1st is a rest, charging the month that ends on it.
  const restLoan = (extra: Record<string, unknown> = {}) =>
    loan(4.2, { loanLedgerAnchorDate: '2026-01-01', ...extra });

  it('starts the new rate the day after, so the month just ended stays at the old one', () => {
    const decision = pendingLoanRateChange(restLoan(), saveAt(4.7), '2026-09-01')!;
    expect(decision.effectiveFrom).toBe('2026-09-02');
    expect(decision.changes.map((c) => c.from)).toEqual(['2026-01-01', '2026-09-02']);
  });

  it('starts it the same day on any other day', () => {
    expect(pendingLoanRateChange(restLoan(), saveAt(4.7), '2026-09-02')!.effectiveFrom).toBe(
      '2026-09-02',
    );
  });

  it('replaces a change made earlier the same rest day, still waiting for tomorrow', () => {
    const decision = pendingLoanRateChange(
      restLoan({
        loanInterestRate: 4.7,
        loanTotalRepayable: totalRepayableFor(100000, 4.7, 120),
        loanRateChanges: [
          { from: '2026-01-01', annualRatePercent: 4.2 },
          { from: '2026-09-02', annualRatePercent: 4.7 },
        ],
      }),
      saveAt(5.1),
      '2026-09-01',
    )!;
    expect(decision.changes.map((c) => c.from)).toEqual(['2026-01-01', '2026-09-02']);
    expect(decision.changes[1]!.annualRatePercent).toBeCloseTo(5.1, 2);
  });
});

describe('instalmentAfterRateChange', () => {
  // 500,000 over 420 months at 4.2% from 1 Dec 2021: 60 paid by mid December 2026.
  const oldInstalment = instalmentForContract(500000, 4.2, 420)!;
  const base = {
    balance: 465065.9,
    annualRatePercent: 4.7,
    termMonths: 420,
    startDate: '2021-12-01' as string | null,
    effectiveFrom: '2026-12-16',
    previousInstalment: oldInstalment,
    previousRatePercent: 4.2,
    todayIso: '2026-12-16',
  };

  it('re-solves on what is owed over the instalments left, as the bank does', () => {
    const next = instalmentAfterRateChange(base)!;
    expect(next.instalmentsLeft).toBe(360);
    expect(next.instalment).toBeCloseTo(2412.01, 1);
    // Not what the rate field alone works out, which prices the whole loan at
    // 4.7% from the first instalment on the amount first borrowed.
    expect(instalmentForContract(500000, 4.7, 420)).toBeCloseTo(2428.59, 2);
  });

  it('keeps the instalment where it was when the rate does not move', () => {
    const same = instalmentAfterRateChange({ ...base, annualRatePercent: 4.2 })!;
    expect(Math.abs(same.instalment - oldInstalment)).toBeLessThanOrEqual(0.02);
  });

  it('splits the balance evenly when the loan goes interest-free', () => {
    const free = instalmentAfterRateChange({ ...base, annualRatePercent: 0 })!;
    expect(free.instalment).toBeCloseTo(465065.9 / 360, 2);
  });

  it('leaves an instalment due and unpaid to be paid at its old amount', () => {
    // 1 Jan 2027, its instalment not paid yet: the balance carries it.
    const day = { ...base, effectiveFrom: '2027-01-02', todayIso: '2027-01-01' };
    const unpaid = instalmentAfterRateChange({
      ...day,
      balance: 466693.68,
      unpaidDueDate: '2027-01-01',
    })!;
    const paid = instalmentAfterRateChange({ ...day, balance: 464419.43 })!;
    expect(unpaid.instalmentsLeft).toBe(359);
    expect(unpaid.instalment).toBeCloseTo(paid.instalment, 1);
    // Only an instalment the old rate covers: one due on or after the day the
    // new rate starts is the new rate's to price.
    expect(
      instalmentAfterRateChange({ ...base, unpaidDueDate: '2026-12-16' })!.instalment,
    ).toBeCloseTo(2412.01, 1);
  });

  it('trusts neither signal alone', () => {
    // No repayment recorded this cycle, but the balance is already past it (a
    // borrower who keeps the balance up to date by hand): nothing is owed.
    const byHand = instalmentAfterRateChange({ ...base, unpaidDueDate: '2026-12-01' })!;
    expect(byHand.instalment).toBeCloseTo(2412.01, 1);
    // The balance well above the schedule but the cycle paid (an instalment
    // set below the schedule): nothing is owed either.
    const below = instalmentAfterRateChange({ ...base, balance: 470000 })!;
    expect(below.instalment).toBeCloseTo((2412.01 * 470000) / 465065.9, 0);
  });

  it('works without the old instalment, reading every balance as up to date', () => {
    const next = instalmentAfterRateChange({ ...base, previousInstalment: null })!;
    expect(next.instalment).toBeCloseTo(2412.01, 1);
  });

  it('has nothing to re-solve without a balance, a term or a month left', () => {
    expect(instalmentAfterRateChange({ ...base, balance: 0 })).toBeNull();
    expect(instalmentAfterRateChange({ ...base, balance: -5 })).toBeNull();
    expect(instalmentAfterRateChange({ ...base, termMonths: null })).toBeNull();
    expect(instalmentAfterRateChange({ ...base, termMonths: 0 })).toBeNull();
    expect(
      instalmentAfterRateChange({ ...base, todayIso: '2062-01-01', effectiveFrom: '2062-01-01' }),
    ).toBeNull();
  });

  it('without a start date, counts the months left off the balance as the loan card does', () => {
    // A loan saved without a start date opens with today in the field;
    // re-solving from that would spread the balance over the whole term again.
    for (const startDate of [null, '2026-12-16', '2027-03-01']) {
      const next = instalmentAfterRateChange({ ...base, startDate })!;
      expect(next.instalmentsLeft).toBe(360);
      expect(next.instalment).toBeCloseTo(2412.01, 1);
    }
    // And with no old instalment to count from either, there is nothing to go on.
    expect(
      instalmentAfterRateChange({ ...base, startDate: null, previousInstalment: null }),
    ).toBeNull();
  });
});
