import { getSQLite } from '~/lib/db/client';

/**
 * An investment trade whose transfer no longer moves its money: deleted (on its
 * own, or with the other account), made an expense or income, or pointed at
 * other accounts. The trade is then not paid for from anywhere. Left as it was,
 * it would go on taking cash that never arrived, and the account would show
 * less than nothing. A dividend whose income entry is gone, or is no longer
 * income, stays in the holding's history without one.
 */
export function forgetLostTradeTransfers(now: string): void {
  getSQLite().runSync(
    `UPDATE investment_entries SET cash_amount = NULL, transaction_id = NULL,
       -- Money that had an entry went out: a quantity left on it is not money kept in.
       quantity = CASE WHEN type = 'dividend' THEN 0 ELSE quantity END, updated_at = ?
     WHERE id IN (
       SELECT entry.id FROM investment_entries AS entry
       JOIN investment_holdings AS holding ON holding.id = entry.holding_id
       JOIN transactions AS tx ON tx.id = entry.transaction_id
       WHERE entry.deleted_at IS NULL AND (
         tx.deleted_at IS NOT NULL
         -- A purchase needs the money brought in, a sale needs it taken out.
         OR (entry.cash_amount < 0
           AND (tx.type <> 'transfer' OR tx.to_account_id IS NOT holding.account_id))
         OR (entry.cash_amount > 0
           AND (tx.type <> 'transfer' OR tx.from_account_id IS NOT holding.account_id))
         OR (entry.type = 'dividend' AND tx.type <> 'income')
         -- One that moves no cash was never this trade's.
         OR (entry.type <> 'dividend' AND entry.cash_amount IS NULL)
       )
     )`,
    [now],
  );
}

/** Marks a line made by a transfer to or from an investment, rather than typed there. */
export const TRANSFER_SOURCE = 'transfer';

/**
 * Takes away the lines of transfers that were deleted, or no longer go to or
 * from their investment: the transfer is all they were. Not for one that went
 * with a deleted account, which leaves the money where it was put.
 */
export function dropTransferLines(now: string): void {
  getSQLite().runSync(
    `UPDATE investment_entries SET deleted_at = ?, updated_at = ?
     WHERE id IN (
       SELECT entry.id FROM investment_entries AS entry
       JOIN investment_holdings AS holding ON holding.id = entry.holding_id
       JOIN transactions AS tx ON tx.id = entry.transaction_id
       WHERE entry.deleted_at IS NULL AND entry.source = '${TRANSFER_SOURCE}' AND (
         (tx.deleted_at IS NOT NULL AND NOT EXISTS (
           SELECT 1 FROM accounts AS gone
           WHERE gone.deleted_at IS NOT NULL AND gone.id IN (tx.from_account_id, tx.to_account_id)
         ))
         OR tx.type <> 'transfer'
         OR (entry.type = 'buy' AND tx.to_account_id IS NOT holding.account_id)
         OR (entry.type = 'sell' AND tx.from_account_id IS NOT holding.account_id)
       )
     )`,
    [now, now],
  );
}
