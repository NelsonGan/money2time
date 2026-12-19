import type { TransactionWithRelations } from '~/types';
import { transactionSearchText } from '~/utils/transactions';

import { amountMatcher, type AmountQuery, parseAmountQuery } from './amountSearch';

/** One search session over the filtered ledger, already newest first. */
export function createCalendarSearch(rows: TransactionWithRelations[]) {
  let text: string[] | undefined;
  let previous: { query: string; amount: AmountQuery | null; indices: number[] } | undefined;
  return (query: string) => {
    const q = query.trim().toLowerCase();
    // Opening and clearing search just browse the original list.
    if (!q) {
      previous = undefined;
      return rows;
    }

    text ??= rows.map((tx) => {
      let value = transactionSearchText(tx);
      if (tx.categoryName) value += `\n${tx.categoryName.toLowerCase()}`;
      if (tx.categoryParentName) value += `\n${tx.categoryParentName.toLowerCase()}`;
      return value;
    });
    const amount = parseAmountQuery(q);
    const matchesAmount = amount && amountMatcher(amount);
    // A longer text query can only narrow a match. Amounts can widen it:
    // "1" -> "12" and "1.23" -> "1.234" both change the whole number.
    const candidates =
      previous &&
      q.includes(previous.query) &&
      (!amount ||
        (previous.amount?.whole === amount.whole &&
          (amount.fraction ?? '').startsWith(previous.amount.fraction ?? '')))
        ? previous.indices
        : undefined;
    const indices: number[] = [];
    const results: TransactionWithRelations[] = [];
    const count = candidates?.length ?? rows.length;
    for (let i = 0; i < count; i += 1) {
      const index = candidates ? candidates[i] : i;
      if (text[index].includes(q) || matchesAmount?.(rows[index])) {
        indices.push(index);
        results.push(rows[index]);
      }
    }
    previous = { query: q, amount, indices };
    return results;
  };
}
