/**
 * PostHog feature flags, for rolling out and A/B testing new features.
 *
 * Add every flag the app reads to `FEATURE_FLAGS` so its key lives in one
 * place, then read it with `useFeatureFlag` in components or `getFeatureFlag`
 * elsewhere. Both return `undefined` until flags have loaded (or when PostHog
 * is disabled, as on web and in development), so always treat `undefined` as
 * "off" and keep the current behavior as the default branch.
 *
 * Cost: flag requests are only billed while the project has at least one
 * active flag. The SDK does not fetch flags at launch (`preloadFeatureFlags`
 * is off in services/posthog); it keeps the last ones on disk, and
 * `useFeatureFlag` reloads them when a screen reads a flag and they are more
 * than a day old (and the SDK reloads them itself on identify). Each read sends one `$feature_flag_called` per flag per
 * session (needed for experiment exposure), which counts against the event
 * budget; pass `{ sendEvent: false }` for reads that are not experiments.
 * Archive a flag in PostHog as soon as its rollout is complete.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { getPostHog } from './posthog';

/** Flag keys as configured in PostHog. */
export const FEATURE_FLAGS = {
  /** Who gets the Lifetime sale: `sale` or `control` (README › Lifetime sale). */
  lifetimeSale: 'lifetime_sale',
} as const satisfies Record<string, string>;

export type FeatureFlagValue = boolean | string | undefined;

export interface FeatureFlagReadOptions {
  /** Send `$feature_flag_called` (experiment exposure). Defaults to true. */
  sendEvent?: boolean;
  /** `useFeatureFlag` only: false neither reads nor fetches flags. Defaults to true. */
  enabled?: boolean;
}

/** The flag's current value; `undefined` while unknown. */
export function getFeatureFlag(key: string, options?: FeatureFlagReadOptions): FeatureFlagValue {
  try {
    return getPostHog()?.getFeatureFlag(key, { sendEvent: options?.sendEvent ?? true });
  } catch {
    return undefined;
  }
}

/** The flag's JSON payload, if it has one. */
export function getFeatureFlagPayload(key: string): unknown {
  try {
    return getPostHog()?.getFeatureFlagResult(key, { sendEvent: false })?.payload;
  } catch {
    return undefined;
  }
}

function subscribe(onChange: () => void): () => void {
  const posthog = getPostHog();
  if (!posthog) return () => undefined;
  return posthog.onFeatureFlags(() => onChange());
}

// Bump the version when a flag is added: phones then reload once at the next
// launch, instead of reading the new key from flags cached before it existed
// (which the SDK answers with `false`) for up to a day.
const FLAGS_LOADED_AT_KEY = '@m2t/feature_flags_loaded_at/v3';
const FLAGS_MAX_AGE_MS = 24 * 60 * 60 * 1000;
/** The reload running now, so screens reading flags together share it. */
let flagsRefresh: Promise<void> | null = null;
/** When flags last loaded, once read from storage (or set by a load). */
let flagsLoadedAt: number | null = null;

/**
 * Reloads the flags when the last load is over a day old (or never happened).
 * Called when a screen reads a flag; checked again on every call, so an app
 * left running for days still reloads them.
 */
export function refreshFeatureFlagsIfStale(): Promise<void> {
  if (flagsLoadedAt !== null && Date.now() - flagsLoadedAt < FLAGS_MAX_AGE_MS) {
    return Promise.resolve();
  }
  flagsRefresh ??= (async () => {
    const posthog = getPostHog();
    if (!posthog) return;
    try {
      flagsLoadedAt ??= Number((await AsyncStorage.getItem(FLAGS_LOADED_AT_KEY)) ?? 0);
      if (Date.now() - flagsLoadedAt < FLAGS_MAX_AGE_MS) return;
      // Resolves undefined, rather than throwing, when the request failed:
      // the cached flags stand, and the next screen to read one retries.
      if ((await posthog.reloadFeatureFlagsAsync()) === undefined) return;
      flagsLoadedAt = Date.now();
      await AsyncStorage.setItem(FLAGS_LOADED_AT_KEY, String(flagsLoadedAt));
    } catch {
      // Offline or unreadable: the cached flags stand, and a later read retries.
    }
  })().finally(() => {
    flagsRefresh = null;
  });
  return flagsRefresh;
}

/**
 * Subscribe a component to a flag. Re-renders when flags load or reload, and
 * reports exposure once the value is known (unless `sendEvent` is false).
 */
export function useFeatureFlag(key: string, options?: FeatureFlagReadOptions): FeatureFlagValue {
  const enabled = options?.enabled ?? true;
  const value = useSyncExternalStore(subscribe, () =>
    enabled ? getFeatureFlag(key, { sendEvent: false }) : undefined,
  );
  const sendEvent = options?.sendEvent ?? true;
  useEffect(() => {
    if (!enabled) return undefined;
    void refreshFeatureFlagsIfStale();
    // A reader can stay mounted for days: coming back to the app picks up a
    // change, and retries a load that failed offline.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refreshFeatureFlagsIfStale();
    });
    return () => subscription.remove();
  }, [enabled]);
  useEffect(() => {
    if (value !== undefined && sendEvent) getFeatureFlag(key, { sendEvent: true });
  }, [key, sendEvent, value]);
  return value;
}
