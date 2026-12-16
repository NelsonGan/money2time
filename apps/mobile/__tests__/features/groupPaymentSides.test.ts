import { groupPaymentSides } from '~/features/albums/lib/groupPaymentSides';
import type { GroupRecording } from '~/features/albums/lib/groupRecordings';
import type { AlbumSettlement } from '~/types';

// Where a shared album's payment reached the user's accounts, as its row in
// the Transactions tab names it: read from the user's own entries.

const settlement = (
  id: string,
  expenseId: string | null,
  from: string,
  to: string,
  amount: number,
): AlbumSettlement => ({
  id,
  groupId: 'trip',
  expenseId,
  fromMember: from,
  toMember: to,
  amount,
  currency: 'VND',
  date: '2026-12-15',
  createdBy: 'u-ming',
  createdAt: '2026-12-15T11:59:03.770Z',
  updatedAt: '2026-12-15T11:59:03.770Z',
  deletedAt: null,
});

const recording = (items: AlbumSettlement[]): GroupRecording => ({
  settlementId: items[0].id,
  settlementIds: items.map((item) => item.id),
  from: items[0].fromMember,
  to: items[0].toMember,
  currency: 'VND',
  amount: items.reduce((sum, item) => sum + item.amount, 0),
  date: '2026-12-15',
  createdAt: items[0].createdAt,
});

const currencies: Record<string, string> = { bank: 'MYR', wallet: 'VND' };
const currencyOf = (id: string) => currencies[id] ?? null;

const entries = (list: Record<string, object>) => (id: string) =>
  list[id]
    ? ({ id, deletedAt: null, accountAmount: null, toAmount: null, ...list[id] } as never)
    : undefined;

describe('groupPaymentSides', () => {
  const paid = [
    settlement('rec-1.0', 'banhxeo', 'ming', 'me', 70000),
    settlement('rec-1.1', 'banhmi', 'ming', 'me', 80000),
  ];

  it('names the bank the money went to, and what it came to there', () => {
    const sides = groupPaymentSides(
      [recording(paid)],
      paid,
      'me',
      entries({
        banhxeo: {
          type: 'expense',
          amount: 100000,
          accountId: 'wallet',
          splits: [
            {
              settlementId: 'rec-1.0',
              paybackAccountId: 'bank',
              paidTransactionId: 'banhxeo:t:rec-1.0',
            },
          ],
        },
        banhmi: {
          type: 'expense',
          amount: 160000,
          accountId: 'wallet',
          splits: [
            {
              settlementId: 'rec-1.1',
              paybackAccountId: 'bank',
              paidTransactionId: 'banhmi:t:rec-1.1',
            },
          ],
        },
        'banhxeo:t:rec-1.0': { type: 'transfer', amount: 70000, toAmount: 11.2, accountId: null },
        'banhmi:t:rec-1.1': { type: 'transfer', amount: 80000, toAmount: 12.8, accountId: null },
      }),
      currencyOf,
    );
    expect(sides.get('rec-1.0')).toEqual({
      direction: 'in',
      accountId: 'bank',
      accountIds: ['bank'],
      unplaced: false,
      converted: { amount: 24, currency: 'MYR' },
    });
  });

  it('in an act that also had the user pay, says what reached the bank: the difference', () => {
    // Ming pays the user 70,000 on the banh xeo; the user's 30,000 for Ming's
    // coffee goes out in the same act, from the same bank.
    const act = [
      settlement('rec-2.0', 'banhxeo', 'ming', 'me', 70000),
      settlement('rec-2.1', 'coffee', 'me', 'ming', 30000),
    ];
    const sides = groupPaymentSides(
      [{ ...recording(act), amount: 40000 }],
      act,
      'me',
      entries({
        banhxeo: {
          type: 'expense',
          amount: 30000,
          accountId: 'wallet',
          splits: [
            {
              settlementId: 'rec-2.0',
              paybackAccountId: 'bank',
              paidTransactionId: 'banhxeo:t:rec-2.0',
            },
          ],
        },
        'banhxeo:t:rec-2.0': { type: 'transfer', amount: 70000, toAmount: 11.2, accountId: null },
        coffee: {
          type: 'expense',
          amount: 30000,
          accountId: 'bank',
          accountAmount: 4.8,
          splits: [{ settlementId: 'rec-2.1', paybackAccountId: 'bank', paidTransactionId: null }],
        },
      }),
      currencyOf,
    );
    expect(sides.get('rec-2.0')).toMatchObject({
      direction: 'in',
      accountId: 'bank',
      converted: { amount: 6.4, currency: 'MYR' },
    });
  });

  it('names no figure when what reached the bank went on no bill', () => {
    // Ming's 70,000 went on no bill (no entry holds it); only the user's
    // 30,000 for the coffee left the bank.
    const act = [
      settlement('rec-3.0', null, 'ming', 'me', 70000),
      settlement('rec-3.1', 'coffee', 'me', 'ming', 30000),
    ];
    const sides = groupPaymentSides(
      [{ ...recording(act), amount: 40000 }],
      act,
      'me',
      entries({
        coffee: {
          type: 'expense',
          amount: 30000,
          accountId: 'bank',
          accountAmount: 4.8,
          splits: [{ settlementId: 'rec-3.1', paybackAccountId: 'bank', paidTransactionId: null }],
        },
      }),
      currencyOf,
    );
    expect(sides.get('rec-3.0')).toMatchObject({
      direction: 'in',
      accountId: 'bank',
      converted: null,
    });
  });

  it('kept on the wallet the bills were paid from: no conversion', () => {
    const sides = groupPaymentSides(
      [recording(paid)],
      paid,
      'me',
      entries({
        banhxeo: {
          type: 'expense',
          amount: 100000,
          accountId: 'wallet',
          splits: [
            { settlementId: 'rec-1.0', paybackAccountId: 'wallet', paidTransactionId: null },
          ],
        },
        banhmi: {
          type: 'expense',
          amount: 160000,
          accountId: 'wallet',
          splits: [{ settlementId: 'rec-1.1', paybackAccountId: null, paidTransactionId: null }],
        },
      }),
      currencyOf,
    );
    expect(sides.get('rec-1.0')).toMatchObject({ accountId: 'wallet', converted: null });
  });

  it('what the user paid that someone else recorded waits on no account', () => {
    const sent = [settlement('s1', 'dinner', 'me', 'ming', 50000)];
    const sides = groupPaymentSides(
      [recording(sent)],
      sent,
      'me',
      entries({
        dinner: {
          type: 'expense',
          amount: 50000,
          accountId: null,
          splits: [{ settlementId: 's1', paybackAccountId: null, paidTransactionId: null }],
        },
      }),
      currencyOf,
    );
    expect(sides.get('s1')).toMatchObject({
      direction: 'out',
      accountId: null,
      accountIds: [],
      unplaced: true,
    });
  });

  it('leaves out money paid back for a bill on no account: none of theirs holds it', () => {
    const back = [settlement('b1', 'dinner', 'ming', 'me', 50000)];
    const sides = groupPaymentSides(
      [recording(back)],
      back,
      'me',
      entries({
        dinner: {
          type: 'expense',
          amount: 50000,
          accountId: null,
          splits: [{ settlementId: 'b1', paybackAccountId: 'bank', paidTransactionId: null }],
        },
      }),
      currencyOf,
    );
    expect(sides.size).toBe(0);
  });

  it('shows no converted figure when the bill holds no amount in its account', () => {
    const sides = groupPaymentSides(
      [recording([paid[0]])],
      [paid[0]],
      'me',
      entries({
        banhxeo: {
          type: 'expense',
          amount: 100000,
          accountId: 'bank',
          splits: [{ settlementId: 'rec-1.0', paybackAccountId: 'bank', paidTransactionId: null }],
        },
      }),
      currencyOf,
    );
    expect(sides.get('rec-1.0')).toMatchObject({ accountId: 'bank', converted: null });
  });

  it("leaves out payments between others, and those on no bill of the user's", () => {
    const others = [settlement('o1', 'dinner', 'ming', 'vanessa', 1000)];
    const loose = [settlement('l1', null, 'ming', 'me', 1000)];
    const sides = groupPaymentSides(
      [recording(others), recording(loose)],
      [...others, ...loose],
      'me',
      entries({}),
      currencyOf,
    );
    expect(sides.size).toBe(0);
  });
});
