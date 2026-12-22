import { getSQLite } from '~/lib/db/client';

/**
 * An investment trade paid for with a transfer that is now deleted (on its own,
 * or with the other account): the money went back, so the trade is no longer
 * paid for from anywhere. Left as it was, it would go on taking cash that never
 * arrived, and the account would show less than nothing.
 */
export function forgetDeletedTradeTransfers(now: string): void {
  getSQLite().runSync(
    `UPDATE investment_entries SET cash_amount = NULL, transaction_id = NULL, updated_at = ?
     WHERE deleted_at IS NULL AND transaction_id IN (
       SELECT id FROM transactions WHERE deleted_at IS NOT NULL
         AND id IN (SELECT transaction_id FROM investment_entries WHERE transaction_id IS NOT NULL)
     )`,
    [now],
  );
}
