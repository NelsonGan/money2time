import type { TransactionType } from '~/types';

/**
 * What saving an entry does to its album (see `useTransactionAlbum`): the
 * album it goes into, or the one it leaves. Albums track spending, so only an
 * expense goes in one, and an entry opened as an expense and saved as income
 * or a transfer leaves the album it was in whether or not the pick changed.
 * An entry opened as something else (an income already in an album, say)
 * stays unless taken out. A group's bill (`locked`) is never moved from here.
 */
export function transactionAlbumMove({
  locked,
  openedType,
  openedId,
  selectedId,
  savedType,
}: {
  locked: boolean;
  openedType: TransactionType;
  openedId: string | null;
  selectedId: string | null;
  savedType: TransactionType;
}): { add?: string; remove?: string } {
  if (locked) return {};
  const leaves = openedType === 'expense' && savedType !== 'expense';
  if (selectedId === openedId && !leaves) return {};
  if (selectedId && savedType === 'expense') return { add: selectedId };
  return openedId ? { remove: openedId } : {};
}
