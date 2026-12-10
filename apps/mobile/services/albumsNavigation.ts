import AsyncStorage from '@react-native-async-storage/async-storage';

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

// The list the Albums page was last left on (Albums or Groups, not Map, whose
// map is costly to open with), so it opens there again. This phone's own
// choice, like how the app looks: AsyncStorage, not the ledger's settings.
const REMEMBERED_TAB_KEY = 'money2time.albums.tab';
let rememberedTab: AlbumKind | null = null;

function parseAlbumKind(value: unknown): AlbumKind | null {
  return value === 'albums' || value === 'groups' ? value : null;
}

// Read as the app starts, long before the Albums page first mounts.
const rememberedTabLoaded: Promise<AlbumKind | null> = AsyncStorage.getItem(REMEMBERED_TAB_KEY)
  .then((value) => {
    // A choice made while this was still being read is the newer one.
    rememberedTab ??= parseAlbumKind(value);
    return rememberedTab;
  })
  .catch(() => rememberedTab);

/** The list the Albums page was last on, once read (null before, or never chosen). */
export function rememberedAlbumsTab(): AlbumKind | null {
  return rememberedTab;
}

/** The remembered list, once it has been read. */
export function loadRememberedAlbumsTab(): Promise<AlbumKind | null> {
  return rememberedTabLoaded;
}

/** Keeps the list the Albums page is on, for the next time it opens. */
export function rememberAlbumsTab(tab: AlbumKind): void {
  if (rememberedTab === tab) return;
  rememberedTab = tab;
  // Best-effort: a failed write only opens the page on Albums next time.
  AsyncStorage.setItem(REMEMBERED_TAB_KEY, tab).catch(() => undefined);
}
