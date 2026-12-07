// Assistant credits: one question is one credit, however many model steps it
// takes. Each plan gets a monthly allowance (ASSISTANT_FREE_CREDITS,
// ASSISTANT_PRO_CREDITS) that starts again on the 1st (UTC). On top of it:
//
// - assistant_credit_overrides: one user's own monthly allowance in place of
//   their plan's (support, testers, a promotion), for one plan or both.
// - assistant_credit_grants: extra credits that last until they are used or
//   expire, spent only once the month's allowance is gone. Bought credits will
//   be grants (source 'purchase', reference = the store transaction, unique so
//   a purchase is never granted twice); support can grant them by hand today.
//
// A question is charged on its first successful step, once
// (assistant_questions remembers it, which also caps its steps), so a retry or
// a failed answer never costs a credit. Tables: apps/cloudflare/d1/receipt-scanner/schema.sql.

import type { Env } from '../index';
import { type Interval, toInterval, windowEnd, windowStart } from '../interval';

export interface CreditsEnv {
  ASSISTANT_FREE_CREDITS?: string;
  ASSISTANT_PRO_CREDITS?: string;
  /** How often the allowance starts again; default month. */
  ASSISTANT_CREDITS_INTERVAL?: string;
}

export interface CreditsState {
  plan: 'free' | 'pro';
  /** This period's allowance (the plan's, or the user's override). */
  limit: number;
  used: number;
  /** Allowance left plus extra credits. */
  remaining: number;
  /** Extra credits left (grants), spent after the allowance. */
  extra: number;
  /** When the allowance starts again (ISO). */
  resetsAt: string;
}

export interface QuestionState {
  /** Steps this question has taken so far (0 = new question). */
  steps: number;
  charged: boolean;
}

const DEFAULT_FREE = 10;
const DEFAULT_PRO = 300;
const MONTH: Interval = { count: 1, unit: 'month' };
/** How long a question is remembered: long enough for any retry. */
const QUESTION_TTL_MS = 2 * 24 * 60 * 60 * 1000;

function interval(env: Env): Interval {
  return toInterval(env.ASSISTANT_CREDITS_INTERVAL, MONTH);
}

function planAllowance(env: Env, isPro: boolean): number {
  const raw = Number(isPro ? env.ASSISTANT_PRO_CREDITS : env.ASSISTANT_FREE_CREDITS);
  return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : isPro ? DEFAULT_PRO : DEFAULT_FREE;
}

/** The user's credits now, and how far this question has gone. One round trip. */
export async function readCredits(
  env: Env,
  appUserId: string,
  isPro: boolean,
  now: Date,
  questionId?: string,
): Promise<{ credits: CreditsState; question: QuestionState }> {
  const period = interval(env);
  const nowMs = now.getTime();
  const row = await env.MONEY2TIME_D1_RECEIPT_SCANNER.prepare(
    `SELECT
       (SELECT count FROM assistant_usage
         WHERE app_user_id = ?1 AND interval_unit = ?2 AND window_start = ?3) AS used,
       (SELECT monthly_limit FROM assistant_credit_overrides
         WHERE app_user_id = ?1 AND plan IN ('any', ?4)
           AND (expires_at IS NULL OR expires_at > ?5)
         ORDER BY plan = 'any' LIMIT 1) AS override,
       (SELECT COALESCE(SUM(remaining), 0) FROM assistant_credit_grants
         WHERE app_user_id = ?1 AND remaining > 0
           AND (expires_at IS NULL OR expires_at > ?5)) AS extra,
       (SELECT steps FROM assistant_questions
         WHERE app_user_id = ?1 AND question_id = ?6) AS steps`,
  )
    .bind(appUserId, period.unit, windowStart(period, now), isPro ? 'pro' : 'free', nowMs, questionId ?? '')
    .first<{ used: number | null; override: number | null; extra: number | null; steps: number | null }>();
  const limit = row?.override ?? planAllowance(env, isPro);
  const used = row?.used ?? 0;
  const extra = row?.extra ?? 0;
  return {
    credits: {
      plan: isPro ? 'pro' : 'free',
      limit,
      used,
      extra,
      remaining: Math.max(0, limit - used) + extra,
      resetsAt: new Date(windowEnd(period, now)).toISOString(),
    },
    question: { steps: row?.steps ?? 0, charged: row?.steps != null },
  };
}

/**
 * Charges a new question one credit, from the allowance while it lasts and
 * then from the grant that expires first. Returns the credits after, or null
 * when this question was already charged (a concurrent retry got there first).
 */
export async function chargeQuestion(
  env: Env,
  appUserId: string,
  questionId: string,
  credits: CreditsState,
  now: Date,
): Promise<CreditsState | null> {
  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  const nowMs = now.getTime();
  const fromAllowance = credits.used < credits.limit;
  const inserted = await db
    .prepare(
      `INSERT INTO assistant_questions (app_user_id, question_id, charged_to, steps, created_at, expires_at)
       VALUES (?1, ?2, ?3, 1, ?4, ?5)
       ON CONFLICT(app_user_id, question_id) DO NOTHING`,
    )
    .bind(appUserId, questionId, fromAllowance ? 'allowance' : 'grant', nowMs, nowMs + QUESTION_TTL_MS)
    .run();
  if (!inserted.meta.changes) return null;
  if (fromAllowance) {
    const period = interval(env);
    await db
      .prepare(
        `INSERT INTO assistant_usage (app_user_id, interval_unit, window_start, count, expires_at)
         VALUES (?1, ?2, ?3, 1, ?4)
         ON CONFLICT(app_user_id, interval_unit, window_start) DO UPDATE SET count = count + 1`,
      )
      .bind(appUserId, period.unit, windowStart(period, now), windowEnd(period, now))
      .run();
    return { ...credits, used: credits.used + 1, remaining: Math.max(0, credits.remaining - 1) };
  }
  await db
    .prepare(
      `UPDATE assistant_credit_grants SET remaining = remaining - 1
        WHERE id = (SELECT id FROM assistant_credit_grants
                     WHERE app_user_id = ?1 AND remaining > 0
                       AND (expires_at IS NULL OR expires_at > ?2)
                     ORDER BY expires_at IS NULL, expires_at, created_at LIMIT 1)`,
    )
    .bind(appUserId, nowMs)
    .run();
  return { ...credits, extra: Math.max(0, credits.extra - 1), remaining: Math.max(0, credits.remaining - 1) };
}

/** Counts one more step of a question already charged. */
export function countStep(env: Env, appUserId: string, questionId: string) {
  return env.MONEY2TIME_D1_RECEIPT_SCANNER.prepare(
    'UPDATE assistant_questions SET steps = steps + 1 WHERE app_user_id = ?1 AND question_id = ?2',
  )
    .bind(appUserId, questionId)
    .run();
}

/**
 * Adds extra credits (a purchase, or support's gift). `reference` makes it
 * idempotent: granting the same reference twice adds them once.
 */
export async function grantCredits(
  env: Env,
  grant: {
    appUserId: string;
    credits: number;
    source: 'purchase' | 'gift' | 'promo';
    reference: string;
    expiresAt?: number | null;
    note?: string | null;
  },
  now: Date,
): Promise<boolean> {
  const result = await env.MONEY2TIME_D1_RECEIPT_SCANNER.prepare(
    `INSERT INTO assistant_credit_grants
       (id, app_user_id, credits, remaining, source, reference, expires_at, note, created_at)
     VALUES (?1, ?2, ?3, ?3, ?4, ?5, ?6, ?7, ?8)
     ON CONFLICT(reference) DO NOTHING`,
  )
    .bind(
      crypto.randomUUID(),
      grant.appUserId,
      grant.credits,
      grant.source,
      grant.reference,
      grant.expiresAt ?? null,
      grant.note ?? null,
      now.getTime(),
    )
    .run();
  return Boolean(result.meta.changes);
}

/** Statements for the daily prune. Grants are kept (they are the purchase record). */
export function pruneCreditStatements(env: Env, nowMs: number) {
  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  return [
    db.prepare('DELETE FROM assistant_usage WHERE expires_at <= ?1').bind(nowMs),
    db.prepare('DELETE FROM assistant_questions WHERE expires_at <= ?1').bind(nowMs),
    db.prepare('DELETE FROM assistant_credit_overrides WHERE expires_at <= ?1').bind(nowMs),
  ];
}
