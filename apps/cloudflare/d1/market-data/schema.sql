-- D1 schema for the market-data Worker (apps/cloudflare/workers/market-data):
-- what the assets people hold are worth, whoever says so. Nothing here is about
-- a person: no account, no holding, no request is stored.
--
-- CI re-applies this file on every production deploy (see
-- .github/workflows/cloudflare.yml), so it MUST stay idempotent - additive
-- changes only, guarded by IF NOT EXISTS.

-- What is tracked. Filled from the app's catalogue (src/catalog.generated.ts)
-- whenever that changes; an asset taken out of it is kept, with active = 0.
CREATE TABLE IF NOT EXISTS assets (
  -- The app's own id: "stock/apple", "crypto/bitcoin".
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL,
  name TEXT NOT NULL,
  symbol TEXT,
  -- What one price is for: share, unit, coin, or ounce (troy) for a metal.
  unit TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL
);

-- Who can price an asset, and what they call it. One row per provider: the
-- lowest priority is asked first, the next only when it has no usable price.
CREATE TABLE IF NOT EXISTS asset_sources (
  asset_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  -- The provider's own reference, in a form only its adapter reads.
  ref TEXT NOT NULL,
  priority INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (asset_id, provider)
) WITHOUT ROWID;

-- The last good price of each asset.
CREATE TABLE IF NOT EXISTS latest_prices (
  asset_id TEXT PRIMARY KEY NOT NULL,
  price REAL NOT NULL,
  currency TEXT NOT NULL,
  provider TEXT NOT NULL,
  -- When the provider saw this price, and when it was stored here (epoch ms).
  as_of INTEGER NOT NULL,
  fetched_at INTEGER NOT NULL
) WITHOUT ROWID;

-- One price per asset per UTC day: the last one seen that day while it is being
-- tracked, the provider's close where history was backfilled.
CREATE TABLE IF NOT EXISTS daily_prices (
  asset_id TEXT NOT NULL,
  -- YYYY-MM-DD, UTC.
  day TEXT NOT NULL,
  price REAL NOT NULL,
  currency TEXT NOT NULL,
  provider TEXT NOT NULL,
  -- "live" while tracked, "backfill" for history fetched later. Live wins.
  origin TEXT NOT NULL DEFAULT 'live',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (asset_id, day)
) WITHOUT ROWID;

-- A price too far from the last one to believe at once. It is used when it is
-- still there hours later; a wrong tick is gone by then.
CREATE TABLE IF NOT EXISTS held_prices (
  asset_id TEXT PRIMARY KEY NOT NULL,
  price REAL NOT NULL,
  first_seen INTEGER NOT NULL
) WITHOUT ROWID;

-- History still to fetch, one row per asset and provider. `next_day` moves back
-- to `from_day` as days come in, so a job stopped half way goes on from there.
CREATE TABLE IF NOT EXISTS history_jobs (
  asset_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  from_day TEXT NOT NULL,
  next_day TEXT NOT NULL,
  -- pending, done, or failed (after repeated attempts).
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (asset_id, provider)
) WITHOUT ROWID;

-- Requests per provider and month, so a plan's allowance is not overrun:
-- `credits` are the ones sent with a key, `free` the ones without.
CREATE TABLE IF NOT EXISTS provider_usage (
  provider TEXT NOT NULL,
  -- YYYY-MM, UTC.
  month TEXT NOT NULL,
  free INTEGER NOT NULL DEFAULT 0,
  credits INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (provider, month)
) WITHOUT ROWID;

-- How each run went, for a month.
CREATE TABLE IF NOT EXISTS sync_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job TEXT NOT NULL,
  started_at INTEGER NOT NULL,
  finished_at INTEGER NOT NULL,
  asked INTEGER NOT NULL,
  stored INTEGER NOT NULL,
  held INTEGER NOT NULL DEFAULT 0,
  missing INTEGER NOT NULL DEFAULT 0,
  error TEXT
);
CREATE INDEX IF NOT EXISTS sync_runs_started_at ON sync_runs (started_at);

-- Which catalogue the tables above were filled from.
CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
) WITHOUT ROWID;

-- Every tracked asset at a glance: SELECT * FROM tracked_assets. Assets are added
-- in apps/mobile/scripts/data/investment-assets.csv, which the app is made from
-- too; a row put in here by hand is gone at the next change of that table.
CREATE VIEW IF NOT EXISTS tracked_assets AS
SELECT a.kind, a.symbol, a.name, l.price, l.currency, a.unit,
  datetime(l.as_of / 1000, 'unixepoch') AS priced_at,
  COALESCE(l.provider, s.provider) AS provider, s.ref,
  (SELECT COUNT(*) FROM daily_prices d WHERE d.asset_id = a.id) AS days,
  h.price AS held_price, a.id
FROM assets a
LEFT JOIN latest_prices l ON l.asset_id = a.id
LEFT JOIN asset_sources s ON s.asset_id = a.id
  AND s.priority = (SELECT MIN(priority) FROM asset_sources WHERE asset_id = a.id)
LEFT JOIN held_prices h ON h.asset_id = a.id
WHERE a.active = 1
ORDER BY a.kind, a.name;
