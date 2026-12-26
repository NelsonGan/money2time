import type { Bands, TaxYearFigures } from '../../lib/standard';

/** Basic, higher and additional rate. */
type Rates = readonly [basic: number, higher: number, additional: number];

/** What changes between UK tax years, in pounds. */
export interface UkFigures extends TaxYearFigures {
  personal: number;
  taperFrom: number;
  basicBand: number;
  higherLimit: number;
  /** Pay, pensions and profits in England, Wales and Northern Ireland. */
  rates: Rates;
  /** Rent and savings interest; the same as `rates` until 2027/28. */
  property: Rates;
  savings: Rates;
  dividends: Rates;
  /** Scotland, on taxable income after allowances. */
  scotland: Bands;
  scotlandProperty: Bands;
  blind: number;
  /** Turnover free of tax instead of expenses. */
  tradingAllowance: number;
  propertyAllowance: number;
  /** A week, for the first and each other child, and the Mondays in the year. */
  childBenefit: { first: number; other: number; weeks: number };
  /** By car, up to 10,000 miles. */
  mile: number;
  workFromHome: number | null;
  vct: number;
}

const GOV = 'https://www.gov.uk';
const SCOTLAND_TOP = [
  [31_092, 0.21],
  [62_430, 0.42],
  [125_140, 0.45],
  [Infinity, 0.48],
] as const;

const Y2025: UkFigures = {
  year: 2025,
  status: 'enacted',
  sources: [
    'Income Tax Act 2007 s. 6-16, 35, 55B: https://www.legislation.gov.uk/ukpga/2007/3',
    'HMRC tax calculation worksheet: https://assets.publishing.service.gov.uk/media/69c4fc274a06660f0854422a/SA110-Notes-2026.pdf',
    `Job expenses: ${GOV}/tax-relief-for-employees`,
    'Scottish rates: https://www.gov.scot/publications/scottish-income-tax-2027-to-2028-technical-factsheet/',
  ],
  opens: '2026-04-06',
  due: '2027-01-31',
  personal: 12_570,
  taperFrom: 100_000,
  basicBand: 37_700,
  higherLimit: 125_140,
  rates: [0.2, 0.4, 0.45],
  property: [0.2, 0.4, 0.45],
  savings: [0.2, 0.4, 0.45],
  dividends: [0.0875, 0.3375, 0.3935],
  scotland: [[2_827, 0.19], [14_921, 0.2], ...SCOTLAND_TOP],
  scotlandProperty: [[2_827, 0.19], [14_921, 0.2], ...SCOTLAND_TOP],
  blind: 3_130,
  tradingAllowance: 1_000,
  propertyAllowance: 1_000,
  childBenefit: { first: 26.05, other: 17.25, weeks: 52 },
  mile: 0.45,
  workFromHome: 312,
  vct: 0.3,
};

const Y2026: UkFigures = {
  ...Y2025,
  year: 2026,
  sources: [
    ...Y2025.sources,
    'Finance Act 2026: dividend rates, VCT at 20%, home working relief ended on 6 April 2026',
  ],
  opens: '2027-04-06',
  due: '2028-01-31',
  dividends: [0.1075, 0.3575, 0.3935],
  scotland: [[3_967, 0.19], [16_956, 0.2], ...SCOTLAND_TOP],
  scotlandProperty: [[3_967, 0.19], [16_956, 0.2], ...SCOTLAND_TOP],
  blind: 3_250,
  childBenefit: { first: 27.05, other: 17.9, weeks: 53 },
  mile: 0.55,
  workFromHome: null,
  vct: 0.2,
};

/** 2027/28, with Budget 2026 as announced: the Finance Bill was at committee stage in December 2026. */
const Y2027: UkFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  sources: [
    ...Y2026.sources,
    `Budget 2026 rates and the £3,000 trading allowance: ${GOV}/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar`,
  ],
  opens: '2028-04-06',
  due: '2029-01-31',
  property: [0.24, 0.44, 0.49],
  savings: [0.24, 0.44, 0.49],
  scotland: [[4_106, 0.19], [17_547, 0.2], ...SCOTLAND_TOP],
  scotlandProperty: [
    [4_106, 0.25],
    [17_547, 0.26],
    [31_092, 0.27],
    [62_430, 0.48],
    [125_140, 0.51],
    [Infinity, 0.54],
  ],
  blind: 3_370,
  tradingAllowance: 3_000,
  childBenefit: { first: 28, other: 18.55, weeks: 52 },
};

export const UK_YEARS: readonly UkFigures[] = [Y2025, Y2026, Y2027];
