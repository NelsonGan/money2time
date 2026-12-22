import type { AccountLogoMeta } from '~/constants/accountLogos';
import { PRO_LIMITS } from '~/constants/proLimits';

import { resolveLogos } from './starterAccounts';

/**
 * The onboarding investments step: where people of each country invest, most
 * used first. Every other logo is a search away.
 */

/** The step fills the free plan's investment accounts, and never meets the paywall. */
export const MAX_STARTER_INVESTMENTS = PRO_LIMITS.FREE_MAX_INVESTMENT_ACCOUNTS;

export type StarterInvestmentKind = 'brokers' | 'crypto' | 'funds';

type CountryInvestments = Partial<Record<StarterInvestmentKind, readonly string[]>>;

/** Offered where nothing local is listed for crypto. */
const CRYPTO = ['global/binance', 'global/coinbase', 'global/kraken', 'global/ledger'];
const EUROPE_CRYPTO = [
  'global/coinbase',
  'global/kraken',
  'global/binance',
  'germany/bitpanda',
  'global/ledger',
];

/** Brand slugs in that country's logo folder, or full ids, as in STARTER_ACCOUNT_LISTS. */
export const STARTER_INVESTMENT_LISTS: Record<string, CountryInvestments> = {
  malaysia: {
    brokers: [
      'global/moomoo',
      'rakuten-trade',
      'global/webull',
      'global/interactive-brokers',
      'kenanga',
    ],
    crypto: ['hata', 'global/binance', 'global/ledger'],
    funds: ['epf-kwsp', 'stashaway', 'versa', 'wahed', 'public-gold'],
  },
  singapore: {
    brokers: [
      'global/moomoo',
      'global/tiger-brokers',
      'global/interactive-brokers',
      'global/webull',
      'global/longbridge',
      'global/saxo',
    ],
    crypto: ['coinhako', 'independent-reserve', 'global/coinbase', 'global/cryptocom'],
    funds: ['cpf-board', 'endowus', 'syfe', 'stashaway'],
  },
  'united-states': {
    brokers: [
      'fidelity',
      'charles-schwab',
      'vanguard',
      'robinhood',
      'e-trade',
      'merrill',
      'global/webull',
      'global/interactive-brokers',
      'public',
    ],
    crypto: ['global/coinbase', 'global/kraken', 'global/gemini', 'global/ledger'],
    funds: ['betterment', 'wealthfront', 'acorns'],
  },
  philippines: {
    brokers: ['col-financial', 'global/interactive-brokers', 'global/etoro'],
    crypto: ['global/coinbase', 'global/ledger', 'global/metamask'],
  },
  indonesia: {
    brokers: ['stockbit', 'ajaib', 'pluang', 'global/interactive-brokers'],
    crypto: ['indodax', 'global/binance', 'global/okx'],
    funds: ['bibit'],
  },
  thailand: {
    brokers: ['global/webull', 'global/interactive-brokers'],
    crypto: ['bitkub', 'global/binance', 'global/ledger'],
  },
  vietnam: {
    brokers: ['finhay', 'global/interactive-brokers'],
    crypto: ['global/binance', 'global/okx', 'global/bybit'],
  },
  india: {
    brokers: ['groww', 'zerodha', 'upstox', 'angel-one', 'global/interactive-brokers'],
    crypto: ['coindcx', 'wazirx', 'global/binance'],
  },
  china: {
    brokers: [
      'global/moomoo',
      'global/tiger-brokers',
      'global/longbridge',
      'global/interactive-brokers',
    ],
  },
  taiwan: {
    brokers: ['kgi-securities', 'global/interactive-brokers'],
    crypto: ['bitopro', 'global/binance', 'global/okx'],
  },
  japan: {
    brokers: ['nomura', 'global/moomoo', 'global/webull', 'global/interactive-brokers'],
    crypto: ['bitflyer', 'coincheck', 'global/ledger'],
  },
  'south-korea': {
    brokers: ['toss', 'mirae-asset', 'global/interactive-brokers'],
    crypto: ['upbit', 'bithumb', 'global/ledger'],
  },
  brazil: {
    brokers: ['xp-investimentos', 'btg-pactual', 'nubank', 'global/interactive-brokers'],
    crypto: ['mercado-bitcoin', 'foxbit', 'global/binance'],
  },
  mexico: {
    brokers: ['global/webull', 'global/interactive-brokers', 'global/etoro'],
    crypto: CRYPTO,
  },
  spain: {
    brokers: [
      'myinvestor',
      'germany/trade-republic',
      'global/degiro',
      'global/interactive-brokers',
      'global/xtb',
      'global/etoro',
    ],
    crypto: EUROPE_CRYPTO,
  },
  portugal: {
    brokers: [
      'global/degiro',
      'global/xtb',
      'germany/trade-republic',
      'global/trading-212',
      'global/interactive-brokers',
      'global/etoro',
    ],
    crypto: EUROPE_CRYPTO,
  },
  germany: {
    brokers: [
      'trade-republic',
      'scalable-capital',
      'comdirect',
      'consorsbank',
      'global/interactive-brokers',
      'global/trading-212',
    ],
    crypto: ['bitpanda', 'global/coinbase', 'global/kraken', 'global/ledger'],
  },
  france: {
    brokers: [
      'boursorama',
      'germany/trade-republic',
      'fortuneo',
      'global/degiro',
      'global/interactive-brokers',
      'global/etoro',
    ],
    crypto: EUROPE_CRYPTO,
  },
  italy: {
    brokers: [
      'finecobank',
      'germany/trade-republic',
      'global/degiro',
      'germany/scalable-capital',
      'global/interactive-brokers',
      'global/etoro',
    ],
    crypto: EUROPE_CRYPTO,
  },
  netherlands: {
    brokers: [
      'global/degiro',
      'germany/trade-republic',
      'global/saxo',
      'global/interactive-brokers',
      'global/etoro',
    ],
    crypto: EUROPE_CRYPTO,
  },
  denmark: {
    brokers: ['sweden/nordnet', 'global/saxo', 'global/interactive-brokers', 'global/etoro'],
    crypto: EUROPE_CRYPTO,
  },
  norway: {
    brokers: ['sweden/nordnet', 'dnb', 'global/interactive-brokers', 'global/etoro'],
    crypto: EUROPE_CRYPTO,
  },
  sweden: {
    brokers: ['avanza', 'nordnet', 'global/interactive-brokers', 'global/etoro'],
    crypto: EUROPE_CRYPTO,
  },
  poland: {
    brokers: [
      'global/xtb',
      'mbank',
      'global/interactive-brokers',
      'global/trading-212',
      'global/etoro',
    ],
    crypto: EUROPE_CRYPTO,
  },
  russia: {
    brokers: ['sberbank', 'vtb', 'alfa-bank'],
    crypto: ['global/bybit', 'global/ledger'],
  },
  turkey: {
    brokers: ['midas', 'global/interactive-brokers'],
    crypto: ['paribu', 'global/binance', 'global/okx'],
  },
  ukraine: {
    brokers: ['global/interactive-brokers', 'global/etoro'],
    crypto: CRYPTO,
  },
  global: {
    brokers: ['interactive-brokers', 'etoro', 'trading-212', 'moomoo', 'webull', 'saxo'],
    crypto: ['binance', 'coinbase', 'kraken', 'okx', 'ledger', 'metamask'],
  },
};

/** What the step offers for a country; one without a list gets the international brands. */
export function starterInvestmentsForCountry(
  country: string,
): { kind: StarterInvestmentKind; logos: AccountLogoMeta[] }[] {
  const listed = country in STARTER_INVESTMENT_LISTS ? country : 'global';
  return (['brokers', 'crypto', 'funds'] as const)
    .map((kind) => ({
      kind,
      logos: resolveLogos(listed, STARTER_INVESTMENT_LISTS[listed]![kind] ?? []),
    }))
    .filter(({ logos }) => logos.length > 0);
}
