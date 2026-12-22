import type { ImageSourcePropType } from 'react-native';

import type { InvestmentKind, InvestmentUnit } from '~/types';

import { resolveAccountLogoSource } from './accountLogos';
import {
  INVESTMENT_ASSETS,
  INVESTMENT_LOGO_SOURCES,
  type InvestmentAsset,
} from './investmentAssets.generated';

export { INVESTMENT_ASSETS, type InvestmentAsset };

/** Each kind's icon, for a holding with no logo of its own. */
export const INVESTMENT_KIND_ICONS: Record<InvestmentKind, string> = {
  stock: 'stocks',
  etf: 'investment-chart',
  crypto: 'crypto-coin',
  metal: 'coins',
  savings: 'piggy-bank',
  fund: 'savings-jar',
  retirement: 'retirement',
  bond: 'bonds',
  property: 'house',
  other: 'briefcase',
};

/** The units each kind can be counted in, its usual one first. */
export const INVESTMENT_KIND_UNITS: Record<InvestmentKind, readonly InvestmentUnit[]> = {
  stock: ['share', 'value'],
  etf: ['unit', 'value'],
  crypto: ['coin', 'value'],
  metal: ['gram', 'ounce', 'value'],
  savings: ['value'],
  fund: ['value', 'unit'],
  retirement: ['value', 'unit'],
  bond: ['value', 'unit'],
  property: ['value'],
  other: ['value', 'unit'],
};

/**
 * A holding's bundled logo: one of the assets' own, or an account logo, which
 * a bank's shares and a fund manager's funds borrow.
 */
export function resolveInvestmentLogoSource(logoId?: string | null): ImageSourcePropType | null {
  if (!logoId) return null;
  return INVESTMENT_LOGO_SOURCES[logoId] ?? resolveAccountLogoSource(logoId);
}

/**
 * What an asset's logo is called. Several can share one (SSPN Prime and Plus), so
 * the one called `name` goes first.
 */
export function investmentLogoName(logoId: string | null, name?: string): string | undefined {
  const wearing = INVESTMENT_ASSETS.filter((asset) => logoId && asset.logoId === logoId);
  return (wearing.find((asset) => asset.name === name) ?? wearing[0])?.name;
}

/** As people type a name: "hermes" for Hermès, "loreal" for L'Oréal. */
function plain(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase();
}

const PLAIN_NAMES = new Map(
  INVESTMENT_ASSETS.map(({ id, name, aka = '' }) => [
    id,
    { words: plain(name), others: plain(aka) },
  ]),
);

/**
 * The picker's list. With nothing typed: the popular few, then what is priced
 * in the account's own currency (its home market), then the rest. Typing
 * matches a ticker or the name, an exact ticker first ("ma" is Mastercard
 * before Maybank). `kind` narrows either.
 */
export function searchInvestmentAssets(
  query: string,
  { kind = null, currency = null }: { kind?: InvestmentKind | null; currency?: string | null } = {},
): InvestmentAsset[] {
  const text = plain(query.trim());
  const rank = ({ id, symbol, popular, currency: priced }: InvestmentAsset): number | null => {
    // Within a kind, what is everybody's (a fixed deposit of any bank) comes first.
    if (!text) return popular || (kind && !priced) ? 0 : currency && priced === currency ? 1 : 2;
    const ticker = symbol?.toLowerCase() ?? '';
    const { words, others } = PLAIN_NAMES.get(id)!;
    if (ticker === text) return 0;
    if (words.startsWith(text)) return 1;
    if (ticker.startsWith(text) || words.split(/[\s(]+/).some((word) => word.startsWith(text))) {
      return 2;
    }
    if (others.startsWith(text) || others.includes(` ${text}`)) return 2;
    return words.includes(text) ? 3 : null;
  };
  return INVESTMENT_ASSETS.filter((asset) => !kind || asset.kind === kind)
    .flatMap((asset) => {
      const place = rank(asset);
      return place === null ? [] : [{ asset, place }];
    })
    .sort((a, b) => a.place - b.place)
    .map(({ asset }) => asset);
}
