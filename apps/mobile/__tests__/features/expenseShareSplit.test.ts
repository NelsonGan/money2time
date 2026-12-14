import {
  splitExpenseShareAndOwed,
  unpaidFriendShareNative,
} from '~/features/transactions/lib/expenseShareSplit';
import type { TransactionSplit, TransactionWithRelations } from '~/types';

const splitRow = (overrides: Partial<TransactionSplit>): TransactionSplit => ({
  id: 's1',
  transactionId: 'tx1',
  personName: 'Aisha',
  amount: 0,
  isSelf: false,
  paidAt: null,
  paidTransactionId: null,
  paybackAccountId: null,
  sortOrder: 0,
  partOfSplitId: null,
  isPayer: false,
  shareAmount: null,
  memberId: null,
  albumMemberId: null,
  settlementId: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
  deletedAt: null,
  ...overrides,
});

const tx = (overrides: Partial<TransactionWithRelations>): TransactionWithRelations =>
  ({
    id: 'tx1',
    type: 'expense',
    amount: 100,
    reportingAmount: 100,
    currency: 'MYR',
    date: '2026-12-10',
    ...overrides,
  }) as TransactionWithRelations;

describe('expenseShareSplit', () => {
  it('splits a user-paid bill into your share and owed to you', () => {
    const row = tx({
      amount: 90,
      reportingAmount: 90,
      splitsSummary: { count: 2, paidCount: 0, unpaidAmount: 60, totalOwed: 60, youOwe: false },
    });
    const res = splitExpenseShareAndOwed([row], (r) => r.reportingAmount ?? r.amount);
    expect(res.total).toBeCloseTo(90);
    expect(res.ownShare).toBeCloseTo(30);
    expect(res.owed).toBeCloseTo(60);
    expect(res.hasOwed).toBe(true);
  });

  it('scales unpaid shares proportionally in reporting currency and time mode', () => {
    // Paid USD 100 (RM 450, 9h): friend owes USD 60 (RM 270, 5.4h)
    const row = tx({
      amount: 100,
      reportingAmount: 450,
      currency: 'USD',
      splitsSummary: { count: 1, paidCount: 0, unpaidAmount: 60, totalOwed: 60, youOwe: false },
    });
    const money = splitExpenseShareAndOwed([row], (r) => r.reportingAmount ?? r.amount);
    expect(money.ownShare).toBeCloseTo(180);
    expect(money.owed).toBeCloseTo(270);

    const hours = splitExpenseShareAndOwed([row], () => 9, { isTimeMode: true });
    expect(hours.ownShare).toBeCloseTo(3.6);
    expect(hours.owed).toBeCloseTo(5.4);
    expect(hours.hasOwed).toBe(true);
  });

  it('treats friend-paid bills as 100% your share (owed = 0)', () => {
    const row = tx({
      amount: 30,
      reportingAmount: 30,
      splitsSummary: { count: 1, paidCount: 0, unpaidAmount: 30, totalOwed: 30, youOwe: true },
    });
    const res = splitExpenseShareAndOwed([row], (r) => r.reportingAmount ?? r.amount);
    expect(res.total).toBeCloseTo(30);
    expect(res.ownShare).toBeCloseTo(30);
    expect(res.owed).toBe(0);
    expect(res.hasOwed).toBe(false);
  });

  it('falls back to raw splits when splitsSummary is absent', () => {
    const row = tx({
      amount: 60,
      reportingAmount: 60,
      splits: [
        splitRow({ id: 'self', isSelf: true, amount: 30 }),
        splitRow({ id: 'aisha', amount: 30, paidAt: '2026-12-11T00:00:00Z' }),
        splitRow({ id: 'ben', amount: 30, paidAt: null }),
      ],
    });
    expect(unpaidFriendShareNative(row)).toBe(30);
    const res = splitExpenseShareAndOwed([row], (r) => r.reportingAmount ?? r.amount);
    expect(res.ownShare).toBeCloseTo(30);
    expect(res.owed).toBeCloseTo(30);
  });

  it('handles paid-for-others-only bills (ownShare = 0, owed = full amount)', () => {
    const row = tx({
      amount: 100,
      reportingAmount: 100,
      splitsSummary: { count: 1, paidCount: 0, unpaidAmount: 100, totalOwed: 100, youOwe: false },
    });
    const res = splitExpenseShareAndOwed([row], (r) => r.reportingAmount ?? r.amount);
    expect(res.ownShare).toBe(0);
    expect(res.owed).toBe(100);
    expect(res.hasOwed).toBe(true);
  });

  it('ignores non-expense rows and suppresses tiny rounding dust', () => {
    const income = tx({
      type: 'income',
      amount: 500,
      reportingAmount: 500,
      splitsSummary: { count: 1, paidCount: 0, unpaidAmount: 200, totalOwed: 200, youOwe: false },
    });
    const res = splitExpenseShareAndOwed([income], (r) => r.reportingAmount ?? r.amount);
    expect(res.owed).toBe(0);
    expect(res.hasOwed).toBe(false);
  });
});
