import type { TransactionWithRelations } from '~/types';
import { transactionSearchText } from '~/utils/transactions';

import { amountMatcher, type AmountQuery, parseAmountQuery } from './amountSearch';

const HASH_QUERY_TOKEN = /^#[\p{L}\p{N}\p{M}_-]+$/u;

function parseSearchQuery(raw: string) {
  const normalized = raw.trim().normalize().toLowerCase();
  if (!normalized) return { textQuery: '', hashTokens: [] as string[] };
  const hashTokens: string[] = [];
  const words: string[] = [];
  for (const part of normalized.split(/\s+/)) {
    if (HASH_QUERY_TOKEN.test(part)) hashTokens.push(part);
    else words.push(part);
  }
  return { textQuery: words.join(' '), hashTokens };
}

/** One search session over the filtered ledger, already newest first. */
export function createCalendarSearch(rows: TransactionWithRelations[]) {
  let text: string[] | undefined;
  let tagLists: (string[] | null)[] | undefined;
  let previous:
    | { textQuery: string; hashTokens: string[]; amount: AmountQuery | null; indices: number[] }
    | undefined;
  return (query: string) => {
    const { textQuery, hashTokens } = parseSearchQuery(query);
    // Opening and clearing search just browse the original list.
    if (!textQuery && hashTokens.length === 0) {
      previous = undefined;
      return rows;
    }

    if (textQuery) {
      text ??= rows.map((tx) => {
        let value = transactionSearchText(tx);
        if (tx.categoryName) value += `\n${tx.categoryName.normalize().toLowerCase()}`;
        if (tx.categoryParentName) value += `\n${tx.categoryParentName.normalize().toLowerCase()}`;
        return value;
      });
    }
    if (hashTokens.length > 0) {
      tagLists ??= rows.map((tx) => (tx.tags ? tx.tags.split(' ') : null));
    }
    const amount = textQuery ? parseAmountQuery(textQuery) : null;
    const matchesAmount = amount && amountMatcher(amount);
    // A longer text query can only narrow a match. Amounts can widen it:
    // "1" -> "12" and "1.23" -> "1.234" both change the whole number.
    const canNarrow =
      previous != null &&
      textQuery.includes(previous.textQuery) &&
      previous.hashTokens.length === hashTokens.length &&
      previous.hashTokens.every((token, i) => hashTokens[i].startsWith(token)) &&
      (!amount ||
        (previous.amount?.whole === amount.whole &&
          (amount.fraction ?? '').startsWith(previous.amount.fraction ?? '')));
    const candidates = canNarrow ? previous!.indices : undefined;
    const indices: number[] = [];
    const results: TransactionWithRelations[] = [];
    const count = candidates?.length ?? rows.length;
    for (let i = 0; i < count; i += 1) {
      const index = candidates ? candidates[i] : i;
      if (hashTokens.length > 0) {
        const rowTags = tagLists![index];
        if (
          !rowTags ||
          !hashTokens.every((token) => rowTags.some((tag) => tag.startsWith(token)))
        ) {
          continue;
        }
      }
      if (!textQuery || text![index].includes(textQuery) || matchesAmount?.(rows[index])) {
        indices.push(index);
        results.push(rows[index]);
      }
    }
    previous = { textQuery, hashTokens, amount, indices };
    return results;
  };
}
