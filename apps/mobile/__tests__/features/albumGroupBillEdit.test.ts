import {
  buildUserPaidGroupBillSplits,
  userPaidGroupBillTotal,
} from '~/features/albums/lib/groupBillEdit';
import type { TransactionSplit } from '~/types';

const split = (overrides: Partial<TransactionSplit>): TransactionSplit => ({
  id: 's1',
  transactionId: 'dinner',
  personName: 'Aisha',
  amount: 0,
  isSelf: false,
  paidAt: null,
  paidTransactionId: null,
  paybackAccountId: null,
  sortOrder: 0,
  partOfSplitId: null,
  isPayer: false,
  shareAmount: null,
  memberId: null,
  albumMemberId: null,
  settlementId: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
  deletedAt: null,
  ...overrides,
});

describe('groupBillEdit', () => {
  it('reconstructs whole bill total and unlocks paid shares for user-paid group bills', () => {
    const persisted = [
      split({ id: 'self', isSelf: true, personName: 'Me', amount: 50 }),
      split({
        id: 'ana',
        personName: 'Ana',
        albumMemberId: 'm-ana',
        amount: 30,
        paidAt: null,
      }),
      split({
        id: 'ana-part-1',
        personName: 'Ana',
        albumMemberId: 'm-ana',
        partOfSplitId: 'ana',
        amount: 20,
        paidAt: '2026-12-02T00:00:00Z',
        settlementId: 'st-1',
      }),
    ];

    expect(userPaidGroupBillTotal(persisted, 80)).toBe(100);
    const drafts = buildUserPaidGroupBillSplits(persisted);
    expect(drafts).toHaveLength(2);
    expect(drafts[0]).toMatchObject({ id: 'self', amount: '50.00', isSelf: true });
    expect(drafts[1]).toMatchObject({ id: 'ana', amount: '50.00', isSelf: false });
    expect(drafts[1].paid).toBeUndefined();
  });

  it('reconstructs full total even when a paid-for-others-only bill shrunk local amount to 0', () => {
    const persisted = [
      split({ id: 'self', isSelf: true, personName: 'Me', amount: 0 }),
      split({
        id: 'ana',
        personName: 'Ana',
        albumMemberId: 'm-ana',
        amount: 100,
        paidAt: '2026-12-02T00:00:00Z',
        settlementId: 'st-1',
      }),
    ];

    expect(userPaidGroupBillTotal(persisted, 0)).toBe(100);
    const drafts = buildUserPaidGroupBillSplits(persisted);
    expect(drafts.map((d) => ({ id: d.id, amount: d.amount, paid: d.paid }))).toEqual([
      { id: 'self', amount: '0.00', paid: undefined },
      { id: 'ana', amount: '100.00', paid: undefined },
    ]);
  });
});
