import { useCallback, useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { useSharedAlbums } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import type { Album } from '~/types';

import { type AlbumKind, albumsByKind, isGroupAlbum } from '../lib/albumTabs';
import {
  bulkAlbumAbility,
  type BulkAlbumContext,
  type BulkAlbumEntry,
  canBulkChangeAlbum,
  planBulkAlbumMove,
} from '../lib/bulkAlbumMove';

const NO_ALBUMS: Record<AlbumKind, readonly Album[]> = { albums: [], groups: [] };

/** What the bulk-edit sheet's album field needs (`BulkEditTransactionsSheet`). */
export interface BulkAlbumChoice {
  /** The user's albums to pick, and their groups, shown locked. */
  albums: Record<AlbumKind, readonly Album[]>;
  isLocked: (album: Album) => boolean;
  /** Offer None: something selected is in one of the user's albums. */
  noneOffered: boolean;
}

/**
 * The album a bulk edit puts the selected entries in, or takes them out of:
 * `choice` for the sheet (undefined when nothing selected could change album)
 * and `apply` for its Save. Groups are never picked: a group takes only bills
 * made in it, under its own categories, and its entries stay in it.
 */
export function useBulkTransactionAlbum(
  selectedIds: readonly string[],
  /** The selected entries by id (a host's lookup map). */
  transactionById: { get: (id: string) => BulkAlbumEntry | undefined },
) {
  const { albums, getAlbumIdByTransaction, addTransactionsToAlbum, removeTransactionsFromAlbum } =
    useApp();
  const { transactions } = useTransactions();
  const shares = useSharedAlbums();
  const sharedIds = useMemo(() => new Set(shares.map((share) => share.ledgerId)), [shares]);
  const hasSelection = selectedIds.length > 0;

  // The entries payments on groups' bills made, worked out only while there
  // is a selection to edit.
  const groupPaymentIds = useMemo(() => {
    const ids = new Set<string>();
    if (!hasSelection) return ids;
    transactions.forEach((tx) => {
      if (!tx.albumGroupId) return;
      tx.splits?.forEach((split) => {
        if (split.paidTransactionId) ids.add(split.paidTransactionId);
      });
    });
    return ids;
  }, [hasSelection, transactions]);

  // Read only while there is a selection too: the hosts stay mounted (tabs).
  const context = useMemo<BulkAlbumContext>(() => {
    const albumById = new Map(
      hasSelection ? albums.map((album) => [album.id, album] as const) : [],
    );
    const albumByTransaction: ReadonlyMap<string, string> = hasSelection
      ? getAlbumIdByTransaction()
      : new Map();
    return {
      albumOf: (id) => albumByTransaction.get(id),
      isGroupAlbum: (albumId) => {
        const album = albumById.get(albumId);
        return album ? isGroupAlbum(album, sharedIds) : false;
      },
      groupPaymentIds,
    };
  }, [albums, getAlbumIdByTransaction, groupPaymentIds, hasSelection, sharedIds]);

  const entries = useMemo(
    () =>
      selectedIds
        .map((id) => transactionById.get(id))
        .filter((entry): entry is BulkAlbumEntry => entry !== undefined),
    [selectedIds, transactionById],
  );

  // The user's albums not archived (one takes entries once it is back), and
  // their groups, shown locked as the transaction editor shows them.
  const offered = useMemo<Record<AlbumKind, readonly Album[]>>(() => {
    const lists = albumsByKind(albums, sharedIds);
    return { albums: lists.albums.current, groups: lists.groups.current };
  }, [albums, sharedIds]);
  const isLocked = useCallback((album: Album) => isGroupAlbum(album, sharedIds), [sharedIds]);

  // Only what would change something: the albums when a selected entry may
  // join one (not incomes, transfers or a group's bills), and None when one
  // is in an album of the user's.
  const choice = useMemo<BulkAlbumChoice | undefined>(() => {
    if (!canBulkChangeAlbum(entries, offered.albums.length > 0, context)) return undefined;
    const abilities = entries.map((entry) => bulkAlbumAbility(entry, context));
    const anyCanJoin = abilities.some((ability) => ability.canJoin);
    const anyInAlbum = abilities.some((ability) => ability.currentAlbumId !== null);
    return { albums: anyCanJoin ? offered : NO_ALBUMS, isLocked, noneOffered: anyInAlbum };
  }, [context, entries, isLocked, offered]);

  /** Moves the selection into the album picked, or out of its albums for null. */
  const apply = useCallback(
    (albumId: string | null) => {
      // Only into an album still there and still the user's own.
      if (albumId && !offered.albums.some((album) => album.id === albumId)) return;
      const { add, remove } = planBulkAlbumMove(entries, albumId, context);
      if (albumId && add.length > 0) addTransactionsToAlbum(albumId, add);
      remove.forEach((ids, fromAlbumId) => removeTransactionsFromAlbum(fromAlbumId, ids));
    },
    [addTransactionsToAlbum, context, entries, offered.albums, removeTransactionsFromAlbum],
  );

  return { choice, apply };
}
