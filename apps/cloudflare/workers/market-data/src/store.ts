// Every read and write of the database.

import type { ProviderDay, ProviderQuote } from './providers/types';
import type { CatalogAsset, DailyPrice, LatestPrice } from './types';

/** D1 takes 100 parameters in a statement. */
const IN_LIST = 90;
/** Statements sent in one batch. */
const BATCH = 500;
const RUNS_KEPT_MS = 30 * 86_400_000;

export const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

async function runAll(db: D1Database, statements: D1PreparedStatement[]): Promise<void> {
  for (let at = 0; at < statements.length; at += BATCH) {
    await db.batch(statements.slice(at, at + BATCH));
  }
}

/** Fills the assets and their sources from the catalogue, once per change of it. */
export async function syncCatalog(
  db: D1Database,
  { version, assets }: { version: string; assets: readonly CatalogAsset[] },
  now: number,
): Promise<boolean> {
  const known = await db
    .prepare(`SELECT value FROM meta WHERE key = 'catalog'`)
    .first<{ value: string }>();
  if (known?.value === version) return false;
  await runAll(db, [
    ...assets.flatMap(({ id, kind, name, symbol, unit, sources }) => [
      db
        .prepare(
          `INSERT INTO assets (id, kind, name, symbol, unit, active, updated_at)
           VALUES (?, ?, ?, ?, ?, 1, ?)
           ON CONFLICT (id) DO UPDATE SET kind = excluded.kind, name = excluded.name,
             symbol = excluded.symbol, unit = excluded.unit, active = 1,
             updated_at = excluded.updated_at`,
        )
        .bind(id, kind, name, symbol, unit, now),
      ...sources.map(([provider, ref], priority) =>
        db
          .prepare(
            `INSERT INTO asset_sources (asset_id, provider, ref, priority, updated_at)
             VALUES (?, ?, ?, ?, ?)
             ON CONFLICT (asset_id, provider) DO UPDATE SET ref = excluded.ref,
               priority = excluded.priority, updated_at = excluded.updated_at`,
          )
          .bind(id, provider, ref, priority, now),
      ),
    ]),
    // What this catalogue did not touch is no longer in it.
    db.prepare('UPDATE assets SET active = 0 WHERE updated_at < ?').bind(now),
    db.prepare('DELETE FROM asset_sources WHERE updated_at < ?').bind(now),
    // Last, so a run cut short is done again.
    db
      .prepare(
        `INSERT INTO meta (key, value) VALUES ('catalog', ?)
         ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
      )
      .bind(version),
  ]);
  return true;
}

export interface Source {
  assetId: string;
  kind: string;
  provider: string;
  ref: string;
  priority: number;
}

export async function listSources(db: D1Database): Promise<Source[]> {
  const { results } = await db
    .prepare(
      `SELECT s.asset_id AS assetId, a.kind, s.provider, s.ref, s.priority
       FROM asset_sources s JOIN assets a ON a.id = s.asset_id
       WHERE a.active = 1 ORDER BY s.priority, s.asset_id`,
    )
    .all<Source>();
  return results;
}

export async function lastPrices(
  db: D1Database,
): Promise<Map<string, { price: number; currency: string; asOf: number }>> {
  const { results } = await db
    .prepare('SELECT asset_id AS id, price, currency, as_of AS asOf FROM latest_prices')
    .all<{ id: string; price: number; currency: string; asOf: number }>();
  return new Map(results.map(({ id, ...last }) => [id, last]));
}

export async function heldPrices(
  db: D1Database,
): Promise<Map<string, { price: number; firstSeen: number }>> {
  const { results } = await db
    .prepare('SELECT asset_id AS id, price, first_seen AS firstSeen FROM held_prices')
    .all<{ id: string; price: number; firstSeen: number }>();
  return new Map(results.map(({ id, ...held }) => [id, held]));
}

export interface GoodPrice {
  assetId: string;
  provider: string;
  quote: ProviderQuote;
}

/**
 * Stores prices as the current ones, and as the day's they are from: none that is
 * older than what a run beside this one stored meanwhile.
 */
export async function storePrices(
  db: D1Database,
  prices: readonly GoodPrice[],
  now: number,
): Promise<void> {
  await runAll(
    db,
    prices.flatMap(({ assetId, provider, quote }) => [
      db
        .prepare(
          `INSERT INTO latest_prices (asset_id, price, currency, provider, as_of, fetched_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT (asset_id) DO UPDATE SET price = excluded.price,
             currency = excluded.currency, provider = excluded.provider,
             as_of = excluded.as_of, fetched_at = excluded.fetched_at
           WHERE excluded.as_of > latest_prices.as_of`,
        )
        .bind(assetId, quote.price, quote.currency, provider, quote.asOf, now),
      db
        .prepare(
          `INSERT INTO daily_prices (asset_id, day, price, currency, provider, origin, updated_at)
           SELECT asset_id, ?, price, currency, provider, 'live', ? FROM latest_prices
           WHERE asset_id = ? AND as_of = ?
           ON CONFLICT (asset_id, day) DO UPDATE SET price = excluded.price,
             currency = excluded.currency, provider = excluded.provider,
             origin = 'live', updated_at = excluded.updated_at`,
        )
        .bind(dayOf(quote.asOf), now, assetId, quote.asOf),
      db.prepare('DELETE FROM held_prices WHERE asset_id = ?').bind(assetId),
    ]),
  );
}

/** Keeps a price that has to prove itself, from when the provider first saw it this far off. */
export async function holdPrice(
  db: D1Database,
  assetId: string,
  { price, asOf }: ProviderQuote,
  startAgain: boolean,
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO held_prices (asset_id, price, first_seen) VALUES (?, ?, ?)
       ON CONFLICT (asset_id) DO ${startAgain ? 'UPDATE SET price = excluded.price, first_seen = excluded.first_seen' : 'NOTHING'}`,
    )
    .bind(assetId, price, asOf)
    .run();
}

export async function readLatest(db: D1Database): Promise<Record<string, LatestPrice>> {
  const { results } = await db
    .prepare(
      `SELECT l.asset_id AS id, l.price, l.currency, l.as_of AS asOf,
         (SELECT MIN(day) FROM daily_prices d WHERE d.asset_id = l.asset_id) AS firstDay
       FROM latest_prices l JOIN assets a ON a.id = l.asset_id WHERE a.active = 1`,
    )
    .all<LatestPrice & { id: string }>();
  return Object.fromEntries(results.map(({ id, ...latest }) => [id, latest]));
}

export async function readDaily(
  db: D1Database,
  assetIds: readonly string[],
  from: string,
  to: string,
): Promise<DailyPrice[]> {
  const days: DailyPrice[] = [];
  for (let at = 0; at < assetIds.length; at += IN_LIST) {
    const ids = assetIds.slice(at, at + IN_LIST);
    const { results } = await db
      .prepare(
        `SELECT d.asset_id AS assetId, d.day, d.price, d.currency
         FROM daily_prices d JOIN assets a ON a.id = d.asset_id
         WHERE d.asset_id IN (${ids.map(() => '?').join(',')}) AND d.day BETWEEN ? AND ?
           AND a.active = 1
         ORDER BY d.asset_id, d.day`,
      )
      .bind(...ids, from, to)
      .all<DailyPrice>();
    days.push(...results);
  }
  return days;
}

/** Credits each provider has used in a month. */
export async function creditsUsed(db: D1Database, month: string): Promise<Map<string, number>> {
  const { results } = await db
    .prepare('SELECT provider, credits FROM provider_usage WHERE month = ?')
    .bind(month)
    .all<{ provider: string; credits: number }>();
  return new Map(results.map(({ provider, credits }) => [provider, credits]));
}

export async function addUsage(
  db: D1Database,
  provider: string,
  month: string,
  credits: number,
): Promise<void> {
  if (credits === 0) return;
  await db
    .prepare(
      `INSERT INTO provider_usage (provider, month, credits) VALUES (?, ?, ?)
       ON CONFLICT (provider, month) DO UPDATE SET credits = credits + excluded.credits`,
    )
    .bind(provider, month, credits)
    .run();
}

export interface RunReport {
  job: 'latest' | 'history';
  startedAt: number;
  finishedAt: number;
  asked: number;
  stored: number;
  held: number;
  missing: number;
  error: string | null;
}

export async function recordRun(db: D1Database, run: RunReport): Promise<void> {
  await db.batch([
    db
      .prepare(
        `INSERT INTO sync_runs (job, started_at, finished_at, asked, stored, held, missing, error)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        run.job,
        run.startedAt,
        run.finishedAt,
        run.asked,
        run.stored,
        run.held,
        run.missing,
        run.error,
      ),
    db.prepare('DELETE FROM sync_runs WHERE started_at < ?').bind(run.finishedAt - RUNS_KEPT_MS),
  ]);
}

interface HistoryJob {
  assetId: string;
  provider: string;
  ref: string;
  fromDay: string;
  nextDay: string;
  attempts: number;
}

/** Queues history for every asset that has none queued yet. */
export async function queueHistory(
  db: D1Database,
  jobs: readonly { assetId: string; provider: string; fromDay: string; nextDay: string }[],
  now: number,
): Promise<void> {
  await runAll(
    db,
    jobs.map((job) =>
      db
        .prepare(
          `INSERT INTO history_jobs (asset_id, provider, from_day, next_day, updated_at)
           VALUES (?, ?, ?, ?, ?) ON CONFLICT (asset_id, provider) DO NOTHING`,
        )
        .bind(job.assetId, job.provider, job.fromDay, job.nextDay, now),
    ),
  );
}

export async function dueHistory(db: D1Database, limit: number): Promise<HistoryJob[]> {
  const { results } = await db
    .prepare(
      `SELECT j.asset_id AS assetId, j.provider, s.ref, j.from_day AS fromDay,
         j.next_day AS nextDay, j.attempts
       FROM history_jobs j
       JOIN asset_sources s ON s.asset_id = j.asset_id AND s.provider = j.provider
       WHERE j.status = 'pending' ORDER BY j.attempts, j.updated_at, j.asset_id LIMIT ?`,
    )
    .bind(limit)
    .all<HistoryJob>();
  return results;
}

/** Adds past days without touching one seen live. */
export async function storeHistory(
  db: D1Database,
  job: HistoryJob,
  days: readonly ProviderDay[],
  now: number,
): Promise<void> {
  await runAll(
    db,
    days.map(({ day, price, currency }) =>
      db
        .prepare(
          `INSERT INTO daily_prices (asset_id, day, price, currency, provider, origin, updated_at)
           VALUES (?, ?, ?, ?, ?, 'backfill', ?)
           ON CONFLICT (asset_id, day) DO UPDATE SET price = excluded.price,
             currency = excluded.currency, provider = excluded.provider,
             updated_at = excluded.updated_at
           WHERE daily_prices.origin = 'backfill'`,
        )
        .bind(job.assetId, day, price, currency, job.provider, now),
    ),
  );
}

export async function finishHistory(
  db: D1Database,
  job: HistoryJob,
  outcome: { status: 'pending' | 'done' | 'failed'; error: string | null },
  now: number,
): Promise<void> {
  await db
    .prepare(
      `UPDATE history_jobs SET status = ?, last_error = ?, attempts = attempts + 1,
         next_day = CASE WHEN ? = 'done' THEN from_day ELSE next_day END, updated_at = ?
       WHERE asset_id = ? AND provider = ?`,
    )
    .bind(outcome.status, outcome.error, outcome.status, now, job.assetId, job.provider)
    .run();
}
