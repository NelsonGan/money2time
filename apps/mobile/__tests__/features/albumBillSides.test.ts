import { albumBillSides, openByBill, openLine } from '~/features/albums/lib/albumBillSides';
import { openShares } from '~/features/albums/lib/groupDebts';
import { groupNet } from '~/features/albums/lib/groupNet';
import type { AlbumExpense, AlbumMember, AlbumSettlement } from '~/types';

const T = '2026-12-09T00:00:00.000Z';

const bill = (
  id: string,
  amount: number,
  paidBy: string,
  shares: Record<string, number>,
  currency = 'MYR',
): AlbumExpense => ({
  id,
  groupId: 'g',
  date: '2026-12-09',
  note: id,
  amount,
  currency,
  category: 'food',
  paidBy,
  shares: Object.entries(shares).map(([memberId, share]) => ({ memberId, amount: share })),
  createdBy: null,
  createdAt: T,
  updatedAt: T,
  deletedAt: null,
});

const member = (id: string, name: string): AlbumMember => ({
  id,
  groupId: 'g',
  name,
  userId: id,
  sortOrder: 0,
  createdAt: T,
  updatedAt: T,
  deletedAt: null,
});

const payment = (
  expenseId: string,
  fromMember: string,
  toMember: string,
  amount: number,
  currency = 'MYR',
): AlbumSettlement => ({
  id: `${expenseId}.p`,
  groupId: 'g',
  expenseId,
  fromMember,
  toMember,
  amount,
  currency,
  date: '2026-12-10',
  createdBy: null,
  createdAt: T,
  updatedAt: T,
  deletedAt: null,
});

const members = [member('me', 'Me'), member('cf', 'Chun Fei'), member('mh', 'Ming Hui')];

describe('albumBillSides', () => {
  const bills = [
    bill('drinks', 180, 'me', { me: 60, cf: 60, mh: 60 }),
    bill('lunch', 90, 'cf', { me: 30, cf: 30, mh: 30 }),
    bill('coffee', 20, 'cf', { cf: 10, mh: 10 }),
    bill('mine', 12, 'me', { me: 12 }),
  ];

  it('gives the share, the people and what is still owed on each bill', () => {
    const open = openByBill(openShares(bills, []), bills, 'me');
    const sideOf = albumBillSides(bills, members, 'me', open);
    expect(sideOf('drinks')).toMatchObject({ kind: 'lent', share: 60, open: 120, people: 3 });
    expect(sideOf('lunch')).toMatchObject({ kind: 'borrowed', share: 30, open: -30, people: 3 });
    // Not on it: no share, nothing owed.
    expect(sideOf('coffee')).toMatchObject({ kind: 'none', share: null, open: null, people: 2 });
    // The user's alone: their share is the whole bill, nobody owes anything.
    expect(sideOf('mine')).toMatchObject({ kind: 'paid', share: 12, open: null, people: 1 });
    expect(sideOf('elsewhere')).toBeNull();
  });

  it('counts payments made on a bill, down to settled', () => {
    const settlements = [payment('lunch', 'me', 'cf', 30), payment('drinks', 'mh', 'me', 60)];
    const open = openByBill(openShares(bills, settlements), bills, 'me');
    const sideOf = albumBillSides(bills, members, 'me', open);
    expect(sideOf('lunch')?.open).toBe(0);
    expect(sideOf('drinks')?.open).toBe(60);
  });

  it('leaves a payment in another currency to the Balances', () => {
    const open = openByBill(
      openShares(bills, [payment('lunch', 'me', 'cf', 100000, 'VND')]),
      bills,
      'me',
    );
    expect(open.get('lunch')).toBe(-30);
  });

  it('says what is owed in words', () => {
    const sideOf = albumBillSides(bills, members, 'me', new Map([['drinks', 120]]));
    const text = (amount: number) => `RM${amount}`;
    // The test I18n gives back the key.
    expect(openLine(sideOf('drinks')!, text)).toBe('albums.bill.owed_line');
    expect(openLine({ ...sideOf('drinks')!, open: -5 }, text)).toBe('albums.bill.owe_line');
    expect(openLine({ ...sideOf('drinks')!, open: 0 }, text)).toBe('albums.bill.settled_line');
    expect(openLine(sideOf('mine')!, text)).toBe('');
  });
});

describe('groupNet', () => {
  const rates = { base: 'MYR', rates: { MYR: 1, VND: 6000 }, asOfDate: null };

  it('keeps a net in one currency as it is', () => {
    expect(groupNet([{ currency: 'VND', amount: -60000 }], 'MYR', rates)).toEqual({
      amount: -60000,
      currency: 'VND',
      approx: false,
    });
  });

  it('adds several currencies in the main one, marked approximate', () => {
    expect(
      groupNet(
        [
          { currency: 'MYR', amount: 137.7 },
          { currency: 'VND', amount: -60000 },
        ],
        'MYR',
        rates,
      ),
    ).toEqual({ amount: 127.7, currency: 'MYR', approx: true });
  });

  it('never adds a currency it has no rate for', () => {
    expect(
      groupNet(
        [
          { currency: 'MYR', amount: 10 },
          { currency: 'XYZ', amount: 999 },
        ],
        'MYR',
        rates,
      ).amount,
    ).toBe(10);
  });

  it('is even with nothing owed', () => {
    expect(groupNet([], 'MYR', rates)).toEqual({ amount: 0, currency: 'MYR', approx: false });
  });
});
