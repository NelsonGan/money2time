-- D1 schema for the receipt-scanner Worker.
--
-- Tables:
--   1. scan_usage                  — per-user scan counter for the current metering window
--   2. entitlement_cache           — short-lived RevenueCat Pro/free cache
--   3. notification_review_usage   — the same counter for AI notification reviews
--   4. notification_review_charged — notification ids charged in the last day
--   5. quota_overrides             — a Pro member's own limit, set by hand on request
--
-- The metering cadence is configurable per tier (FREE_INTERVAL / PRO_INTERVAL =
-- day | week | month | year, with an optional count prefix like "100year" for
-- an effectively-lifetime window; see src/interval.ts), so scan_usage is NOT
-- tied to any single interval. A window is identified by two typed columns
-- rather than an encoded string: `interval_unit` (the cadence's base unit —
-- "100year" rows store 'year', so no new CHECK value is ever needed) and
-- `window_start` (epoch-ms at the window's UTC start). The Worker looks a row
-- up by an exact (app_user_id, interval_unit, window_start) match, served
-- straight from the primary-key index. Switching a tier's interval opens fresh
-- rows under the new (interval_unit, window_start); rows from different
-- cadences don't collide because the unit and window start are part of the key
-- (a monthly and a daily window can share a `window_start`).
--
-- D1 (SQLite) has no native TTL, so every row carries an `expires_at`
-- (epoch-ms). For scan_usage that is the epoch-ms at which the window resets and
-- the row can be pruned — the live counter is selected by (interval_unit,
-- window_start), not by `expires_at`. entitlement_cache is keyed by the stable
-- App User ID, so its `expires_at` is checked on read to expire the cache.
--
-- CI re-applies this file on every production Worker deploy (see
-- .github/workflows/cloudflare.yml), so it MUST stay idempotent — additive changes
-- only, guarded by IF NOT EXISTS. For a future destructive change (drop/rename),
-- switch to `wrangler d1 migrations`.
--
-- Apply manually (from apps/cloudflare/workers/receipt-scanner, where wrangler.toml lives) with:
--   wrangler d1 execute money2time-d1-receipt-scanner --remote --file=../../d1/receipt-scanner/schema.sql
-- (drop --remote for the local dev DB).

-- One row per user per metering window, identified by two typed columns — no
-- opaque composite string — so lookups and the upsert hit real, indexed columns.
CREATE TABLE IF NOT EXISTS scan_usage (
  app_user_id   TEXT    NOT NULL,           -- the app's App User ID (m2t_…)
  interval_unit TEXT    NOT NULL            -- the tier's cadence for this window
                CHECK (interval_unit IN ('day', 'week', 'month', 'year')),
  window_start  INTEGER NOT NULL,           -- epoch-ms at 00:00 UTC of the window start
  count         INTEGER NOT NULL DEFAULT 0, -- scans consumed in this window
  expires_at    INTEGER NOT NULL,           -- epoch-ms the window ends; prune after
  PRIMARY KEY (app_user_id, interval_unit, window_start)
);

-- Supports the cleanup sweep: DELETE FROM scan_usage WHERE expires_at <= <now>.
CREATE INDEX IF NOT EXISTS idx_scan_usage_expires ON scan_usage (expires_at);

CREATE TABLE IF NOT EXISTS entitlement_cache (
  app_user_id TEXT PRIMARY KEY,
  is_pro      INTEGER NOT NULL, -- 0 = free, 1 = pro
  -- epoch-ms; rows are only trusted while expires_at > now
  expires_at  INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_entitlement_cache_expires ON entitlement_cache (expires_at);

-- AI notification review usage: the same shape as scan_usage, metered apart so
-- receipt scans and reviewed notifications have their own allowances
-- (NOTIFICATION_FREE_LIMIT / NOTIFICATION_PRO_LIMIT). `count` is notifications
-- the model returned a decision for, not requests.
CREATE TABLE IF NOT EXISTS notification_review_usage (
  app_user_id   TEXT    NOT NULL,
  interval_unit TEXT    NOT NULL
                CHECK (interval_unit IN ('day', 'week', 'month', 'year')),
  window_start  INTEGER NOT NULL,
  count         INTEGER NOT NULL DEFAULT 0,
  expires_at    INTEGER NOT NULL,
  PRIMARY KEY (app_user_id, interval_unit, window_start)
);

CREATE INDEX IF NOT EXISTS idx_notification_review_usage_expires
  ON notification_review_usage (expires_at);

-- Notification ids charged to an AI review allowance in the last day, so a
-- batch the app re-sends (it lost the response when backgrounded) is not
-- charged twice.
CREATE TABLE IF NOT EXISTS notification_review_charged (
  app_user_id TEXT    NOT NULL,
  capture_id  TEXT    NOT NULL,
  expires_at  INTEGER NOT NULL,
  PRIMARY KEY (app_user_id, capture_id)
);

CREATE INDEX IF NOT EXISTS idx_notification_review_charged_expires
  ON notification_review_charged (expires_at);

-- A Pro member's own ceiling for one meter, in place of PRO_LIMIT or
-- NOTIFICATION_PRO_LIMIT, for members who ask for more (support, not code).
-- It applies only while they are Pro, on the tier's usual window, and until
-- `expires_at` (epoch-ms; NULL = until removed). `note` says who asked and why.
-- Set one with an upsert; see the README's receipt-scanner Worker section.
CREATE TABLE IF NOT EXISTS quota_overrides (
  app_user_id TEXT    NOT NULL,
  meter       TEXT    NOT NULL CHECK (meter IN ('scan', 'notification')),
  pro_limit   INTEGER NOT NULL CHECK (pro_limit >= 0),
  expires_at  INTEGER,
  note        TEXT,
  created_at  INTEGER NOT NULL,
  PRIMARY KEY (app_user_id, meter)
);

-- The money assistant (POST /assistant): one question is one credit, however
-- many model steps it takes. Credits belong to the signed-in Cloud Sync account
-- (`account_id`, the cloud-sync Worker's user id), so they follow it across
-- phones. See workers/receipt-scanner/src/assistant/credits.ts.

-- Credits used per period (ASSISTANT_CREDITS_INTERVAL, a calendar month by
-- default), the same shape as scan_usage.
CREATE TABLE IF NOT EXISTS assistant_usage (
  account_id    TEXT    NOT NULL,
  interval_unit TEXT    NOT NULL
                CHECK (interval_unit IN ('day', 'week', 'month', 'year')),
  window_start  INTEGER NOT NULL,
  count         INTEGER NOT NULL DEFAULT 0,
  expires_at    INTEGER NOT NULL,
  PRIMARY KEY (account_id, interval_unit, window_start)
);

CREATE INDEX IF NOT EXISTS idx_assistant_usage_expires ON assistant_usage (expires_at);

-- Questions charged in the last two days: a question takes its credit once, on
-- its first step (given back if no model answered that step, or if the user
-- drops the question before its answer), and `steps` caps how many model steps
-- it may take. `claim` is the request that charged it, so only that request can
-- give the credit back; `charged_to` is NULL inside that request's batch while
-- nothing could pay, and on a cancelled question. `interval_unit`/`window_start` are the allowance
-- period it was charged to and `grant_id` the grant, so a refund goes back where
-- the credit came from. `answered` is set once a step returned its answer;
-- `cancelled` once the user dropped it unanswered (its credit given back), so a
-- step of it arriving later is refused, not charged.
-- (Replaces assistant_questions, which had no claim: dropped once, then a no-op.)
DROP TABLE IF EXISTS assistant_questions;

CREATE TABLE IF NOT EXISTS assistant_question_charges (
  account_id    TEXT    NOT NULL,
  question_id   TEXT    NOT NULL,
  claim         TEXT    NOT NULL,
  charged_to    TEXT    CHECK (charged_to IN ('allowance', 'grant')),
  grant_id      TEXT,
  interval_unit TEXT    NOT NULL,
  window_start  INTEGER NOT NULL,
  steps         INTEGER NOT NULL DEFAULT 1,
  answered      INTEGER NOT NULL DEFAULT 0,
  cancelled     INTEGER NOT NULL DEFAULT 0,
  created_at    INTEGER NOT NULL,
  expires_at    INTEGER NOT NULL,
  PRIMARY KEY (account_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_assistant_question_charges_expires ON assistant_question_charges (expires_at);

-- One account's own allowance per period in place of their plan's
-- (ASSISTANT_FREE_CREDITS / ASSISTANT_PRO_CREDITS): for a plan ('free', 'pro')
-- or whichever they are on ('any'). A plan-specific row wins over 'any'.
-- `expires_at` is epoch-ms, NULL = until removed; `note` says who asked and why.
CREATE TABLE IF NOT EXISTS assistant_credit_overrides (
  account_id    TEXT    NOT NULL,
  plan          TEXT    NOT NULL DEFAULT 'any' CHECK (plan IN ('any', 'free', 'pro')),
  monthly_limit INTEGER NOT NULL CHECK (monthly_limit >= 0),
  expires_at    INTEGER,
  note          TEXT,
  created_at    INTEGER NOT NULL,
  PRIMARY KEY (account_id, plan)
);

-- Extra credits on top of the allowance, spent once it is used up, the grant
-- that expires first first. Bought credits will land here (source 'purchase',
-- reference = the store transaction id, so a purchase is granted once); support
-- grants them by hand with source 'gift'. Rows are kept as the record.
CREATE TABLE IF NOT EXISTS assistant_credit_grants (
  id          TEXT    PRIMARY KEY,
  account_id  TEXT    NOT NULL,
  credits     INTEGER NOT NULL CHECK (credits > 0),
  remaining   INTEGER NOT NULL CHECK (remaining >= 0),
  source      TEXT    NOT NULL CHECK (source IN ('purchase', 'gift', 'promo')),
  reference   TEXT    NOT NULL UNIQUE,
  expires_at  INTEGER,
  note        TEXT,
  created_at  INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_assistant_credit_grants_user
  ON assistant_credit_grants (account_id, remaining);
