/**
 * A shared album's bills the user is not on, as rows for its Transactions tab.
 * The user keeps an entry only for the bills they are on, so without these
 * the tab would hide what the others spent; group.money2time.com lists every
 * bill too. Each row is read-only and carries no money of the user's: its
 * amount is 0, so the day's total stays the user's entries, and the row's
 * right side reads "Not involved" (`albumBillSides`). Who paid the whole bill
 * goes under its title as on every other bill.
 */

import {
  type AlbumExpense,
  NO_TRANSACTION_LOCATION,
  type RateTable,
  type TransactionWithRelations,
} from '~/types';
import { convert } from '~/utils/currency';
import { NO_TAGS } from '~/utils/tags';

import { type AlbumCategoryDef, albumCategoryIn, albumCategoryLook } from './albumCategories';
import { albumCategoryIcon, albumCategoryLabel } from './albumCategoryName';
import { billEffect } from './billEffect';

/**
 * One row for each bill the user (`selfId`) is not on and has no entry for,
 * in the order of `bills`.
 */
export function othersBillRows(
  bills: readonly AlbumExpense[],
  entryIds: ReadonlySet<string>,
  selfId: string | null,
  groupId: string,
  categories: readonly AlbumCategoryDef[],
): TransactionWithRelations[] {
  if (!selfId) return [];
  const rows: TransactionWithRelations[] = [];
  for (const bill of bills) {
    if (bill.deletedAt || entryIds.has(bill.id)) continue;
    if (billEffect(bill, selfId).kind !== 'none') continue;
    const look = albumCategoryLook(albumCategoryIn(categories, bill.category));
    rows.push({
      id: bill.id,
      type: 'expense',
      amount: 0,
      currency: bill.currency,
      reportingCurrency: null,
      reportingAmount: 0,
      fxRate: null,
      toAmount: null,
      accountAmount: null,
      date: bill.date,
      accountId: null,
      fromAccountId: null,
      toAccountId: null,
      categoryId: null,
      note: bill.note,
      details: null,
      receiptUri: null,
      extraReceiptUris: [],
      recurrencePattern: 'none',
      recurrenceInterval: 1,
      recurrenceEndDate: null,
      recurrenceParentId: null,
      sentiment: 'neutral',
      reimbursable: false,
      reimbursedAt: null,
      reimbursementAccountId: null,
      reimbursementTransactionId: null,
      reimbursementOfId: null,
      countsAsExpense: false,
      feeOfId: null,
      dayOrder: null,
      instalmentRuleId: null,
      instalmentNumber: null,
      createdBy: null,
      memberId: null,
      albumGroupId: groupId,
      albumCategory: bill.category,
      albumCategoryName: look.name,
      albumCategoryIcon: look.icon,
      ...NO_TRANSACTION_LOCATION,
      tags: NO_TAGS,
      createdAt: bill.createdAt,
      updatedAt: bill.updatedAt,
      deletedAt: null,
      categoryName: look.name ?? albumCategoryLabel(bill.category),
      categoryIcon: look.icon ?? albumCategoryIcon(bill.category),
      categoryParentId: null,
      categoryParentName: null,
    });
  }
  return rows;
}

/**
 * The rows with their bill's whole amount, converted into the main currency
 * at the album's rates, for the Breakdown: it counts every bill, the ones the
 * user is not on too, so it reads the same on every phone. The list keeps
 * the rows at 0. A bill in a currency with no rate yet is left out rather
 * than counted unconverted.
 */
export function withBillAmounts(
  rows: readonly TransactionWithRelations[],
  bills: readonly AlbumExpense[],
  reportingCurrency: string,
  table: RateTable,
): TransactionWithRelations[] {
  const byId = new Map(bills.map((bill) => [bill.id, bill]));
  return rows.flatMap((row) => {
    const bill = byId.get(row.id);
    if (!bill) return [];
    const reporting = convert(bill.amount, bill.currency, reportingCurrency, table);
    if (reporting.rateUsed === null) return [];
    return [
      {
        ...row,
        amount: bill.amount,
        reportingCurrency,
        reportingAmount: reporting.value,
        fxRate: reporting.rateUsed,
      },
    ];
  });
}
