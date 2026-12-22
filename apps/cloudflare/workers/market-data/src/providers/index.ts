// Every price provider this Worker can ask, by the name the catalogue uses.

import { coingecko } from './coingecko';
import type { PriceProvider, ProviderContext } from './types';

export interface ProviderSecrets {
  COINGECKO_API_KEY?: string;
}

/** How a provider is credited wherever its prices show. */
export const PROVIDER_CREDITS: Record<string, { name: string; url: string }> = {
  coingecko: { name: 'CoinGecko', url: 'https://www.coingecko.com' },
};

export function createProviders(
  secrets: ProviderSecrets,
  contextOf: (provider: string) => ProviderContext,
): Map<string, PriceProvider> {
  const providers = [coingecko(contextOf('coingecko'), secrets.COINGECKO_API_KEY?.trim())];
  return new Map(providers.map((provider) => [provider.id, provider]));
}
