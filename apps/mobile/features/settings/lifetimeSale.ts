import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  fetchRevenueCatAllOfferings,
  fetchRevenueCatOfferings,
  type RevenueCatOffering,
} from '~/services/revenueCat';

import {
  isLifetimeSaleOpen,
  type LifetimeSale,
  type LifetimeSaleOffer,
  nextLifetimeSaleBoundaryAt,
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
 * Whether the store sells an active remote sale to this customer:
 * - `unknown`: initial discovery has not settled yet.
 * - `available`: confirmed active remote sale (`offer` is non-null).
 * - `unavailable`: confirmed no eligible remote sale is open right now.
 * - `failed`: initial discovery failed (offline/store error); paywall &
 *   periodic prompts should not stay blocked indefinitely while retry runs.
 */
export type LifetimeSaleAvailability = 'unknown' | 'available' | 'unavailable' | 'failed';

export interface LifetimeSaleSnapshot {
  availability: LifetimeSaleAvailability;
  offer: LifetimeSaleOffer | null;
}

export type LifetimeSaleLoadResult =
  | { status: 'available'; offer: LifetimeSaleOffer }
  | { status: 'unavailable' }
  | { status: 'failed' }
  | { status: 'superseded' };

const MAX_TIMEOUT_MS = 2_147_483_647;
const UNKNOWN_SNAPSHOT: LifetimeSaleSnapshot = { availability: 'unknown', offer: null };
const UNAVAILABLE_SNAPSHOT: LifetimeSaleSnapshot = { availability: 'unavailable', offer: null };
const FAILED_SNAPSHOT: LifetimeSaleSnapshot = { availability: 'failed', offer: null };

let state: {
  appUserId: string | null;
  firstAppOpen: string | null;
  regular: RevenueCatOffering | null;
  allOfferings: readonly RevenueCatOffering[] | null;
  snapshot: LifetimeSaleSnapshot;
} = {
  appUserId: null,
  firstAppOpen: null,
  regular: null,
  allOfferings: null,
  snapshot: UNKNOWN_SNAPSHOT,
};
/** Whose sale was asked for last: an older customer's late answer is dropped. */
let lastAsked: { appUserId: string | null; firstAppOpen: string | null } | null = null;
/** Loads are numbered, so an older answer never replaces a newer one. */
let loadsStarted = 0;
let newestAnswered = 0;
let boundaryTimer: ReturnType<typeof setTimeout> | null = null;
const availabilityListeners = new Set<Listener>();

function notifyListeners() {
  availabilityListeners.forEach((listener) => listener());
}

function clearBoundaryTimer() {
  if (boundaryTimer !== null) {
    clearTimeout(boundaryTimer);
    boundaryTimer = null;
  }
}

function sameScope(
  a: { appUserId: string | null; firstAppOpen: string | null } | null,
  appUserId: string | null,
  firstAppOpen: string | null,
): boolean {
  return a !== null && a.appUserId === appUserId && a.firstAppOpen === firstAppOpen;
}

function isConfirmedAvailability(availability: LifetimeSaleAvailability): boolean {
  return availability === 'available' || availability === 'unavailable';
}

function scheduleBoundaryRefresh(now: Date) {
  clearBoundaryTimer();
  if (!state.allOfferings || !state.regular) return;
  const nextBoundary = nextLifetimeSaleBoundaryAt(state.allOfferings, now);
  if (nextBoundary === null) return;
  const delay = Math.max(1, Math.min(nextBoundary - now.getTime(), MAX_TIMEOUT_MS));
  const timer = setTimeout(() => {
    boundaryTimer = null;
    if (!state.allOfferings || !state.regular) return;
    const currentNow = new Date();
    const nextOffer = resolveActiveLifetimeSaleOffer(
      state.allOfferings,
      state.regular,
      state.firstAppOpen,
      currentNow,
    );
    const prev = state.snapshot;
    const changed =
      prev.offer?.sale.id !== nextOffer?.sale.id ||
      prev.offer?.offeringIdentifier !== nextOffer?.offeringIdentifier ||
      (prev.availability === 'available') !== (nextOffer !== null);
    state = {
      ...state,
      snapshot: nextOffer ? { availability: 'available', offer: nextOffer } : UNAVAILABLE_SNAPSHOT,
    };
    scheduleBoundaryRefresh(currentNow);
    if (changed) notifyListeners();
  }, delay);
  if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
    (timer as { unref?: () => void }).unref?.();
  }
  boundaryTimer = timer;
}

export function getLifetimeSaleSnapshot(
  appUserId: string | null,
  firstAppOpen: string | null = null,
): LifetimeSaleSnapshot {
  if (state.appUserId !== appUserId || state.firstAppOpen !== firstAppOpen) {
    return UNKNOWN_SNAPSHOT;
  }
  const { offer } = state.snapshot;
  const now = new Date();
  if (offer && !isLifetimeSaleOpen(offer.sale, now)) {
    const replacement =
      state.allOfferings && state.regular
        ? resolveActiveLifetimeSaleOffer(state.allOfferings, state.regular, firstAppOpen, now)
        : null;
    state = {
      ...state,
      snapshot: replacement
        ? { availability: 'available', offer: replacement }
        : UNAVAILABLE_SNAPSHOT,
    };
    return state.snapshot;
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
 * Returns a discriminated result so callers can distinguish confirmed
 * unavailability from a transient store failure or a superseded request.
 * A failed load preserves a previously confirmed active/unavailable state for
 * the same customer, while transitioning an initial `unknown` load to `failed`.
 */
export async function loadLifetimeSaleResult(
  appUserId: string | null,
  firstAppOpen: string | null = null,
): Promise<LifetimeSaleLoadResult> {
  lastAsked = { appUserId, firstAppOpen };
  loadsStarted += 1;
  const load = loadsStarted;
  let regular: RevenueCatOffering | null = null;
  let allOfferings: RevenueCatOffering[] | undefined;
  let offer: LifetimeSaleOffer | null = null;
  let failed = true;
  try {
    const [loadedRegular, firstRead] = await Promise.all([
      fetchRevenueCatOfferings(),
      fetchRevenueCatAllOfferings(),
    ]);
    regular = loadedRegular;
    // Both come from the store, so once the regular offering is in, the full
    // offering list usually is too. Retry once if only the list failed.
    allOfferings =
      regular && firstRead === undefined ? await fetchRevenueCatAllOfferings() : firstRead;
    failed = !regular || allOfferings === undefined;
    if (!sameScope(lastAsked, appUserId, firstAppOpen) || load < newestAnswered) {
      return { status: 'superseded' };
    }
    if (failed || !allOfferings) return { status: 'failed' };
    offer = resolveActiveLifetimeSaleOffer(allOfferings, regular, firstAppOpen, new Date());
    return offer ? { status: 'available', offer } : { status: 'unavailable' };
  } finally {
    if (sameScope(lastAsked, appUserId, firstAppOpen) && load > newestAnswered) {
      if (!failed && allOfferings && regular) {
        newestAnswered = load;
        const now = new Date();
        state = {
          appUserId,
          firstAppOpen,
          regular,
          allOfferings,
          snapshot: offer ? { availability: 'available', offer } : UNAVAILABLE_SNAPSHOT,
        };
        scheduleBoundaryRefresh(now);
        notifyListeners();
      } else {
        // Only mark initial discovery as failed; keep any previously confirmed
        // sale/unavailability for this customer intact across transient errors.
        const preserveExisting =
          state.appUserId === appUserId &&
          state.firstAppOpen === firstAppOpen &&
          isConfirmedAvailability(state.snapshot.availability);
        if (!preserveExisting) {
          newestAnswered = load;
          clearBoundaryTimer();
          state = {
            appUserId,
            firstAppOpen,
            regular: null,
            allOfferings: null,
            snapshot: FAILED_SNAPSHOT,
          };
          notifyListeners();
        }
      }
    }
  }
}

/** Convenience wrapper returning the active offer when available, else `null`. */
export async function loadLifetimeSaleOffer(
  appUserId: string | null,
  firstAppOpen: string | null = null,
): Promise<LifetimeSaleOffer | null> {
  const result = await loadLifetimeSaleResult(appUserId, firstAppOpen);
  return result.status === 'available' ? result.offer : null;
}

/** Resets module state and clears pending timers (for Jest isolation). */
export function resetLifetimeSaleStore(): void {
  clearBoundaryTimer();
  state = {
    appUserId: null,
    firstAppOpen: null,
    regular: null,
    allOfferings: null,
    snapshot: UNKNOWN_SNAPSHOT,
  };
  lastAsked = null;
  loadsStarted = 0;
  newestAnswered = 0;
}
