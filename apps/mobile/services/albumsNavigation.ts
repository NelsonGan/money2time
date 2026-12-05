import type { AlbumKind } from '~/features/albums/lib/albumTabs';
import { requestOpenTab } from '~/services/tabNavigation';

type Listener = (tab: AlbumKind) => void;

const listeners = new Set<Listener>();

// Holds a request made before the Albums page mounted (its tab mounts on first
// visit), so the page opens on that tab.
let pendingTab: AlbumKind | null = null;

/** Opens the Albums page on one of its lists: Albums or Groups. */
export function requestOpenAlbumsTab(tab: AlbumKind): void {
  if (listeners.size === 0) pendingTab = tab;
  listeners.forEach((listener) => listener(tab));
  requestOpenTab('albums');
}

/** Reads and clears a request that came before the page mounted. */
export function consumePendingAlbumsTab(): AlbumKind | null {
  const tab = pendingTab;
  pendingTab = null;
  return tab;
}

export function subscribeAlbumsTabRequest(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
