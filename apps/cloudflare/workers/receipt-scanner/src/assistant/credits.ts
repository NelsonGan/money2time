// Assistant credits: one question is one credit, however many model steps it
// takes. Each plan gets a monthly allowance (ASSISTANT_FREE_CREDITS,
// ASSISTANT_PRO_CREDITS) that starts again on the 1st (UTC). On top of it:
//
// - assistant_credit_overrides: one user's own monthly allowance in place of
//   their plan's (support, testers, a promotion), for one plan or both.
// - assistant_credit_grants: extra credits that last until they are used or
//   expire, spent only once the month's allowance is gone. Bought credits will
//   be grants (source 'purchase', reference = the store transaction, unique so
//   a purchase is never granted twice); support grants them by hand today, with
//   SQL (README).
//
// A question takes its credit on its first step, once (assistant_question_charges
// remembers it, which also caps its steps). A step no model answered gives
// back what it took (route.ts decides; one a model may have billed keeps it),
// and the app retries a failed question under the same id, which is never
// charged twice. A question the user drops before its answer gives its credit
// back (cancelQuestion), and the question stays marked cancelled until it
// expires, so a step of it that reaches the Worker after the cancel is refused
// instead of charged again. Every charge, refund and cancel is one D1 batch, which
// runs as one transaction: a request cut off half way never leaves a credit
// taken without its question, or the other way round. Tables:
// apps/cloudflare/d1/receipt-scanner/schema.sql.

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

type CreditsRow = { used: number | null; override: number | null; extra: number | null };

/** The statement that reads the user's credits; the last one of every batch, for the state after it. */
function creditsStatement(env: Env, accountId: string, isPro: boolean, now: Date) {
  const period = interval(env);
  return env.MONEY2TIME_D1_RECEIPT_SCANNER.prepare(
    `SELECT
       (SELECT count FROM assistant_usage
         WHERE account_id = ?1 AND interval_unit = ?2 AND window_start = ?3) AS used,
       (SELECT monthly_limit FROM assistant_credit_overrides
         WHERE account_id = ?1 AND plan IN ('any', ?4)
           AND (expires_at IS NULL OR expires_at > ?5)
         ORDER BY plan = 'any' LIMIT 1) AS override,
       (SELECT COALESCE(SUM(remaining), 0) FROM assistant_credit_grants
         WHERE account_id = ?1 AND remaining > 0
           AND (expires_at IS NULL OR expires_at > ?5)) AS extra`,
  ).bind(accountId, period.unit, windowStart(period, now), isPro ? 'pro' : 'free', now.getTime());
}

function toCredits(env: Env, isPro: boolean, now: Date, row: CreditsRow | null | undefined): CreditsState {
  const limit = row?.override ?? planAllowance(env, isPro);
  const used = row?.used ?? 0;
  const extra = row?.extra ?? 0;
  return {
    plan: isPro ? 'pro' : 'free',
    limit,
    used,
    extra,
    remaining: Math.max(0, limit - used) + extra,
    resetsAt: new Date(windowEnd(interval(env), now)).toISOString(),
  };
}

/** The user's credits now. */
export async function readCredits(env: Env, accountId: string, isPro: boolean, now: Date): Promise<CreditsState> {
  return toCredits(env, isPro, now, await creditsStatement(env, accountId, isPro, now).first<CreditsRow>());
}

/** The rows a batch statement returned. */
function rowsOf<T>(result: D1Result | undefined): T[] {
  return (result?.results ?? []) as T[];
}

/** Where a question's credit came from: the period's allowance, or a grant. */
type Charge = { to: 'allowance' } | { to: 'grant'; grantId: string };

/** What a step may do: run (and whether it just took this question's credit), or why not. */
export type StepClaim =
  | {
      ok: true;
      /** This step's number within its question (1 = the first). */
      step: number;
      credits: CreditsState;
      /** This request's mark on the question, so only it can give back what it took. */
      token: string;
      /** Set when this step took the question's credit; a failed step gives it back. */
      charged?: Charge;
    }
  | { ok: false; reason: 'no_credits' | 'too_many_steps' | 'cancelled'; credits: CreditsState };

/**
 * Claims one model step of a question, before the model is called, in one
 * batch (one transaction, so requests sent at once can never spend more than
 * the user has, and none is left half done):
 *
 * 1. a question already charged counts the step, up to `maxSteps`;
 * 2. a new one is inserted under this request's token, its charge decided in
 *    the same statement: the allowance while it lasts, then the grant that
 *    expires first, or nothing;
 * 3. the allowance or the grant pays, only for the row with this token;
 * 4. a row nothing could pay for is removed again;
 * 5. the question's row and the credits after are read back.
 *
 * When no model then answers, `releaseStep` gives back what it took, and a
 * retry of the same question id is never charged again.
 */
export async function claimStep(
  env: Env,
  accountId: string,
  isPro: boolean,
  questionId: string,
  maxSteps: number,
  now: Date,
): Promise<StepClaim> {
  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  const period = interval(env);
  const nowMs = now.getTime();
  const token = crypto.randomUUID();
  // ?1 account, ?2 question, ?3 token.
  const mine = 'account_id = ?1 AND question_id = ?2 AND claim = ?3';
  const results = await db.batch([
    db
      .prepare(
        `UPDATE assistant_question_charges SET steps = steps + 1
          WHERE account_id = ?1 AND question_id = ?2 AND steps < ?3 AND cancelled = 0
          RETURNING steps`,
      )
      .bind(accountId, questionId, maxSteps),
    db
      .prepare(
        `WITH
           allowance AS (
             SELECT COALESCE(
                      (SELECT monthly_limit FROM assistant_credit_overrides
                        WHERE account_id = ?1 AND plan IN ('any', ?7)
                          AND (expires_at IS NULL OR expires_at > ?8)
                        ORDER BY plan = 'any' LIMIT 1),
                      ?9)
                    > COALESCE(
                      (SELECT count FROM assistant_usage
                        WHERE account_id = ?1 AND interval_unit = ?4 AND window_start = ?5),
                      0) AS has_room),
           first_grant AS (
             SELECT id FROM assistant_credit_grants
              WHERE account_id = ?1 AND remaining > 0
                AND (expires_at IS NULL OR expires_at > ?8)
              ORDER BY expires_at IS NULL, expires_at, created_at LIMIT 1)
         INSERT INTO assistant_question_charges
           (account_id, question_id, claim, charged_to, grant_id, interval_unit, window_start, steps, answered, created_at, expires_at)
         SELECT ?1, ?2, ?3,
                CASE WHEN allowance.has_room THEN 'allowance'
                     WHEN (SELECT id FROM first_grant) IS NOT NULL THEN 'grant' END,
                CASE WHEN allowance.has_room THEN NULL ELSE (SELECT id FROM first_grant) END,
                ?4, ?5, 1, 0, ?8, ?6
           FROM allowance WHERE 1
         ON CONFLICT(account_id, question_id) DO NOTHING`,
      )
      .bind(
        accountId,
        questionId,
        token,
        period.unit,
        windowStart(period, now),
        nowMs + QUESTION_TTL_MS,
        isPro ? 'pro' : 'free',
        nowMs,
        planAllowance(env, isPro),
      ),
    db
      .prepare(
        `INSERT INTO assistant_usage (account_id, interval_unit, window_start, count, expires_at)
         SELECT ?1, interval_unit, window_start, 1, ?4 FROM assistant_question_charges
          WHERE ${mine} AND charged_to = 'allowance'
         ON CONFLICT(account_id, interval_unit, window_start) DO UPDATE SET count = count + 1`,
      )
      .bind(accountId, questionId, token, windowEnd(period, now)),
    db
      .prepare(
        `UPDATE assistant_credit_grants SET remaining = remaining - 1
          WHERE remaining > 0
            AND id = (SELECT grant_id FROM assistant_question_charges WHERE ${mine} AND charged_to = 'grant')`,
      )
      .bind(accountId, questionId, token),
    db
      .prepare(`DELETE FROM assistant_question_charges WHERE ${mine} AND charged_to IS NULL`)
      .bind(accountId, questionId, token),
    db
      .prepare(
        `SELECT claim = ?3 AS mine, charged_to, grant_id, cancelled FROM assistant_question_charges
          WHERE account_id = ?1 AND question_id = ?2`,
      )
      .bind(accountId, questionId, token),
    creditsStatement(env, accountId, isPro, now),
  ]);
  const stepped = rowsOf<{ steps: number }>(results[0])[0];
  const question = rowsOf<{
    mine: number;
    charged_to: 'allowance' | 'grant';
    grant_id: string | null;
    cancelled: number;
  }>(results[5])[0];
  const credits = toCredits(env, isPro, now, rowsOf<CreditsRow>(results[6])[0]);
  if (!question) return { ok: false, reason: 'no_credits', credits };
  if (question.cancelled) return { ok: false, reason: 'cancelled', credits };
  if (question.mine) {
    const charged: Charge =
      question.charged_to === 'grant' ? { to: 'grant', grantId: question.grant_id ?? '' } : { to: 'allowance' };
    return { ok: true, step: 1, credits, token, charged };
  }
  return stepped ? { ok: true, step: stepped.steps, credits, token } : { ok: false, reason: 'too_many_steps', credits };
}

/**
 * The statements that give back a question's credit (to the allowance window
 * or the grant it came from), for the rows `where` picks (?1 account,
 * ?2 question, then the statement's own parameters). The caller's next
 * statement forgets the charge.
 */
function refundStatements(env: Env, where: string, params: (string | number)[]) {
  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  return [
    db
      .prepare(
        `UPDATE assistant_usage SET count = count - 1
          WHERE count > 0 AND EXISTS (
            SELECT 1 FROM assistant_question_charges AS q
             WHERE ${where} AND q.charged_to = 'allowance'
               AND q.account_id = assistant_usage.account_id
               AND q.interval_unit = assistant_usage.interval_unit
               AND q.window_start = assistant_usage.window_start)`,
      )
      .bind(...params),
    db
      .prepare(
        `UPDATE assistant_credit_grants SET remaining = MIN(credits, remaining + 1)
          WHERE id = (SELECT q.grant_id FROM assistant_question_charges AS q WHERE ${where} AND q.charged_to = 'grant')`,
      )
      .bind(...params),
  ];
}

/**
 * Gives back what a failed step claimed, in one batch: its credit when it was
 * the question's first step and nothing has stepped on the question since (the
 * question is forgotten), or else its step. A question cancelled meanwhile has
 * no row left, so nothing is given back twice.
 */
export async function releaseStep(
  env: Env,
  accountId: string,
  isPro: boolean,
  questionId: string,
  claim: Extract<StepClaim, { ok: true }>,
  now: Date,
): Promise<CreditsState> {
  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  const firstStep = 'q.account_id = ?1 AND q.question_id = ?2 AND q.claim = ?3 AND q.steps = 1 AND q.cancelled = 0';
  const params = [accountId, questionId, claim.charged ? claim.token : ''];
  const results = await db.batch([
    ...refundStatements(env, firstStep, params),
    db.prepare(`DELETE FROM assistant_question_charges AS q WHERE ${firstStep}`).bind(...params),
    db
      .prepare(
        `UPDATE assistant_question_charges SET steps = steps - 1
          WHERE account_id = ?1 AND question_id = ?2 AND steps > 1 AND cancelled = 0`,
      )
      .bind(accountId, questionId),
    creditsStatement(env, accountId, isPro, now),
  ]);
  return toCredits(env, isPro, now, rowsOf<CreditsRow>(results.at(-1))[0]);
}

/**
 * The user dropped a question before its answer: its credit goes back and the
 * question is marked cancelled, in one batch, so a step of it still on its way
 * is refused rather than charged. The mark is written even when no step has
 * arrived yet (the cancel overtook it). An answered question keeps its credit;
 * cancelling twice gives back once.
 */
export async function cancelQuestion(
  env: Env,
  accountId: string,
  isPro: boolean,
  questionId: string,
  now: Date,
): Promise<CreditsState> {
  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  const period = interval(env);
  const nowMs = now.getTime();
  const results = await db.batch([
    ...refundStatements(env, 'q.account_id = ?1 AND q.question_id = ?2 AND q.answered = 0 AND q.cancelled = 0', [
      accountId,
      questionId,
    ]),
    db
      .prepare(
        `INSERT INTO assistant_question_charges
           (account_id, question_id, claim, charged_to, grant_id, interval_unit, window_start, steps, answered, cancelled, created_at, expires_at)
         VALUES (?1, ?2, '', NULL, NULL, ?3, ?4, 0, 0, 1, ?5, ?6)
         ON CONFLICT(account_id, question_id) DO UPDATE
           SET cancelled = 1, charged_to = NULL, grant_id = NULL
           WHERE answered = 0`,
      )
      .bind(accountId, questionId, period.unit, windowStart(period, now), nowMs, nowMs + QUESTION_TTL_MS),
    creditsStatement(env, accountId, isPro, now),
  ]);
  return toCredits(env, isPro, now, rowsOf<CreditsRow>(results.at(-1))[0]);
}

/**
 * Marks the question answered, so cancelling it later gives nothing back.
 * False when it was cancelled while this step ran: the answer is not given.
 */
export async function markAnswered(env: Env, accountId: string, questionId: string): Promise<boolean> {
  const row = await env.MONEY2TIME_D1_RECEIPT_SCANNER.prepare(
    `UPDATE assistant_question_charges SET answered = 1
      WHERE account_id = ?1 AND question_id = ?2 AND cancelled = 0
      RETURNING question_id`,
  )
    .bind(accountId, questionId)
    .first();
  return row !== null;
}

/** Statements for the daily prune. Grants are kept (they are the purchase record). */
export function pruneCreditStatements(env: Env, nowMs: number) {
  const db = env.MONEY2TIME_D1_RECEIPT_SCANNER;
  return [
    db.prepare('DELETE FROM assistant_usage WHERE expires_at <= ?1').bind(nowMs),
    db.prepare('DELETE FROM assistant_question_charges WHERE expires_at <= ?1').bind(nowMs),
    db.prepare('DELETE FROM assistant_credit_overrides WHERE expires_at <= ?1').bind(nowMs),
  ];
}
