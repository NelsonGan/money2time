import type { AlbumGroupPerson } from '~/features/albums/lib/albumPeople';
import {
  albumBreakdownRow,
  breakdownBillRow,
  breakdownMemberOptions,
  countsInAlbumBreakdown,
  groupBillShareEntry,
  memberShare,
  personalBreakdownRow,
} from '~/features/albums/lib/memberShare';
import type { TransactionSplit } from '~/types';

function makeSplit(overrides: Partial<TransactionSplit>): TransactionSplit {
  return {
    id: overrides.id ?? 's1',
    transactionId: 't1',
    personName: 'Aisha',
    amount: 0,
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
    createdAt: '2026-11-05T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

const aisha = { kind: 'person', id: 'p-aisha', name: 'Aisha' } as const;
const ben = { kind: 'person', id: 'p-ben', name: 'Ben' } as const;
const self = { kind: 'self' } as const;

describe('albumBreakdownRow', () => {
  const rates = { base: 'MYR', rates: { MYR: 1, VND: 6000 }, asOfDate: null };

  it('keeps the saved reporting amount when the entry is exactly my share', () => {
    // Saved at last week's rate; the group's share at the album's 6,000.
    const entry = {
      currency: 'VND',
      reportingCurrency: 'MYR',
      amount: 60000,
      reportingAmount: 9.68,
      fxRate: 1 / 6200,
    };
    const bill = groupBillShareEntry(
      {
        amount: 120000,
        shares: [
          { memberId: 'me', amount: 60000 },
          { memberId: 'dan', amount: 60000 },
        ],
      },
      'me',
      (id) => id,
    );
    expect(albumBreakdownRow(entry, bill, self, 'MYR', rates)).toMatchObject({
      amount: 60000,
      reportingAmount: 9.68,
    });
    expect(albumBreakdownRow(entry, bill, null, 'MYR', rates)?.reportingAmount).toBe(20);
    expect(
      albumBreakdownRow(entry, bill, { kind: 'person', id: 'dan', name: 'Dan' }, 'MYR', rates)
        ?.reportingAmount,
    ).toBe(10);
    // A missing quote at save time left a native amount in the reporting field.
    expect(
      albumBreakdownRow(
        { ...entry, fxRate: null, reportingAmount: 60000 },
        bill,
        self,
        'MYR',
        rates,
      )?.reportingAmount,
    ).toBe(10);
    expect(
      albumBreakdownRow({ ...entry, reportingCurrency: 'USD' }, bill, self, 'MYR', rates)
        ?.reportingAmount,
    ).toBe(10);
    // A payer still awaiting repayment has the whole bill in their ledger.
    expect(
      albumBreakdownRow(
        { ...entry, amount: 120000, reportingAmount: 19.36 },
        bill,
        self,
        'MYR',
        rates,
      )?.reportingAmount,
    ).toBe(10);
  });

  it('keeps any other entry’s own rate, at the share of it that is the user’s', () => {
    const entry = {
      currency: 'MYR',
      reportingCurrency: 'MYR',
      amount: 90,
      reportingAmount: 180,
      fxRate: 2,
      splits: [makeSplit({ isSelf: true, amount: 30 }), makeSplit({ amount: 60 })],
    };
    expect(albumBreakdownRow(entry, undefined, self, 'MYR', rates)?.reportingAmount).toBe(60);
    expect(albumBreakdownRow(entry, undefined, null, 'MYR', rates)).toBe(entry);
    expect(
      albumBreakdownRow(
        { ...entry, splits: [makeSplit({ amount: 90 })] },
        undefined,
        self,
        'MYR',
        rates,
      ),
    ).toBeNull();
  });
});

describe('countsInAlbumBreakdown', () => {
  const expense = { id: 't1', type: 'expense', reimbursable: false, reimbursementOfId: null };
  const reimbursable = { ...expense, reimbursable: true };
  const payment = { ...expense, id: 'group1:t:settlement1' };

  it('counts a shared album’s bill even when reimbursable and reimbursements do not count', () => {
    expect(countsInAlbumBreakdown(reimbursable, { isBill: true }, false)).toBe(true);
    expect(countsInAlbumBreakdown(reimbursable, { isBill: false }, false)).toBe(false);
    expect(countsInAlbumBreakdown(reimbursable, null, false)).toBe(false);
    expect(countsInAlbumBreakdown(reimbursable, null, true)).toBe(true);
  });

  it('leaves out the entry a payment on a bill made, only in a shared album', () => {
    expect(countsInAlbumBreakdown(payment, { isBill: false }, true)).toBe(false);
    expect(countsInAlbumBreakdown(payment, null, true)).toBe(true);
  });

  it('counts only spending', () => {
    expect(countsInAlbumBreakdown({ ...expense, type: 'income' }, null, true)).toBe(false);
    expect(countsInAlbumBreakdown({ ...expense, type: 'transfer' }, { isBill: true }, true)).toBe(
      false,
    );
  });
});

it('keeps offline category rows at the chart’s selected share and frozen conversion', () => {
  const entry = {
    amount: 90,
    reportingAmount: 180,
    splits: [makeSplit({ isSelf: true, amount: 30 }), makeSplit({ amount: 60 })],
  };
  expect(personalBreakdownRow(entry, aisha)).toMatchObject({ amount: 60, reportingAmount: 120 });
  expect(personalBreakdownRow(entry, self)).toMatchObject({ amount: 30, reportingAmount: 60 });
  expect(personalBreakdownRow(entry, ben)).toBeNull();
  expect(personalBreakdownRow(entry, null)).toBe(entry);
});

describe('shared Breakdown chart and category rows', () => {
  const bill = {
    amount: 100000,
    shares: [
      { memberId: 'viewer', amount: 33333.33 },
      { memberId: 'payer', amount: 33333.34 },
      { memberId: 'third', amount: 33333.33 },
    ],
  };
  const rates = { base: 'MYR', rates: { MYR: 1, VND: 6270 }, asOfDate: null };
  const payer = { kind: 'person', id: 'payer', name: 'Dan' } as const;
  const entry = {
    currency: 'VND',
    reportingCurrency: 'MYR',
    amount: 33333.33,
    reportingAmount: 5.31,
    fxRate: 1 / 6280,
  };
  const shares = (viewer: string) =>
    groupBillShareEntry(bill, viewer, (id) => (id === 'payer' ? 'Dan' : id));

  it('shows the payer’s extra cent on all phones, regardless of the saved conversion', () => {
    const paid = { ...entry, amount: 100000, reportingAmount: 16, fxRate: 1 / 6250 };
    const outsider = { ...entry, amount: 0, reportingAmount: 0, fxRate: null };
    const expected = { amount: 33333.34, reportingAmount: 5.32 };
    expect(breakdownBillRow(entry, shares('viewer'), payer, 'MYR', rates)).toMatchObject(expected);
    expect(breakdownBillRow(paid, shares('payer'), self, 'MYR', rates)).toMatchObject(expected);
    expect(breakdownBillRow(outsider, shares('other'), payer, 'MYR', rates)).toMatchObject(
      expected,
    );
    expect(breakdownBillRow(outsider, shares('other'), self, 'MYR', rates)).toBeNull();
    expect(entry.amount).toBe(33333.33);
    expect(entry.reportingAmount).toBe(5.31);
  });

  it('keeps self, Everyone and name-only selections distinct', () => {
    const group = shares('viewer');
    expect(breakdownBillRow(entry, group, self, 'MYR', rates)?.amount).toBe(33333.33);
    expect(breakdownBillRow(entry, group, null, 'MYR', rates)).toMatchObject({
      amount: 100000,
      reportingAmount: 15.95,
    });
    expect(breakdownBillRow(entry, group, { ...payer, id: null }, 'MYR', rates)?.amount).toBe(
      33333.34,
    );
  });

  it('adds all parts of the selected share on either phone', () => {
    const parts = {
      amount: 100000,
      shares: [
        { memberId: 'payer', amount: 30000 },
        { memberId: 'payer', amount: 3333.34 },
        { memberId: 'viewer', amount: 66666.66 },
      ],
    };
    const group = (id: string) => groupBillShareEntry(parts, id, (name) => name);
    expect(breakdownBillRow(entry, group('payer'), self, 'MYR', rates)?.amount).toBe(33333.34);
    expect(breakdownBillRow(entry, group('viewer'), payer, 'MYR', rates)?.amount).toBe(33333.34);
  });

  it('rounds an exact half sen up without multiplying by a rounded reciprocal', () => {
    const table = { ...rates, rates: { MYR: 1, VND: 6000 } };
    const group = groupBillShareEntry(
      { amount: 10170, shares: [{ memberId: 'payer', amount: 10170 }] },
      'viewer',
      (id) => id,
    );
    expect(breakdownBillRow(entry, group, payer, 'MYR', table)?.reportingAmount).toBe(1.7);
  });

  it('uses the frozen rate only when the table lacks one and omits an unpriced bill', () => {
    const missing = { ...rates, rates: { MYR: 1 } };
    expect(breakdownBillRow(entry, shares('viewer'), payer, 'MYR', missing)?.fxRate).toBe(
      entry.fxRate,
    );
    expect(
      breakdownBillRow({ ...entry, fxRate: null }, shares('viewer'), payer, 'MYR', missing),
    ).toBeNull();
  });
});

describe('memberShare', () => {
  it('counts an entry that is not split as the user’s own, and nobody else’s', () => {
    const entry = { amount: 42 };
    expect(memberShare(entry, self)).toBe(42);
    expect(memberShare(entry, aisha)).toBe(0);
  });

  it('splits a bill the user paid by its rows', () => {
    const entry = {
      amount: 90,
      splits: [
        makeSplit({ id: 'me', isSelf: true, personName: 'Me', amount: 30 }),
        makeSplit({ id: 'a', albumMemberId: 'p-aisha', amount: 30 }),
        makeSplit({ id: 'b', personName: 'Ben', amount: 30 }),
      ],
    };
    expect(memberShare(entry, self)).toBe(30);
    expect(memberShare(entry, aisha)).toBe(30);
    // Typed on the bill, matched by name.
    expect(memberShare(entry, ben)).toBe(30);
  });

  it('keeps a friend’s part payments in their share', () => {
    const entry = {
      amount: 70,
      splits: [
        makeSplit({ id: 'me', isSelf: true, amount: 30 }),
        makeSplit({ id: 'a', albumMemberId: 'p-aisha', amount: 20 }),
        makeSplit({
          id: 'a-part',
          albumMemberId: 'p-aisha',
          amount: 10,
          partOfSplitId: 'a',
          paidAt: '2026-11-06T00:00:00.000Z',
        }),
      ],
    };
    expect(memberShare(entry, aisha)).toBe(30);
  });

  it('reads shares from shareAmount on a bill a friend paid, leaving out the user’s paybacks', () => {
    const entry = {
      amount: 20,
      splits: [
        makeSplit({ id: 'me', isSelf: true, amount: 20 }),
        makeSplit({ id: 'a', albumMemberId: 'p-aisha', isPayer: true, shareAmount: 30 }),
        makeSplit({
          id: 'a-part',
          albumMemberId: 'p-aisha',
          partOfSplitId: 'a',
          shareAmount: 10,
          paidAt: '2026-11-06T00:00:00.000Z',
        }),
        makeSplit({ id: 'b', albumMemberId: 'p-ben', personName: 'Ben', shareAmount: 30 }),
      ],
    };
    expect(memberShare(entry, self)).toBe(20);
    expect(memberShare(entry, aisha)).toBe(30);
    expect(memberShare(entry, ben)).toBe(30);
  });
});

it('falls back to the expense for the user on a bill a friend paid with no Me row', () => {
  const entry = {
    amount: 25,
    splits: [makeSplit({ id: 'a', albumMemberId: 'p-aisha', isPayer: true, shareAmount: 25 })],
  };
  expect(memberShare(entry, self)).toBe(25);
  // A bill the user paid with no Me row: nothing of it is theirs.
  expect(memberShare({ amount: 50, splits: [makeSplit({ id: 'b', amount: 50 })] }, self)).toBe(0);
});

describe('breakdownMemberOptions', () => {
  const people: AlbumGroupPerson[] = [
    { id: null, name: 'Nelson', isSelf: true, joined: true },
    { id: 'p-aisha', name: 'Aisha', isSelf: false, joined: false },
  ];

  it('is empty while no bill is split', () => {
    expect(breakdownMemberOptions(people, [{ amount: 10 }], 'Nelson')).toEqual([]);
  });

  it('lists the user, the album’s people, then other names on its bills', () => {
    const entries = [
      {
        amount: 90,
        splits: [
          makeSplit({ id: 'me', isSelf: true, amount: 30 }),
          makeSplit({ id: 'a', albumMemberId: 'p-aisha', amount: 30 }),
          makeSplit({ id: 'b', personName: ' Ben ', amount: 30 }),
          makeSplit({ id: 'b2', personName: 'ben', amount: 0 }),
        ],
      },
    ];
    expect(breakdownMemberOptions(people, entries, 'Nelson').map((o) => o.name)).toEqual([
      'Nelson',
      'Aisha',
      'Ben',
    ]);
  });
});
