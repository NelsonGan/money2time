/**
 * The over-the-air update server (README: OTA updates): the OTA Worker in
 * apps/cloudflare/workers/ota on its custom domain. The client API key that
 * goes with it is not checked in; builds get `EXPO_PUBLIC_HOT_UPDATER_API_KEY`
 * from the EAS production environment.
 */
export const OTA_BASE_URL =
  process.env.EXPO_PUBLIC_HOT_UPDATER_BASE_URL?.trim() || 'https://ota.money2time.com';

/** Must match `updateStrategy` in hot-updater.config.ts. */
export const OTA_UPDATE_STRATEGY = 'fingerprint' as const;

/**
 * The channel store builds are built with. Every store build is on it, so an
 * App Store, Play or TestFlight install starts on it.
 */
export const OTA_PRODUCTION_CHANNEL = 'production';

/**
 * The channel a TestFlight install follows instead (services/otaUpdates.native.ts).
 * CI deploys every app merge to it at once and promotes the same bundle to
 * production an hour later (README: OTA updates).
 */
export const OTA_BETA_CHANNEL = 'beta';
