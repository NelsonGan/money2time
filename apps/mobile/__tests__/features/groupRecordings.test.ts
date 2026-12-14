import {
  groupPaymentRows,
  groupPaymentSettlementId,
  groupRecordings,
  isGroupPaymentRow,
  isGroupPaymentSelf,
} from '~/features/albums/lib/groupRecordings';
import { undonePaymentsRows } from '~/features/albums/lib/groupRows';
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
  it('lists each act once with all it paid, newest first, whoever recorded it and however', () => {
    const later = '2026-12-11T09:00:00.000Z';
    const list = groupRecordings([
      // Mei owed Ali 20 net (60 one way, 40 back on two bills) and gave 50.
      row('rec-a.0', 'dinner', 'mei', 'ali', 60),
      row('rec-a.1', 'scooter', 'ali', 'mei', 40),
      row('rec-a.2', null, 'mei', 'ali', 30),
      // Record a payment that only paid bills.
      row('rec-e.0', 'villa', 'sam', 'me', 120),
      // A Settle up from a Balances row, only on bills.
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
      ['b.0', 'sam', 'me', 120],
    ]);
    expect(list.find((item) => item.settlementId === 'rec-a.0')?.settlementIds).toEqual([
      'rec-a.0',
      'rec-a.1',
      'rec-a.2',
    ]);
  });

  it('reads the payments an older app or a Settle up with a person wrote one by one as the change that wrote them', () => {
    const at = '2026-12-10T02:57:00.000Z';
    const by = (item: AlbumSettlement, createdBy: string) => ({ ...item, createdBy });
    const list = groupRecordings([
      // Vanessa settled with Chun Fei across two bills in one change.
      by(row('u1', 'hotel', 'vanessa', 'chunfei', 15, at), 'vanessa'),
      by(row('u2', 'grab', 'vanessa', 'chunfei', 6.11, at), 'vanessa'),
      // A minute earlier, Vanessa paid Ming Hui on one bill.
      by(row('u3', 'dinner', 'vanessa', 'minghui', 47, '2026-12-10T02:56:00.000Z'), 'vanessa'),
      // Same moment, someone else's change.
      by(row('u4', 'dinner', 'ali', 'minghui', 5, at), 'ali'),
    ]);
    expect(list.map((item) => [item.settlementIds, item.from, item.to, item.amount])).toEqual([
      [['u4'], 'ali', 'minghui', 5],
      [['u1', 'u2'], 'vanessa', 'chunfei', 21.11],
      [['u3'], 'vanessa', 'minghui', 47],
    ]);
  });

  it('lists an act of more than one payer or receiver per pair, and keeps currencies apart', () => {
    const list = groupRecordings([
      row('x.0', 'dinner', 'mei', 'ali', 10),
      row('x.1', 'villa', 'sam', 'me', 20),
      { ...row('y.0', 'dinner', 'mei', 'ali', 10), currency: 'MYR' },
      { ...row('y.1', 'pho', 'mei', 'ali', 100000), currency: 'VND' },
    ]);
    expect(
      list.map((item) => [item.settlementIds, item.from, item.to, item.currency, item.amount]),
    ).toEqual([
      [['y.1'], 'mei', 'ali', 'VND', 100000],
      [['y.0'], 'mei', 'ali', 'MYR', 10],
      [['x.1'], 'sam', 'me', 'MYR', 20],
      [['x.0'], 'mei', 'ali', 'MYR', 10],
    ]);
  });
});

describe('deleting or changing a payment row', () => {
  it('undoes exactly its live payments', () => {
    const rows = [
      row('u1', 'hotel', 'vanessa', 'chunfei', 15),
      row('u2', 'grab', 'vanessa', 'chunfei', 6.11),
      { ...row('u3', 'grab', 'vanessa', 'chunfei', 1), deletedAt: '2026-12-11T09:00:00.000Z' },
      row('u4', 'grab', 'vanessa', 'chunfei', 2),
    ];
    expect(undonePaymentsRows(['u1', 'u2', 'u3'], rows)).toEqual([
      { table: 'album_settlements', row: { id: 'u1', deleted_at: 'undone' } },
      { table: 'album_settlements', row: { id: 'u2', deleted_at: 'undone' } },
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
    const [withSelf] = groupPaymentRows([recording], (id) => names[id], 'bali', 'Payment', 'mei');
    expect(isGroupPaymentSelf(withSelf.fromAccountId)).toBe(true);
    expect(isGroupPaymentSelf(withSelf.toAccountId)).toBe(false);
  });
});
