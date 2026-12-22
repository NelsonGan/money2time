import type { ProviderSecrets } from './providers/index';

export interface Env extends ProviderSecrets {
  DB: D1Database;
  /** Requests per client address per minute; optional so tests run without it. */
  LIMITER?: RateLimit;
  /** What the app signs requests with; unset, signatures are not checked (local runs). */
  MONEY2TIME_REQUEST_SIGNING_KEY?: string;
  /** Assets whose history is fetched per hourly run; "0" leaves history alone. */
  HISTORY_PER_RUN?: string;
  /** Credits a month a provider may use; past it, only requests without a key are sent. */
  MONTHLY_CREDITS?: string;
}

/** An asset of the app's catalogue that somebody can price (catalog.generated.ts). */
export interface CatalogAsset {
  id: string;
  kind: string;
  name: string;
  symbol: string | null;
  unit: 'share' | 'unit' | 'coin' | 'ounce';
  /** Provider and its reference, the one to ask first first. */
  sources: readonly (readonly [provider: string, ref: string])[];
}

export interface LatestPrice {
  price: number;
  currency: string;
  /** Epoch ms. */
  asOf: number;
  provider: string;
  unit: string;
  /** The earliest day there is a daily price for. */
  firstDay: string;
}

export interface DailyPrice {
  assetId: string;
  day: string;
  price: number;
  currency: string;
  provider: string;
}
