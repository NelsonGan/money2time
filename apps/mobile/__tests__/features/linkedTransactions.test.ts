import { linkedTransactions } from '~/features/transactions/lib/linkedTransactions';
import { indexTransferFees } from '~/features/transactions/lib/transferFee';
import type { TransactionWithRelations } from '~/types';

function row(id: string, fields: Partial<TransactionWithRelations> = {}) {
  return { id, type: 'expense', extraReceiptUris: [], ...fields } as TransactionWithRelations;
}

it('keeps all applicable links, including offline duplicate fees in display order', () => {
  const bill = row('bill', {
    splits: [{ id: 's' }] as TransactionWithRelations['splits'],
    receiptUri: 'photo',
    reimbursementTransactionId: 'refund',
  });
  const refund = row('refund', { type: 'income', reimbursementOfId: bill.id });
  const first = row('new', { feeOfId: 'transfer', extraReceiptUris: ['another'] });
  const second = row('old', { feeOfId: 'transfer' });
  const linked = linkedTransactions([
    row('plain', { splits: [] }),
    bill,
    refund,
    first,
    second,
    row('gone', { feeOfId: 'transfer', deletedAt: '2026-03-19' }),
    row('wrongType', { feeOfId: 'transfer', type: 'income' }),
  ]);
  expect(linked).toEqual({
    bills: [bill],
    reimbursements: [bill, refund],
    fees: [first, second],
    receipts: [bill, first],
  });
  expect(indexTransferFees(linked.fees).get('transfer')).toBe(first);
});
