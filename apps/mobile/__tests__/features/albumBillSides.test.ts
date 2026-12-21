import {
  albumBillSides,
  billShareFraction,
  billShareValue,
  billToMain,
  isBillPaymentEntry,
  openByBill,
  openLabel,
} from '~/features/albums/lib/albumBillSides';
import { openShares } from '~/features/albums/lib/groupDebts';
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

  it('says who paid each bill', () => {
    const sideOf = albumBillSides(
      [...bills, bill('taxi', 30, 'gone', { me: 15, gone: 15 })],
      members,
      'me',
    );
    expect(sideOf('drinks')?.payer).toEqual({ name: 'Me', self: true });
    expect(sideOf('lunch')?.payer).toEqual({ name: 'Chun Fei', self: false });
    // A payer no longer among the members: the test I18n gives back the key.
    expect(sideOf('taxi')?.payer).toEqual({ name: 'transactions.settleUp.someone', self: false });
  });

  it('counts payments made on a bill, down to settled', () => {
    const settlements = [payment('lunch', 'me', 'cf', 30), payment('drinks', 'mh', 'me', 60)];
    const open = openByBill(openShares(bills, settlements), bills, 'me');
    const sideOf = albumBillSides(bills, members, 'me', open);
    expect(sideOf('lunch')?.open).toBe(0);
    expect(sideOf('drinks')?.open).toBe(60);
  });

  it('still shows money owed on a bill the user was taken off after paying', () => {
    // The user paid Chun Fei 30 for lunch, then was taken off the bill.
    const edited = bills.map((b) =>
      b.id === 'lunch' ? bill('lunch', 90, 'cf', { cf: 45, mh: 45 }) : b,
    );
    const open = openByBill(openShares(edited, [payment('lunch', 'me', 'cf', 30)]), edited, 'me');
    expect(albumBillSides(edited, members, 'me', open)('lunch')).toMatchObject({
      kind: 'none',
      share: null,
      open: 30,
    });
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
    // The test I18n gives back the key.
    expect(openLabel({ open: 120 })).toBe('albums.bill.lent_line');
    expect(openLabel({ open: -5 })).toBe('albums.bill.owe_line');
    expect(openLabel({ open: 0 })).toBe('albums.bill.settled_line');
    expect(openLabel({ open: null })).toBe('');
  });

  it('tells a payment entry from a bill', () => {
    expect(isBillPaymentEntry('b4:x:e333c45c')).toBe(true);
    expect(isBillPaymentEntry('b4:t:e333c45c')).toBe(true);
    expect(isBillPaymentEntry('b4')).toBe(false);
    expect(isBillPaymentEntry('3f1c2a9e-0b7d-4c1e-9a4b-2d6f8e1c0a55')).toBe(false);
    // A recurring run's bill, and a payment of an act recorded together.
    expect(isBillPaymentEntry('rr:rule1:2026-01-01')).toBe(false);
    expect(isBillPaymentEntry('rr:rule1:2026-01-01:x:e333c45c')).toBe(true);
    expect(isBillPaymentEntry('b4:t:rec-e333c45c.2')).toBe(true);
  });

  it('omits unpriced, uninvolved and zero-amount rows from share subtotals', () => {
    const entry = { amount: 60000, currency: 'VND', reportingCurrency: 'MYR', fxRate: 1 / 6200 };
    expect(billShareFraction(entry, 30000, 'MYR')).toBe(0.5);
    expect(billShareFraction({ ...entry, fxRate: null }, 30000, 'MYR')).toBe(0);
    expect(billShareFraction(entry, 30000, 'USD')).toBe(0);
    expect(billShareFraction(entry, null, 'MYR')).toBe(0);
    expect(billShareFraction({ ...entry, amount: 0 }, 30000, 'MYR')).toBe(0);
  });

  it('keeps the exact saved share even when rescaling a rounded bill changed the last sen', () => {
    const entry = { amount: 60000, reportingAmount: 9.67 };
    expect(billShareValue(entry, 60000, 1 / 6200)).toBe(9.67);
    expect(billShareValue(entry, 31000, 1 / 6200)).toBe(5);
    expect(billShareValue(entry, null, 1 / 6200)).toBe(9.67);
  });

  it("reads a bill in its entry's main currency", () => {
    const entry = { amount: 878000, currency: 'VND', reportingCurrency: 'MYR' };
    // The entry's own rate.
    expect(billToMain({ ...entry, reportingAmount: 140, fxRate: 0.00016 })).toEqual({
      rate: 0.00016,
      currency: 'MYR',
    });
    // Saved with no rate for its currency: it stays in its own.
    expect(billToMain({ ...entry, reportingAmount: 878000, fxRate: null })).toEqual({
      rate: 1,
      currency: 'VND',
    });
    // Already in the main currency.
    expect(
      billToMain({
        amount: 30,
        currency: 'MYR',
        reportingCurrency: 'MYR',
        reportingAmount: 30,
        fxRate: null,
      }),
    ).toEqual({ rate: 1, currency: 'MYR' });
  });
});
