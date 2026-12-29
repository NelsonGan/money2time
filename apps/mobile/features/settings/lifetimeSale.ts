import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  fetchRevenueCatOfferingByIdentifier,
  fetchRevenueCatOfferings,
} from '~/services/revenueCat';

import {
  buildLifetimeSaleOffer,
  getOpenLifetimeSale,
  type LifetimeSale,
  type LifetimeSaleOffer,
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
 * Whether the store sells the running sale to this customer: `unknown` until the store
 * first answers. The Settings card and the periodic paywall read it, so neither acts on
 * a sale that cannot be bought (Apple has not approved the product, or it is
 * for members served other prices).
 */
export type LifetimeSaleAvailability = 'unknown' | 'available' | 'unavailable';
let availability: {
  appUserId: string | null;
  saleId: string | null;
  state: LifetimeSaleAvailability;
} = {
  appUserId: null,
  saleId: null,
  state: 'unknown',
};
/** Whose sale was asked for last: an older customer's late answer is dropped. */
let lastAskedFor: string | null = null;
/** Loads are numbered, so an older answer never replaces a newer one. */
let loadsStarted = 0;
let newestAnswered = 0;
const availabilityListeners = new Set<Listener>();

export function getLifetimeSaleAvailability(appUserId: string | null): LifetimeSaleAvailability {
  // An app left open from one sale to the next must ask again.
  const saleId = getOpenLifetimeSale(new Date())?.id;
  return availability.appUserId === appUserId && availability.saleId === saleId
    ? availability.state
    : 'unknown';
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
  const sale = getOpenLifetimeSale(new Date());
  if (!sale) return null;
  lastAskedFor = appUserId;
  loadsStarted += 1;
  const load = loadsStarted;
  let offer: LifetimeSaleOffer | null = null;
  let failed = true;
  try {
    const [regular, firstRead] = await Promise.all([
      fetchRevenueCatOfferings(),
      fetchRevenueCatOfferingByIdentifier(sale.offeringIdentifier),
    ]);
    // Both prices come in one answer from the store, so once the regular one is
    // in, the sale's is too. Without this, a member who has the sale would find
    // neither price to buy: the paywall lists the sale in Lifetime's place.
    const saleOffering =
      regular && firstRead === undefined
        ? await fetchRevenueCatOfferingByIdentifier(sale.offeringIdentifier)
        : firstRead;
    // It ended while the store was answering.
    if (getOpenLifetimeSale(new Date()) !== sale) return null;
    failed = !regular || saleOffering === undefined;
    offer = buildLifetimeSaleOffer(sale, regular, saleOffering ?? null);
    return offer;
  } finally {
    if (!failed && lastAskedFor === appUserId && load > newestAnswered) {
      newestAnswered = load;
      availability = { appUserId, saleId: sale.id, state: offer ? 'available' : 'unavailable' };
      availabilityListeners.forEach((listener) => listener());
    }
  }
}
