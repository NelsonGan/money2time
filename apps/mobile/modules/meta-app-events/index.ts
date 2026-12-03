import { requireOptionalNativeModule } from 'expo';

/** Native side of Meta app events; null on web, in tests and in older builds. */
export type MetaAppEventsNativeModule = {
  /** Starts the SDK with automatic install and launch events. Resolves false without config. */
  start(debug: boolean): Promise<boolean>;
  /** Keeps the SDK from starting or sending on its own on later launches. */
  disable(): Promise<void>;
  /**
   * Meta's anonymous install ID (RevenueCat's `$fbAnonId`), or null before
   * `start()`. Missing in builds before the RevenueCat Meta Ads integration.
   */
  getAnonymousId?(): Promise<string | null>;
  /**
   * Android only: the SIM's and mobile network's countries (uppercase ISO),
   * for the consent-region check. Synchronous. Missing on iOS and in older
   * builds.
   */
  getCountryHints?(): string[];
};

export function getMetaAppEventsModule(): MetaAppEventsNativeModule | null {
  return requireOptionalNativeModule<MetaAppEventsNativeModule>('MetaAppEvents');
}
