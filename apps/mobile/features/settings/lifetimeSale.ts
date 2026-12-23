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

/** The sale price beside the member's regular one; null when it cannot be sold. */
export async function loadLifetimeSaleOffer(
  appUserId: string | null,
): Promise<LifetimeSaleOffer | null> {
  let offer: LifetimeSaleOffer | null = null;
  try {
    const [regular, sale] = await Promise.all([
      fetchRevenueCatOfferings(),
      fetchRevenueCatOfferingByIdentifier(LIFETIME_SALE.offeringIdentifier),
    ]);
    offer = buildLifetimeSaleOffer(regular, sale);
    return offer;
  } finally {
    availability = { appUserId, state: offer ? 'available' : 'unavailable' };
    availabilityListeners.forEach((listener) => listener());
  }
}

const listeners = new Set<Listener>();
let pending = false;

/** The member just logged an entry: a calm moment for `LifetimeSaleHost`. */
export function requestLifetimeSalePrompt(): void {
  pending = true;
  listeners.forEach((listener) => listener());
}

export function hasPendingLifetimeSalePrompt(): boolean {
  return pending;
}

export function clearPendingLifetimeSalePrompt(): void {
  pending = false;
}

export function subscribeLifetimeSalePrompt(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
