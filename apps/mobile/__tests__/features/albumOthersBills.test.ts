import { DEFAULT_ALBUM_CATEGORY_LIST } from '~/features/albums/lib/albumCategories';
import { othersBillRows, withBillAmounts } from '~/features/albums/lib/othersBills';
import type { AlbumExpense } from '~/types';

const bill = (
  id: string,
  paidBy: string,
  entries: Record<string, number>,
  extra: Partial<AlbumExpense> = {},
): AlbumExpense => {
  const shares = Object.entries(entries).map(([memberId, amount]) => ({ memberId, amount }));
  return {
    id,
    groupId: 'g',
    date: '2026-12-08',
    note: null,
    amount: shares.reduce((sum, share) => sum + share.amount, 0),
    currency: 'MYR',
    category: 'food',
    paidBy,
    shares,
    createdBy: null,
    createdAt: '2026-12-08T10:00:00.000Z',
    updatedAt: '2026-12-08T10:00:00.000Z',
    deletedAt: null,
    ...extra,
  };
};

describe('othersBillRows', () => {
  const bills = [
    bill('mine', 'me', { me: 10, dan: 10 }),
    bill('owed', 'dan', { me: 5, dan: 5 }),
    bill('theirs', 'dan', { dan: 30, aisha: 30 }, { note: 'Dinner', category: 'transport' }),
    bill('gone', 'dan', { dan: 4 }, { deletedAt: '2026-12-09' }),
  ];

  it('is a row for each bill the user is not on, and only those', () => {
    const rows = othersBillRows(
      bills,
      new Set(['mine', 'owed']),
      'me',
      'g',
      DEFAULT_ALBUM_CATEGORY_LIST,
    );
    expect(rows.map((row) => row.id)).toEqual(['theirs']);
    const [row] = rows;
    // No money of the user's: the day's total stays their own entries.
    expect(row.amount).toBe(0);
    expect(row.reportingAmount).toBe(0);
    expect(row.accountId).toBeNull();
    expect(row.note).toBe('Dinner');
    expect(row.date).toBe('2026-12-08');
    expect(row.albumGroupId).toBe('g');
    expect(row.albumCategory).toBe('transport');
    expect(row.categoryName).toBeTruthy();
    expect(row.categoryIcon).toBeTruthy();
  });

  it('never repeats a bill the user already has an entry for', () => {
    expect(
      othersBillRows(bills, new Set(['theirs']), 'me', 'g', DEFAULT_ALBUM_CATEGORY_LIST),
    ).toEqual([]);
  });

  it('is nothing before the user is on the list', () => {
    expect(othersBillRows(bills, new Set(), null, 'g', DEFAULT_ALBUM_CATEGORY_LIST)).toEqual([]);
  });
});

describe('withBillAmounts', () => {
  it('gives each row its bill’s whole amount in the main currency, at the given rates', () => {
    const bills = [
      bill('theirs', 'dan', { dan: 30000, aisha: 30000 }, { currency: 'VND' }),
      bill('local', 'dan', { dan: 20, aisha: 20 }),
    ];
    const rows = othersBillRows(bills, new Set(), 'me', 'g', DEFAULT_ALBUM_CATEGORY_LIST);
    const table = { base: 'MYR', rates: { VND: 6000 }, asOfDate: null };
    const [vnd, myr] = withBillAmounts(rows, bills, 'MYR', table);
    expect(vnd.amount).toBe(60000);
    expect(vnd.reportingAmount).toBe(10);
    expect(vnd.fxRate).toBeCloseTo(1 / 6000);
    expect(myr.reportingAmount).toBe(40);
    // The list's own rows stay at 0.
    expect(rows[0].amount).toBe(0);
  });

  it('leaves out a bill in a currency with no rate rather than counting it unconverted', () => {
    const bills = [bill('theirs', 'dan', { dan: 300000, aisha: 300000 }, { currency: 'VND' })];
    const rows = othersBillRows(bills, new Set(), 'me', 'g', DEFAULT_ALBUM_CATEGORY_LIST);
    const table = { base: 'MYR', rates: {}, asOfDate: null };
    expect(withBillAmounts(rows, bills, 'MYR', table)).toEqual([]);
  });
});
