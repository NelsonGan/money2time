import type { TaxYearFigures } from '../../lib/standard';

/** An amount for incomes up to a limit, lowest first; nothing above the last. */
export type Steps = readonly (readonly [upTo: number, amount: number])[];

/** What changes between Japan's tax years, in yen. */
export interface JapanFigures extends TaxYearFigures {
  /** 基礎控除, by total income (措法41の16の2). */
  basic: Steps;
  singleParent: number;
  /** Yearly iDeCo limits, by pension status (所法75). */
  ideco: Record<'selfEmployed' | 'employee' | 'companyPension' | 'civilServant' | 'spouse', number>;
  /** 青色申告特別控除 (措法25の2). */
  blue: { simple: number; books: number; full: number; ebooks: number };
  /** Whether part of the 2.1% on top is for defence. */
  defence: boolean;
}

const NTA = 'https://www.nta.go.jp';
const Y2026: JapanFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Tax Answers 1199 (basic), 1410 (salary), 1191, 1195, 1177, 1180, 1140, 1120, 1150, law of 1 April 2026: ${NTA}/taxes/shiraberu/taxanswer/shotoku/1199.htm`,
    `Changes of 2026: ${NTA}/publication/pamph/gensen/2026kaisei.pdf`,
    `Examples A to E equal the agency's 2026 workbook: ${NTA}/taxes/tetsuzuki/shinsei/annai/gensen/annai/nencho_keisan/index.htm`,
    'Social insurance worked out from pay uses the 2026 employee rates: https://www.kyoukaikenpo.or.jp/assets/R8_13tokyo.pdf',
  ],
  opens: '2027-01-01',
  due: '2027-03-15',
  basic: [
    [4_890_000, 1_040_000],
    [6_550_000, 670_000],
    [23_500_000, 620_000],
    [24_000_000, 480_000],
    [24_500_000, 320_000],
    [25_000_000, 160_000],
  ],
  singleParent: 350_000,
  ideco: {
    selfEmployed: 816_000,
    employee: 276_000,
    companyPension: 240_000,
    civilServant: 240_000,
    spouse: 276_000,
  },
  blue: { simple: 100_000, books: 550_000, full: 650_000, ebooks: 650_000 },
  defence: false,
};

/** 2027: Act 12 of 2026 (single parents, blue returns, iDeCo). */
const Y2027: JapanFigures = {
  ...Y2026,
  year: 2027,
  sources: [
    ...Y2026.sources,
    'Act 12 of 2026: https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2026/explanation/PDF/p0089-0140.pdf',
  ],
  opens: '2028-01-01',
  due: '2028-03-15',
  singleParent: 380_000,
  ideco: {
    selfEmployed: 900_000,
    employee: 744_000,
    companyPension: 744_000,
    // 62,000 a month less the 8,000 their own pension counts for.
    civilServant: 648_000,
    spouse: 276_000,
  },
  // Double entry on paper drops to the simple amount.
  blue: { simple: 100_000, books: 100_000, full: 650_000, ebooks: 750_000 },
  defence: true,
};

export const JAPAN_YEARS: readonly JapanFigures[] = [Y2026, Y2027];

/** 配偶者特別控除 by the spouse's income, for a total income up to 9m, 9.5m and 10m (所法83の2). */
export const SPOUSE_SPECIAL: readonly (readonly [number, readonly [number, number, number]])[] = [
  [950_000, [380_000, 260_000, 130_000]],
  [1_000_000, [360_000, 240_000, 120_000]],
  [1_050_000, [310_000, 210_000, 110_000]],
  [1_100_000, [260_000, 180_000, 90_000]],
  [1_150_000, [210_000, 140_000, 70_000]],
  [1_200_000, [160_000, 110_000, 60_000]],
  [1_250_000, [110_000, 80_000, 40_000]],
  [1_300_000, [60_000, 40_000, 20_000]],
  [1_330_000, [30_000, 20_000, 10_000]],
];

/** 特定親族特別控除 by the income of a relative aged 19 to 22 (所法84の2). */
export const STUDENT_SPECIAL: Steps = [
  [850_000, 630_000],
  [900_000, 610_000],
  [950_000, 510_000],
  [1_000_000, 410_000],
  [1_050_000, 310_000],
  [1_100_000, 210_000],
  [1_150_000, 110_000],
  [1_200_000, 60_000],
  [1_230_000, 30_000],
];
