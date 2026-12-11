import {
  groupPaymentRows,
  groupPaymentSettlementId,
  groupRecordings,
  isGroupPaymentRow,
} from '~/features/albums/lib/groupRecordings';
import type { AlbumSettlement } from '~/types';

function row(
  id: string,
  expenseId: string | null,
  from: string,
  to: string,
  amount: number,
  createdAt = '2026-12-11T08:00:00.000Z',
): AlbumSettlement {
  return {
    id,
    groupId: 'bali',
    expenseId,
    fromMember: from,
    toMember: to,
    amount,
    currency: 'MYR',
    date: '2026-12-11',
    createdBy: null,
    createdAt,
    updatedAt: createdAt,
    deletedAt: null,
  };
}

describe('payments recorded between members', () => {
  it('lists each act once with all it paid, newest first, and leaves out the rest', () => {
    const later = '2026-12-11T09:00:00.000Z';
    const list = groupRecordings([
      // Mei owed Ali 20 net (60 one way, 40 back on two bills) and gave 50.
      row('rec-a.0', 'dinner', 'mei', 'ali', 60),
      row('rec-a.1', 'scooter', 'ali', 'mei', 40),
      row('rec-a.2', null, 'mei', 'ali', 30),
      // Record a payment that only paid bills: listed all the same.
      row('rec-e.0', 'villa', 'sam', 'me', 120),
      // A Settle up only on bills: its entries say it.
      row('b.0', 'villa', 'sam', 'me', 120),
      // Paying back money owed on no bill, from a Balances row.
      row('f.0', null, 'ali', 'mei', 30),
      // Deleted.
      { ...row('rec-c.0', null, 'me', 'sam', 5), deletedAt: later },
      // Closing an even group, by the app.
      row('even-1f.0', null, 'ali', 'mei', 10),
      row('rec-d.0', null, 'me', 'sam', 50, later),
    ]);
    expect(list.map((item) => [item.settlementId, item.from, item.to, item.amount])).toEqual([
      ['rec-d.0', 'me', 'sam', 50],
      ['rec-e.0', 'sam', 'me', 120],
      ['rec-a.0', 'mei', 'ali', 50],
      ['f.0', 'ali', 'mei', 30],
    ]);
  });
});

describe('recordings as rows of the Transactions tab', () => {
  it('is a payment between the two members, counted as nobody’s spending, found again by its id', () => {
    const [recording] = groupRecordings([
      row('rec-a.0', 'dinner', 'mei', 'ali', 20),
      row('rec-a.1', null, 'mei', 'ali', 30),
    ]);
    const names: Record<string, string> = { mei: 'Mei', ali: 'Ali' };
    const [item] = groupPaymentRows([recording], (id) => names[id], 'bali', 'Payment');
    expect(item).toMatchObject({
      type: 'transfer',
      amount: 50,
      currency: 'MYR',
      date: '2026-12-11',
      note: 'Payment',
      fromAccountName: 'Mei',
      toAccountName: 'Ali',
      countsAsExpense: false,
      accountId: null,
      albumGroupId: 'bali',
    });
    expect(isGroupPaymentRow(item)).toBe(true);
    expect(isGroupPaymentRow({ id: 'dinner' })).toBe(false);
    expect(groupPaymentSettlementId(item.id)).toBe('rec-a.0');
    expect(groupPaymentSettlementId('dinner')).toBeNull();
  });
});
