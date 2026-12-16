import {
  computeLoanProgress,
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

/**
 * A 500,000 house loan over 35 years at 4.2%, taken out on 1 December 2021 and
 * paid to the letter for five years, when the bank moves its rate to 4.7%.
 */
const HOUSE = { principal: 500000, termMonths: 420, startDate: '2021-12-01' };
const RATE_MOVE_DAY = '2026-12-16';

/** What the lender's own walk leaves owing after `paid` level instalments. */
function owedAfter(paid: number, annualRatePercent: number, instalment: number): number {
  let balance = HOUSE.principal;
  for (let k = 0; k < paid; k += 1) {
    balance += Math.round(balance * (annualRatePercent / 1200) * 100) / 100;
    balance -= instalment;
  }
  return Math.round(balance * 100) / 100;
}

describe('instalmentAfterRateChange', () => {
  const oldInstalment = instalmentForContract(HOUSE.principal, 4.2, HOUSE.termMonths)!;
  const owed = owedAfter(60, 4.2, oldInstalment);

  it('re-solves on what is owed now over the instalments left, as the bank does', () => {
    const next = instalmentAfterRateChange({
      balance: owed,
      annualRatePercent: 4.7,
      termMonths: HOUSE.termMonths,
      startDate: HOUSE.startDate,
      todayIso: RATE_MOVE_DAY,
    })!;
    expect(next.instalmentsLeft).toBe(360);
    expect(next.instalment).toBeCloseTo(2412.01, 1);
    // Not what the rate field alone works out, which prices the whole loan at
    // 4.7% from the first instalment on the amount first borrowed.
    expect(instalmentForContract(HOUSE.principal, 4.7, HOUSE.termMonths)).toBeCloseTo(2428.59, 2);
  });

  it('keeps the instalment where it was when the rate does not move', () => {
    const same = instalmentAfterRateChange({
      balance: owed,
      annualRatePercent: 4.2,
      termMonths: HOUSE.termMonths,
      startDate: HOUSE.startDate,
      todayIso: RATE_MOVE_DAY,
    })!;
    expect(Math.abs(same.instalment - oldInstalment)).toBeLessThanOrEqual(0.02);
  });

  it('has nothing to re-solve without a balance, a term, a start date or a month left', () => {
    const base = {
      balance: owed,
      annualRatePercent: 4.7,
      termMonths: HOUSE.termMonths,
      startDate: HOUSE.startDate as string | null,
      todayIso: RATE_MOVE_DAY,
    };
    expect(instalmentAfterRateChange({ ...base, balance: 0 })).toBeNull();
    expect(instalmentAfterRateChange({ ...base, termMonths: null })).toBeNull();
    expect(instalmentAfterRateChange({ ...base, startDate: null })).toBeNull();
    expect(instalmentAfterRateChange({ ...base, todayIso: '2061-12-02' })).toBeNull();
  });
});

describe('computeLoanProgress after a rate change partway through', () => {
  const oldInstalment = instalmentForContract(HOUSE.principal, 4.2, HOUSE.termMonths)!;
  const owed = owedAfter(60, 4.2, oldInstalment);
  const newInstalment = instalmentAfterRateChange({
    balance: owed,
    annualRatePercent: 4.7,
    termMonths: HOUSE.termMonths,
    startDate: HOUSE.startDate,
    todayIso: RATE_MOVE_DAY,
  })!.instalment;
  const rateChanges = [
    { from: HOUSE.startDate, annualRatePercent: 4.2 },
    { from: RATE_MOVE_DAY, annualRatePercent: 4.7 },
  ];
  const progress = (changes: typeof rateChanges | null) =>
    computeLoanProgress({
      balance: owed,
      originalPrincipal: HOUSE.principal,
      monthlyPayment: newInstalment,
      paymentDay: 1,
      annualRatePercent: 4.7,
      interestModel: 'reducing',
      termMonths: HOUSE.termMonths,
      // What the editor stores: the contract re-priced at the new rate, which
      // is what the rate field reads back off.
      totalRepayable: totalRepayableFor(HOUSE.principal, 4.7, HOUSE.termMonths),
      startDate: HOUSE.startDate,
      rateChanges: changes,
      todayIso: RATE_MOVE_DAY,
    });

  it('still ends the loan on its final instalment', () => {
    const after = progress(rateChanges);
    expect(after.paymentsRemaining).toBe(360);
    expect(after.instalmentsPaid).toBe(60);
    expect(after.projectedPayoffDate).toBe('2056-12-01');
  });

  it('reports nothing saved for a borrower who paid to the letter', () => {
    expect(progress(rateChanges).interestSaved).toBeLessThan(1);
    // Measured against a schedule priced at the new rate from the start, the
    // same borrower would be told they had saved thousands.
    expect(progress(null).interestSaved).toBeGreaterThan(5000);
  });
});
