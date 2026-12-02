import { useMemo } from 'react';

import { useApp } from '~/context/AppContext';
import { useSharedAlbums } from '~/features/sharedLedgers/hooks/useSharedLedgers';

import { type AlbumKind, type AlbumList, albumsByKind } from '../lib/albumTabs';
import { useAlbumScope } from './useAlbumGroup';
import { useSharedAlbumsAllowed } from './useSharedAlbumsAllowed';

export interface AlbumLists {
  /** Each tab's albums (README: Album members and shared albums). */
  lists: Record<AlbumKind, AlbumList>;
  /** New Group is offered: the main ledger, while it is not shared, for users
   *  on the shared-albums rollout. */
  groupsOffered: boolean;
  /** The Groups tab shows: a group can be made here, or one already is. The
   *  Albums page's tabs and the Settings Groups tile both follow it. */
  groupsShown: boolean;
}

export function useAlbumLists(): AlbumLists {
  const { albums } = useApp();
  const { canShare } = useAlbumScope();
  const rolledOut = useSharedAlbumsAllowed();
  const shares = useSharedAlbums();
  const lists = useMemo(
    () => albumsByKind(albums, new Set(shares.map((share) => share.ledgerId))),
    [albums, shares],
  );
  const groupsOffered = canShare && rolledOut;
  const hasGroups = lists.groups.current.length + lists.groups.archived.length > 0;
  return { lists, groupsOffered, groupsShown: groupsOffered || hasGroups };
}
