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

/** `next.config.ts`'s host match for the groups host's security headers. */
export const GROUPS_HOST_PATTERN = "group\\..*";

/**
 * The MCP connector's host. The cloud-sync Worker owns it and answers MCP
 * and OAuth there; it passes every other path to this site over a service
 * binding, so connecting an assistant signs in at `/connect/<id>` and the
 * connected assistants are at `/`. `src/proxy.ts` sends every page on an
 * `mcp.` host to the MCP route; `mcp.localhost` stands in for it in
 * development.
 */
export const MCP_ORIGIN = "https://mcp.money2time.com";

export function isMcpHost(hostname: string): boolean {
  return hostname.startsWith("mcp.");
}

/** `next.config.ts`'s host match for the MCP host's security headers. */
export const MCP_HOST_PATTERN = "mcp\\..*";

/**
 * Where the groups host's old MCP pages (`/mcp`, `/mcp/connect/<id>`) are
 * now on the MCP host, for `src/proxy.ts` to redirect a link from before the
 * move. Null for any other path.
 */
export function movedMcpPath(pathname: string): string | null {
  if (pathname === "/mcp" || pathname === "/mcp/") return "/";
  const connect = /^\/mcp\/connect\/([a-f0-9]{64})$/.exec(pathname);
  return connect ? `/connect/${connect[1]}` : null;
}

/**
 * Which of the website's API (`/api/*`, `src/lib/album/server.ts`) a host
 * serves: groups on the groups host; on the MCP host only the session
 * (signing in and out) and the MCP decisions its page makes, and those
 * decisions nowhere else.
 */
export function apiAllowed(host: string, pathname: string): boolean {
  const first = pathname.split("/").filter(Boolean)[1];
  if (isMcpHost(host)) return first === "session" || first === "mcp";
  return isGroupsHost(host) && first !== "mcp";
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
