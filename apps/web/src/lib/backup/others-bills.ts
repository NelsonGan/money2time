/**
 * A shared album's bills the user is not on, as read-only rows for its
 * transaction list, as the app's album Transactions tab lists them
 * (`features/albums/lib/othersBills.ts`). The backup holds an entry only for
 * the bills the user is on, so without these the list would hide what the
 * others spent. Each row carries no money of the user's (amount 0, not
 * spending), so nothing counts it, and the list draws it as "Not involved"
 * with who paid the whole bill. Its imports end in `.ts`, so the tests can
 * load it.
 */

import { billEffect } from "../album/debts.ts";
import type { AlbumGroup } from "./album-group.ts";
import { dayKeyOf, parseLocalDate } from "./dates.ts";
import type { Tx } from "./model";

/**
 * The bills that are the user's alone (they paid, nobody else has a share),
 * which the app's "Show my own spending" leaves out of a shared album.
 */
export function ownBillIds(group: AlbumGroup): Set<string> {
  return new Set([...group.bills.values()].filter((bill) => !bill.deleted && billEffect(bill, group.selfId).kind === "paid").map((bill) => bill.id));
}

/** One row for each live bill the user is not on and has no entry for, newest first. */
export function othersBillTxs(group: AlbumGroup, entryIds: ReadonlySet<string>): Tx[] {
  if (!group.selfId) return [];
  const names = new Map(group.members.map((member) => [member.id, member.name.trim()]));
  const rows: Tx[] = [];
  for (const bill of group.bills.values()) {
    if (bill.deleted || entryIds.has(bill.id)) continue;
    if (billEffect(bill, group.selfId).kind !== "none") continue;
    const date = parseLocalDate(bill.date);
    if (!date) continue;
    const category = bill.category ? group.categories.find((item) => item.key === bill.category) : undefined;
    const dayKey = dayKeyOf(date);
    rows.push({
      id: bill.id,
      type: "expense",
      date,
      dayKey,
      // Listed only: nothing totals these rows, so the calendar month will do.
      month: dayKey.slice(0, 7),
      amount: 0,
      hours: 0,
      originalAmount: 0,
      currency: bill.currency,
      accountId: null,
      fromAccountId: null,
      toAccountId: null,
      categoryId: null,
      parentId: null,
      note: (bill.note ?? "").trim(),
      sentiment: "neutral",
      spending: false,
      earning: false,
      hour: null,
      hasTime: false,
      updatedAt: null,
      details: "",
      reimbursable: false,
      reimbursed: false,
      countsAsExpense: false,
      toAmount: null,
      amountLocked: true,
      albumGroupId: group.albumId,
      ...(bill.category ? { albumCategory: bill.category } : null),
      ...(category?.name ? { albumCategoryName: category.name } : null),
      ...(category?.icon ? { albumCategoryIcon: category.icon } : null),
      othersBill: { paidBy: names.get(bill.paidBy) ?? "", total: bill.amount, currency: bill.currency },
    });
  }
  return rows.sort((a, b) => b.date.getTime() - a.date.getTime());
}

/**
 * The same rows at their bill's whole amount, in the main currency and work
 * hours, for a breakdown that counts every bill (`groupBreakdownTransactions`),
 * as the app's Breakdown does. `toMain` converts by the album's own rates,
 * else the app's; a bill in a currency with no rate is left out rather than
 * counted unconverted.
 */
export function countedOthersBillTxs(
  group: AlbumGroup,
  entryIds: ReadonlySet<string>,
  toMain: (amount: number, currency: string) => number | null,
  hoursFor: (amount: number, month: string) => number,
): Tx[] {
  return othersBillTxs(group, entryIds).flatMap((tx) => {
    const bill = group.bills.get(tx.id);
    const amount = bill ? toMain(bill.amount, bill.currency) : null;
    if (!bill || amount === null) return [];
    return [{ ...tx, amount, hours: hoursFor(amount, tx.month), originalAmount: bill.amount, spending: true }];
  });
}
