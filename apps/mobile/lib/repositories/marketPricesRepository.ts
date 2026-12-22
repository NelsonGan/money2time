import { inArray, sql } from 'drizzle-orm';

import { getDb, getSQLite } from '~/lib/db/client';
import { marketPricesTable } from '~/lib/db/schema';
import type { MarketPrice } from '~/types';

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
  save(prices: readonly MarketPrice[]) {
    if (prices.length === 0) return;
    getSQLite().withTransactionSync(() => {
      for (const price of prices) {
        getDb()
          .insert(marketPricesTable)
          .values(price)
          .onConflictDoUpdate({
            target: [marketPricesTable.assetId, marketPricesTable.day],
            set: {
              price: sql`excluded.price`,
              currency: sql`excluded.currency`,
              asOf: sql`excluded.as_of`,
            },
            setWhere: sql`excluded.as_of >= market_prices.as_of`,
          })
          .run();
      }
    });
  }
}

export const marketPricesRepository = new MarketPricesRepository();
