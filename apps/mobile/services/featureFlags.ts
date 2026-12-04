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

import { getPostHog } from './posthog';

/** Flag keys as configured in PostHog. */
export const FEATURE_FLAGS = {
  /** Who may make a shared album (README: Shared albums rollout). */
  sharedAlbums: 'shared_albums',
} as const satisfies Record<string, string>;

export type FeatureFlagValue = boolean | string | undefined;

export interface FeatureFlagReadOptions {
  /** Send `$feature_flag_called` (experiment exposure). Defaults to true. */
  sendEvent?: boolean;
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

const FLAGS_LOADED_AT_KEY = '@m2t/feature_flags_loaded_at/v1';
const FLAGS_MAX_AGE_MS = 24 * 60 * 60 * 1000;
let flagsRefresh: Promise<void> | null = null;

/**
 * Reloads the flags when the last load is over a day old (or never happened),
 * once per launch at most. Called when a screen reads a flag.
 */
export function refreshFeatureFlagsIfStale(): Promise<void> {
  flagsRefresh ??= (async () => {
    const posthog = getPostHog();
    if (!posthog) return;
    try {
      const loadedAt = Number((await AsyncStorage.getItem(FLAGS_LOADED_AT_KEY)) ?? 0);
      if (Date.now() - loadedAt < FLAGS_MAX_AGE_MS) return;
      // Resolves undefined, rather than throwing, when the request failed.
      if ((await posthog.reloadFeatureFlagsAsync()) === undefined) {
        flagsRefresh = null;
        return;
      }
      await AsyncStorage.setItem(FLAGS_LOADED_AT_KEY, String(Date.now()));
    } catch {
      // Offline or unreadable: the cached flags stand, and the next launch retries.
      flagsRefresh = null;
    }
  })();
  return flagsRefresh;
}

/**
 * Subscribe a component to a flag. Re-renders when flags load or reload, and
 * reports exposure once the value is known (unless `sendEvent` is false).
 */
export function useFeatureFlag(key: string, options?: FeatureFlagReadOptions): FeatureFlagValue {
  const value = useSyncExternalStore(subscribe, () => getFeatureFlag(key, { sendEvent: false }));
  const sendEvent = options?.sendEvent ?? true;
  useEffect(() => {
    void refreshFeatureFlagsIfStale();
  }, []);
  useEffect(() => {
    if (value !== undefined && sendEvent) getFeatureFlag(key, { sendEvent: true });
  }, [key, sendEvent, value]);
  return value;
}
