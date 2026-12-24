// Each run's work: what everything is worth now, then a little history.

import { CATALOG } from './catalog.generated';
import { createProviders } from './providers/index';
import type { PriceProvider, ProviderQuote } from './providers/types';
import { judge, withoutSpikes } from './quality';
import {
  addUsage,
  creditsUsed,
  dayOf,
  dueHistory,
  finishHistory,
  type GoodPrice,
  heldPrices,
  holdPrice,
  lastPrices,
  listSources,
  queueHistory,
  recordRun,
  type RunReport,
  storeHistory,
  storePrices,
  syncCatalog,
} from './store';
import type { CatalogAsset, Env } from './types';

interface SyncOptions {
  now?: number;
  fetch?: typeof fetch;
  catalog?: { version: string; assets: readonly CatalogAsset[] };
}

const HISTORY_ATTEMPTS = 5;
/** How long before it was asked to a history can end: a long weekend without trade. */
const HISTORY_GAP_MS = 5 * 86_400_000;
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** The providers, and what they ended up spending. */
async function openProviders(env: Env, fetcher: typeof fetch, now: number) {
  const month = dayOf(now).slice(0, 7);
  const used = new Map<string, number>();
  const allowance = Number(env.MONTHLY_CREDITS ?? Infinity);
  const spent = await creditsUsed(env.DB, month);
  const failures = new Set<string>();
  const providers = createProviders(env, (id) => {
    return {
      // Called through a function of its own: the runtime's `fetch` refuses to run
      // as a method of another object.
      fetch: (input, init) => fetcher(input, init),
      maySpend: () => (spent.get(id) ?? 0) + (used.get(id) ?? 0) < allowance,
      spend: (credits) => void used.set(id, (used.get(id) ?? 0) + credits),
      failed: (error) => void failures.add(message(error)),
    };
  });
  return {
    providers,
    failures,
    async close() {
      for (const [id, credits] of used) await addUsage(env.DB, id, month, credits);
    },
  };
}

/** Asks each provider for what it is first in line for, then the next for what is left. */
export async function syncLatest(
  env: Env,
  { now = Date.now(), fetch: fetcher = fetch, catalog = CATALOG }: SyncOptions = {},
): Promise<RunReport> {
  await syncCatalog(env.DB, catalog, now);
  const [sources, last, held] = await Promise.all([
    listSources(env.DB),
    lastPrices(env.DB),
    heldPrices(env.DB),
  ]);
  const { providers, failures, close } = await openProviders(env, fetcher, now);
  const wanted = new Set(sources.map(({ assetId }) => assetId));
  const good = new Map<string, GoodPrice>();
  const holds = new Map<string, ProviderQuote>();

  for (const priority of [...new Set(sources.map((source) => source.priority))].sort(
    (a, b) => a - b,
  )) {
    for (const provider of providers.values()) {
      const own = sources.filter(
        (source) =>
          source.provider === provider.id &&
          source.priority === priority &&
          !good.has(source.assetId),
      );
      if (own.length === 0) continue;
      const quotes = await provider.latest([...new Set(own.map(({ ref }) => ref))]);
      const byRef = new Map(quotes.map((quote) => [quote.ref, quote]));
      for (const { assetId, kind, ref } of own) {
        const quote = byRef.get(ref);
        if (!quote) continue;
        const verdict = judge(quote, {
          kind,
          maxAgeMs: provider.maxAgeMs(ref),
          last: last.get(assetId),
          held: held.get(assetId),
          now,
        });
        if (verdict === 'use') good.set(assetId, { assetId, provider: provider.id, quote });
        // One from before the last good price has been overtaken by it.
        else if (verdict === 'hold' && quote.asOf > (last.get(assetId)?.asOf ?? 0)) {
          holds.set(assetId, quote);
        }
      }
    }
  }

  // Before anything is stored: what was asked for is spent, whatever comes of it.
  await close();
  // One no newer than what is stored would only be written again.
  const fresh = [...good.values()].filter(
    ({ assetId, quote }) => quote.asOf > (last.get(assetId)?.asOf ?? 0),
  );
  await storePrices(env.DB, fresh, now);
  for (const [assetId, quote] of holds) {
    if (good.has(assetId)) continue;
    const before = held.get(assetId);
    const moved = before !== undefined && Math.abs(quote.price / before.price - 1) > 0.15;
    await holdPrice(env.DB, assetId, quote, moved);
  }
  const waiting = [...holds.keys()].filter((id) => !good.has(id)).length;
  const report: RunReport = {
    job: 'latest',
    startedAt: now,
    finishedAt: Math.max(now, Date.now()),
    asked: wanted.size,
    stored: fresh.length,
    held: waiting,
    missing: wanted.size - good.size - waiting,
    error: [...failures].join('; ').slice(0, 500) || null,
  };
  await recordRun(env.DB, report);
  return report;
}

/**
 * Fetches the history of a few assets, oldest attempt first, so the whole
 * catalogue is filled over days without crowding out the current prices.
 */
export async function syncHistory(
  env: Env,
  { now = Date.now(), fetch: fetcher = fetch }: SyncOptions = {},
): Promise<RunReport | null> {
  const limit = Math.floor(Number(env.HISTORY_PER_RUN ?? 0)) || 0;
  const { providers, close } = await openProviders(env, fetcher, now);
  const today = dayOf(now);
  await queueHistory(
    env.DB,
    (await listSources(env.DB)).flatMap(({ assetId, provider }) => {
      const earliest = providers.get(provider)?.earliestDay?.(today);
      return earliest
        ? [{ assetId, provider, fromDay: earliest, nextDay: dayOf(now - 86_400_000) }]
        : [];
    }),
    now,
  );
  if (limit <= 0) return null;

  const last = await lastPrices(env.DB);
  const jobs = await dueHistory(env.DB, limit);
  let stored = 0;
  const errors: string[] = [];
  try {
    for (const job of jobs) {
      try {
        const days = await historyOf(
          providers.get(job.provider),
          job,
          last.get(job.assetId)?.price,
        );
        await storeHistory(env.DB, job, days, now);
        await finishHistory(env.DB, job, { status: 'done', error: null }, now);
        stored += days.length;
      } catch (error) {
        errors.push(`${job.assetId}: ${message(error)}`);
        const status = job.attempts + 1 >= HISTORY_ATTEMPTS ? 'failed' : 'pending';
        await finishHistory(env.DB, job, { status, error: message(error).slice(0, 300) }, now);
      }
    }
  } finally {
    await close();
  }
  const report: RunReport = {
    job: 'history',
    startedAt: now,
    finishedAt: Math.max(now, Date.now()),
    asked: jobs.length,
    stored,
    held: 0,
    missing: errors.length,
    error: errors.length > 0 ? errors.join('; ').slice(0, 500) : null,
  };
  if (jobs.length > 0) await recordRun(env.DB, report);
  return report;
}

/** A job's days, refused when they end nowhere near what the asset is worth now. */
async function historyOf(
  provider: PriceProvider | undefined,
  job: { assetId: string; ref: string; fromDay: string; nextDay: string },
  current: number | undefined,
) {
  if (!provider?.daily) throw new Error('no history from this provider');
  const days = withoutSpikes(
    (await provider.daily(job.ref, job.fromDay, job.nextDay)).sort((a, b) =>
      a.day < b.day ? -1 : 1,
    ),
    job.assetId.split('/')[0]!,
  );
  const end = days.at(-1);
  if (!end) throw new Error('no days came back');
  // An answer cut short is asked for again, not taken for all there is.
  if (Date.parse(job.nextDay) - Date.parse(end.day) > HISTORY_GAP_MS) {
    throw new Error(`ends on ${end.day}, before ${job.nextDay}`);
  }
  if (current !== undefined && Math.abs(end.price / current - 1) > 0.35) {
    throw new Error(`ends at ${end.price}, but it is worth ${current}`);
  }
  return days;
}
