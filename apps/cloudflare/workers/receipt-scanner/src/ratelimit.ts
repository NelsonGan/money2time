// Per-user scan metering in D1 (scan_usage, one row per
// app_user_id/interval_unit/window_start). Each tier sets its own limit +
// interval via env; see interval.ts for the window math. A window's counter is
// shared across a tier change (an upgrading user keeps their count, gains the
// Pro ceiling). Rows carry expires_at so the daily cron can prune them.
//
// A Pro member can be given their own ceiling for one meter (quota_overrides,
// set by hand when someone asks for more): it replaces the tier's limit while
// they are Pro and the override has not expired, on the same window.
//
// Each client address also has a daily allowance of AI requests
// (takeAddressAttempt), kept in scan_usage as a 'day' row under a hashed address.

import type { Env } from './index';
import { formatInterval, type Interval, toInterval, windowEnd, windowStart } from './interval';

export interface QuotaDecision {
  allowed: boolean;
  used: number;
  limit: number;
  /** Formatted interval for logs/responses, e.g. 'month' or '100year'. */
  interval: string;
}

interface TierConfig {
  limit: number;
  interval: Interval;
}

/**
 * What is metered. Receipt scans and AI notification reviews have their own
 * counters and limits; each meter's rows live in its own table.
 */
export type Meter = 'scan' | 'notification';

const TABLES: Record<Meter, string> = {
  scan: 'scan_usage',
  notification: 'notification_review_usage',
};

// Free scans and free notification reviews are lifetime allowances (a 100-year
// window reuses the 'year' unit).
const FREE_FALLBACK: Interval = { count: 100, unit: 'year' };
// Pro monthly cap is a fair-use ceiling — the paywall advertises unlimited.
const PRO_FALLBACK: Interval = { count: 1, unit: 'month' };

function tierConfig(isPro: boolean, env: Env, meter: Meter): TierConfig {
  if (meter === 'notification') {
    // Free is a lifetime allowance of reviewed notifications; Pro's monthly cap
    // is fair use only (the paywall advertises it as unlimited).
    return isPro
      ? {
          limit: Number(env.NOTIFICATION_PRO_LIMIT) || 3000,
          interval: toInterval(env.NOTIFICATION_PRO_INTERVAL, PRO_FALLBACK),
        }
      : {
          limit: Number(env.NOTIFICATION_FREE_LIMIT) || 40,
          interval: toInterval(env.NOTIFICATION_FREE_INTERVAL, FREE_FALLBACK),
        };
  }
  if (isPro) {
    return {
      limit: Number(env.PRO_LIMIT) || 500,
      interval: toInterval(env.PRO_INTERVAL, PRO_FALLBACK),
    };
  }
  return {
    limit: Number(env.FREE_LIMIT) || 20,
    interval: toInterval(env.FREE_INTERVAL, FREE_FALLBACK),
  };
}

// Whether a scan is allowed for this user right now, without consuming quota.
export async function checkQuota(
  appUserId: string,
  isPro: boolean,
  env: Env,
  now: Date,
  meter: Meter = 'scan',
): Promise<QuotaDecision> {
  const tier = tierConfig(isPro, env, meter);
  const { interval } = tier;
  // One round trip: the window's count and, for Pro, the member's own ceiling.
  const row = await env.MONEY2TIME_D1_RECEIPT_SCANNER.prepare(
    `SELECT
         (SELECT count FROM ${TABLES[meter]}
           WHERE app_user_id = ?1 AND interval_unit = ?2 AND window_start = ?3) AS used,
         (SELECT pro_limit FROM quota_overrides
           WHERE ?6 = 1 AND app_user_id = ?1 AND meter = ?4
             AND (expires_at IS NULL OR expires_at > ?5)) AS override`,
  )
    .bind(appUserId, interval.unit, windowStart(interval, now), meter, now.getTime(), isPro ? 1 : 0)
    .first<{ used: number | null; override: number | null }>();
  const used = row?.used ?? 0;
  const limit = row?.override ?? tier.limit;
  return { allowed: used < limit, used, limit, interval: formatInterval(interval) };
}

// Atomic upsert of `amount` uses into the current window; returns the new total.
// Call only after a successful inference so failed scans don't burn quota.
/** The statement `consumeQuota` runs, for a caller batching it with other writes. */
export function consumeQuotaStatement(
  appUserId: string,
  isPro: boolean,
  env: Env,
  now: Date,
  meter: Meter = 'scan',
  amount = 1,
) {
  const { interval } = tierConfig(isPro, env, meter);
  return env.MONEY2TIME_D1_RECEIPT_SCANNER.prepare(
    `INSERT INTO ${TABLES[meter]} (app_user_id, interval_unit, window_start, count, expires_at)
       VALUES (?1, ?2, ?3, ?5, ?4)
       ON CONFLICT(app_user_id, interval_unit, window_start) DO UPDATE SET count = count + ?5
       RETURNING count`,
  ).bind(appUserId, interval.unit, windowStart(interval, now), windowEnd(interval, now), amount);
}

export async function consumeQuota(
  appUserId: string,
  isPro: boolean,
  env: Env,
  now: Date,
  meter: Meter = 'scan',
  amount = 1,
): Promise<number> {
  const row = await consumeQuotaStatement(appUserId, isPro, env, now, meter, amount).first<{
    count: number;
  }>();
  return row?.count ?? amount;
}

const DEFAULT_ADDRESS_DAILY_LIMIT = 1000;

/**
 * Counts one AI request against the address today and says whether it is within
 * AI_ADDRESS_DAILY_LIMIT. Taken before the model is asked, in one statement, so
 * requests at once are all counted. The row is `ip:` and a hash salted with the
 * day, so no address is stored and a hash says nothing tomorrow; an app user id
 * is always `m2t_…`, so the two never share a row. The daily cron prunes it.
 */
export async function takeAddressAttempt(address: string, env: Env, now: Date): Promise<boolean> {
  const day: Interval = { count: 1, unit: 'day' };
  const start = windowStart(day, now);
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${start}:${address}`),
  );
  const hex = [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const configured = Number(env.AI_ADDRESS_DAILY_LIMIT);
  const limit =
    Number.isInteger(configured) && configured > 0 ? configured : DEFAULT_ADDRESS_DAILY_LIMIT;
  const row = await env.MONEY2TIME_D1_RECEIPT_SCANNER.prepare(
    `INSERT INTO scan_usage (app_user_id, interval_unit, window_start, count, expires_at)
       VALUES (?1, 'day', ?2, 1, ?3)
       ON CONFLICT(app_user_id, interval_unit, window_start) DO UPDATE SET count = count + 1
       RETURNING count`,
  )
    .bind(`ip:${hex.slice(0, 32)}`, start, windowEnd(day, now))
    .first<{ count: number }>();
  return (row?.count ?? 1) <= limit;
}
