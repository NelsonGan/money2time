// What a price provider has to do. Everything else (which assets, what is worth
// believing, where it is stored) is the Worker's, so another provider is one
// more file here, a line in index.ts, and its references in the catalogue.

/** A price as a provider gives it, under the provider's own reference. */
export interface ProviderQuote {
  ref: string;
  price: number;
  currency: string;
  /** When the provider saw it, in epoch ms. */
  asOf: number;
}

export interface ProviderDay {
  /** YYYY-MM-DD, UTC. */
  day: string;
  price: number;
  currency: string;
}

export interface PriceProvider {
  readonly id: string;
  /** Older than this, a price says nothing about now (a token nobody trades). */
  maxAgeMs(ref: string): number;
  /**
   * The current price of each reference, in as few requests as it takes. One it
   * has no price for is left out; it throws only when it could not ask at all.
   */
  latest(refs: readonly string[]): Promise<ProviderQuote[]>;
  /** Closing prices from `from` to `to`, both included; left out when it has no history. */
  daily?(ref: string, from: string, to: string): Promise<ProviderDay[]>;
  /** The earliest day `daily` can answer for, given today. */
  earliestDay?(today: string): string;
}

/** How a provider reaches the network and accounts for it. */
export interface ProviderContext {
  fetch: typeof fetch;
  /** Whether the month's allowance still has a credit. */
  maySpend(): boolean;
  /** Counts what a request cost against it. */
  spend(credits: number): void;
}

export class ProviderError extends Error {}
