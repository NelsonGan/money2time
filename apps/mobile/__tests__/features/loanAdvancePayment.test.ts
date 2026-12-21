import { loanAdvanceCover, overdueSince } from '~/features/loans/lib/loanMath';

/**
 * A Malaysian semi-flexi home loan, from a real statement (Jul to Dec 2025):
 * drawn down on 9 Jul, instalment RM2,876 on the 1st, and every repayment
 * credited as an advance payment ("Cr Advance Pymt"). On each 1st the bank pays
 * the instalment out of that advance ("Dr Advance Pymt"), so the borrower is
 * never in arrears while it lasts.
 */
const loan = {
  id: 'house',
  loanPaymentDay: 1,
  loanStartDate: '2025-07-01',
  createdAt: '2025-07-09T10:00:00.000Z',
  loanMonthlyPayment: 2876,
};

const advance = (date: string, amount: number) => ({
  type: 'transfer' as const,
  amount,
  date: `${date}T00:00:00.000Z`,
  fromAccountId: 'bank',
  toAccountId: 'house',
});

const STATEMENT = [
  advance('2025-07-24', 5000),
  advance('2025-07-25', 5000),
  advance('2025-07-26', 5000),
  advance('2025-07-27', 5000),
  advance('2025-07-28', 20000),
  advance('2025-08-10', 3500),
  advance('2025-08-25', 3500),
  advance('2025-09-25', 3500),
  advance('2025-10-26', 3500),
  advance('2025-11-05', 3500),
  advance('2025-11-25', 3500),
  advance('2025-12-10', 400),
  advance('2025-12-26', 3500),
];

describe('loanAdvanceCover', () => {
  it('takes each instalment out of the advance, as the statement does', () => {
    // RM64,900 paid in, five instalments (Aug to Dec) taken out.
    const cover = loanAdvanceCover(loan, STATEMENT, new Date(2025, 11, 31, 12));
    expect(cover?.advance).toBe(64900 - 5 * 2876);
    // RM50,520 covers 17 more instalments: Jan 2026 to May 2027.
    expect(cover?.paidUpTo).toBe('2027-05-01');
  });

  it('reaches no date when the next instalment is not covered', () => {
    const cover = loanAdvanceCover(
      loan,
      [advance('2025-07-28', 2876), advance('2025-08-25', 1000)],
      new Date(2025, 7, 30, 12),
    );
    expect(cover?.advance).toBe(1000);
    expect(cover?.paidUpTo).toBeNull();
  });

  it('counts what reached the loan on a cross-currency repayment', () => {
    const fromSingapore = { ...advance('2025-07-28', 1000), toAmount: 3300 };
    const cover = loanAdvanceCover(loan, [fromSingapore], new Date(2025, 7, 2, 12));
    expect(cover?.advance).toBeCloseTo(3300 - 2876, 2);
  });

  it('ignores repayments from before the first cycle it watches', () => {
    // Added on 9 Jul: a payment before that is already in the opening balance.
    const cover = loanAdvanceCover(loan, [advance('2025-07-01', 10000)], new Date(2025, 7, 2, 12));
    expect(cover?.advance).toBe(-2876);
  });

  it('leaves out repayments dated after today', () => {
    // A transfer scheduled for December has not reached the bank in August.
    const cover = loanAdvanceCover(
      { ...loan, loanMonthlyPayment: 1000 },
      [advance('2025-12-01', 12000)],
      new Date(2025, 7, 2, 12),
    );
    expect(cover?.advance).toBe(-1000);
    expect(cover?.paidUpTo).toBeNull();
  });

  it('charges every instalment of a loan decades old', () => {
    // First due January 1980, evaluated in December 2026: 564 instalments,
    // more than the longest term the form takes.
    const old = {
      id: 'house',
      loanPaymentDay: 1,
      loanStartDate: '1979-12-01',
      createdAt: null,
      loanMonthlyPayment: 100,
    };
    const cover = loanAdvanceCover(old, [advance('1979-12-26', 48100)], new Date(2026, 11, 21));
    expect(cover?.advance).toBe(48100 - 564 * 100);
    expect(cover?.paidUpTo).toBeNull();
  });

  it('gives up on dates it cannot read instead of hanging', () => {
    const broken = { ...loan, createdAt: 'not a date', loanStartDate: 'also not' };
    expect(loanAdvanceCover(broken, STATEMENT, new Date(2026, 2, 3))).toBeNull();
    expect(overdueSince(broken, STATEMENT, new Date(2026, 2, 3, 12))).toBe('2026-03-01');
    // Without the day it was added, counting starts at the first cycle's grace
    // window (25 Jul), so the 24 Jul payment is left out.
    const halfBroken = { ...loan, createdAt: 'not a date' };
    expect(loanAdvanceCover(halfBroken, STATEMENT, new Date(2025, 11, 31, 12))?.advance).toBe(
      64900 - 5000 - 5 * 2876,
    );
  });

  it('has nothing to say without an instalment', () => {
    expect(
      loanAdvanceCover({ ...loan, loanMonthlyPayment: null }, STATEMENT, new Date(2025, 11, 31)),
    ).toBeNull();
  });
});

describe('overdueSince with an advance payment', () => {
  it('is not overdue while the advance pays the instalment', () => {
    // Nothing paid since 26 Dec, so the 1 Mar cycle has no repayment in its
    // window. The bank still takes it from the advance.
    expect(overdueSince(loan, STATEMENT, new Date(2026, 2, 3, 12))).toBeNull();
  });

  it('is overdue again once the advance has run out', () => {
    // One RM5,000 lump sum covers the 1 Aug instalment and most of 1 Sep's,
    // so by 1 Sep it no longer pays a whole one.
    const lump = [advance('2025-07-28', 5000)];
    expect(overdueSince(loan, lump, new Date(2025, 7, 20, 12))).toBeNull();
    expect(overdueSince(loan, lump, new Date(2025, 8, 3, 12))).toBe('2025-09-01');
  });

  it('still flags a missed cycle on a loan with no instalment recorded', () => {
    expect(
      overdueSince({ ...loan, loanMonthlyPayment: null }, STATEMENT, new Date(2026, 2, 3, 12)),
    ).toBe('2026-03-01');
  });
});
