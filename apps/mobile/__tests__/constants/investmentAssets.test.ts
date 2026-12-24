import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { getInvestingLogos, INVESTING_LOGO_IDS } from '~/constants/accountLogos';
import {
  INVESTMENT_ASSETS,
  investmentLogoName,
  resolveInvestmentLogoSource,
  searchInvestmentAssets,
} from '~/constants/investmentAssets';
import { INVESTMENT_LOGO_SOURCES } from '~/constants/investmentAssets.generated';
import { INTEREST_SCHEDULES } from '~/features/investments/lib/interest';
import { CURRENCY_COUNTRY } from '~/features/onboarding/lib/starterAccounts';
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

  it('has a logo for everything but what no one brand stands for', () => {
    const without = INVESTMENT_ASSETS.filter((asset) => !asset.logoId).map((asset) => asset.id);
    expect(without.sort()).toEqual([
      'bond/sukuk',
      'retirement/401-k',
      'retirement/403-b',
      'retirement/fhsa',
      'retirement/hsa',
      'retirement/lifetime-isa',
      'retirement/ppf',
      'retirement/roth-ira',
      'retirement/rrsp',
      'retirement/sipp',
      'retirement/srs',
      'retirement/stocks-and-shares-isa',
      'retirement/superannuation',
      'retirement/tfsa',
      'retirement/traditional-ira',
      'savings/fixed-deposit',
      'savings/high-yield-savings',
      'savings/lep-livret-depargne-populaire',
      'savings/livret-a',
      'savings/money-market-fund',
    ]);
  });

  it('names a shared logo after the asset that wears it', () => {
    expect(investmentLogoName('fund/sspn-prime', 'SSPN Plus')).toBe('SSPN Plus');
    expect(investmentLogoName('fund/sspn-prime', 'For the kids')).toBe('SSPN Prime');
    expect(investmentLogoName('stock/apple')).toBe('Apple');
    expect(investmentLogoName(null)).toBeUndefined();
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
    expect(names('shopee')).toEqual(['ShopeePay Money+', 'Sea']);
    expect(names('hysa')[0]).toBe('High-yield savings');
    expect(names('mmf')[0]).toBe('Money market fund');
    expect(names('gxbank')).toEqual(['GXBank']);
    expect(names('oil')[0]).toBe('United States Oil Fund');
    expect(names('asb')[0]).toBe('ASB (Amanah Saham Bumiputera)');
    expect(names('kwsp')).toEqual(['EPF (KWSP)']);
    expect(names('fd')[0]).toBe('Fixed deposit');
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
    expect(count('crypto')).toBe(50);
    expect(count('etf')).toBeGreaterThan(60);
    expect(count('metal')).toBe(4);
  });

  it('follows the market for what the market-data Worker prices, in a unit with a price', () => {
    const tracked = INVESTMENT_ASSETS.filter((asset) => asset.tracked);
    const priced = readFileSync(
      path.resolve(__dirname, '../../../cloudflare/workers/market-data/src/catalog.generated.ts'),
      'utf8',
    ).matchAll(/^ {6}id: '(.+)',$/gm);
    expect(tracked.map(({ id }) => id).sort()).toEqual([...priced].map(([, id]) => id).sort());
    for (const { id, kind } of tracked) expect(id.startsWith(`${kind}/`)).toBe(true);
    expect(tracked.map(({ id }) => id)).toEqual(
      expect.arrayContaining(['stock/apple', 'crypto/bitcoin', 'metal/gold', 'metal/silver']),
    );
  });

  it('offers savings and deposits in every currency the app has banks for, any bank’s first', () => {
    const savings = searchInvestmentAssets('', { kind: 'savings', currency: 'MYR' });
    expect(savings.slice(0, 3).map(({ id }) => id)).toEqual([
      'savings/fixed-deposit',
      'savings/high-yield-savings',
      'savings/money-market-fund',
    ]);
    expect(savings[3]!.currency).toBe('MYR');
    for (const { product, pays } of savings) {
      expect(product).toBeDefined();
      expect(INTEREST_SCHEDULES).toContain(pays);
    }
    const currencies = new Set(savings.map(({ currency }) => currency));
    for (const code of Object.keys(CURRENCY_COUNTRY)) expect(currencies).toContain(code);
  });

  it('opens on the popular few, then the account’s own market', () => {
    const ids = searchInvestmentAssets('', { currency: 'MYR' }).map((asset) => asset.id);
    const popular = INVESTMENT_ASSETS.filter((asset) => asset.popular).length;
    expect(ids.slice(0, 2)).toEqual(['crypto/bitcoin', 'stock/apple']);
    expect(ids[popular]).toBe('stock/maybank');
    expect(ids).toHaveLength(INVESTMENT_ASSETS.length);
  });
});

describe('investing logo group', () => {
  it('names only logos that ship, none twice', () => {
    const ids = getInvestingLogos().map((logo) => logo.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(INVESTING_LOGO_IDS);
  });
});
