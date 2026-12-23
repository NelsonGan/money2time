import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  fetchRevenueCatOfferingByIdentifier,
  fetchRevenueCatOfferings,
} from '~/services/revenueCat';

import { buildLifetimeSaleOffer, LIFETIME_SALE, type LifetimeSaleOffer } from './lib/lifetimeSale';

/** Set once this sale has shown itself on this phone. A new sale has a new id. */
const SHOWN_KEY = `m2t.lifetimeSale.shown.${LIFETIME_SALE.id}`;

/** An unreadable record counts as shown: the sale must never show itself twice. */
export async function hasLifetimeSaleBeenShown(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(SHOWN_KEY)) !== null;
  } catch {
    return true;
  }
}

export async function markLifetimeSaleShown(): Promise<void> {
  await AsyncStorage.setItem(SHOWN_KEY, '1').catch(() => undefined);
}

type Listener = () => void;

/**
 * Whether the store sells the sale to this customer: `unknown` until the first
 * load. The Settings card and the periodic paywall read it, so neither acts on
 * a sale that cannot be bought (Apple has not approved the product, or the
 * customer is in a price test).
 */
export type LifetimeSaleAvailability = 'unknown' | 'available' | 'unavailable';
let availability: { appUserId: string | null; state: LifetimeSaleAvailability } = {
  appUserId: null,
  state: 'unknown',
};
const availabilityListeners = new Set<Listener>();

export function getLifetimeSaleAvailability(appUserId: string | null): LifetimeSaleAvailability {
  return availability.appUserId === appUserId ? availability.state : 'unknown';
}

export function subscribeLifetimeSaleAvailability(listener: Listener): () => void {
  availabilityListeners.add(listener);
  return () => {
    availabilityListeners.delete(listener);
  };
}

/**
 * The sale price beside the member's regular one; null when it cannot be sold.
 * No regular prices means the load failed (offline, store down): a sale already
 * known to be available stays so.
 */
export async function loadLifetimeSaleOffer(
  appUserId: string | null,
): Promise<LifetimeSaleOffer | null> {
  let offer: LifetimeSaleOffer | null = null;
  let failed = true;
  try {
    const [regular, sale] = await Promise.all([
      fetchRevenueCatOfferings(),
      fetchRevenueCatOfferingByIdentifier(LIFETIME_SALE.offeringIdentifier),
    ]);
    failed = !regular;
    offer = buildLifetimeSaleOffer(regular, sale);
    return offer;
  } finally {
    if (!failed || getLifetimeSaleAvailability(appUserId) !== 'available') {
      availability = { appUserId, state: offer ? 'available' : 'unavailable' };
      availabilityListeners.forEach((listener) => listener());
    }
  }
}

const listeners = new Set<Listener>();
/** Long enough to answer another prompt first; after that the moment has passed. */
const PENDING_MAX_AGE_MS = 3 * 60 * 1000;
let pendingSince: number | null = null;

/** The member just logged an entry: a calm moment for `LifetimeSaleHost`. */
export function requestLifetimeSalePrompt(): void {
  pendingSince = Date.now();
  listeners.forEach((listener) => listener());
}

export function hasPendingLifetimeSalePrompt(): boolean {
  if (pendingSince === null) return false;
  const age = Date.now() - pendingSince;
  return age >= 0 && age <= PENDING_MAX_AGE_MS;
}

export function clearPendingLifetimeSalePrompt(): void {
  pendingSince = null;
}

export function subscribeLifetimeSalePrompt(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
