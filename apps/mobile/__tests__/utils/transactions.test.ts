import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import type { TransactionWithRelations } from '~/types';
import {
  bucketTransactionsByMonth,
  reconcileTransactionRow,
  reconcileTransactionRows,
  reuseUnchangedGroups,
  reuseUnchangedTransactions,
  transactionSearchText,
  transactionsForIds,
  updateTransactionsByDateDesc,
} from '~/utils/transactions';
import { sortTransactions } from '~/utils/transactionSorting';

type FullRow = Required<Omit<TransactionWithRelations, 'splits' | 'splitsSummary'>> &
  Pick<TransactionWithRelations, 'splits' | 'splitsSummary'>;

function makeTx(overrides: Partial<TransactionWithRelations>): FullRow {
  return {
    id: overrides.id ?? 'tx',
    type: overrides.type ?? 'expense',
    amount: overrides.amount ?? 0,
    currency: 'USD',
    dayOrder: null,
    instalmentRuleId: null,
    instalmentNumber: null,
    createdBy: null,
    memberId: null,
    albumGroupId: null,
    albumCategory: null,
    albumCategoryName: null,
    albumCategoryIcon: null,
    latitude: null,
    longitude: null,
    placeName: null,
    placeAddress: null,
    placeId: null,
    placeCategory: null,
    reportingCurrency: overrides.reportingCurrency ?? 'USD',
    reportingAmount: overrides.reportingAmount ?? overrides.amount ?? 0,
    fxRate: overrides.fxRate ?? 1,
    toAmount: overrides.toAmount ?? null,
    accountAmount: overrides.accountAmount ?? null,
    details: overrides.details ?? null,
    receiptUri: overrides.receiptUri ?? null,
    extraReceiptUris: overrides.extraReceiptUris ?? [],
    date: overrides.date ?? '2026-05-13T00:00:00.000Z',
    accountId: overrides.accountId ?? null,
    fromAccountId: overrides.fromAccountId ?? null,
    toAccountId: overrides.toAccountId ?? null,
    categoryId: overrides.categoryId ?? null,
    note: null,
    recurrencePattern: 'none',
    recurrenceInterval: 1,
    recurrenceEndDate: null,
    recurrenceParentId: null,
    sentiment: 'neutral',
    instalmentCount: null,
    accountName: null,
    fromAccountName: null,
    toAccountName: null,
    categoryName: null,
    categoryParentId: null,
    categoryParentName: null,
    categoryIcon: null,
    countsAsIncome: false,
    countsAsExpense: false,
    feeOfId: null,
    ...NO_REIMBURSEMENT,
    createdAt: '2026-05-13T00:00:00.000Z',
    updatedAt: '2026-05-13T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

describe('bucketTransactionsByMonth', () => {
  it('buckets transactions by month key with per-month summaries', () => {
    const txs = [
      makeTx({ id: 'a', type: 'income', amount: 100, date: '2026-05-01T00:00:00.000Z' }),
      makeTx({ id: 'b', type: 'expense', amount: 30, date: '2026-05-15T00:00:00.000Z' }),
      makeTx({ id: 'c', type: 'income', amount: 50, date: '2026-06-02T00:00:00.000Z' }),
    ];
    const { transactionsMap, summaries } = bucketTransactionsByMonth(txs, (t) => t.amount);
    expect(Array.from(transactionsMap.keys()).sort()).toEqual(['2026-05', '2026-06']);
    expect(transactionsMap.get('2026-05')?.length).toBe(2);
    expect(transactionsMap.get('2026-06')?.length).toBe(1);
    expect(summaries.get('2026-05')).toEqual({ count: 2, income: 100, expense: 30 });
    expect(summaries.get('2026-06')).toEqual({ count: 1, income: 50, expense: 0 });
  });

  it('returns empty maps when given no transactions', () => {
    const { transactionsMap, summaries } = bucketTransactionsByMonth([], (t) => t.amount);
    expect(transactionsMap.size).toBe(0);
    expect(summaries.size).toBe(0);
  });

  it('buckets by the financial month when a custom first day is given', () => {
    const txs = [
      makeTx({ id: 'a', type: 'expense', amount: 30, date: '2026-05-24' }),
      makeTx({ id: 'b', type: 'expense', amount: 40, date: '2026-05-25' }),
    ];
    const { transactionsMap } = bucketTransactionsByMonth(txs, (t) => t.amount, 25);
    // May 24 is before the 25th cycle start → April; May 25 → May.
    expect(Array.from(transactionsMap.keys()).sort()).toEqual(['2026-04', '2026-05']);
    expect(transactionsMap.get('2026-04')?.[0]?.id).toBe('a');
    expect(transactionsMap.get('2026-05')?.[0]?.id).toBe('b');
  });
});

describe('reuseUnchangedGroups', () => {
  it('hands back the old array for a group holding the same rows', () => {
    const a = makeTx({ id: 'a' });
    const b = makeTx({ id: 'b' });
    const c = makeTx({ id: 'c' });
    const previous = new Map([
      ['2026-05', [a, b]],
      ['2026-04', [c]],
    ]);
    const next = new Map([
      ['2026-05', [a, b]],
      ['2026-04', [c, makeTx({ id: 'd' })]],
    ]);
    const result = reuseUnchangedGroups(previous, next);
    expect(result.get('2026-05')).toBe(previous.get('2026-05'));
    expect(result.get('2026-04')).not.toBe(previous.get('2026-04'));
    expect(result.get('2026-04')?.map((tx) => tx.id)).toEqual(['c', 'd']);
  });

  it('keeps the new array when a row object changed or the order did', () => {
    const a = makeTx({ id: 'a' });
    const b = makeTx({ id: 'b' });
    const previous = new Map([['2026-05', [a, b]]]);
    expect(reuseUnchangedGroups(previous, new Map([['2026-05', [b, a]]])).get('2026-05')).not.toBe(
      previous.get('2026-05'),
    );
    const edited = { ...a, amount: 5 };
    expect(
      reuseUnchangedGroups(previous, new Map([['2026-05', [edited, b]]])).get('2026-05'),
    ).not.toBe(previous.get('2026-05'));
  });

  it('returns the new map untouched without a previous one', () => {
    const next = new Map([['2026-05', [makeTx({ id: 'a' })]]]);
    expect(reuseUnchangedGroups(null, next)).toBe(next);
  });
});

describe('working with selected transactions', () => {
  const a = makeTx({ id: 'a', date: '2026-05-14' });
  const b = makeTx({ id: 'b', date: '2026-05-13' });
  const c = makeTx({ id: 'c', date: '2026-05-12' });
  const rows = [a, b, c];

  it('keeps ledger order for bulk actions and skips missing ids', () => {
    const selected = transactionsForIds(rows, new Set(['c', 'gone', 'a']));
    expect([...selected.values()]).toEqual([a, c]);
    expect(transactionsForIds(rows, new Set()).size).toBe(0);
  });

  it('matches a full sort for edits, moves, removals and manual ordering', () => {
    const changes = [
      { ...c, amount: 42 },
      { ...b, date: '2026-05-14T12:00:00.000' },
      { ...a, date: '2026-05-13', dayOrder: 5 },
      { ...c, date: '2026-05-13', createdAt: '2026-05-15T11:30:00.000Z' },
      null,
    ];
    for (const first of changes) {
      for (const second of changes) {
        const replace = (tx: TransactionWithRelations) => {
          const next = tx === a ? first : tx === c ? second : tx;
          return next && { ...next, id: tx.id };
        };
        const expected = sortTransactions(
          rows.flatMap((tx) => replace(tx) ?? []),
          'date_desc',
        );
        expect(updateTransactionsByDateDesc(rows, replace)).toEqual(expected);
      }
    }
    expect(updateTransactionsByDateDesc(rows, (tx) => tx)).toBe(rows);
    expect(rows).toEqual([a, b, c]);
  });
});

describe('reuseUnchangedTransactions', () => {
  it('returns the previous list when a reload changed nothing', () => {
    const prev = [makeTx({ id: 'a', amount: 1 }), makeTx({ id: 'b', amount: 2 })];
    const reloaded = prev.map((tx) => ({ ...tx }));
    expect(reuseUnchangedTransactions(prev, reloaded)).toBe(prev);
  });

  it('observes a change to every stored field and relation, even with the same updatedAt', () => {
    const row = makeTx({
      splits: [],
      splitsSummary: { count: 1, paidCount: 0, unpaidAmount: 1, totalOwed: 1, youOwe: false },
    });
    for (const field of Object.keys(row)) {
      const changed = { ...row, [field]: undefined };
      expect(reuseUnchangedTransactions([row], [changed])[0]).toBe(changed);
    }
  });

  it('reuses independently read receipt lists only when all paths and their order match', () => {
    const prev = [makeTx({ id: 'a' }), makeTx({ id: 'b', extraReceiptUris: ['one', 'two'] })];
    const read = (paths: string[]) => [
      makeTx({ id: 'a' }),
      makeTx({ id: 'b', extraReceiptUris: paths }),
    ];
    expect(reuseUnchangedTransactions(prev, read(['one', 'two']))).toBe(prev);
    for (const paths of [['two', 'one'], ['one'], ['one', 'three'], ['one', 'two', 'three']]) {
      const next = read(paths);
      const result = reuseUnchangedTransactions(prev, next);
      expect(result[0]).toBe(prev[0]);
      expect(result[1]).toBe(next[1]);
    }
  });

  it('keeps the old object for every unchanged row and takes the changed ones', () => {
    const prev = [makeTx({ id: 'a', amount: 1 }), makeTx({ id: 'b', amount: 2 })];
    const reloaded = [{ ...prev[0]!, amount: 10 }, { ...prev[1]! }];
    const result = reuseUnchangedTransactions(prev, reloaded);
    expect(result).not.toBe(prev);
    expect(result[0]).toBe(reloaded[0]);
    expect(result[1]).toBe(prev[1]);
  });

  it('treats a reorder, an addition and a removal as changes', () => {
    const a = makeTx({ id: 'a' });
    const b = makeTx({ id: 'b' });
    const reordered = reuseUnchangedTransactions([a, b], [{ ...b }, { ...a }]);
    expect(reordered.map((tx) => tx.id)).toEqual(['b', 'a']);
    expect(reordered[0]).toBe(b);
    expect(reuseUnchangedTransactions([a, b], [{ ...a }]).map((tx) => tx.id)).toEqual(['a']);
    const c = makeTx({ id: 'c' });
    expect(reuseUnchangedTransactions([a], [{ ...a }, c])).toEqual([a, c]);
  });

  it('compares split arrays by content, since a reload always builds new ones', () => {
    const split = {
      id: 's1',
      transactionId: 'a',
      personName: 'Sam',
      amount: 5,
      isSelf: false,
      paybackAccountId: null,
      paidAt: null,
      paidTransactionId: null,
      partOfSplitId: null,
      isPayer: false,
      shareAmount: null,
      memberId: null,
      albumMemberId: null,
      settlementId: null,
      sortOrder: 0,
      createdAt: '2026-05-13T00:00:00.000Z',
      updatedAt: '2026-05-13T00:00:00.000Z',
      deletedAt: null,
    };
    const prev = [makeTx({ id: 'a', splits: [split] })];
    expect(reuseUnchangedTransactions(prev, [{ ...prev[0]!, splits: [{ ...split }] }])).toBe(prev);
    const paid = { ...split, paidAt: '2026-05-14T00:00:00.000Z' };
    expect(reuseUnchangedTransactions(prev, [{ ...prev[0]!, splits: [paid] }])).not.toBe(prev);
  });

  it('adopts the new list outright when there was nothing before', () => {
    const next = [makeTx({ id: 'a' })];
    expect(reuseUnchangedTransactions([], next)).toBe(next);
  });
});

describe('reconcileTransactionRow', () => {
  const optimistic = makeTx({ id: 'new', amount: 12 });
  const other = makeTx({ id: 'old', amount: 3 });

  it('keeps the list when the stored row matches the optimistic one', () => {
    const prev = [optimistic, other];
    expect(reconcileTransactionRow(prev, 'new', { ...optimistic, extraReceiptUris: [] })).toBe(
      prev,
    );
  });

  it('swaps in the stored row when it differs', () => {
    const prev = [optimistic, other];
    const stored = { ...optimistic, categoryName: 'Food' };
    const result = reconcileTransactionRow(prev, 'new', stored);
    expect(result).not.toBe(prev);
    expect(result[0]).toBe(stored);
    expect(result[1]).toBe(other);
  });

  it('moves the row if the stored time differs from the optimistic one', () => {
    const stored = { ...optimistic, date: '2026-05-01' };
    expect(reconcileTransactionRow([optimistic, other], 'new', stored)).toEqual([other, stored]);
  });

  it('drops the optimistic row when the write did not land', () => {
    expect(reconcileTransactionRow([optimistic, other], 'new', null)).toEqual([other]);
  });

  it('puts back a stored row a reload took out before the write landed', () => {
    // Filing a new entry into a shared album reloads the list on the next
    // tick, before the deferred insert: the reload drops the optimistic row.
    const newer = makeTx({ id: 'newer', date: '2026-05-20' });
    const older = makeTx({ id: 'older', date: '2026-05-01' });
    const stored = makeTx({ id: 'new', date: '2026-05-10' });
    expect(reconcileTransactionRow([newer, older], 'new', stored, true)).toEqual([
      newer,
      stored,
      older,
    ]);
  });

  it('keeps out a row deleted before its write landed, with no reload between', () => {
    const prev = [other];
    expect(reconcileTransactionRow(prev, 'new', optimistic)).toBe(prev);
  });

  it('leaves the list alone for a row neither in it nor stored', () => {
    const prev = [other];
    expect(reconcileTransactionRow(prev, 'new', null, true)).toBe(prev);
  });
});

describe('reconcileTransactionRows', () => {
  const newest = makeTx({ id: 'c', date: '2026-05-13', amount: 3 });
  const middle = makeTx({ id: 'b', date: '2026-05-12', amount: 2 });
  const oldest = makeTx({ id: 'a', date: '2026-05-11', amount: 1 });
  const prev = [newest, middle, oldest];

  it('returns the same list when the stored rows match what it holds', () => {
    expect(reconcileTransactionRows(prev, ['b'], [{ ...middle }])).toBe(prev);
    expect(reconcileTransactionRows(prev, [], [])).toBe(prev);
  });

  it('swaps in a stored row that differs and keeps every other object', () => {
    const stored = { ...middle, amount: 20, updatedAt: '2026-05-14T00:00:00.000Z' };
    const result = reconcileTransactionRows(prev, ['b'], [stored]);
    expect(result).not.toBe(prev);
    expect(result.map((tx) => tx.id)).toEqual(['c', 'b', 'a']);
    expect(result[0]).toBe(newest);
    expect(result[1]).toBe(stored);
    expect(result[2]).toBe(oldest);
  });

  it('drops a touched row the database no longer has', () => {
    const result = reconcileTransactionRows(prev, ['b', 'a'], [{ ...oldest }]);
    expect(result).toEqual([newest, oldest]);
    expect(result[1]).toBe(oldest);
  });

  it('moves a row whose stored date differs to its place', () => {
    const stored = { ...oldest, date: '2026-05-14' };
    const result = reconcileTransactionRows(prev, ['a'], [stored]);
    expect(result.map((tx) => tx.id)).toEqual(['a', 'c', 'b']);
  });

  it('adds a stored row the list did not have, in date order', () => {
    const extra = makeTx({ id: 'x', date: '2026-05-12', amount: 9 });
    const result = reconcileTransactionRows(prev, ['x'], [extra]);
    expect(result.map((tx) => tx.id).sort()).toEqual(['a', 'b', 'c', 'x']);
    expect(result.indexOf(extra)).toBeGreaterThan(result.indexOf(newest));
    expect(result.indexOf(extra)).toBeLessThan(result.indexOf(oldest));
  });

  it('leaves rows it was not told about alone, even if a stored copy is passed', () => {
    const stray = { ...newest, amount: 99 };
    expect(reconcileTransactionRows(prev, ['b'], [{ ...middle }, stray])).toBe(prev);
    const result = reconcileTransactionRows(prev, ['b'], [{ ...middle, amount: 20 }, stray]);
    expect(result.filter((tx) => tx.id === 'c')).toEqual([newest]);
  });
});

describe('transactionSearchText', () => {
  it('searches the note alone when there are no details', () => {
    expect(transactionSearchText({ note: 'Coffee', details: null })).toBe('coffee');
    expect(transactionSearchText({ note: null, details: null })).toBe('');
  });

  it('adds the details on their own line, lowercased', () => {
    const text = transactionSearchText({ note: 'Dinner', details: 'With Aisha at Jalan Alor' });
    expect(text).toBe('dinner\nwith aisha at jalan alor');
    expect(text.includes('aisha')).toBe(true);
  });

  it('never matches a query across the note and details seam', () => {
    const text = transactionSearchText({ note: 'Lunch', details: 'box' });
    expect(text.includes('lunchbox')).toBe(false);
  });

  it('finds details on a row with no note', () => {
    expect(transactionSearchText({ note: null, details: 'Parking at KLCC' })).toContain('klcc');
  });
});
