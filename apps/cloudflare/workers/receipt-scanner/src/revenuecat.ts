// Server-side Pro check. We verify the RevenueCat *entitlement*, not existence —
// GET /subscribers is get-or-create and can't prove a user is real; free-tier
// trust comes from the rate-limit caps instead.
//
// Each install has its own App User ID, so a phone signed in to a Cloud Sync
// account can be Pro through the account (a purchase on the user's other
// phone) with no entitlement of its own. When RevenueCat says this install is
// not Pro, the cloud-sync Worker answers for the account (CLOUD_SYNC_PRO), the
// same way the app's own Pro check does (README: Pro on every signed-in phone).

import type { Env } from './index';

const RC_BASE = 'https://api.revenuecat.com/v1/subscribers';
// Pro entitlements change rarely, so cache them long (avoids a blocking round
// trip per scan). Free results stay short so an upgrade is seen within a minute.
const PRO_CACHE_TTL_MS = 60 * 60 * 1000;
// Pro from the account ends when the phone signs out or the account loses
// Pro, which nothing tells this Worker, so it is asked again sooner.
const ACCOUNT_PRO_CACHE_TTL_MS = 5 * 60 * 1000;
const FREE_CACHE_TTL_MS = 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;
// Longer than cloud-sync's own RevenueCat timeout (6 s), which it may wait on
// to refresh a stale answer for the account's other phones.
const ACCOUNT_TIMEOUT_MS = 8000;

/** Where a Pro answer came from: the install's own purchase or its account. */
export type ProSource = 'store' | 'account' | 'none';

export interface EntitlementResult {
  isPro: boolean;
  /** Absent when answered from the cache. */
  source?: ProSource;
}

/** The cloud-sync Worker's AccountPro entrypoint (a service binding, RPC). */
export interface AccountProService {
  installHasPro(appUserId: string): Promise<boolean>;
  /** The Cloud Sync account a session token belongs to and whether it has Pro, or null. */
  sessionAccount(token: string): Promise<{ accountId: string; isPro: boolean } | null>;
}

// Whether the App User ID has Pro, its own or its account's, cached in D1 (1h
// its own Pro, 5 min the account's, 60s free). Fails closed to isPro:false on
// any error. The D1 table is only a cache: when D1 drops a query, the answer
// comes from RevenueCat and goes uncached rather than failing the request.
export async function getEntitlement(appUserId: string, env: Env): Promise<EntitlementResult> {
  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  const now = Date.now();
  const cached = await db
    .prepare('SELECT is_pro FROM entitlement_cache WHERE app_user_id = ?1 AND expires_at > ?2')
    .bind(appUserId, now)
    .first<{ is_pro: number }>()
    .catch((error: unknown) => cacheFailed('read', error));
  if (cached) return { isPro: cached.is_pro === 1 };

  // Asked together, so a free phone waits for the slower of the two, not both.
  const [store, account] = await Promise.all([
    fetchEntitlement(appUserId, env),
    accountHasPro(appUserId, env),
  ]);
  const source: ProSource = store ? 'store' : account ? 'account' : 'none';
  const isPro = source !== 'none';
  const ttl =
    source === 'store'
      ? PRO_CACHE_TTL_MS
      : source === 'account'
        ? ACCOUNT_PRO_CACHE_TTL_MS
        : FREE_CACHE_TTL_MS;
  await db
    .prepare(
      `INSERT INTO entitlement_cache (app_user_id, is_pro, expires_at)
       VALUES (?1, ?2, ?3)
       ON CONFLICT(app_user_id) DO UPDATE SET is_pro = ?2, expires_at = ?3`,
    )
    .bind(appUserId, isPro ? 1 : 0, now + ttl)
    .run()
    .catch((error: unknown) => cacheFailed('write', error));
  return { isPro, source };
}

function cacheFailed(op: 'read' | 'write', error: unknown): null {
  console.error(
    JSON.stringify({
      event: 'entitlement_cache_failed',
      op,
      message: error instanceof Error ? error.message : 'unknown',
    }),
  );
  return null;
}

// Whether the install gets Pro through its Cloud Sync account. Fails closed
// (not Pro) when the binding is missing, slow or errors, like the RevenueCat
// check, so a cloud-sync outage costs Pro users scans but never the scan path.
async function accountHasPro(appUserId: string, env: Env): Promise<boolean> {
  if (!env.CLOUD_SYNC_PRO) return false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      env.CLOUD_SYNC_PRO.installHasPro(appUserId).then((answer) => answer === true),
      new Promise<boolean>((resolve) => {
        timer = setTimeout(() => resolve(false), ACCOUNT_TIMEOUT_MS);
      }),
    ]);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'account_pro_failed',
        message: error instanceof Error ? error.message : 'unknown',
      }),
    );
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchEntitlement(appUserId: string, env: Env): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(`${RC_BASE}/${encodeURIComponent(appUserId)}`, {
      headers: {
        Authorization: `Bearer ${env.REVENUECAT_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });
    if (!res.ok) return false;
    const body = (await res.json()) as RevenueCatSubscriberResponse;
    const entitlement = body?.subscriber?.entitlements?.[env.ENTITLEMENT_ID];
    if (!entitlement) return false;
    // Lifetime / non-consumable entitlements have a null expires_date — active.
    if (entitlement.expires_date == null) return true;
    const expiresMs = Date.parse(entitlement.expires_date);
    return Number.isNaN(expiresMs) ? false : expiresMs > Date.now();
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

interface RevenueCatSubscriberResponse {
  subscriber?: {
    entitlements?: Record<string, { expires_date?: string | null } | undefined>;
  };
}
