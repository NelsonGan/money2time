import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  hasRedundantSubscription,
  isRevenueCatCustomerStateLifetime,
  isRevenueCatCustomerStateSubscriber,
  type RevenueCatCustomerState,
} from '~/services/revenueCat.shared';

import { whenAppUnlocked } from './lib/appLockState';
import { promptToCancelRedundantSubscription } from './lib/redundantSubscription';

const DAY_MS = 24 * 60 * 60 * 1000;
/** Stores settle or drop a waiting payment within days; after that it is no news. */
const PENDING_DAYS = 3;
const pendingKey = (appUserId: string | null) => `m2t.lifetimeUpgrade.pending.${appUserId}`;

let last: { appUserId: string | null; state: RevenueCatCustomerState } | null = null;
/** Who has seen the prompt for the Lifetime they have now. */
let told: { appUserId: string | null } | null = null;
// One at a time, so two updates in a row cannot both find the same purchase.
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task);
  queue = run.catch(() => undefined);
  return run;
}

/**
 * Lifetime does not end an old subscription. When it arrives beside one that
 * still renews, says so once: bought, restored, or approved by the store later,
 * even after a restart. Call it with every state read for this customer;
 * `restored` for one they asked for, which counts whatever was known before.
 */
export function noteLifetimeUpgrade(
  appUserId: string | null,
  state: RevenueCatCustomerState | null,
  { restored = false }: { restored?: boolean } = {},
): Promise<void> {
  // A failed read says nothing.
  if (!state) return Promise.resolve();
  const previous = last?.appUserId === appUserId ? last.state : null;
  last = { appUserId, state };
  if (!isRevenueCatCustomerStateLifetime(state)) {
    told = null;
    return Promise.resolve();
  }
  const arrived = restored || (!!previous && !isRevenueCatCustomerStateLifetime(previous));
  return enqueue(async () => {
    const key = pendingKey(appUserId);
    const wasPending = (await AsyncStorage.getItem(key).catch(() => null)) !== null;
    if (!arrived && !wasPending) return;
    // A native alert would show above the lock.
    await whenAppUnlocked();
    if (last?.appUserId !== appUserId || !isRevenueCatCustomerStateLifetime(last.state)) return;
    if (wasPending) await AsyncStorage.removeItem(key);
    if (told?.appUserId === appUserId || !hasRedundantSubscription(last.state)) return;
    told = { appUserId };
    promptToCancelRedundantSubscription();
  });
}

/** The store has yet to confirm a purchase; only a subscriber's can be an upgrade. */
export function noteLifetimeUpgradePending(appUserId: string | null): Promise<void> {
  return enqueue(async () => {
    if (last?.appUserId !== appUserId || !isRevenueCatCustomerStateSubscriber(last.state)) return;
    await AsyncStorage.setItem(pendingKey(appUserId), String(Date.now()));
  });
}

/** Whether a Lifetime this subscriber bought is still on its way. */
export async function isLifetimeUpgradePending(
  appUserId: string | null,
  state: RevenueCatCustomerState | null,
): Promise<boolean> {
  if (!isRevenueCatCustomerStateSubscriber(state)) return false;
  const since = await AsyncStorage.getItem(pendingKey(appUserId)).catch(() => null);
  return since !== null && Date.now() - Number(since) < PENDING_DAYS * DAY_MS;
}
