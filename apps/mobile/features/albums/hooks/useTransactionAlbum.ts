import { useCallback, useMemo, useState } from 'react';

import { useApp } from '~/context/AppContext';
import { useSharedAlbums } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import type { Album, TransactionType } from '~/types';

import { isGroupAlbum } from '../lib/albumTabs';

/**
 * The album an entry is in, for its editor's options, saved with the entry.
 * An entry is in one album at most: picking another moves it there. One in a
 * group (or in an album no longer shared) stays there: a group takes only
 * bills made in it, and one is taken out on the group's page.
 *
 * `canJoin`: whether the entry may go in an album, as Add Transactions picks
 * them: an expense of the user's own, not a group's bill or the entry a
 * payment on one made. One that may not is offered only out of its album.
 */
export function useTransactionAlbum(transactionId: string, canJoin: boolean) {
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

  // The user's own albums it can go in: not archived (one takes entries once
  // it is back), unless it is in one already.
  const offered = useMemo<Album[]>(
    () =>
      locked
        ? []
        : albums.filter(
            (album) =>
              album.id === openedId ||
              (canJoin && !isGroupAlbum(album, sharedIds) && !album.archivedAt),
          ),
    [albums, canJoin, locked, openedId, sharedIds],
  );

  /**
   * Moves the entry to the album picked (or out of its album), once it is
   * saved as `savedType`: albums track spending, so only an expense goes in.
   */
  const apply = useCallback(
    (savedType: TransactionType) => {
      if (locked || selectedId === openedId) return;
      if (selectedId) {
        if (savedType === 'expense') addTransactionsToAlbum(selectedId, [transactionId]);
      } else if (openedId) removeTransactionsFromAlbum(openedId, [transactionId]);
    },
    [
      addTransactionsToAlbum,
      locked,
      openedId,
      removeTransactionsFromAlbum,
      selectedId,
      transactionId,
    ],
  );

  const name = locked
    ? locked.name
    : (offered.find((album) => album.id === selectedId)?.name ?? null);

  // No album to pick and in none: no row.
  const option = useMemo(
    () => (locked || offered.length > 0 ? { name, onPress: () => setSheetOpen(true) } : undefined),
    [locked, name, offered.length],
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
      onSelect: select,
      onClose: () => setSheetOpen(false),
    },
  };
}
