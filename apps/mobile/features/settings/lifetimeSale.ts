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
 * Whether the store sells the sale to this customer: `unknown` until the store
 * first answers. The Settings card and the periodic paywall read it, so neither acts on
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
 * No regular prices, or a sale that could not be read, means the load failed
 * (offline, store down), which says nothing about the sale: what was known of
 * it, or not, stays. Else one failed read would list the regular Lifetime.
 */
export async function loadLifetimeSaleOffer(
  appUserId: string | null,
): Promise<LifetimeSaleOffer | null> {
  let offer: LifetimeSaleOffer | null = null;
  let failed = true;
  try {
    const [regular, firstRead] = await Promise.all([
      fetchRevenueCatOfferings(),
      fetchRevenueCatOfferingByIdentifier(LIFETIME_SALE.offeringIdentifier),
    ]);
    // Both prices come in one answer from the store, so once the regular one is
    // in, the sale's is too. Without this, a member who has the sale would find
    // neither price to buy: the paywall lists the sale in Lifetime's place.
    const sale =
      regular && firstRead === undefined
        ? await fetchRevenueCatOfferingByIdentifier(LIFETIME_SALE.offeringIdentifier)
        : firstRead;
    failed = !regular || sale === undefined;
    offer = buildLifetimeSaleOffer(regular, sale ?? null);
    return offer;
  } finally {
    if (!failed) {
      availability = { appUserId, state: offer ? 'available' : 'unavailable' };
      availabilityListeners.forEach((listener) => listener());
    }
  }
}
