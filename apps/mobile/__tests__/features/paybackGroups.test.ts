import {
  buildPaybackRows,
  foldPaybackRows,
  indexPaybacks,
  isPaybackRow,
  type PaybackLink,
  paybackRowId,
  reusePaybackRows,
  samePaybackIndex,
} from '~/features/transactions/lib/paybackGroups';
import type { RateTable, TransactionSplit, TransactionWithRelations } from '~/types';

function split(overrides: Partial<TransactionSplit>): TransactionSplit {
  return {
    id: 's',
    transactionId: 'bill',
    personName: 'Aisha',
    amount: 100,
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
    createdAt: '2026-10-12T00:00:00.000Z',
    updatedAt: '2026-10-12T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

const PAID = '2026-11-07T10:00:00.000Z';
// 1 MYR = 0.2 EUR.
const RATES: RateTable = { base: 'MYR', rates: { MYR: 1, EUR: 0.2 }, asOfDate: '2026-11-01' };

describe('indexPaybacks', () => {
  it('maps each payback to its bill, person, group and settlement batch', () => {
    const index = indexPaybacks(
      [
        {
          id: 'bill',
          note: ' Flight to Tokyo ',
          categoryName: 'Transport',
          albumGroupId: 'trip-1',
          splits: [
            split({
              id: 'a',
              paidAt: PAID,
              paidTransactionId: 'tr-a',
              albumMemberId: 'm-aisha',
              settlementId: 'batch-1.0',
            }),
            split({
              id: 'b',
              personName: 'Ben',
              paidAt: PAID,
              paidTransactionId: 'tr-b',
              settlementId: 'rec-2.1',
            }),
            // Same-account payback: no transfer, so its payback row.
            split({ id: 'c', personName: 'Chloe', paidAt: PAID }),
            // Unpaid.
            split({ id: 'd', personName: 'Daniel' }),
          ],
        } as unknown as TransactionWithRelations,
        {
          id: 'lunch',
          note: null,
          categoryName: 'Food',
          albumGroupId: null,
          splits: [],
        } as unknown as TransactionWithRelations,
      ],
      (groupId) => (groupId === 'trip-1' ? 'Vietnam Trip' : null),
    );
    expect([...index]).toEqual([
      [
        'tr-a',
        {
          billId: 'bill',
          billTitle: 'Flight to Tokyo',
          personName: 'Aisha',
          personKey: 'album-member:m-aisha',
          albumGroupId: 'trip-1',
          albumName: 'Vietnam Trip',
          settlementBatch: 'batch-1',
        },
      ],
      [
        'tr-b',
        {
          billId: 'bill',
          billTitle: 'Flight to Tokyo',
          personName: 'Ben',
          personKey: 'ben',
          albumGroupId: 'trip-1',
          albumName: 'Vietnam Trip',
          settlementBatch: 'rec-2',
        },
      ],
      [
        paybackRowId('c'),
        {
          billId: 'bill',
          billTitle: 'Flight to Tokyo',
          personName: 'Chloe',
          personKey: 'chloe',
          albumGroupId: 'trip-1',
          albumName: 'Vietnam Trip',
          settlementBatch: null,
        },
      ],
    ]);
  });

  it('falls back to the category name for an untitled bill', () => {
    const index = indexPaybacks([
      {
        id: 'bill',
        note: '',
        categoryName: 'Food',
        splits: [split({ paidAt: PAID, paidTransactionId: 'tr' })],
      } as unknown as TransactionWithRelations,
    ]);
    expect(index.get('tr')?.billTitle).toBe('Food');
  });
});

function linkOf(overrides: Partial<PaybackLink> = {}): PaybackLink {
  return {
    billId: 'b',
    billTitle: 'T',
    personName: 'Aisha',
    personKey: 'aisha',
    albumGroupId: null,
    albumName: null,
    settlementBatch: null,
    ...overrides,
  };
}

describe('samePaybackIndex', () => {
  it('compares by content including group and batch metadata', () => {
    const link = linkOf();
    expect(samePaybackIndex(new Map([['x', link]]), new Map([['x', { ...link }]]))).toBe(true);
    expect(
      samePaybackIndex(new Map([['x', link]]), new Map([['x', { ...link, personName: 'B' }]])),
    ).toBe(false);
    expect(
      samePaybackIndex(
        new Map([['x', link]]),
        new Map([['x', { ...link, albumName: 'Vietnam Trip' }]]),
      ),
    ).toBe(false);
    expect(
      samePaybackIndex(
        new Map([['x', link]]),
        new Map([['x', { ...link, settlementBatch: 'b1' }]]),
      ),
    ).toBe(false);
    expect(samePaybackIndex(new Map([['x', link]]), new Map())).toBe(false);
  });
});

describe('foldPaybackRows', () => {
  it('folds the reimbursements of several claims into one account', () => {
    const back = (
      id: string,
      claim: string,
      accountId = 'bank',
      memberId: string | null = null,
    ) => ({
      id,
      accountId,
      memberId,
      reimbursementOfId: claim,
    });
    const fold = (rows: { id: string }[]) =>
      foldPaybackRows(rows, new Map()).map((entry) =>
        entry.kind === 'row' ? entry.transaction.id : entry.transactions.map((tx) => tx.id),
      );
    expect(
      fold([
        { id: 'coffee' },
        back('r1', 'hotel'),
        { id: 'lunch' },
        back('r2', 'taxi'),
        back('r3', 'paper', 'cash'),
        back('r4', 'pens', 'bank', 'aisha'),
      ]),
    ).toEqual(['coffee', ['r1', 'r2'], 'lunch', 'r3', 'r4']);
    // Two parts of one claim are not several claims.
    expect(fold([back('a', 'hotel'), back('b', 'hotel')])).toEqual(['a', 'b']);
  });

  const rows = (...ids: string[]) => ids.map((id) => ({ id }));

  it("folds a single bill's paybacks into one paybacks entry where the first one was", () => {
    const index = new Map<string, PaybackLink>([
      [
        'p1',
        linkOf({ billId: 'flight', billTitle: 'Flight', personName: 'Aisha', personKey: 'aisha' }),
      ],
      [
        'p2',
        linkOf({ billId: 'flight', billTitle: 'Flight', personName: 'Ben', personKey: 'ben' }),
      ],
      [
        'p3',
        linkOf({ billId: 'flight', billTitle: 'Flight', personName: 'Aisha', personKey: 'aisha' }),
      ],
      [
        'q1',
        linkOf({ billId: 'dinner', billTitle: 'Dinner', personName: 'Chloe', personKey: 'chloe' }),
      ],
    ]);
    const entries = foldPaybackRows(rows('coffee', 'p1', 'q1', 'p2', 'lunch', 'p3'), index);
    expect(
      entries.map((entry) =>
        entry.kind === 'row'
          ? entry.transaction.id
          : entry.kind === 'paybacks'
            ? [entry.billId, entry.transactions.map((tx) => tx.id), entry.personNames]
            : [entry.kind],
      ),
    ).toEqual(['coffee', ['flight', ['p1', 'p2', 'p3'], ['Aisha', 'Ben']], 'q1', 'lunch']);
  });

  it('folds group lump-sum settlements per person/batch instead of splitting by bill', () => {
    const index = new Map<string, PaybackLink>([
      [
        'c1',
        linkOf({
          billId: 'food',
          billTitle: 'Food',
          personName: 'chun fei bi',
          personKey: 'album-member:c',
          albumGroupId: 'vn',
          albumName: 'Vietnam Trip',
          settlementBatch: 'batch-c',
        }),
      ],
      [
        'c2',
        linkOf({
          billId: 'wing',
          billTitle: 'Chicken Wing',
          personName: 'chun fei bi',
          personKey: 'album-member:c',
          albumGroupId: 'vn',
          albumName: 'Vietnam Trip',
          settlementBatch: 'batch-c',
        }),
      ],
      [
        'm1',
        linkOf({
          billId: 'wing',
          billTitle: 'Chicken Wing',
          personName: 'Ming Hui',
          personKey: 'album-member:m',
          albumGroupId: 'vn',
          albumName: 'Vietnam Trip',
          settlementBatch: 'batch-m',
        }),
      ],
      [
        'm2',
        linkOf({
          billId: 'taran',
          billTitle: 'Taran',
          personName: 'Ming Hui',
          personKey: 'album-member:m',
          albumGroupId: 'vn',
          albumName: 'Vietnam Trip',
          settlementBatch: 'batch-m',
        }),
      ],
    ]);
    const entries = foldPaybackRows(rows('coffee', 'c1', 'c2', 'm1', 'm2'), index);
    expect(entries).toEqual([
      { kind: 'row', transaction: { id: 'coffee' } },
      {
        kind: 'settlement',
        groupKey: 'batch:batch-c',
        personNames: ['chun fei bi'],
        personKey: 'album-member:c',
        albumGroupId: 'vn',
        albumName: 'Vietnam Trip',
        billCount: 2,
        transactions: [{ id: 'c1' }, { id: 'c2' }],
      },
      {
        kind: 'settlement',
        groupKey: 'batch:batch-m',
        personNames: ['Ming Hui'],
        personKey: 'album-member:m',
        albumGroupId: 'vn',
        albumName: 'Vietnam Trip',
        billCount: 2,
        transactions: [{ id: 'm1' }, { id: 'm2' }],
      },
    ]);
  });

  it('folds one settlement paid along several members’ bills into one card', () => {
    const leg = (billId: string, person: string): PaybackLink =>
      linkOf({
        billId,
        personName: person,
        personKey: `album-member:${person}`,
        albumGroupId: 'vn',
        albumName: 'Vietnam Trip',
        settlementBatch: 'act',
      });
    const index = new Map<string, PaybackLink>([
      ['a1', leg('pho', 'Aisha')],
      ['b1', leg('hotel', 'Ben')],
      ['c1', leg('hotel', 'Chloe')],
      ['a2', leg('grab', 'Aisha')],
    ]);
    expect(foldPaybackRows(rows('a1', 'b1', 'coffee', 'c1', 'a2'), index)).toEqual([
      {
        kind: 'settlement',
        groupKey: 'batch:act',
        personNames: ['Aisha', 'Ben', 'Chloe'],
        personKey: null,
        albumGroupId: 'vn',
        albumName: 'Vietnam Trip',
        billCount: 3,
        transactions: [{ id: 'a1' }, { id: 'b1' }, { id: 'c1' }, { id: 'a2' }],
      },
      { kind: 'row', transaction: { id: 'coffee' } },
    ]);
  });

  it('keeps distinct multi-bill settlement batches from the same person separate', () => {
    const index = new Map<string, PaybackLink>([
      [
        'v1',
        linkOf({
          billId: 'b1',
          personName: 'Aisha',
          personKey: 'album-member:a',
          albumGroupId: 'vn',
          albumName: 'Vietnam Trip',
          settlementBatch: 'vnd',
        }),
      ],
      [
        'v2',
        linkOf({
          billId: 'b2',
          personName: 'Aisha',
          personKey: 'album-member:a',
          albumGroupId: 'vn',
          albumName: 'Vietnam Trip',
          settlementBatch: 'vnd',
        }),
      ],
      [
        'r1',
        linkOf({
          billId: 'b3',
          personName: 'Aisha',
          personKey: 'album-member:a',
          albumGroupId: 'vn',
          albumName: 'Vietnam Trip',
          settlementBatch: 'myr',
        }),
      ],
      [
        'r2',
        linkOf({
          billId: 'b4',
          personName: 'Aisha',
          personKey: 'album-member:a',
          albumGroupId: 'vn',
          albumName: 'Vietnam Trip',
          settlementBatch: 'myr',
        }),
      ],
    ]);
    const entries = foldPaybackRows(rows('v1', 'v2', 'r1', 'r2'), index);
    expect(
      entries.map((entry) =>
        entry.kind === 'settlement' ? entry.transactions.map((t) => t.id) : null,
      ),
    ).toEqual([
      ['v1', 'v2'],
      ['r1', 'r2'],
    ]);
  });

  it('folds unbatched multi-bill paybacks from the same person into one settlement', () => {
    const index = new Map<string, PaybackLink>([
      ['a1', linkOf({ billId: 'lunch', personName: 'Aisha', personKey: 'aisha' })],
      ['a2', linkOf({ billId: 'grab', personName: 'Aisha', personKey: 'aisha' })],
      ['u1', linkOf({ billId: 'b1', personName: null, personKey: null })],
      ['u2', linkOf({ billId: 'b2', personName: null, personKey: null })],
    ]);
    const entries = foldPaybackRows(rows('a1', 'u1', 'a2', 'u2'), index);
    expect(entries.map((entry) => entry.kind)).toEqual(['settlement', 'row', 'row']);
    if (entries[0]?.kind === 'settlement') {
      expect(entries[0].billCount).toBe(2);
      expect(entries[0].transactions.map((t) => t.id)).toEqual(['a1', 'a2']);
    }
  });

  it('leaves a lone payback and other rows as they are', () => {
    const index = new Map<string, PaybackLink>([
      [
        'q1',
        linkOf({ billId: 'dinner', billTitle: 'Dinner', personName: 'Chloe', personKey: 'chloe' }),
      ],
    ]);
    expect(foldPaybackRows(rows('q1', 'coffee'), index).map((entry) => entry.kind)).toEqual([
      'row',
      'row',
    ]);
  });
});

function bill(overrides: Partial<TransactionWithRelations>): TransactionWithRelations {
  return {
    id: 'bill',
    type: 'expense',
    amount: 70,
    currency: 'MYR',
    accountAmount: null,
    accountId: 'maybank',
    accountName: 'Maybank',
    note: 'Dinner',
    categoryName: 'Food',
    createdBy: null,
    memberId: 'member-1',
    albumGroupId: null,
    date: '2026-11-01',
    updatedAt: '2026-11-01T00:00:00.000Z',
    splits: [],
    ...overrides,
  } as unknown as TransactionWithRelations;
}

describe('buildPaybackRows', () => {
  const currencyOf = (id: string) => ({ maybank: 'MYR', wise: 'EUR' })[id];

  it('shows each payback that wrote no transfer, on the day it was paid', () => {
    const rows = buildPaybackRows(
      [
        bill({
          splits: [
            split({ id: 'same', amount: 30, paidAt: PAID, paybackAccountId: 'maybank' }),
            split({ id: 'moved', paidAt: PAID, paidTransactionId: 'tr' }),
            split({ id: 'owed', personName: 'Ben' }),
            split({ id: 'me', isSelf: true, paidAt: PAID }),
          ],
        }),
      ],
      currencyOf,
      RATES,
    );
    expect(rows).toHaveLength(1);
    const [row] = rows;
    expect(row).toMatchObject({
      id: paybackRowId('same'),
      type: 'transfer',
      amount: 30,
      currency: 'MYR',
      date: PAID,
      fromAccountId: 'maybank',
      toAccountId: 'maybank',
      fromAccountName: 'Maybank',
      accountId: null,
      note: 'Aisha: Dinner',
      countsAsExpense: false,
      memberId: 'member-1',
      reportingAmount: null,
    });
    expect(isPaybackRow(row!)).toBe(true);
    expect(isPaybackRow({ id: 'tr' })).toBe(false);
  });

  it('shows nothing for a bill a friend paid once the user has paid them back', () => {
    // The payer's row is paid, but it is the user paying, not a payback to them.
    const friendPaid = [
      bill({
        amount: 30,
        splits: [
          split({ id: 'me', isSelf: true, amount: 30 }),
          split({
            id: 'payer',
            amount: 0,
            isPayer: true,
            shareAmount: 30,
            paidAt: PAID,
            paybackAccountId: 'maybank',
          }),
        ],
      }),
    ];
    expect(buildPaybackRows(friendPaid, currencyOf, RATES)).toEqual([]);
    expect(indexPaybacks(friendPaid).size).toBe(0);
  });

  it('leaves a part the user paid a friend back as the plain expense it is', () => {
    const partPaid = [
      bill({
        amount: 20,
        splits: [
          split({ id: 'me', isSelf: true, amount: 20 }),
          split({ id: 'payer', amount: 0, isPayer: true, shareAmount: 30 }),
          split({
            id: 'part',
            amount: 0,
            shareAmount: 10,
            partOfSplitId: 'payer',
            paidAt: PAID,
            paidTransactionId: 'tx-part',
            paybackAccountId: 'maybank',
          }),
        ],
      }),
    ];
    expect(indexPaybacks(partPaid).size).toBe(0);
    expect(buildPaybackRows(partPaid, currencyOf, RATES)).toEqual([]);
  });

  it("shows a bill with no account's paybacks, named as a payback transfer would be", () => {
    const [row] = buildPaybackRows(
      [bill({ accountId: null, accountName: null, note: null, splits: [split({ paidAt: PAID })] })],
      currencyOf,
      RATES,
    );
    expect(row).toMatchObject({ fromAccountId: null, toAccountId: null, note: 'Aisha' });
  });

  it("shows a foreign bill's payback in the account's currency, at the bill's rate", () => {
    const foreign = bill({
      accountId: 'wise',
      currency: 'MYR',
      amount: 70,
      accountAmount: 14,
      splits: [split({ amount: 30, paidAt: PAID })],
    });
    expect(buildPaybackRows([foreign], currencyOf, RATES)[0]).toMatchObject({
      amount: 6,
      currency: 'EUR',
    });
    // Paid back to 0, there is no rate left on the bill: today's rate.
    expect(
      buildPaybackRows([{ ...foreign, amount: 0, accountAmount: 0 }], currencyOf, RATES)[0],
    ).toMatchObject({ amount: 6, currency: 'EUR' });
    // Unless the account is in the reporting currency: then the bill's frozen
    // rate, so the rows do not move with today's rates.
    expect(
      buildPaybackRows(
        [
          {
            ...foreign,
            amount: 0,
            accountAmount: 0,
            reportingCurrency: 'EUR',
            reportingAmount: 0,
            fxRate: 0.25,
          },
        ],
        currencyOf,
        RATES,
      )[0],
    ).toMatchObject({ amount: 7.5, currency: 'EUR' });
    // No account snapshot: the balance counts the bill at face value, so the
    // payback is the share in the account's currency, as a payback transfer.
    expect(
      buildPaybackRows([{ ...foreign, accountAmount: null }], currencyOf, RATES)[0],
    ).toMatchObject({ amount: 30, currency: 'EUR' });
  });

  it('lists them newest first', () => {
    const rows = buildPaybackRows(
      [
        bill({
          splits: [
            split({ id: 'old', paidAt: '2026-11-01T09:00:00.000Z' }),
            split({ id: 'new', paidAt: '2026-11-08T09:00:00.000Z' }),
          ],
        }),
      ],
      currencyOf,
      RATES,
    );
    expect(rows.map((row) => row.id)).toEqual([paybackRowId('new'), paybackRowId('old')]);
  });
});

describe('reusePaybackRows', () => {
  const currencyOf = () => 'MYR';
  const build = (overrides: Partial<TransactionSplit> = {}) =>
    buildPaybackRows(
      [bill({ splits: [split({ paidAt: PAID, ...overrides })] })],
      currencyOf,
      RATES,
    );

  it('keeps the previous rows while nothing they show changed', () => {
    const previous = build();
    expect(reusePaybackRows(previous, build())).toBe(previous);
  });

  it('moves the row with whichever of the bill and the split changed last', () => {
    const paid = split({ paidAt: PAID, updatedAt: '2026-11-07T10:00:00.000Z' });
    const renamed = bill({ note: 'Supper', updatedAt: '2026-11-08T09:00:00.000Z', splits: [paid] });
    const [row] = buildPaybackRows([renamed], currencyOf, RATES);
    expect(row).toMatchObject({ note: 'Aisha: Supper', updatedAt: '2026-11-08T09:00:00.000Z' });
  });

  it('rebuilds when a row changed or went', () => {
    const previous = build();
    const renamed = reusePaybackRows(previous, build({ personName: 'Ben' }));
    expect(renamed).not.toBe(previous);
    expect(renamed[0]?.note).toBe('Ben: Dinner');
    expect(reusePaybackRows(previous, [])).toEqual([]);
  });
});
