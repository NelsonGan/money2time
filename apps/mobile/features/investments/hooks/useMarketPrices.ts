import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { followedAssets, withMarketPrices } from '~/features/investments/lib/autoPrice';
import { useStableData } from '~/hooks/useStableData';
import { marketPricesRepository } from '~/lib/repositories/marketPricesRepository';
import {
  fillMissingDays,
  type FollowedAsset,
  keepLatestPrices,
  knownMarketSnapshot,
  loadMarketSnapshot,
  type MarketSnapshot,
} from '~/services/marketPrices';
import type { InvestmentEntry, InvestmentHolding, MarketPrice, RateTable } from '~/types';

/**
 * Keeps the prices of what follows the market up to date, on opening the app and
 * on coming back to it, and joins them to the holdings' own history. Without
 * anything followed it never asks.
 */
export function useMarketPrices(
  holdings: InvestmentHolding[],
  entries: InvestmentEntry[],
  rateTable: RateTable,
): {
  /** The history of every holding, the market's prices in it. */
  entries: InvestmentEntry[];
  /** What is kept of the followed assets' prices. */
  prices: MarketPrice[];
  /** Fetches them now (`force`), or if they are due. */
  refresh: (options?: { force?: boolean }) => Promise<void>;
} {
  const [read, setPrices] = useState<MarketPrice[]>([]);
  // Read again on every return to the app, though nothing may have changed.
  const prices = useStableData(read);
  // As text, so a change to anything else about the holdings asks for nothing.
  const followedKey = useMemo(
    () => JSON.stringify(followedAssets(holdings, entries)),
    [entries, holdings],
  );
  const current = useRef(followedKey);
  current.current = followedKey;

  const refresh = useCallback(async (options: { force?: boolean } = {}) => {
    const key = current.current;
    const followed = JSON.parse(key) as FollowedAsset[];
    if (followed.length === 0) return;
    const show = () => {
      // Another ledger, or a holding switched off, since this began.
      if (current.current === key) {
        setPrices(marketPricesRepository.list(followed.map(({ assetId }) => assetId)));
      }
    };
    try {
      const latest = await keepLatestPrices(followed, options);
      show();
      if (await fillMissingDays(followed, latest)) show();
    } catch {
      // Offline or refused: what is kept goes on being shown, with its own date.
    }
  }, []);

  useEffect(() => {
    const assetIds = (JSON.parse(followedKey) as FollowedAsset[]).map(({ assetId }) => assetId);
    setPrices((shown) =>
      assetIds.length === 0 && shown.length === 0 ? shown : marketPricesRepository.list(assetIds),
    );
    void refresh();
  }, [followedKey, refresh]);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => listener.remove();
  }, [refresh]);

  const joined = useMemo(
    () => withMarketPrices(holdings, entries, prices, rateTable),
    [entries, holdings, prices, rateTable],
  );
  return { entries: joined, prices, refresh };
}

/** Every asset's current price, where one is offered to be followed; null until known. */
export function useMarketSnapshot(wanted: boolean): MarketSnapshot | null {
  const [snapshot, setSnapshot] = useState(knownMarketSnapshot);
  useEffect(() => {
    if (!wanted) return;
    let left = false;
    loadMarketSnapshot().then(
      (loaded) => {
        if (!left) setSnapshot(loaded);
      },
      // Offline: a price is typed instead, or comes later.
      () => {},
    );
    return () => {
      left = true;
    };
  }, [wanted]);
  return snapshot;
}
