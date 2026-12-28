import type { TransactionRow } from "./types";

interface MoneyBack {
  id: string;
  type?: string;
  accountId?: string | null;
  refundMemberId?: string | null;
  reimbursementOfId?: string;
}

/**
 * Of one day's rows, the money back for two or more claims into one account:
 * each such row's id, with the key of the card it folds into, as in the app
 * (`foldableRefunds`). A claim paid back on its own keeps its row.
 */
export function foldableRefunds(rows: readonly MoneyBack[]): Map<string, string> {
  const groups = new Map<string, MoneyBack[]>();
  for (const row of rows) {
    if (!row.reimbursementOfId || (row.type && row.type !== "income")) continue;
    const key = `reimbursed:${row.accountId ?? ""}:${row.refundMemberId ?? ""}`;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  const keyById = new Map<string, string>();
  for (const [key, group] of groups) {
    if (new Set(group.map((row) => row.reimbursementOfId)).size < 2) continue;
    for (const row of group) keyById.set(row.id, key);
  }
  return keyById;
}

/** The claims a card covers, read from the notes the app writes ("Reimbursed: Taxi"). */
export function refundTitles(rows: readonly { note: string }[]): string[] {
  const titles = rows.map(({ note }) => (note.includes(": ") ? note.slice(note.indexOf(": ") + 2).trim() : ""));
  return [...new Set(titles.filter(Boolean))];
}

type Row = Pick<TransactionRow, "id" | "type" | "amount" | "currency" | "reimbursement_of_id">;

/**
 * How much of an expense has come back so far. A claim can be paid in parts,
 * each an income of its own that points at the expense; like the app, only
 * parts in the expense's own currency add up.
 */
export function paidBackByExpense(rows: readonly Row[], fallbackCurrency: string): (expense: Row) => number {
  const totals = new Map<string, number>();
  const keyOf = (id: string, row: Row) => `${id}:${row.currency || fallbackCurrency}`;
  for (const row of rows) {
    if (!row.reimbursement_of_id || row.type !== "income") continue;
    const key = keyOf(row.reimbursement_of_id, row);
    totals.set(key, (totals.get(key) ?? 0) + (Number(row.amount) || 0));
  }
  return (expense) => totals.get(keyOf(expense.id, expense)) ?? 0;
}
