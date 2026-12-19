import type { TransactionWithRelations } from '~/types';

import { isTransferFee } from './transferFee';

/**
 * Find rows used by payback and fee lists, editors and deletion cascades in
 * one pass. Keep ledger order and every fee, even when two offline phones
 * created fees for one transfer. Only the first is displayed, both follow a
 * deletion. A bill can belong to several lists at once.
 */
export function linkedTransactions(transactions: readonly TransactionWithRelations[]) {
  const bills: TransactionWithRelations[] = [];
  const fees: TransactionWithRelations[] = [];
  const reimbursements: TransactionWithRelations[] = [];
  const receipts: TransactionWithRelations[] = [];
  for (const tx of transactions) {
    if (tx.splits?.length) bills.push(tx);
    if (tx.feeOfId && isTransferFee(tx)) fees.push(tx);
    if (tx.reimbursementOfId || tx.reimbursementTransactionId) reimbursements.push(tx);
    if (tx.receiptUri || tx.extraReceiptUris?.length) receipts.push(tx);
  }
  return { bills, fees, reimbursements, receipts };
}
