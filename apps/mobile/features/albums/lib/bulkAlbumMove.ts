import type { Transaction } from '~/types';

/** What a bulk album change needs to know about each selected entry. */
export type BulkAlbumEntry = Pick<Transaction, 'id' | 'type' | 'albumGroupId' | 'albumCategory'>;

export interface BulkAlbumContext {
  /** The album an entry is in, if any (an entry is in one album at most). */
  albumOf: (transactionId: string) => string | undefined;
  /** A group: shared now, or shared once and no longer. */
  isGroupAlbum: (albumId: string) => boolean;
  /** Entries a payment on a group's bill made. */
  groupPaymentIds: ReadonlySet<string>;
}

/**
 * What a bulk edit may do to one entry's album, by the rules the transaction
 * editor's album row follows (`useTransactionAlbum`). An entry in a group, or
 * in an album no longer shared, stays there: a group takes only bills made in
 * it, and its entries are taken out on its page. Otherwise only an expense of
 * the user's own goes into an album (not a group's bill or the entry a payment
 * on one made), and any entry in one of the user's albums can leave it.
 */
export function bulkAlbumAbility(
  entry: BulkAlbumEntry,
  context: BulkAlbumContext,
): { canJoin: boolean; currentAlbumId: string | null } {
  const currentAlbumId = context.albumOf(entry.id) ?? null;
  if (currentAlbumId && context.isGroupAlbum(currentAlbumId)) {
    return { canJoin: false, currentAlbumId: null };
  }
  const canJoin =
    entry.type === 'expense' &&
    !entry.albumGroupId &&
    !entry.albumCategory &&
    !context.groupPaymentIds.has(entry.id);
  return { canJoin, currentAlbumId };
}

export interface BulkAlbumMove {
  /** Entries to put in the album picked (moved from the one they were in). */
  add: string[];
  /** Entries to take out of the album they are in, by album. */
  remove: Map<string, string[]>;
}

/**
 * The moves a bulk edit makes for an album picked (`albumId`), or for None
 * (null). An album takes each entry that may join it and is not in it
 * already; None takes each entry out of the user's album it is in. Entries
 * neither may change (a group's, an income picked into an album) stay put.
 */
export function planBulkAlbumMove(
  entries: readonly BulkAlbumEntry[],
  albumId: string | null,
  context: BulkAlbumContext,
): BulkAlbumMove {
  const add: string[] = [];
  const remove = new Map<string, string[]>();
  for (const entry of entries) {
    const { canJoin, currentAlbumId } = bulkAlbumAbility(entry, context);
    if (albumId) {
      if (canJoin && currentAlbumId !== albumId) add.push(entry.id);
    } else if (currentAlbumId) {
      const ids = remove.get(currentAlbumId);
      if (ids) ids.push(entry.id);
      else remove.set(currentAlbumId, [entry.id]);
    }
  }
  return { add, remove };
}

/**
 * Whether a bulk edit has an album to offer the selection: one entry may join
 * one of the user's albums (`hasOwnAlbum`: one not archived), or one is in an
 * album of the user's it can leave.
 */
export function canBulkChangeAlbum(
  entries: readonly BulkAlbumEntry[],
  hasOwnAlbum: boolean,
  context: BulkAlbumContext,
): boolean {
  return entries.some((entry) => {
    const { canJoin, currentAlbumId } = bulkAlbumAbility(entry, context);
    return currentAlbumId !== null || (canJoin && hasOwnAlbum);
  });
}
