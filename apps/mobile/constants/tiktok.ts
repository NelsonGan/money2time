/**
 * TikTok app events configuration (README "TikTok app events").
 *
 * Each store app is its own app data source in TikTok Events Manager (ad
 * account 7715057548025675828), with its own TikTok App ID and App Secret. The
 * IDs are public and checked in, like the Meta app ID. The App Secrets come
 * from the build's environment: EAS environment variables for store builds,
 * `apps/mobile/.env` locally. Like every `EXPO_PUBLIC_` value they are inlined
 * into the bundle, since the SDK needs them on the device (it signs its
 * requests with them); they stay out of the repository all the same. A
 * platform without its App Secret never starts the SDK, and sends nothing.
 */

export const TIKTOK_APPS = {
  ios: { appId: '6760418898', tiktokAppId: '7715053784212258837' },
  android: { appId: 'com.nelsongan.money2time', tiktokAppId: '7715054297922256916' },
} as const;

export type TikTokAppConfig = {
  /** The App Store ID or Play package name. */
  appId: string;
  /** The TikTok App ID from Events Manager. */
  tiktokAppId: string;
  /** The App Secret from Events Manager (the SDK calls it its access token). */
  appSecret: string;
};

function value(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  return trimmed ? trimmed : null;
}

/** This platform's configuration, or null when its App Secret is not set. */
export function getTikTokAppConfig(platform: string): TikTokAppConfig | null {
  // Each name is spelled out in full: Expo inlines only literal
  // `process.env.EXPO_PUBLIC_…` reads.
  if (platform === 'ios') {
    const appSecret = value(process.env.EXPO_PUBLIC_TIKTOK_IOS_APP_SECRET);
    return appSecret ? { ...TIKTOK_APPS.ios, appSecret } : null;
  }
  if (platform === 'android') {
    const appSecret = value(process.env.EXPO_PUBLIC_TIKTOK_ANDROID_APP_SECRET);
    return appSecret ? { ...TIKTOK_APPS.android, appSecret } : null;
  }
  return null;
}
