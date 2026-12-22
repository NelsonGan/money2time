import type { ImageSourcePropType } from 'react-native';

import {
  ACCOUNT_LOGO_COUNTRIES,
  ACCOUNT_LOGO_SOURCES,
  ACCOUNT_LOGOS,
  type AccountLogoCountry,
  type AccountLogoMeta,
} from './accountLogos.generated';

export { ACCOUNT_LOGO_COUNTRIES, ACCOUNT_LOGOS, type AccountLogoCountry, type AccountLogoMeta };

/** Country slug used when the device region maps to nothing we ship logos for. */
export const DEFAULT_LOGO_COUNTRY = 'united-states';

const LOGO_BY_ID = new Map<string, AccountLogoMeta>(ACCOUNT_LOGOS.map((logo) => [logo.id, logo]));

const LOGOS_BY_COUNTRY = ACCOUNT_LOGOS.reduce<Map<string, AccountLogoMeta[]>>((map, logo) => {
  const list = map.get(logo.country) ?? [];
  list.push(logo);
  map.set(logo.country, list);
  return map;
}, new Map());

// ISO 3166-1 alpha-2 region code → bundled country slug. Codes we don't ship
// logos for fall back to DEFAULT_LOGO_COUNTRY.
const REGION_TO_COUNTRY: Record<string, string> = {
  US: 'united-states',
  CN: 'china',
  MY: 'malaysia',
  MX: 'mexico',
  ES: 'spain',
  BR: 'brazil',
  PT: 'portugal',
  DE: 'germany',
  FR: 'france',
  IT: 'italy',
  IN: 'india',
  ID: 'indonesia',
  JP: 'japan',
  SG: 'singapore',
  KR: 'south-korea',
  TW: 'taiwan',
  DK: 'denmark',
  NO: 'norway',
  NL: 'netherlands',
  PL: 'poland',
  RU: 'russia',
  SE: 'sweden',
  TH: 'thailand',
  TR: 'turkey',
  UA: 'ukraine',
  VN: 'vietnam',
  PH: 'philippines',
};

// country slug → flag emoji, derived from the region map (regional-indicator pair).
const COUNTRY_FLAG_BY_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(REGION_TO_COUNTRY).map(([region, slug]) => [
    slug,
    region.toUpperCase().replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0))),
  ]),
);

// Slugs without a single region code (e.g. the "Global" bucket of international brands).
const SPECIAL_FLAGS: Record<string, string> = {
  global: '🌐',
  investing: '📈',
};

/** Flag emoji for a shipped country slug (falls back to a generic flag). */
export function getCountryFlag(countrySlug: string): string {
  return SPECIAL_FLAGS[countrySlug] ?? COUNTRY_FLAG_BY_SLUG[countrySlug] ?? '🏳️';
}

export function resolveAccountLogoSource(logoId?: string | null): ImageSourcePropType | null {
  if (!logoId) return null;
  return ACCOUNT_LOGO_SOURCES[logoId] ?? null;
}

export function getAccountLogoMeta(logoId?: string | null): AccountLogoMeta | null {
  if (!logoId) return null;
  return LOGO_BY_ID.get(logoId) ?? null;
}

export function getLogosForCountry(countrySlug: string): AccountLogoMeta[] {
  return LOGOS_BY_COUNTRY.get(countrySlug) ?? [];
}

/** The logo picker's own group of brokers, exchanges, wallets and funds, beside the countries. */
export const INVESTING_LOGO_GROUP = 'investing';

/** Where people hold investments, the most widely used first, then by market. */
export const INVESTING_LOGO_IDS = [
  'global/moomoo',
  'global/interactive-brokers',
  'global/webull',
  'global/tiger-brokers',
  'global/etoro',
  'global/trading-212',
  'global/binance',
  'global/coinbase',
  'global/kraken',
  'global/okx',
  'global/bybit',
  'global/cryptocom',
  'global/ledger',
  'global/trezor',
  'global/metamask',
  'global/phantom',
  'global/trust-wallet',
  'global/longbridge',
  'global/saxo',
  'global/degiro',
  'global/xtb',
  'global/ig',
  'global/plus500',
  'global/revolut',
  'global/kucoin',
  'global/bitget',
  'global/gemini',
  'global/gateio',
  'global/mexc',
  'global/bitstamp',
  'global/bullionvault',
  'united-states/robinhood',
  'united-states/fidelity',
  'united-states/vanguard',
  'united-states/charles-schwab',
  'united-states/e-trade',
  'united-states/merrill',
  'united-states/public',
  'united-states/sofi',
  'united-states/betterment',
  'united-states/wealthfront',
  'united-states/acorns',
  'malaysia/rakuten-trade',
  'malaysia/epf-kwsp',
  'malaysia/stashaway',
  'malaysia/versa',
  'malaysia/wahed',
  'malaysia/public-gold',
  'malaysia/hata',
  'malaysia/kenanga',
  'singapore/syfe',
  'singapore/endowus',
  'singapore/cpf-board',
  'singapore/coinhako',
  'singapore/independent-reserve',
  'indonesia/ajaib',
  'indonesia/bibit',
  'indonesia/stockbit',
  'indonesia/pluang',
  'indonesia/indodax',
  'india/groww',
  'india/zerodha',
  'india/upstox',
  'india/angel-one',
  'india/coindcx',
  'india/wazirx',
  'brazil/xp-investimentos',
  'brazil/btg-pactual',
  'brazil/mercado-bitcoin',
  'brazil/foxbit',
  'germany/trade-republic',
  'germany/scalable-capital',
  'germany/bitpanda',
  'spain/myinvestor',
  'sweden/avanza',
  'sweden/nordnet',
  'turkey/midas',
  'turkey/paribu',
  'japan/nomura',
  'japan/bitflyer',
  'japan/coincheck',
  'south-korea/toss',
  'south-korea/mirae-asset',
  'south-korea/upbit',
  'south-korea/bithumb',
  'taiwan/kgi-securities',
  'taiwan/bitopro',
  'thailand/bitkub',
  'philippines/col-financial',
  'vietnam/finhay',
];

export function getInvestingLogos(): AccountLogoMeta[] {
  return INVESTING_LOGO_IDS.flatMap((id) => LOGO_BY_ID.get(id) ?? []);
}

/** The shipped country slug for a device region code (e.g. "MY"), or null when there is none. */
export function shippedCountryForRegion(regionCode?: string | null): string | null {
  if (!regionCode) return null;
  return REGION_TO_COUNTRY[regionCode.toUpperCase()] ?? null;
}

/** Maps a device region code (e.g. "MY") to a shipped country slug. */
export function regionToCountrySlug(regionCode?: string | null): string {
  return shippedCountryForRegion(regionCode) ?? DEFAULT_LOGO_COUNTRY;
}

/**
 * Full-text search across every logo, ignoring any country filter. Matches the
 * brand name and slug. Returns brands ranked by match quality (prefix > word
 * boundary > substring), then alphabetically.
 */
export function searchAccountLogos(query: string): AccountLogoMeta[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const scored: { logo: AccountLogoMeta; score: number }[] = [];
  for (const logo of ACCOUNT_LOGOS) {
    const name = logo.name.toLowerCase();
    const slug = logo.slug.toLowerCase();
    let score = -1;
    if (name.startsWith(q) || slug.startsWith(q)) {
      score = 3;
    } else if (name.includes(` ${q}`) || slug.includes(`-${q}`)) {
      score = 2;
    } else if (name.includes(q) || slug.includes(q) || logo.countryName.toLowerCase().includes(q)) {
      score = 1;
    }
    if (score >= 0) scored.push({ logo, score });
  }

  scored.sort((a, b) => b.score - a.score || a.logo.name.localeCompare(b.logo.name));
  return scored.map((entry) => entry.logo);
}
