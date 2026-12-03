import { requireOptionalNativeModule } from 'expo';

export type TikTokStartOptions = {
  /** The App Store ID or Play package name. */
  appId: string;
  /** The TikTok App ID from Events Manager. */
  tiktokAppId: string;
  /** The App Secret from Events Manager (the SDK's "access token"). */
  appSecret: string;
  /** Debug mode: TikTok files the events as test events, and the SDK logs. */
  debug: boolean;
};

/** Native side of TikTok app events; null on web, in tests and in older builds. */
export type TikTokAppEventsNativeModule = {
  /** Starts the SDK with automatic install and launch events. Resolves false if it did not. */
  start(options: TikTokStartOptions): Promise<boolean>;
  /**
   * Attaches the RevenueCat app user ID to the SDK's events (the SDK sends it
   * SHA-256 hashed as `external_id`), so the trials and purchases the
   * ad-conversions Worker sends match this device. False before `start()`.
   */
  identify(externalId: string): Promise<boolean>;
  /**
   * Debug mode only: runs the SDK's own automatic purchase-tracking entry
   * points the way a failed config request does. True when the module's lock
   * stopped them. For verification; the app never calls it.
   */
  debugExerciseAutoPurchaseTracking?(): Promise<boolean>;
  /**
   * Sends a standard event (`StartTrial`, `Subscribe`, `Purchase`) with its
   * properties, at once. False before `start()`. Missing in builds before the
   * in-app purchase events.
   */
  trackEvent?(
    name: string,
    properties: Record<string, unknown>,
    eventId: string | null,
  ): Promise<boolean>;
};

export function getTikTokAppEventsModule(): TikTokAppEventsNativeModule | null {
  return requireOptionalNativeModule<TikTokAppEventsNativeModule>('TikTokAppEvents');
}
