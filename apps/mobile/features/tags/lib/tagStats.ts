/**
 * What the Tags page and a tag's page add up: per tag, the money spent and
 * earned on the entries carrying it, their count and their hours of work.
 */
import type { TransactionWithRelations } from '~/types';
import { asSpendingRow, countsAsExpenseRow } from '~/utils/spending';
import { tagKey } from '~/utils/tags';

export interface TagTotals {
  /** The spelling on the latest entry. */
  name: string;
  spent: number;
  earned: number;
  /** Hours of work the spending cost (0 when no wage is set). */
  hours: number;
  count: number;
  /** The first and last entry's dates (ISO). */
  firstDate: string;
  lastDate: string;
}

export interface TagValueReaders {
  /** Money in the main currency, or hours in time mode. */
  valueOf: (transaction: TransactionWithRelations) => number;
  /** Hours of work a row's money cost. */
  hoursOf: (transaction: TransactionWithRelations) => number;
  /** Whether a row's money counts toward spending (a reimbursement may not). */
  counts: (transaction: TransactionWithRelations) => boolean;
}

/**
 * Whether a row adds to a tag's money: income and spending, not transfers
 * (except a loan repayment the user counts as spending, as Insights does).
 */
export function isTagMoneyRow(transaction: TransactionWithRelations): boolean {
  return transaction.type === 'income' || countsAsExpenseRow(transaction);
}

/**
 * Totals for every tag on the given rows, the biggest spending first (then
 * income, then the most entries). Every tagged row counts as an entry; only
 * income and spending add money.
 */
export function totalsByTag(
  transactions: readonly TransactionWithRelations[],
  readers: TagValueReaders,
): TagTotals[] {
  const byKey = new Map<string, TagTotals>();
  for (const row of transactions) {
    if (row.tags.length === 0) continue;
    // A counted loan repayment reads as the expense it is counted as.
    const transaction = asSpendingRow(row);
    const counted = isTagMoneyRow(transaction) && readers.counts(transaction);
    const value = counted ? Math.abs(readers.valueOf(transaction)) : 0;
    const hours = counted && transaction.type === 'expense' ? readers.hoursOf(transaction) : 0;
    for (const name of transaction.tags) {
      const key = tagKey(name);
      let totals = byKey.get(key);
      if (!totals) {
        totals = {
          name,
          spent: 0,
          earned: 0,
          hours: 0,
          count: 0,
          firstDate: transaction.date,
          lastDate: transaction.date,
        };
        byKey.set(key, totals);
      }
      totals.count += 1;
      if (transaction.type === 'expense') totals.spent += value;
      else if (transaction.type === 'income') totals.earned += value;
      totals.hours += hours;
      if (transaction.date < totals.firstDate) totals.firstDate = transaction.date;
      if (transaction.date > totals.lastDate) {
        totals.lastDate = transaction.date;
        totals.name = name;
      }
    }
  }
  return [...byKey.values()].sort(
    (a, b) =>
      b.spent - a.spent ||
      b.earned - a.earned ||
      b.count - a.count ||
      (a.name < b.name ? -1 : a.name > b.name ? 1 : 0),
  );
}

/** The rows carrying a tag (in any case). */
export function transactionsWithTag<T extends { tags: readonly string[] }>(
  transactions: readonly T[],
  name: string,
): T[] {
  const key = tagKey(name);
  return transactions.filter((transaction) => transaction.tags.some((tag) => tagKey(tag) === key));
}

export interface TagCategoryShare {
  /** The top-level category's id, or null for entries without one. */
  id: string | null;
  label: string;
  value: number;
  /** 0 to 1 of the tag's spending. */
  share: number;
}

/**
 * A tag's spending split by top-level category, the biggest first. Entries
 * without a category come last under `uncategorizedLabel`.
 */
export function tagCategoryShares(
  transactions: readonly TransactionWithRelations[],
  readers: Pick<TagValueReaders, 'valueOf' | 'counts'>,
  uncategorizedLabel: string,
): TagCategoryShare[] {
  const byId = new Map<string | null, TagCategoryShare>();
  let total = 0;
  for (const row of transactions) {
    const transaction = asSpendingRow(row);
    if (transaction.type !== 'expense' || !readers.counts(transaction)) continue;
    const value = Math.abs(readers.valueOf(transaction));
    if (value === 0) continue;
    total += value;
    const id = transaction.categoryParentId ?? transaction.categoryId ?? null;
    const label = transaction.categoryParentName ?? transaction.categoryName ?? uncategorizedLabel;
    const share = byId.get(id);
    if (share) {
      share.value += value;
    } else {
      byId.set(id, {
        id,
        label: id === null ? uncategorizedLabel : label,
        value,
        share: 0,
      });
    }
  }
  const shares = [...byId.values()];
  for (const share of shares) share.share = total > 0 ? share.value / total : 0;
  return shares.sort((a, b) => {
    if (a.id === null) return 1;
    if (b.id === null) return -1;
    return b.value - a.value;
  });
}
