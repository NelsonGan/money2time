import {
  type DaySubtotalOptions,
  daySubtotals,
  groupActivityDays,
} from '~/features/transactions/lib/activityDays';
import type { TransactionWithRelations } from '~/types';

function row(fields: Partial<TransactionWithRelations>) {
  return {
    date: '2026-06-23',
    type: 'expense',
    amount: 10,
    reportingAmount: 40,
    accountAmount: 20,
    reimbursable: false,
    reimbursementOfId: null,
    ...fields,
  } as TransactionWithRelations;
}

const money: DaySubtotalOptions = {
  isTimeMode: false,
  reimbursementsCountAsExpense: true,
  getDisplayValueForTransaction: () => 3,
};

it('groups by local day and preserves row order even for nonadjacent matches', () => {
  const a = row({ date: '2026-06-23T15:03:10.001' });
  const b = row({ date: '2026-06-22' });
  const c = row({ date: '2026-06-23' });
  expect(groupActivityDays([a, b, c])).toEqual([
    { kind: 'day', id: 'day-2026-06-23', dayKey: '2026-06-23', transactions: [a, c] },
    { kind: 'day', id: 'day-2026-06-22', dayKey: '2026-06-22', transactions: [b] },
  ]);
});

it('counts each transfer on the correct side and in the displayed currency', () => {
  const transfer = row({
    type: 'transfer',
    fromAccountId: 'A',
    toAccountId: 'B',
    toAmount: 7,
    accountAmount: null,
  });
  const rows = [
    transfer,
    { ...transfer, countsAsIncome: true },
    { ...transfer, countsAsExpense: true },
  ];
  expect(daySubtotals(rows, money)).toMatchObject({ incomeSubtotal: 40, expenseSubtotal: 40 });
  expect(
    daySubtotals(rows, { ...money, subtotalAccountId: 'A', subtotalCurrencyCode: 'USD' }),
  ).toMatchObject({ incomeSubtotal: 0, expenseSubtotal: 10 });
  expect(
    daySubtotals(rows, { ...money, subtotalAccountId: 'B', subtotalCurrencyCode: 'EUR' }),
  ).toMatchObject({ incomeSubtotal: 7, expenseSubtotal: 0 });
});

it('respects reimbursement, time, account and shared album settings', () => {
  const rows = [
    row({ reimbursable: true }),
    row({ type: 'income', reimbursementOfId: 'expense' }),
    row({}),
  ];
  expect(daySubtotals(rows, { ...money, reimbursementsCountAsExpense: false })).toMatchObject({
    incomeSubtotal: 0,
    expenseSubtotal: 40,
  });
  expect(
    daySubtotals(rows, { ...money, subtotalCurrencyCode: 'USD', subtotalShareOf: () => 0.5 }),
  ).toMatchObject({ incomeSubtotal: 10, expenseSubtotal: 20 });
  expect(daySubtotals(rows, { ...money, isTimeMode: true })).toMatchObject({
    incomeSubtotal: 3,
    expenseSubtotal: 6,
  });
  expect(
    daySubtotals(rows, {
      ...money,
      subtotalNet: {
        of: (t) => (t.type === 'income' ? 5 : -4),
        positiveLabel: 'lend',
        negativeLabel: 'owe',
      },
    }),
  ).toEqual({ incomeSubtotal: 0, expenseSubtotal: 0, netSubtotal: -3 });
});
