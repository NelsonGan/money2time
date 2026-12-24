import { ALL_CURRENCIES, MAJOR_CURRENCIES } from '~/constants/appDefaults';
import type { ExchangeRate, MonthlyWageSettings } from '~/types';
import {
  buildRateTable,
  convert,
  convertForTotals,
  currencyNameForCode,
  currencySymbolForCode,
  enabledEntryCurrencies,
  formatEditableFxValue,
  FRANKFURTER_SUPPORTED,
  isAutoRateSupported,
  parseEditableFxValue,
  rateFromReportingAmount,
  reportingAmountFromRate,
  resolvePinnedCurrency,
  resolveRate,
  resolveTotalsCurrency,
  storedWageConfig,
  totalsCurrencies,
  wageInCurrency,
  wageRate,
} from '~/utils/currency';
import { amountToHoursByRate } from '~/utils/formatters';

function rate(overrides: Partial<ExchangeRate>): ExchangeRate {
  return {
    id: overrides.id ?? 'r',
    baseCurrency: overrides.baseCurrency ?? 'USD',
    quoteCurrency: overrides.quoteCurrency ?? 'EUR',
    rate: overrides.rate ?? 0.9,
    asOfDate: overrides.asOfDate ?? '2026-06-20',
    source: overrides.source ?? 'api',
    updatedAt: overrides.updatedAt ?? '2026-06-20T00:00:00.000Z',
  };
}

describe('buildRateTable', () => {
  it('includes the base at 1 and tracks the latest asOfDate', () => {
    const table = buildRateTable('USD', [
      rate({ quoteCurrency: 'EUR', rate: 0.9, asOfDate: '2026-06-19' }),
      rate({ quoteCurrency: 'JPY', rate: 158, asOfDate: '2026-06-20' }),
    ]);
    expect(table.base).toBe('USD');
    expect(table.rates.USD).toBe(1);
    expect(table.rates.EUR).toBe(0.9);
    expect(table.rates.JPY).toBe(158);
    expect(table.asOfDate).toBe('2026-06-20');
  });

  it('uses the open ledger’s quote for wage exports regardless of the old base’s row order', () => {
    const direct = rate({ baseCurrency: 'MYR', quoteCurrency: 'USD', rate: 0.25 });
    const reverse = rate({ baseCurrency: 'USD', quoteCurrency: 'MYR', rate: 5 });
    for (const rows of [
      [direct, reverse],
      [reverse, direct],
    ]) {
      expect(wageRate('USD', 'MYR', buildRateTable('MYR', rows))).toBe(4);
    }
  });

  it('inverts rows stored against a different base', () => {
    // Row says 1 EUR = 1.1 USD; with base USD that means 1 USD = 1/1.1 EUR.
    const table = buildRateTable('USD', [
      rate({ baseCurrency: 'EUR', quoteCurrency: 'USD', rate: 1.1 }),
    ]);
    expect(table.rates.EUR).toBeCloseTo(1 / 1.1, 8);
  });
});

describe('resolveRate', () => {
  const table = buildRateTable('USD', [
    rate({ quoteCurrency: 'EUR', rate: 0.9 }),
    rate({ quoteCurrency: 'GBP', rate: 0.8 }),
  ]);

  it('returns 1 for identity', () => {
    expect(resolveRate('EUR', 'EUR', table)).toBe(1);
  });

  it('derives a cross rate via the base', () => {
    // 1 EUR -> ? GBP. 1 USD = 0.9 EUR = 0.8 GBP, so 1 EUR = 0.8/0.9 GBP.
    expect(resolveRate('EUR', 'GBP', table)).toBeCloseTo(0.8 / 0.9, 8);
  });

  it('returns null when a leg is missing', () => {
    expect(resolveRate('EUR', 'JPY', table)).toBeNull();
  });
});

describe('convert', () => {
  const table = buildRateTable('USD', [rate({ quoteCurrency: 'EUR', rate: 0.9 })]);

  it('is identity for same currency', () => {
    expect(convert(100, 'USD', 'USD', table)).toEqual({ value: 100, rateUsed: 1 });
  });

  it('converts via the rate table', () => {
    const result = convert(100, 'USD', 'EUR', table);
    expect(result.value).toBe(90);
    expect(result.rateUsed).toBeCloseTo(0.9, 8);
  });

  it('returns the input unchanged with null rate when unavailable', () => {
    const result = convert(100, 'USD', 'JPY', table);
    expect(result).toEqual({ value: 100, rateUsed: null });
  });
});

describe('editable transaction FX values', () => {
  it('updates the converted amount when the rate changes', () => {
    expect(reportingAmountFromRate(25, 4.7252)).toBe(118.13);
  });

  it('updates the rate when the converted amount changes', () => {
    expect(rateFromReportingAmount(25, 120)).toBeCloseTo(4.8, 8);
  });

  it('accepts decimal commas and rejects incomplete values', () => {
    expect(parseEditableFxValue('4,725')).toBe(4.725);
    expect(parseEditableFxValue('')).toBeNull();
    expect(parseEditableFxValue('0')).toBeNull();
  });

  it('keeps small rates readable without trailing zeros', () => {
    expect(formatEditableFxValue(0.000163)).toBe('0.000163');
    expect(formatEditableFxValue(4.8)).toBe('4.8');
  });
});

describe('multi-currency model invariant (entry -> account -> reporting)', () => {
  // Reporting currency = MYR. A transaction's frozen account-currency value
  // (account_amount) and reporting value (reporting_amount) must stay consistent
  // so per-account balances converted to reporting match the reporting snapshot
  // (no drift / double counting in group sums).
  const table = buildRateTable('MYR', [
    rate({ baseCurrency: 'MYR', quoteCurrency: 'USD', rate: 0.21 }),
    rate({ baseCurrency: 'MYR', quoteCurrency: 'EUR', rate: 0.2 }),
  ]);
  const reporting = 'MYR';

  const check = (amount: number, entry: string, account: string) => {
    const accountAmount = convert(amount, entry, account, table).value;
    const reportingAmount = convert(amount, entry, reporting, table).value;
    // Converting the frozen account-currency value to reporting (what group
    // sums do) must equal the direct reporting snapshot.
    const viaAccount = convert(accountAmount, account, reporting, table).value;
    expect(viaAccount).toBeCloseTo(reportingAmount, 6);
  };

  it('MYR (primary) entry in a USD (sub) account', () => check(100, 'MYR', 'USD'));
  it('USD (sub) entry in a MYR (primary) account', () => check(100, 'USD', 'MYR'));
  it('EUR (sub) entry in a USD (sub) account (triple-currency)', () => check(100, 'EUR', 'USD'));
  it('USD (sub) entry in a USD (sub) account', () => check(100, 'USD', 'USD'));
});

describe('isAutoRateSupported', () => {
  it('recognizes currencies the v2 feed covers', () => {
    expect(isAutoRateSupported('USD')).toBe(true);
    expect(isAutoRateSupported('SGD')).toBe(true);
  });

  it('covers the currencies the ECB-only v1 feed left on manual entry', () => {
    for (const code of ['TWD', 'VND', 'PKR', 'BDT', 'AED', 'RUB', 'UAH']) {
      expect(isAutoRateSupported(code)).toBe(true);
    }
  });

  it('covers MOP, which the feed carries but the v1 currency list omitted', () => {
    expect(isAutoRateSupported('MOP')).toBe(true);
    expect(currencySymbolForCode('MOP')).toBe('MOP$');
  });

  it('covers the long tail the feed quotes beyond the majors', () => {
    for (const code of ['NGN', 'KES', 'SAR', 'CLP', 'BHD', 'XOF', 'GEL', 'UZS']) {
      expect(isAutoRateSupported(code)).toBe(true);
    }
  });

  it('does not claim BGN, which the feed dropped at euro adoption', () => {
    // Metadata is deliberately kept so stored rows and old backups still
    // render; only the auto-rate claim goes away.
    expect(isAutoRateSupported('BGN')).toBe(false);
    expect(currencyNameForCode('BGN')).toBe('Bulgarian Lev');
  });

  it('leaves out the metals and units the feed quotes but nobody spends', () => {
    for (const code of ['XAU', 'XAG', 'XPT', 'XPD', 'XDR']) {
      expect(isAutoRateSupported(code)).toBe(false);
    }
  });

  it('lists no superseded or non-ISO duplicate of a currency it already has', () => {
    // MRO was redenominated to MRU in 2018 and ANG replaced by XCG in 2025
    // (they share ISO numeric 532); CNH is offshore CNY. Each would sit in the
    // picker as a second, near-identically named row.
    expect(isAutoRateSupported('MRU')).toBe(true);
    expect(isAutoRateSupported('MRO')).toBe(false);
    expect(isAutoRateSupported('XCG')).toBe(true);
    expect(isAutoRateSupported('ANG')).toBe(false);
    expect(isAutoRateSupported('CNY')).toBe(true);
    expect(isAutoRateSupported('CNH')).toBe(false);
  });

  it('rejects codes the app carries no metadata for', () => {
    expect(isAutoRateSupported('ZZZ')).toBe(false);
    expect(isAutoRateSupported('')).toBe(false);
  });

  it('only claims currencies the pickers can render', () => {
    const known = new Set(ALL_CURRENCIES.map((c) => c.code));
    for (const code of FRANKFURTER_SUPPORTED) {
      expect(known.has(code)).toBe(true);
    }
  });

  it('claims every currency it carries bar the documented exceptions', () => {
    // The set is derived from ALL_CURRENCIES, so metadata added purely so an
    // old row still renders would otherwise become an auto-rate claim without
    // anyone deciding to make one. Pinning the gap keeps that a visible diff.
    const unclaimed = ALL_CURRENCIES.map((c) => c.code).filter((c) => !isAutoRateSupported(c));
    expect(unclaimed).toEqual(['BGN']);
  });

  it('covers every currency onboarding offers as the reporting currency', () => {
    // Onboarding picks the reporting currency from MAJOR_CURRENCIES, but the FX
    // screen only refreshes a reporting currency the feed covers. When the two
    // disagreed, onboarding could strand a user (TWD, VND) on a currency whose
    // rates would never update.
    const stranded = MAJOR_CURRENCIES.map((c) => c.code).filter((c) => !isAutoRateSupported(c));
    expect(stranded).toEqual([]);
  });
});

describe('ALL_CURRENCIES', () => {
  it('carries no duplicate codes', () => {
    const codes = ALL_CURRENCIES.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('never lets a new currency borrow a symbol another one already renders', () => {
    // formatAmount prints this string verbatim, so a shared glyph makes two
    // currencies indistinguishable on screen. Compared ignoring case and
    // punctuation, since "Bs." next to "Bs" is no clearer than two identical
    // strings. The catalogue tolerates exactly the collisions it shipped with
    // (JPY/CNY on the yen sign, the Nordic kronor); anything new must
    // disambiguate or fall back to its ISO code.
    const ALLOWED = new Set(['\u00a5', 'kr']);
    // Fold case and punctuation only: stripping every non-alphanumeric would
    // erase a glyph like the naira sign entirely and collide it with the rest.
    const key = (symbol: string) => symbol.toLowerCase().replace(/[\s.,'\u2019-]/g, '');
    const bySymbol = new Map<string, string[]>();
    for (const c of ALL_CURRENCIES) {
      const k = key(c.symbol);
      bySymbol.set(k, [...(bySymbol.get(k) ?? []), c.code]);
    }
    const collisions = [...bySymbol.entries()]
      .filter(([k, codes]) => codes.length > 1 && !ALLOWED.has(k))
      .map(([k, codes]) => `${k}: ${codes.join(', ')}`);
    expect(collisions).toEqual([]);
  });

  it('falls back to the ISO code rather than a bare ambiguous glyph', () => {
    expect(currencySymbolForCode('JMD')).toBe('JMD');
    expect(currencySymbolForCode('TMT')).toBe('TMT');
    // A distinctive glyph is still kept.
    expect(currencySymbolForCode('NGN')).toBe('\u20a6');
  });
});

describe('currencySymbolForCode', () => {
  it('maps known codes and falls back to the code itself', () => {
    expect(currencySymbolForCode('USD')).toBe('$');
    expect(currencySymbolForCode('EUR')).toBe('€');
    expect(currencySymbolForCode('ZZZ')).toBe('ZZZ');
  });
});

describe('enabledEntryCurrencies', () => {
  it('unions the reporting currency, sub-currencies, and account currencies', () => {
    expect(
      enabledEntryCurrencies('MYR', ['EUR'], [{ currency: 'USD' }, { currency: null }]),
    ).toEqual(['MYR', 'EUR', 'USD']);
  });

  it('deduplicates and always contains the reporting currency', () => {
    expect(enabledEntryCurrencies('MYR', ['MYR'], [{ currency: 'MYR' }])).toEqual(['MYR']);
    expect(enabledEntryCurrencies('MYR', [], [])).toEqual(['MYR']);
  });
});

describe('resolvePinnedCurrency', () => {
  it('returns the pinned currency only while it is enabled', () => {
    expect(resolvePinnedCurrency('EUR', ['MYR', 'EUR'])).toBe('EUR');
    // A stale pin (e.g. a removed sub-currency) resolves to null so entry
    // flows fall back to the account/reporting currency.
    expect(resolvePinnedCurrency('JPY', ['MYR', 'EUR'])).toBeNull();
    expect(resolvePinnedCurrency(null, ['MYR'])).toBeNull();
    expect(resolvePinnedCurrency(undefined, ['MYR'])).toBeNull();
    expect(resolvePinnedCurrency('', ['MYR', ''])).toBeNull();
  });
});

describe('wages in another ledger currency', () => {
  const wage = {
    id: 'w',
    month: '2026-10',
    wageType: 'hourly',
    wageAmount: 40,
    hoursWorkedPerWeek: 40,
    workdaysPerWeek: 5,
    commuteMinutesPerWorkday: 0,
    baseHourlyRate: 40,
    trueHourlyRate: 40,
    createdAt: '',
    updatedAt: '',
    deletedAt: null,
  } as MonthlyWageSettings;
  // RM4 to the US dollar, from a USD ledger's rate table.
  const myrToUsd = resolveRate(
    'MYR',
    'USD',
    buildRateTable('USD', [rate({ baseCurrency: 'USD', quoteCurrency: 'MYR', rate: 4 })]),
  ) as number;

  it('values a US$40 expense at four hours of a RM40 hourly wage', () => {
    const inUsd = wageInCurrency(wage, myrToUsd);
    expect(inUsd.trueHourlyRate).toBeCloseTo(10);
    expect(amountToHoursByRate(40, inUsd.trueHourlyRate)).toBeCloseTo(4);
  });

  it('saves a wage entered in the ledger currency back in the stored one', () => {
    const entered = { ...wage, wageAmount: 10 };
    expect(storedWageConfig(entered, myrToUsd).wageAmount).toBeCloseTo(40);
    expect(storedWageConfig(entered, 1)).toBe(entered);
  });
});

describe('the currency totals show in', () => {
  const table = buildRateTable('MYR', [
    rate({ baseCurrency: 'MYR', quoteCurrency: 'USD', rate: 0.25 }),
    rate({ baseCurrency: 'MYR', quoteCurrency: 'SGD', rate: 0.3 }),
  ]);

  it('offers the main currency, the added ones and those of accounts, with a rate', () => {
    expect(
      totalsCurrencies('MYR', ['USD', 'JPY'], [{ currency: 'SGD' }, { currency: 'MYR' }], table),
    ).toEqual(['MYR', 'USD', 'SGD']);
  });

  it('falls back to the main currency when nothing is picked or the pick is gone', () => {
    expect(resolveTotalsCurrency('USD', 'MYR', ['MYR', 'USD'])).toBe('USD');
    expect(resolveTotalsCurrency('USD', 'MYR', ['MYR'])).toBe('MYR');
    expect(resolveTotalsCurrency(null, 'MYR', ['MYR', 'USD'])).toBe('MYR');
  });

  it('counts money with no rate as main currency, whichever currency totals show in', () => {
    expect(convertForTotals(100, 'XXX', 'MYR', 'MYR', table)).toBe(100);
    expect(convertForTotals(100, 'XXX', 'USD', 'MYR', table)).toBe(25);
    expect(convertForTotals(100, 'USD', 'USD', 'MYR', table)).toBe(100);
  });
});
