import type { Album } from '~/types';

/** The Albums page's lists: the user's own albums, and groups (shared albums). */
export type AlbumKind = 'albums' | 'groups';

export interface AlbumList {
  /** In the reorderable list, the free-plan count and the active-album picker. */
  current: Album[];
  /** In the list's Archived section. */
  archived: Album[];
}

/**
 * Whether an album is a group: shared now (`sharedIds`, the album ids with a
 * share on this phone), or shared once and no longer (`shareEndedAt`: left,
 * taken out, ended, signed out), which stays with the groups.
 */
export function isGroupAlbum(album: Album, sharedIds: ReadonlySet<string>): boolean {
  return sharedIds.has(album.id) || album.shareEndedAt !== null;
}

/** Each tab's albums, current and archived, in the albums' own order. */
export function albumsByKind(
  albums: readonly Album[],
  sharedIds: ReadonlySet<string>,
): Record<AlbumKind, AlbumList> {
  const lists: Record<AlbumKind, AlbumList> = {
    albums: { current: [], archived: [] },
    groups: { current: [], archived: [] },
  };
  for (const album of albums) {
    const list = lists[isGroupAlbum(album, sharedIds) ? 'groups' : 'albums'];
    (album.archivedAt ? list.archived : list.current).push(album);
  }
  return lists;
}

/**
 * The whole order after one tab's albums were dragged into `reordered`: they
 * take the places the tab's albums held in `order`, so the other tab's albums
 * keep theirs (the order is one list across both tabs).
 */
export function reorderWithin(order: readonly string[], reordered: readonly string[]): string[] {
  const moved = new Set(reordered);
  let next = 0;
  return order.map((id) => (moved.has(id) ? (reordered[next++] ?? id) : id));
}

/**
 * The album the Map tab opens on, from the placed albums in the user's order:
 * the one new transactions go to, else the first not archived, else the first.
 */
export function mapStartAlbumId(
  located: readonly Pick<Album, 'id' | 'archivedAt'>[],
  activeAlbumId: string | null,
): string | null {
  if (activeAlbumId && located.some((album) => album.id === activeAlbumId)) return activeAlbumId;
  return (located.find((album) => !album.archivedAt) ?? located[0])?.id ?? null;
}
