import AsyncStorage from '@react-native-async-storage/async-storage';

import { fetchRevenueCatAllOfferings, fetchRevenueCatOfferings } from '~/services/revenueCat';

import {
  isLifetimeSaleOpen,
  type LifetimeSale,
  type LifetimeSaleOffer,
  resolveActiveLifetimeSaleOffer,
} from './lib/lifetimeSale';

/** Set once this sale has shown itself on this phone. */
const shownKey = (sale: LifetimeSale) => `m2t.lifetimeSale.shown.${sale.id}`;

/** An unreadable record counts as shown: the sale must never show itself twice. */
export async function hasLifetimeSaleBeenShown(sale: LifetimeSale): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(shownKey(sale))) !== null;
  } catch {
    return true;
  }
}

export async function markLifetimeSaleShown(sale: LifetimeSale): Promise<void> {
  await AsyncStorage.setItem(shownKey(sale), '1').catch(() => undefined);
}

type Listener = () => void;

/**
 * Whether the store sells an active remote sale to this customer: `unknown`
 * until the store first answers. The Settings card and the periodic paywall
 * read it, so neither acts on a sale that cannot be bought.
 */
export type LifetimeSaleAvailability = 'unknown' | 'available' | 'unavailable';

export interface LifetimeSaleSnapshot {
  availability: LifetimeSaleAvailability;
  offer: LifetimeSaleOffer | null;
}

const UNKNOWN_SNAPSHOT: LifetimeSaleSnapshot = { availability: 'unknown', offer: null };
const UNAVAILABLE_SNAPSHOT: LifetimeSaleSnapshot = { availability: 'unavailable', offer: null };

let state: {
  appUserId: string | null;
  firstAppOpen: string | null;
  snapshot: LifetimeSaleSnapshot;
} = {
  appUserId: null,
  firstAppOpen: null,
  snapshot: UNKNOWN_SNAPSHOT,
};
/** Whose sale was asked for last: an older customer's late answer is dropped. */
let lastAsked: { appUserId: string | null; firstAppOpen: string | null } | null = null;
/** Loads are numbered, so an older answer never replaces a newer one. */
let loadsStarted = 0;
let newestAnswered = 0;
const availabilityListeners = new Set<Listener>();

function sameScope(
  a: { appUserId: string | null; firstAppOpen: string | null } | null,
  appUserId: string | null,
  firstAppOpen: string | null,
): boolean {
  return a !== null && a.appUserId === appUserId && a.firstAppOpen === firstAppOpen;
}

export function getLifetimeSaleSnapshot(
  appUserId: string | null,
  firstAppOpen: string | null = null,
): LifetimeSaleSnapshot {
  if (state.appUserId !== appUserId || state.firstAppOpen !== firstAppOpen) {
    return UNKNOWN_SNAPSHOT;
  }
  const { offer } = state.snapshot;
  if (offer && !isLifetimeSaleOpen(offer.sale, new Date())) {
    return UNAVAILABLE_SNAPSHOT;
  }
  return state.snapshot;
}

export function getLifetimeSaleAvailability(
  appUserId: string | null,
  firstAppOpen: string | null = null,
): LifetimeSaleAvailability {
  return getLifetimeSaleSnapshot(appUserId, firstAppOpen).availability;
}

export function getLifetimeSaleOffer(
  appUserId: string | null,
  firstAppOpen: string | null = null,
): LifetimeSaleOffer | null {
  return getLifetimeSaleSnapshot(appUserId, firstAppOpen).offer;
}

export function subscribeLifetimeSaleAvailability(listener: Listener): () => void {
  availabilityListeners.add(listener);
  return () => {
    availabilityListeners.delete(listener);
  };
}

/**
 * Loads all unarchived RevenueCat offerings alongside the member's regular
 * offering, parses remote `metadata.lifetime_sale` entries, and computes the
 * best matching discount on the fly.
 *
 * A failed load (offline, store down) leaves what was previously known intact
 * so one failed read never flashes the regular Lifetime price during a sale.
 */
export async function loadLifetimeSaleOffer(
  appUserId: string | null,
  firstAppOpen: string | null = null,
): Promise<LifetimeSaleOffer | null> {
  lastAsked = { appUserId, firstAppOpen };
  loadsStarted += 1;
  const load = loadsStarted;
  let offer: LifetimeSaleOffer | null = null;
  let failed = true;
  try {
    const [regular, firstRead] = await Promise.all([
      fetchRevenueCatOfferings(),
      fetchRevenueCatAllOfferings(),
    ]);
    // Both come from the store, so once the regular offering is in, the full
    // offering list usually is too. Retry once if only the list failed.
    const allOfferings =
      regular && firstRead === undefined ? await fetchRevenueCatAllOfferings() : firstRead;
    failed = !regular || allOfferings === undefined;
    if (failed || !allOfferings) return null;
    if (!sameScope(lastAsked, appUserId, firstAppOpen) || load < newestAnswered) return null;
    offer = resolveActiveLifetimeSaleOffer(allOfferings, regular, firstAppOpen, new Date());
    return offer;
  } finally {
    if (!failed && sameScope(lastAsked, appUserId, firstAppOpen) && load > newestAnswered) {
      newestAnswered = load;
      state = {
        appUserId,
        firstAppOpen,
        snapshot: offer ? { availability: 'available', offer } : UNAVAILABLE_SNAPSHOT,
      };
      availabilityListeners.forEach((listener) => listener());
    }
  }
}
