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
// A question takes its credit on its first step, once (assistant_questions
// remembers it, which also caps its steps). A step that fails gives back what
// it took, and the app retries a failed question under the same id, so a
// question that never gets an answer costs nothing. Tables: apps/cloudflare/d1/receipt-scanner/schema.sql.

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
  const setting = (isPro ? env.ASSISTANT_PRO_CREDITS : env.ASSISTANT_FREE_CREDITS)?.trim();
  const raw = setting ? Number(setting) : NaN;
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

/** What a step may do: run (and whether it just took this question's credit), or why not. */
export type StepClaim =
  | {
      ok: true;
      /** This step's number within its question (1 = the first). */
      step: number;
      credits: CreditsState;
      /** Set when this step took the question's credit; a failed step gives it back. */
      charged?: { to: 'allowance' } | { to: 'grant'; grantId: string };
    }
  | { ok: false; reason: 'no_credits' | 'too_many_steps'; credits: CreditsState };

/**
 * Claims one model step of a question, before the model is called. The first
 * step of a new question takes its credit, from the allowance while it lasts
 * and then from the grant that expires first; later steps only count. Every
 * write is one atomic statement guarded by its limit, so requests sent at once
 * can never spend more than the user has. When the step then fails,
 * `releaseStep` gives back what it took, so a question that never answered
 * costs nothing and a retry of the same question id is free.
 */
export async function claimStep(
  env: Env,
  appUserId: string,
  isPro: boolean,
  questionId: string,
  maxSteps: number,
  now: Date,
): Promise<StepClaim> {
  const { credits, question } = await readCredits(env, appUserId, isPro, now, questionId);
  if (question.charged) return countStep(env, appUserId, questionId, maxSteps, credits);
  if (credits.remaining <= 0) return { ok: false, reason: 'no_credits', credits };

  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  const nowMs = now.getTime();
  const period = interval(env);
  let after: CreditsState;
  let charged: NonNullable<Extract<StepClaim, { ok: true }>['charged']>;
  const usage = await db
    .prepare(
      `INSERT INTO assistant_usage (app_user_id, interval_unit, window_start, count, expires_at)
       SELECT ?1, ?2, ?3, 1, ?4 WHERE ?5 > 0
       ON CONFLICT(app_user_id, interval_unit, window_start) DO UPDATE SET count = count + 1
         WHERE count < ?5
       RETURNING count`,
    )
    .bind(appUserId, period.unit, windowStart(period, now), windowEnd(period, now), credits.limit)
    .first<{ count: number }>();
  if (usage) {
    charged = { to: 'allowance' };
    after = { ...credits, used: usage.count, remaining: Math.max(0, credits.limit - usage.count) + credits.extra };
  } else {
    const grant = await db
      .prepare(
        `UPDATE assistant_credit_grants SET remaining = remaining - 1
          WHERE remaining > 0
            AND id = (SELECT id FROM assistant_credit_grants
                       WHERE app_user_id = ?1 AND remaining > 0
                         AND (expires_at IS NULL OR expires_at > ?2)
                       ORDER BY expires_at IS NULL, expires_at, created_at LIMIT 1)
          RETURNING id`,
      )
      .bind(appUserId, nowMs)
      .first<{ id: string }>();
    if (!grant) {
      return { ok: false, reason: 'no_credits', credits: { ...credits, used: credits.limit, extra: 0, remaining: 0 } };
    }
    charged = { to: 'grant', grantId: grant.id };
    const extra = Math.max(0, credits.extra - 1);
    after = { ...credits, used: Math.max(credits.used, credits.limit), extra, remaining: extra };
  }

  const inserted = await db
    .prepare(
      `INSERT INTO assistant_questions (app_user_id, question_id, charged_to, grant_id, steps, created_at, expires_at)
       VALUES (?1, ?2, ?3, ?4, 1, ?5, ?6)
       ON CONFLICT(app_user_id, question_id) DO NOTHING`,
    )
    .bind(
      appUserId,
      questionId,
      charged.to,
      charged.to === 'grant' ? charged.grantId : null,
      nowMs,
      nowMs + QUESTION_TTL_MS,
    )
    .run();
  if (!inserted.meta.changes) {
    // Another request charged this question first: give this credit back.
    await refund(env, appUserId, charged, now);
    return countStep(env, appUserId, questionId, maxSteps, credits);
  }
  return { ok: true, step: 1, credits: after, charged };
}

async function countStep(
  env: Env,
  appUserId: string,
  questionId: string,
  maxSteps: number,
  credits: CreditsState,
): Promise<StepClaim> {
  const row = await env.MONEY2TIME_D1_RECEIPT_SCANNER.prepare(
    `UPDATE assistant_questions SET steps = steps + 1
      WHERE app_user_id = ?1 AND question_id = ?2 AND steps < ?3
      RETURNING steps`,
  )
    .bind(appUserId, questionId, maxSteps)
    .first<{ steps: number }>();
  return row ? { ok: true, step: row.steps, credits } : { ok: false, reason: 'too_many_steps', credits };
}

async function refund(
  env: Env,
  appUserId: string,
  charged: NonNullable<Extract<StepClaim, { ok: true }>['charged']>,
  now: Date,
) {
  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  if (charged.to === 'grant') {
    await db
      .prepare('UPDATE assistant_credit_grants SET remaining = MIN(credits, remaining + 1) WHERE id = ?1')
      .bind(charged.grantId)
      .run();
    return;
  }
  const period = interval(env);
  await db
    .prepare(
      `UPDATE assistant_usage SET count = count - 1
        WHERE app_user_id = ?1 AND interval_unit = ?2 AND window_start = ?3 AND count > 0`,
    )
    .bind(appUserId, period.unit, windowStart(period, now))
    .run();
}

/**
 * Gives back what a failed step claimed: its credit when it was the
 * question's first step (and forgets the question), or else its step.
 */
export async function releaseStep(
  env: Env,
  appUserId: string,
  questionId: string,
  claim: Extract<StepClaim, { ok: true }>,
  now: Date,
): Promise<CreditsState> {
  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  if (!claim.charged) {
    await db
      .prepare(
        `UPDATE assistant_questions SET steps = steps - 1
          WHERE app_user_id = ?1 AND question_id = ?2 AND steps > 1`,
      )
      .bind(appUserId, questionId)
      .run();
    return claim.credits;
  }
  // Forget the question only while this step is its only one: when another
  // request has stepped on the same id since, the credit stays spent.
  const forgotten = await db
    .prepare(
      `DELETE FROM assistant_questions WHERE app_user_id = ?1 AND question_id = ?2 AND steps = 1
       RETURNING question_id`,
    )
    .bind(appUserId, questionId)
    .first();
  if (!forgotten) {
    await db
      .prepare(
        `UPDATE assistant_questions SET steps = steps - 1
          WHERE app_user_id = ?1 AND question_id = ?2 AND steps > 1`,
      )
      .bind(appUserId, questionId)
      .run();
    return claim.credits;
  }
  await refund(env, appUserId, claim.charged, now);
  const { credits } = claim;
  return claim.charged.to === 'allowance'
    ? { ...credits, used: Math.max(0, credits.used - 1), remaining: credits.remaining + 1 }
    : { ...credits, extra: credits.extra + 1, remaining: credits.remaining + 1 };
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
