import { useCallback } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { editTags, normalizeTagName, sameTags, tagKey } from '~/utils/tags';

import { transactionsWithTag } from '../lib/tagStats';

/**
 * Renaming and deleting a tag. A tag is only a name on its entries, so both
 * rewrite every entry carrying it, in one write.
 */
export function useTagActions() {
  const { transactions } = useTransactions();
  const { updateTransactionsBulk } = useApp();

  /**
   * Gives every entry tagged `from` the tag `to` in its place, keeping its
   * position; an entry already carrying `to` just loses `from`. Returns the
   * new name, or null when it is not a usable tag.
   */
  const renameTag = useCallback(
    (from: string, rawTo: string): string | null => {
      const to = normalizeTagName(rawTo);
      if (!to) return null;
      // Renaming to the same name still brings older spellings ("JAPAN") in line.
      const updates = transactionsWithTag(transactions, from).flatMap((tx) => {
        const fromKey = tagKey(from);
        const renamed = tx.tags.map((tag) => (tagKey(tag) === fromKey ? to : tag));
        const tags = editTags([], renamed);
        return sameTags(tags, tx.tags) ? [] : [{ id: tx.id, input: { tags } }];
      });
      if (updates.length > 0) {
        updateTransactionsBulk(updates);
        void trackEvent(AnalyticsEvents.TAG_RENAMED, { count: updates.length });
      }
      return to;
    },
    [transactions, updateTransactionsBulk],
  );

  /** Takes the tag off every entry; the entries stay. */
  const deleteTag = useCallback(
    (name: string) => {
      const updates = transactionsWithTag(transactions, name).map((tx) => ({
        id: tx.id,
        input: { tags: editTags(tx.tags, [], [name]) },
      }));
      if (updates.length === 0) return;
      updateTransactionsBulk(updates);
      void trackEvent(AnalyticsEvents.TAG_DELETED, { count: updates.length });
    },
    [transactions, updateTransactionsBulk],
  );

  return { renameTag, deleteTag };
}
