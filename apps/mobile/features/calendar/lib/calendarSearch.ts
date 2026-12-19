import type { TransactionWithRelations } from '~/types';
import { transactionSearchText } from '~/utils/transactions';

import { amountMatcher, parseAmountQuery } from './amountSearch';

/** One search session over the filtered ledger, already newest first. */
export function createCalendarSearch(rows: TransactionWithRelations[]) {
  let text: string[] | undefined;
  return (query: string) => {
    const q = query.trim().toLowerCase();
    // Opening and clearing search just browse the original list.
    if (!q) return rows;

    text ??= rows.map((tx) => {
      let value = transactionSearchText(tx);
      if (tx.categoryName) value += `\n${tx.categoryName.toLowerCase()}`;
      if (tx.categoryParentName) value += `\n${tx.categoryParentName.toLowerCase()}`;
      return value;
    });
    const amount = parseAmountQuery(q);
    const matchesAmount = amount && amountMatcher(amount);
    const searchText = text;
    return rows.filter((tx, i) => searchText[i].includes(q) || matchesAmount?.(tx));
  };
}
