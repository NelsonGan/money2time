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

/** The sale price beside the member's regular one; null when it cannot be sold. */
export async function loadLifetimeSaleOffer(): Promise<LifetimeSaleOffer | null> {
  const [regular, sale] = await Promise.all([
    fetchRevenueCatOfferings(),
    fetchRevenueCatOfferingByIdentifier(LIFETIME_SALE.offeringIdentifier),
  ]);
  return buildLifetimeSaleOffer(regular, sale);
}

type Listener = () => void;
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
