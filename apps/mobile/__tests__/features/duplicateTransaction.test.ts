import {
  buildDuplicateInput,
  canDuplicateTransaction,
  planDuplicates,
  selectDuplicableTransactions,
} from '~/features/transactions/lib/duplicateTransaction';
import { buildTransferFeeIndex } from '~/features/transactions/lib/transferFee';
import type { TransactionWithRelations } from '~/types';

function makeTransaction(
  overrides: Partial<TransactionWithRelations> = {},
): TransactionWithRelations {
  return {
    id: 'tx-1',
    type: 'expense',
    amount: 42.5,
    currency: 'EUR',
    reportingCurrency: 'MYR',
    reportingAmount: 210,
    fxRate: 4.94,
    toAmount: null,
    accountAmount: 208,
    date: new Date(2026, 2, 14).toISOString(),
    accountId: 'acc-1',
    fromAccountId: null,
    toAccountId: null,
    categoryId: 'cat-1',
    note: 'Lunch',
    details: 'With the design team',
    receiptUri: 'receipts/9f3c.jpg',
    extraReceiptUris: ['receipts/2nd.jpg', 'receipts/3rd.pdf'],
    recurrencePattern: 'none',
    recurrenceInterval: 1,
    recurrenceEndDate: null,
    recurrenceParentId: null,
    sentiment: 'happy',
    reimbursable: true,
    reimbursedAt: '2026-03-20T00:00:00.000Z',
    reimbursementAccountId: 'acc-2',
    reimbursementTransactionId: 'tx-refund',
    reimbursementOfId: null,
    countsAsExpense: false,
    tags: [],
    createdAt: '2026-03-14T00:00:00.000Z',
    updatedAt: '2026-03-14T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  } as TransactionWithRelations;
}

describe('canDuplicateTransaction', () => {
  it('refuses a balance adjustment', () => {
    expect(canDuplicateTransaction({ type: 'balance_adjustment' })).toBe(false);
  });

  it('accepts every other type', () => {
    expect(canDuplicateTransaction({ type: 'expense' })).toBe(true);
    expect(canDuplicateTransaction({ type: 'income' })).toBe(true);
    expect(canDuplicateTransaction({ type: 'transfer' })).toBe(true);
  });
});

describe('selectDuplicableTransactions', () => {
  const rows = [
    makeTransaction({ id: 'a' }),
    makeTransaction({ id: 'b', type: 'balance_adjustment' }),
    makeTransaction({ id: 'c', type: 'transfer' }),
  ];

  it('keeps the selected duplicable rows in list order', () => {
    expect(selectDuplicableTransactions(rows, ['c', 'a']).map((t) => t.id)).toEqual(['a', 'c']);
  });

  it('drops balance adjustments from the selection', () => {
    expect(selectDuplicableTransactions(rows, ['a', 'b']).map((t) => t.id)).toEqual(['a']);
  });

  it('returns nothing for an empty selection', () => {
    expect(selectDuplicableTransactions(rows, [])).toEqual([]);
  });
});

describe('buildDuplicateInput', () => {
  it('copies the transaction onto the chosen date', () => {
    const input = buildDuplicateInput(makeTransaction(), '2026-04-01');
    expect(input).toEqual({
      type: 'expense',
      amount: 42.5,
      currency: 'EUR',
      toAmount: null,
      date: '2026-04-01',
      accountId: 'acc-1',
      fromAccountId: null,
      toAccountId: null,
      categoryId: 'cat-1',
      note: 'Lunch',
      details: 'With the design team',
      sentiment: 'happy',
      reimbursable: true,
      countsAsExpense: false,
      memberId: null,
    });
  });

  it('keeps whose entry it is in a shared ledger, but not who added it', () => {
    const input = buildDuplicateInput(
      { ...makeTransaction(), createdBy: 'user-ana', memberId: 'user-mei' },
      '2026-04-01',
    );
    expect(input.memberId).toBe('user-mei');
    expect(input.createdBy).toBeUndefined();
  });

  it('keeps the place of a tagged entry, and adds none to an untagged one', () => {
    const place = {
      latitude: 3.1589569,
      longitude: 101.7137273,
      placeName: 'Starbucks',
      placeAddress: '151, Jalan Ampang',
      placeId: 'I88BAA55D81E8BF1',
      placeCategory: 'Cafe',
    };
    expect(buildDuplicateInput(makeTransaction(place), '2026-04-01')).toMatchObject(place);
    expect('latitude' in buildDuplicateInput(makeTransaction(), '2026-04-01')).toBe(false);
  });

  it('keeps the tags of a tagged entry, and adds none to an untagged one', () => {
    expect(
      buildDuplicateInput(makeTransaction({ tags: ['japan2026', 'work'] }), '2026-04-01').tags,
    ).toEqual(['japan2026', 'work']);
    expect('tags' in buildDuplicateInput(makeTransaction(), '2026-04-01')).toBe(false);
  });

  it('leaves the FX snapshot to be retaken at write time', () => {
    const input = buildDuplicateInput(makeTransaction(), '2026-04-01');
    expect(input.reportingCurrency).toBeUndefined();
    expect(input.reportingAmount).toBeUndefined();
    expect(input.fxRate).toBeUndefined();
    expect(input.accountAmount).toBeUndefined();
  });

  it('carries neither the receipt nor the reimbursement settlement', () => {
    const input = buildDuplicateInput(makeTransaction(), '2026-04-01');
    expect(input.receiptUri).toBeUndefined();
    expect(input.extraReceiptUris).toBeUndefined();
    expect(input.reimbursedAt).toBeUndefined();
    expect(input.reimbursementAccountId).toBeUndefined();
    expect(input.reimbursementTransactionId).toBeUndefined();
    expect(input.reimbursementOfId).toBeUndefined();
  });

  it("keeps a transfer's two accounts and its credited amount", () => {
    const input = buildDuplicateInput(
      makeTransaction({
        type: 'transfer',
        accountId: null,
        fromAccountId: 'acc-1',
        toAccountId: 'acc-2',
        toAmount: 190,
        countsAsExpense: true,
      }),
      '2026-04-01',
    );
    expect(input.fromAccountId).toBe('acc-1');
    expect(input.toAccountId).toBe('acc-2');
    expect(input.toAmount).toBe(190);
    expect(input.countsAsExpense).toBe(true);
  });
});

describe('planDuplicates', () => {
  const transfer = makeTransaction({
    id: 'tr',
    type: 'transfer',
    accountId: null,
    fromAccountId: 'card',
    toAccountId: 'wallet',
    categoryId: null,
  });
  const fee = makeTransaction({
    id: 'fee',
    type: 'expense',
    amount: 2,
    currency: 'MYR',
    // A fee is written in its account's currency, so it has no account amount.
    accountAmount: null,
    accountId: 'wallet',
    categoryId: 'bank-fees',
    feeOfId: 'tr',
  });
  const plain = makeTransaction({ id: 'plain' });
  const index = buildTransferFeeIndex([transfer, fee, plain]);

  it("copies a transfer's fee with it", () => {
    expect(planDuplicates([transfer, plain], index)).toEqual([
      { transaction: transfer, transferFee: { amount: 2, side: 'to', categoryId: 'bank-fees' } },
      { transaction: plain, transferFee: null },
    ]);
  });

  it('does not copy a fee twice when its transfer is copied too', () => {
    expect(planDuplicates([fee, transfer], index).map((plan) => plan.transaction.id)).toEqual([
      'tr',
    ]);
  });

  it('copies a fee picked alone as a plain expense', () => {
    expect(planDuplicates([fee], index)).toEqual([{ transaction: fee, transferFee: null }]);
    expect(buildDuplicateInput(fee, '2026-03-15')).not.toHaveProperty('feeOfId');
  });
});
