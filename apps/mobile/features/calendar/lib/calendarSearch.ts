import type { TransactionWithRelations } from '~/types';
import { transactionSearchText } from '~/utils/transactions';

import { amountMatcher, type AmountQuery, parseAmountQuery } from './amountSearch';

const HASH_QUERY_TOKEN = /^#[\p{L}\p{N}\p{M}_-]+$/u;

function parseSearchQuery(raw: string) {
  const normalized = raw.trim().normalize().toLowerCase();
  if (!normalized) return { fullQuery: '', textQuery: '', hashTokens: [] as string[] };
  const hashTokens: string[] = [];
  const words: string[] = [];
  const parts = normalized.split(/\s+/);
  for (const part of parts) {
    if (HASH_QUERY_TOKEN.test(part)) hashTokens.push(part);
    else words.push(part);
  }
  return { fullQuery: parts.join(' '), textQuery: words.join(' '), hashTokens };
}

/** One search session over the filtered ledger, already newest first. */
export function createCalendarSearch(rows: TransactionWithRelations[]) {
  let text: string[] | undefined;
  let previous:
    | {
        fullQuery: string;
        textQuery: string;
        hashTokens: string[];
        amount: AmountQuery | null;
        indices: number[];
      }
    | undefined;
  return (query: string) => {
    const { fullQuery, textQuery, hashTokens } = parseSearchQuery(query);
    // Opening and clearing search just browse the original list.
    if (!textQuery && hashTokens.length === 0) {
      previous = undefined;
      return rows;
    }

    text ??= rows.map((tx) => {
      let value = transactionSearchText(tx);
      if (tx.categoryName) value += `\n${tx.categoryName.normalize().toLowerCase()}`;
      if (tx.categoryParentName) value += `\n${tx.categoryParentName.normalize().toLowerCase()}`;
      return value;
    });
    const amount = textQuery ? parseAmountQuery(textQuery) : null;
    const matchesAmount = amount && amountMatcher(amount);
    // A longer text query can only narrow a match. Amounts can widen it:
    // "1" -> "12" and "1.23" -> "1.234" both change the whole number.
    const canNarrow =
      previous != null &&
      fullQuery.includes(previous.fullQuery) &&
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
      // The text holds the entry's tags, and any # written in a title or note:
      // those stay there, so "#5" still finds "Room #5".
      const rowText = text[index];
      if (
        // Typed as written, with the # in the middle: "Hotel #trip Bali".
        rowText.includes(fullQuery) ||
        (hashTokens.every((token) => rowText.includes(token)) &&
          (!textQuery || rowText.includes(textQuery) || matchesAmount?.(rows[index])))
      ) {
        indices.push(index);
        results.push(rows[index]);
      }
    }
    previous = { fullQuery, textQuery, hashTokens, amount, indices };
    return results;
  };
}
