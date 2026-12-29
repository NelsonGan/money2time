import type { MarketRpc } from './mcp/investments';
import type { NotificationsRpc } from './push';

export interface Env {
  /** Better Auth tables plus this Worker's own (apps/cloudflare/d1/cloud-sync/schema.sql). */
  AUTH_DB: D1Database;
  /** The user's images, under `u/<userId>/<asset path>`. Private: only this Worker reads it. */
  MEDIA: R2Bucket;
  /** Cloudflare Email Service, for the sign-in codes. */
  EMAIL?: SendEmail;
  /** Live updates: one SyncHub (src/live.ts) per user, holding their apps' sockets. */
  SYNC_HUB: DurableObjectNamespace;
  /** POSTs to /api/auth per client IP. */
  AUTH_LIMITER?: RateLimit;
  MCP_LIMITER?: RateLimit;
  /** Live-update nudges per user. */
  NOTIFY_LIMITER?: RateLimit;
  /** Image uploads from the app, per user. */
  MEDIA_LIMITER?: RateLimit;
  /** Sign-in codes per recipient address. */
  OTP_LIMITER?: RateLimit;
  /**
   * The notifications Worker's RPC entrypoint (src/push.ts): phones' push
   * tokens and the sends. Unset (a local run without it): no push at all.
   */
  NOTIFICATIONS?: NotificationsRpc;
  /**
   * The market-data Worker's RPC entrypoint: what followed investments are
   * worth. Unset (a local run without it): at the last price typed.
   */
  MARKET?: MarketRpc;
  /**
   * The website's Worker (apps/web), which serves the MCP host's pages: the
   * connection page and the connected assistants. Unset (a local run without
   * it): those paths are not found.
   */
  WEB?: Fetcher;

  /** Public origin of this Worker, e.g. https://workers-cloud-sync.money2time.com. */
  BETTER_AUTH_URL: string;
  /** Dedicated MCP resource and OAuth issuer, separate from the app API. */
  MCP_ORIGIN: string;
  /**
   * Accounts that may sign in with a password, comma-separated emails: only
   * the directory reviewers' sample account (sample@money2time.com). Nobody
   * else has a password, and nobody can sign up with one.
   */
  REVIEW_ACCOUNTS?: string;
  /** OpenAI's domain-verification token, served at /.well-known/openai-apps-challenge on the MCP host. */
  OPENAI_APPS_CHALLENGE?: string;
  BETTER_AUTH_SECRET: string;
  /** Origin of shared-ledger invite links, e.g. https://ledger.money2time.com. Falls back to BETTER_AUTH_URL. */
  INVITE_URL?: string;
  /** Origin of shared-album invite links, e.g. https://group.money2time.com. Falls back to INVITE_URL. */
  ALBUM_INVITE_URL?: string;

  /** Comma-separated Google OAuth client ids whose ID tokens are accepted (iOS, Android, web). */
  GOOGLE_CLIENT_IDS: string;
  /** Comma-separated Apple audiences: the iOS bundle id, plus a Services ID if web sign-in is added. */
  APPLE_CLIENT_IDS: string;
  APPLE_APP_BUNDLE_IDENTIFIER: string;
  /** Sign in with Apple key, for revoking a user's Apple tokens on account deletion. */
  APPLE_TEAM_ID?: string;
  APPLE_KEY_ID?: string;
  /** The key's .p8 contents (PKCS#8 PEM). Secret. */
  APPLE_PRIVATE_KEY?: string;

  /** Sender for sign-in codes, on a domain onboarded to Email Service. */
  EMAIL_FROM: string;

  /**
   * Cloudflare Turnstile secret for the widget the app shows before sending a
   * sign-in code. Secret. Unset: no code is sent while TURNSTILE_ENFORCE is
   * `true`, and no Turnstile check is made otherwise.
   */
  TURNSTILE_SECRET_KEY?: string;
  /**
   * `true`: a code request without a token that verifies is refused. Anything
   * else: a missing token passes (app builds from before Turnstile) but a
   * token that is sent must still verify.
   */
  TURNSTILE_ENFORCE?: string;
  /** Comma-separated hostnames a token's page may be on (the app's WebView origin); empty skips the check. */
  TURNSTILE_HOSTNAMES?: string;

  REVENUECAT_ENTITLEMENT_ID: string;
  /** RevenueCat secret key (sk_…). Optional: without it the public app keys below are used. */
  REVENUECAT_SECRET_KEY?: string;
  /** Comma-separated RevenueCat public SDK keys (appl_…, goog_…), asked together. */
  REVENUECAT_PUBLIC_KEYS?: string;

  /** Turso organization slug and group for the per-user databases. */
  TURSO_ORG: string;
  TURSO_GROUP: string;
  TURSO_API_TOKEN?: string;
  /**
   * Local development only: hand every user this sync server (`tursodb … --sync-server`)
   * instead of a Turso Cloud database. Never set in production.
   */
  LOCAL_SYNC_URL?: string;
  /**
   * Local development only, and only with LOCAL_SYNC_URL: `true` makes every
   * account Pro; `cached` trusts `pro_links.is_pro` as stored (never asks
   * RevenueCat), so a test can make an account Pro or free with one D1 write.
   */
  DEV_ASSUME_PRO?: string;
  /**
   * Local development only: comma-separated sync servers (one
   * `tursodb … --sync-server` each) handed to shared ledgers in turn, since
   * Turso Cloud databases cannot be made locally.
   */
  LOCAL_LEDGER_SYNC_URLS?: string;
}

export function csv(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}
