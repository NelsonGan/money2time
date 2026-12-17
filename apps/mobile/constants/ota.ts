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
