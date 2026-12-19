import { periodTransactions } from '~/features/insights/lib/periodTransactions';
import type { TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal, timeFromDateLocal, toRange } from '~/utils/formatters';
import { transactionDayRange } from '~/utils/transactionRange';
import { sortTransactions } from '~/utils/transactionSorting';

function row(date: string, fields: Partial<TransactionWithRelations> = {}) {
  return {
    id: date,
    date,
    createdAt: date,
    type: 'expense',
    accountId: 'cash',
    reimbursementOfId: null,
    reimbursable: false,
    ...fields,
  } as TransactionWithRelations;
}

it('includes both whole days even after dragging, across offsets, gaps and empty periods', () => {
  const rows = sortTransactions(
    [
      row('2026-03-06'),
      row('2026-03-08'),
      row('2026-03-08T23:59:59.999'),
      row('2026-03-08T15:10:12.500', { dayOrder: -1 }),
      row('2026-03-09T00:00:00.000'),
      row('2026-03-09T04:30:00Z'),
      row('2026-03-11T01:25:00+09:00'),
      row('2026-03-11T23:59:59.999'),
    ],
    'date_desc',
  );
  for (let from = 5; from <= 13; from++) {
    for (let to = from; to <= 13; to++) {
      const range = toRange(new Date(2026, 2, from), new Date(2026, 2, to));
      const expected = rows.filter((tx) => {
        const time = timeFromDateLocal(tx.date);
        return time >= Date.parse(range.start) && time <= Date.parse(range.end);
      });
      expect(periodTransactions(rows, range, new Set(), true)).toEqual(expected);
      const { start, end } = transactionDayRange(
        rows,
        dayKeyFromIsoLocal(range.start),
        dayKeyFromIsoLocal(range.end),
      );
      expect(rows.slice(start, end)).toEqual(expected);
    }
  }
  expect(transactionDayRange([], '2026-01-01', '2026-01-31')).toEqual({ start: 0, end: 0 });
});

it('applies account filters to the reporting side of transfers and respects reimbursements', () => {
  const day = '2026-10-01';
  const range = toRange(new Date(2026, 9, 1), new Date(2026, 9, 1));
  const from = row(day, { type: 'transfer', fromAccountId: 'bank', toAccountId: 'card' });
  const expense = { ...from, countsAsExpense: true };
  const income = { ...from, countsAsIncome: true };
  const rows = [
    from,
    expense,
    income,
    row(day, { reimbursable: true }),
    row(day, { type: 'income', reimbursementOfId: 'bill' }),
    row(day),
  ];
  expect(
    periodTransactions(rows, range, new Set(), false).map((tx) => [tx.type, tx.accountId]),
  ).toEqual([
    ['expense', 'bank'],
    ['income', 'card'],
    ['expense', 'cash'],
  ]);
  expect(periodTransactions(rows, range, new Set(['bank']), true)).toMatchObject([
    { type: 'expense', accountId: 'bank' },
  ]);
  expect(periodTransactions(rows, range, new Set(['cash']), true)).toEqual(rows.slice(3));
});

it('only reads the requested period and its boundaries on a long history', () => {
  const reader = jest.fn((day: string) => day);
  const rows = Array.from({ length: 10000 }, (_, i) => {
    const day = new Date(Date.UTC(2026, 9, 15 - i)).toISOString().slice(0, 10);
    return Object.defineProperty(row(day), 'date', { get: () => reader(day) });
  });
  const range = toRange(new Date(2020, 0, 1), new Date(2020, 0, 31));
  expect(periodTransactions(rows, range, new Set(), true)).toHaveLength(31);
  expect(reader.mock.calls.length).toBeLessThan(65);
});
