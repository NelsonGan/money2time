import {
  groupPaymentRows,
  groupPaymentSettlementId,
  isGroupPaymentRow,
  offBillRecordings,
} from '~/features/albums/lib/offBillPayments';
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

describe('recordings with money on no bill', () => {
  it('lists each act once with all it paid, newest first, and leaves out the rest', () => {
    const later = '2026-12-11T09:00:00.000Z';
    const list = offBillRecordings([
      // Mei owed Ali 20 net (60 one way, 40 back on two bills) and gave 50.
      row('a.0', 'dinner', 'mei', 'ali', 60),
      row('a.1', 'scooter', 'ali', 'mei', 40),
      row('a.2', null, 'mei', 'ali', 30),
      // Only on bills: its entry undoes it.
      row('b.0', 'villa', 'sam', 'me', 120),
      // Undone.
      { ...row('c.0', null, 'me', 'sam', 5), deletedAt: later },
      // Closing an even group, by the app.
      row('even-1f.0', null, 'ali', 'mei', 10),
      row('d.0', null, 'me', 'sam', 50, later),
    ]);
    expect(list.map((item) => [item.settlementId, item.from, item.to, item.amount])).toEqual([
      ['d.0', 'me', 'sam', 50],
      ['a.2', 'mei', 'ali', 50],
    ]);
  });
});

describe('recordings as rows of the Transactions tab', () => {
  it('is a payment between the two members, counted as nobody’s spending, found again by its id', () => {
    const [recording] = offBillRecordings([
      row('a.0', 'dinner', 'mei', 'ali', 20),
      row('a.1', null, 'mei', 'ali', 30),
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
    expect(groupPaymentSettlementId(item.id)).toBe('a.1');
    expect(groupPaymentSettlementId('dinner')).toBeNull();
  });
});
