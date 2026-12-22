import { inArray, sql } from 'drizzle-orm';

import { getDb, getSQLite } from '~/lib/db/client';
import { marketPricesTable } from '~/lib/db/schema';
import type { MarketPrice } from '~/types';
import { nowIso } from '~/utils/id';

/**
 * What followed assets were worth, day by day, as the market-data Worker said.
 * Like downloaded exchange rates, every phone fetches its own: none of it syncs.
 */
class MarketPricesRepository {
  list(assetIds: readonly string[]): MarketPrice[] {
    if (assetIds.length === 0) return [];
    return getDb()
      .select()
      .from(marketPricesTable)
      .where(inArray(marketPricesTable.assetId, [...assetIds]))
      .orderBy(marketPricesTable.assetId, marketPricesTable.day)
      .all();
  }

  /** Adds days, or corrects them: the last one fetched is the one that counts. */
  save(prices: readonly Omit<MarketPrice, 'updatedAt'>[]) {
    if (prices.length === 0) return;
    const updatedAt = nowIso();
    getSQLite().withTransactionSync(() => {
      for (const price of prices) {
        getDb()
          .insert(marketPricesTable)
          .values({ ...price, updatedAt })
          .onConflictDoUpdate({
            target: [marketPricesTable.assetId, marketPricesTable.day],
            set: {
              price: sql`excluded.price`,
              currency: sql`excluded.currency`,
              provider: sql`excluded.provider`,
              asOf: sql`excluded.as_of`,
              updatedAt: sql`excluded.updated_at`,
            },
          })
          .run();
      }
    });
  }
}

export const marketPricesRepository = new MarketPricesRepository();
