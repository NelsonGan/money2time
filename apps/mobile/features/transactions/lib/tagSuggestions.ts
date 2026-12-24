import type { Transaction, TransactionType } from '~/types';

import { isHistoryWord } from '../utils/historyCategorizer';
import { activeTag, suggestedTags } from './tags';

type HistoryRow = Pick<Transaction, 'id' | 'note' | 'tags' | 'categoryId' | 'type'>;
type Entry = {
  type: TransactionType;
  note: string;
  categoryId: string | null;
  editingId?: string;
};

function title(note: string) {
  return note
    .normalize()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
}

/**
 * The ledger is newest first. Rank within each group by frequency, then
 * recency. Never let a popular unrelated tag displace a title match.
 * Quick Entry only offers title matches until the user asks for more with #.
 */
export function entryTagSuggestions(
  rows: readonly HistoryRow[],
  { type, note, categoryId, editingId }: Entry,
  scope: 'titles' | 'all' = 'all',
) {
  const query = title(note);
  const words = new Set(
    query.split(' ').filter((word) => isHistoryWord(word) && /\p{L}/u.test(word)),
  );
  const exact: HistoryRow[] = [];
  const related: HistoryRow[] = [];
  const category: HistoryRow[] = [];
  for (const row of rows) {
    if (!row.tags || row.type !== type || row.id === editingId) continue;
    if (query && row.note) {
      const candidate = title(row.note);
      if (candidate === query) exact.push(row);
      else if (words.size && candidate.split(' ').some((word) => words.has(word)))
        related.push(row);
    }
    if (scope === 'all' && categoryId && row.categoryId === categoryId) category.push(row);
  }

  // Keep even a tag just removed in the editor available to add back.
  const groups = scope === 'titles' ? [exact, related] : [exact, related, category, rows];
  return [...new Set(groups.flatMap(suggestedTags))];
}

/** Complete an unfinished hashtag, or append a one-tap suggestion to the draft. */
export function applyTagSuggestion(input: string, tag: string) {
  const fragment = activeTag(input);
  const before =
    fragment && tag.startsWith(fragment.normalize().toLowerCase())
      ? input.slice(0, -fragment.length)
      : input.trimEnd() + ' ';
  return before + tag + ' ';
}
