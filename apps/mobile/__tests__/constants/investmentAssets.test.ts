import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { getInvestingLogos, INVESTING_LOGO_IDS } from '~/constants/accountLogos';
import {
  INVESTMENT_ASSETS,
  isInvestmentAsset,
  resolveInvestmentLogoSource,
  searchInvestmentAssets,
} from '~/constants/investmentAssets';
import { INVESTMENT_LOGO_SOURCES } from '~/constants/investmentAssets.generated';
import { INVESTMENT_KINDS } from '~/types';

const LOGOS = path.resolve(__dirname, '../../assets/investment-logos');

describe('investment asset catalogue', () => {
  it('has unique ids, known kinds and a logo that exists wherever it names one', () => {
    expect(new Set(INVESTMENT_ASSETS.map((asset) => asset.id)).size).toBe(INVESTMENT_ASSETS.length);
    for (const asset of INVESTMENT_ASSETS) {
      expect(INVESTMENT_KINDS).toContain(asset.kind);
      if (asset.logoId) expect(resolveInvestmentLogoSource(asset.logoId)).not.toBeNull();
    }
  });

  it('registers every tile on disk, and only those', () => {
    const files = readdirSync(LOGOS).flatMap((kind) =>
      readdirSync(path.join(LOGOS, kind)).map((file) => `${kind}/${file.replace(/\.png$/, '')}`),
    );
    expect(Object.keys(INVESTMENT_LOGO_SOURCES).sort()).toEqual(files.sort());
    expect(existsSync(path.join(LOGOS, 'metal/gold.png'))).toBe(true);
  });

  it('finds by ticker first, then by name', () => {
    const names = (query: string) => searchInvestmentAssets(query).map((asset) => asset.name);
    expect(names('btc')[0]).toBe('Bitcoin');
    expect(names('ma')[0]).toBe('Mastercard');
    expect(names('may')[0]).toBe('Maybank');
    expect(names('1155')).toEqual(['Maybank']);
    expect(names('hermes')[0]).toBe('Hermès');
    expect(names('loreal')[0]).toBe("L'Oréal");
    expect(names("mcdonald's")[0]).toBe("McDonald's");
    expect(names('toncoin')).toEqual(['Gram (Toncoin)']);
    expect(names('google')).toEqual(['Alphabet']);
    expect(names('shopee')).toEqual(['Sea']);
    expect(names('oil')[0]).toBe('United States Oil Fund');
    expect(names('no such thing')).toEqual([]);
    expect(searchInvestmentAssets('gold', { kind: 'metal' }).map((asset) => asset.id)).toEqual([
      'metal/gold',
    ]);
  });

  it('lists no ticker twice in one currency, but for the two that share one', () => {
    const seen = new Map<string, string[]>();
    for (const { kind, symbol, currency, name } of INVESTMENT_ASSETS) {
      if (!symbol) continue;
      const key = `${kind} ${symbol} ${currency}`;
      seen.set(key, [...(seen.get(key) ?? []), name]);
    }
    // Paris and Madrid both have a SAN.
    expect([...seen.values()].filter((names) => names.length > 1)).toEqual([
      ['Sanofi', 'Banco Santander'],
    ]);
  });

  it('covers every kind there is something to pick for', () => {
    const count = (kind: string) => INVESTMENT_ASSETS.filter((asset) => asset.kind === kind).length;
    expect(count('stock')).toBeGreaterThan(200);
    expect(count('crypto')).toBeGreaterThan(60);
    expect(count('etf')).toBeGreaterThan(60);
    expect(count('metal')).toBe(4);
  });

  it('follows the market for what the market-data Worker prices, in a unit with a price', () => {
    const tracked = INVESTMENT_ASSETS.filter((asset) => asset.tracked);
    const priced = readFileSync(
      path.resolve(
        __dirname,
        '../../../cloudflare/workers/market-data/src/catalog.generated.ts',
      ),
      'utf8',
    ).matchAll(/^ {6}id: '(.+)',$/gm);
    expect(tracked.map(({ id }) => id).sort()).toEqual([...priced].map(([, id]) => id).sort());
    for (const { id, kind } of tracked) expect(id.startsWith(`${kind}/`)).toBe(true);
    expect(tracked.map(({ id }) => id)).toEqual(
      expect.arrayContaining(['stock/apple', 'crypto/bitcoin', 'metal/gold', 'metal/silver']),
    );
  });

  it('opens on the popular few, then the account’s own market', () => {
    const ids = searchInvestmentAssets('', { currency: 'MYR' }).map((asset) => asset.id);
    const popular = INVESTMENT_ASSETS.filter((asset) => asset.popular).length;
    expect(ids.slice(0, 2)).toEqual(['crypto/bitcoin', 'stock/apple']);
    expect(ids[popular]).toBe('stock/maybank');
    expect(ids).toHaveLength(INVESTMENT_ASSETS.length);
  });

  it('knows its own assets from typed ones', () => {
    expect(isInvestmentAsset({ kind: 'crypto', name: 'Bitcoin', symbol: 'BTC' })).toBe(true);
    expect(isInvestmentAsset({ kind: 'property', name: 'Condo', symbol: null })).toBe(false);
  });
});

describe('investing logo group', () => {
  it('names only logos that ship, none twice', () => {
    const ids = getInvestingLogos().map((logo) => logo.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(INVESTING_LOGO_IDS);
  });
});
