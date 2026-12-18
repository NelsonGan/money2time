import type { ConfigContext, ExpoConfig } from 'expo/config';

const appJson = require('./app.json') as { expo: ExpoConfig };
const baseConfig = appJson.expo;

// Over-the-air updates come from HotUpdater on our own Cloudflare Worker
// (README: OTA updates), not expo-updates. expo-updates is gone on purpose:
// its launch path ran before React Native got a bundle, and when its cache
// resolution failed the app never received one. Sentry showed hundreds of
// users reaching `Expo Updates emergency launch` (`Launch asset not found for
// update`) across 1.3.3-1.4.3, and the rest sat on the native splash until a
// store update. HotUpdater's loader starts the built-in or the last verified
// bundle, verifies a new one at its first render and falls back on its own if
// that launch fails, and the app only checks in the background after it has
// rendered (services/otaUpdates.ts).
//
// The plugin embeds the update channel and the bundle-signing public key. A
// store build is always on `production`; HOT_UPDATER_CHANNEL only exists to
// build a local Release app on a test channel that no store build uses.
const OTA_CHANNEL = process.env.HOT_UPDATER_CHANNEL?.trim() || 'production';
const OTA_PUBLIC_KEY_PATH = './keys/hot-updater-public-key.pem';

function applyHotUpdater(cfg: ExpoConfig): ExpoConfig {
  if (process.env.EAS_BUILD_PROFILE === 'production') {
    if (OTA_CHANNEL !== 'production') {
      throw new Error(
        `HOT_UPDATER_CHANNEL is "${OTA_CHANNEL}" in a production store build; store builds use "production".`,
      );
    }
    if (!process.env.EXPO_PUBLIC_HOT_UPDATER_API_KEY?.trim()) {
      throw new Error(
        'EXPO_PUBLIC_HOT_UPDATER_API_KEY is not set for this production build (EAS production environment).',
      );
    }
  }
  return {
    ...cfg,
    plugins: [
      ...(cfg.plugins ?? []),
      ['@hot-updater/expo', { channel: OTA_CHANNEL, publicKeyPath: OTA_PUBLIC_KEY_PATH }],
    ],
  };
}

// PostHog error tracking reads minified Hermes stacks and unsymbolicated native
// crashes unless the build uploads source maps and debug symbols. The upload
// needs a personal API key, which only exists as an EAS secret, so the config
// plugin that adds the upload steps is applied only when that key is present:
// local and CI builds without it keep building exactly as before
// (`eas-build-post-install` in package.json installs posthog-cli for the same
// condition).
const POSTHOG_SYMBOL_UPLOAD = Boolean(process.env.POSTHOG_CLI_API_KEY?.trim());

function applyPostHogSymbolUpload(cfg: ExpoConfig): ExpoConfig {
  if (!POSTHOG_SYMBOL_UPLOAD) return cfg;
  return {
    ...cfg,
    plugins: [
      ...(cfg.plugins ?? []),
      ['posthog-react-native/expo', { uploadNativeSymbols: true, skipOnConflict: true }],
    ],
  };
}

// The store version (CFBundleShortVersionString, versionName). It is not in
// app.json on purpose: app.json is a fingerprint input (hot-updater.config.ts),
// so every weekly version bump there would leave the version before it without
// OTA updates, though a version number changes nothing JavaScript can call.
// version.json, which the fingerprint does not read, holds the lowest version
// the next store build may have; the weekly store build passes APP_VERSION, the
// higher of that and the last store version with its patch raised
// (.github/scripts/store-version.sh; README: OTA updates). Raise version.json in
// a pull request for a minor or major release.
const VERSION_PATTERN = /^\d+\.\d+\.\d+$/;

function appVersion(): string {
  const version =
    process.env.APP_VERSION?.trim() || (require('./version.json') as { version: string }).version;
  if (!VERSION_PATTERN.test(version)) {
    throw new Error(`The app version must be MAJOR.MINOR.PATCH (got "${version}").`);
  }
  return version;
}

// Google Maps draws the maps on Android (react-native-maps; iOS uses Apple
// Maps, which needs no key). The key is restricted to the Maps SDK for Android
// in the money2time-expo Cloud project and comes from the environment (EAS env
// var for store builds, apps/mobile/.env locally), so the public repository
// never holds it. The Maps SDK crashes on a missing key but only logs an
// authorization failure on a wrong one, so a build without it gets a
// placeholder (a blank Android map, everything else working), and a store
// build for Android refuses to start without the real one.
const MISSING_GOOGLE_MAPS_KEY = 'missing-google-maps-android-key';

function applyGoogleMapsKey(cfg: ExpoConfig): ExpoConfig {
  const apiKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY?.trim();
  if (
    !apiKey &&
    process.env.EAS_BUILD_PROFILE === 'production' &&
    process.env.EAS_BUILD_PLATFORM === 'android'
  ) {
    throw new Error('GOOGLE_MAPS_ANDROID_API_KEY is not set for this production Android build.');
  }
  return {
    ...cfg,
    plugins: [
      ...(cfg.plugins ?? []),
      ['react-native-maps', { androidGoogleMapsApiKey: apiKey || MISSING_GOOGLE_MAPS_KEY }],
    ],
  };
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const merged: ExpoConfig = {
    ...baseConfig,
    ...config,
    version: appVersion(),
    extra: {
      ...baseConfig.extra,
      ...config.extra,
      // Tags every PostHog event (`app_variant`), so development traffic can
      // be filtered out of production reports.
      appVariant: process.env.APP_VARIANT || 'production',
    },
  };

  return applyPostHogSymbolUpload(applyHotUpdater(applyGoogleMapsKey(merged)));
};
