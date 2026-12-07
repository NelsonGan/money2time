type MobilePlatform = "android" | "ios";
export type DownloadTarget = "app_store" | "google_play" | "none";

const PRODUCTION_HOSTS = new Set(["money2time.com", "www.money2time.com", "app.money2time.com", "group.money2time.com"]);

/**
 * The Web Dashboard lives on its own host. The same Next.js app
 * serves it; `src/proxy.ts` sends every path on an `app.` host to the
 * dashboard route. `app.localhost` stands in for it in development.
 */
export const APP_ORIGIN = "https://app.money2time.com";

/**
 * The dashboard in the visitor's language. English is unprefixed there as
 * here; the app host's proxy reads any other prefix.
 */
export function appUrl(locale: string): string {
  return locale === "en" ? APP_ORIGIN : `${APP_ORIGIN}/${locale}`;
}

export function isAppHost(hostname: string): boolean {
  return hostname.startsWith("app.");
}

/**
 * Groups on the web (shared albums in the code): where a group's invite link
 * opens, and where someone without the app joins and uses the group.
 * `src/proxy.ts` sends every page on a `group.` host to the album route;
 * `group.localhost` stands in for it in development.
 */
export const GROUPS_ORIGIN = "https://group.money2time.com";

export function isGroupsHost(hostname: string): boolean {
  return hostname.startsWith("group.");
}

/**
 * Groups were on album.money2time.com until early December 2026, then on
 * groups.money2time.com until later that month, and invite links already sent
 * still point at both, so every path on an `album.` or `groups.` host goes,
 * with its query, to the same address on the `group.` host:
 * https://group.money2time.com in production, and `group.localhost` on the
 * same port in development. `host` is the Host header, port included.
 */
export function legacyGroupHostRedirect(host: string, pathAndQuery: string): string | undefined {
  const match = /^(?:album|groups)\.([^:]+)(:\d+)?$/i.exec(host);
  if (!match) return undefined;
  const groupHost = `group.${match[1].toLowerCase()}`;
  if (isProductionHost(groupHost)) return `${GROUPS_ORIGIN}${pathAndQuery}`;
  return `http://${groupHost}${match[2] ?? ""}${pathAndQuery}`;
}

const IOS_PATTERN = /iphone|ipad|ipod/i;
const ANDROID_PATTERN = /android/i;
// Windows Phone user agents advertise "Android" for site compatibility.
const WINDOWS_PATTERN = /windows/i;

export function mobilePlatformFromUserAgent(
  userAgent: string | null | undefined,
): MobilePlatform | undefined {
  if (!userAgent) {
    return undefined;
  }

  if (IOS_PATTERN.test(userAgent)) {
    return "ios";
  }

  if (ANDROID_PATTERN.test(userAgent) && !WINDOWS_PATTERN.test(userAgent)) {
    return "android";
  }

  return undefined;
}

export function downloadTargetFromUserAgent(
  userAgent: string | null | undefined,
): DownloadTarget {
  const platform = mobilePlatformFromUserAgent(userAgent);
  if (platform === "ios") return "app_store";
  if (platform === "android") return "google_play";
  return "none";
}

export function isProductionHost(hostname: string): boolean {
  return PRODUCTION_HOSTS.has(hostname);
}
