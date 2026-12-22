// Every price provider this Worker can ask, by the name the catalogue uses.

import { onchain } from './onchain';
import type { PriceProvider, ProviderContext } from './types';

export interface ProviderSecrets {
  ONCHAIN_API_URL?: string;
  ONCHAIN_API_KEY?: string;
}

export function createProviders(
  secrets: ProviderSecrets,
  contextOf: (provider: string) => ProviderContext,
): Map<string, PriceProvider> {
  const providers = [
    onchain(
      contextOf('onchain'),
      secrets.ONCHAIN_API_URL?.trim(),
      secrets.ONCHAIN_API_KEY?.trim(),
    ),
  ];
  return new Map(providers.map((provider) => [provider.id, provider]));
}
