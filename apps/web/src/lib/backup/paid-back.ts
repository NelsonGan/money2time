import type { TransactionRow } from "./types";

type Row = Pick<TransactionRow, "id" | "amount" | "currency" | "reimbursement_of_id">;

/**
 * How much of an expense has come back so far. A claim can be paid in parts,
 * each an income of its own that points at the expense; like the app, only
 * parts in the expense's own currency add up.
 */
export function paidBackByExpense(rows: readonly Row[], fallbackCurrency: string): (expense: Row) => number {
  const totals = new Map<string, number>();
  const keyOf = (id: string, row: Row) => `${id}:${row.currency || fallbackCurrency}`;
  for (const row of rows) {
    if (!row.reimbursement_of_id) continue;
    const key = keyOf(row.reimbursement_of_id, row);
    totals.set(key, (totals.get(key) ?? 0) + (Number(row.amount) || 0));
  }
  return (expense) => totals.get(keyOf(expense.id, expense)) ?? 0;
}
