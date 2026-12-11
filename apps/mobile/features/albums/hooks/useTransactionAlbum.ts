import { useCallback, useMemo, useState } from 'react';

import { useApp } from '~/context/AppContext';
import { useSharedAlbums } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import type { Album, TransactionType } from '~/types';

import { type AlbumKind, albumsByKind, isGroupAlbum } from '../lib/albumTabs';
import { transactionAlbumMove } from '../lib/transactionAlbumMove';

/**
 * The album an entry is in, for its editor's options, saved with the entry.
 * An entry is in one album at most: picking another moves it there. One in a
 * group (or in an album no longer shared) stays there: a group takes only
 * bills made in it, and one is taken out on the group's page.
 *
 * `canJoin`: whether the entry may go in an album, as Add Transactions picks
 * them: an expense of the user's own, not a group's bill or the entry a
 * payment on one made. One that may not is offered only out of its album.
 * `openedType`: the entry's type as the editor opened it. An expense saved
 * as anything else leaves its album, so the row is only for an expense
 * (`expenseOnly`) while the editor shows another type.
 */
export function useTransactionAlbum(
  transactionId: string,
  canJoin: boolean,
  openedType: TransactionType,
) {
  const { albums, getAlbumIdByTransaction, addTransactionsToAlbum, removeTransactionsFromAlbum } =
    useApp();
  const shares = useSharedAlbums();
  const sharedIds = useMemo(() => new Set(shares.map((share) => share.ledgerId)), [shares]);

  // The album it is in, as the editor opens: read once.
  const [opened] = useState<Album | null>(() => {
    const albumId = getAlbumIdByTransaction().get(transactionId);
    return albumId ? (albums.find((album) => album.id === albumId) ?? null) : null;
  });
  const locked = opened && isGroupAlbum(opened, sharedIds) ? opened : null;
  const openedId = opened && !locked ? opened.id : null;
  const [selectedId, setSelectedId] = useState<string | null>(openedId);
  const [sheetOpen, setSheetOpen] = useState(false);

  // What the sheet shows, as auto-add's does. In a group: that group alone.
  // Else the user's own albums it can go in: not archived (one takes entries
  // once it is back), unless it is in one already; and their groups, locked:
  // a group takes only bills made in it.
  const offered = useMemo<Record<AlbumKind, readonly Album[]>>(() => {
    if (locked) return { albums: [], groups: [locked] };
    const lists = albumsByKind(albums, sharedIds);
    return {
      albums: albums.filter(
        (album) =>
          album.id === openedId ||
          (canJoin && !isGroupAlbum(album, sharedIds) && !album.archivedAt),
      ),
      groups: canJoin ? lists.groups.current : [],
    };
  }, [albums, canJoin, locked, openedId, sharedIds]);
  const isLocked = useCallback((album: Album) => isGroupAlbum(album, sharedIds), [sharedIds]);

  /**
   * Moves the entry to the album picked (or out of its album), once it is
   * saved as `savedType`: albums track spending, so only an expense goes in.
   * An expense saved as anything else leaves the album it was in, picked or
   * not (`transactionAlbumMove`).
   */
  const apply = useCallback(
    (savedType: TransactionType) => {
      const move = transactionAlbumMove({
        locked: locked !== null,
        openedType,
        openedId,
        selectedId,
        savedType,
      });
      if (move.add) {
        // Only into an album still there and still the user's own: one
        // deleted or shared (from another phone) while the editor was open
        // takes nothing, and the entry stays where it was.
        const target = albums.find((album) => album.id === move.add);
        if (target && !isGroupAlbum(target, sharedIds)) {
          addTransactionsToAlbum(move.add, [transactionId]);
        }
        return;
      }
      if (move.remove) {
        // Not out of an album shared (from another phone) while the editor
        // was open: a group's entries are taken out on its page.
        const source = albums.find((album) => album.id === move.remove);
        if (source && isGroupAlbum(source, sharedIds)) return;
        removeTransactionsFromAlbum(move.remove, [transactionId]);
      }
    },
    [
      addTransactionsToAlbum,
      albums,
      locked,
      openedId,
      openedType,
      removeTransactionsFromAlbum,
      selectedId,
      sharedIds,
      transactionId,
    ],
  );

  const name = locked
    ? locked.name
    : (offered.albums.find((album) => album.id === selectedId)?.name ?? null);

  // No album to pick and in none: no row.
  const option = useMemo(
    () =>
      locked || offered.albums.length > 0
        ? {
            name,
            onPress: () => setSheetOpen(true),
            expenseOnly: !locked && openedType === 'expense',
          }
        : undefined,
    [locked, name, offered.albums.length, openedType],
  );

  const select = useCallback((albumId: string | null) => {
    setSelectedId(albumId);
    setSheetOpen(false);
  }, []);

  return {
    option,
    apply,
    sheet: {
      visible: sheetOpen,
      selectedId,
      albums: offered,
      locked,
      isLocked,
      onSelect: select,
      onClose: () => setSheetOpen(false),
    },
  };
}
