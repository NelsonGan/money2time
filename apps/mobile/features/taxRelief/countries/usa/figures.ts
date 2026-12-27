import type { Bands, TaxYearFigures } from '../../lib/standard';

export type FilingStatus = 'single' | 'joint' | 'separate' | 'head';
type ByStatus = Record<FilingStatus, number>;

/** What changes between US federal tax years, in dollars. */
export interface UsaFigures extends TaxYearFigures {
  bands: Record<FilingStatus, Bands>;
  /** Up to where long-term gains and qualified dividends are taxed at 0% and 15%. */
  gains: Record<FilingStatus, readonly [zero: number, fifteen: number]>;
  standard: ByStatus;
  /** On top at 65, and again when blind: unmarried, or married. */
  addition: readonly [unmarried: number, married: number];
  childCredit: number;
  childRefund: number;
  socialSecurityCap: number;
  ira: {
    cap: number;
    from50: number;
    phase: Record<FilingStatus, readonly [number, number]>;
    /** For the one of a couple without a plan at work, when the other has one. */
    spousal: readonly [number, number];
  };
  studentLoan: readonly [single: number, joint: number];
  hsa: readonly [self: number, family: number];
  salt: { cap: number; from: number };
  /** Adjusted income up to which the saver's credit is 50, 20 and 10%; null once it has ended. */
  saver: Record<FilingStatus, readonly [number, number, number]> | null;
  /** Earned income credit, by children 0 to 3: full earnings, most, and where it starts to fall (joint). */
  earned: readonly (readonly [
    rate: number,
    upTo: number,
    most: number,
    fall: number,
    from: number,
    joint: number,
  ])[];
  /** Interest, dividends, gains and rent above this end the earned income credit. */
  earnedLimit: number;
  /** Business income deduction: shrinks from these incomes; the least it gives, from this profit. */
  business: { from: ByStatus; least: number; leastFrom: number };
  /** Gifts to school scholarship groups: the credit's most, from 2027. */
  scholarship: number | null;
  /** The most that goes into a business's retirement plan, and one's own deferral to a 401(k), under 50 and from 50. */
  sepLimit: number;
  deferral: readonly [under50: number, from50: number];
  /** Alternative minimum tax: exemption, where it shrinks, and the 28% band. */
  minimum: { exemption: ByStatus; from: ByStatus; upper: number };
}

const bands = (starts: readonly [number, number, number, number, number, number]): Bands => [
  [starts[0], 0.1],
  [starts[1], 0.12],
  [starts[2], 0.22],
  [starts[3], 0.24],
  [starts[4], 0.32],
  [starts[5], 0.35],
  [Infinity, 0.37],
];

const Y2026: UsaFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    'Rev. Proc. 2025-32 (bands, standard deduction, credits): https://www.irs.gov/pub/irs-drop/rp-25-32.pdf',
    'Public Law 119-21 (tips, overtime, car loan interest, seniors, charity, SALT, child care)',
    'Notice 2025-67 (IRA, 401(k)) and Rev. Proc. 2025-19 (HSA)',
    'Worked examples equal the rules of the IRS Tax Withholding Estimator for 2026, run locally',
  ],
  opens: '2027-01-25',
  due: '2027-04-15',
  bands: {
    single: bands([12_400, 50_400, 105_700, 201_775, 256_225, 640_600]),
    joint: bands([24_800, 100_800, 211_400, 403_550, 512_450, 768_700]),
    separate: bands([12_400, 50_400, 105_700, 201_775, 256_225, 384_350]),
    head: bands([17_700, 67_450, 105_700, 201_750, 256_200, 640_600]),
  },
  gains: {
    single: [49_450, 545_500],
    joint: [98_900, 613_700],
    separate: [49_450, 306_850],
    head: [66_200, 579_600],
  },
  standard: { single: 16_100, joint: 32_200, separate: 16_100, head: 24_150 },
  addition: [2_050, 1_650],
  childCredit: 2_200,
  childRefund: 1_700,
  socialSecurityCap: 184_500,
  ira: {
    cap: 7_500,
    from50: 8_600,
    spousal: [242_000, 252_000],
    phase: {
      single: [81_000, 91_000],
      joint: [129_000, 149_000],
      separate: [0, 10_000],
      head: [81_000, 91_000],
    },
  },
  studentLoan: [85_000, 175_000],
  hsa: [4_400, 8_750],
  salt: { cap: 40_400, from: 505_000 },
  saver: {
    single: [24_250, 26_250, 40_250],
    joint: [48_500, 52_500, 80_500],
    separate: [24_250, 26_250, 40_250],
    head: [36_375, 39_375, 60_375],
  },
  earned: [
    [0.0765, 8_680, 664, 0.0765, 10_860, 18_140],
    [0.34, 13_020, 4_427, 0.1598, 23_890, 31_160],
    [0.4, 18_290, 7_316, 0.2106, 23_890, 31_160],
    [0.45, 18_290, 8_231, 0.2106, 23_890, 31_160],
  ],
  earnedLimit: 12_200,
  business: {
    from: { single: 201_750, joint: 403_500, separate: 201_775, head: 201_750 },
    least: 400,
    leastFrom: 1_000,
  },
  scholarship: null,
  sepLimit: 72_000,
  deferral: [24_500, 32_500],
  minimum: {
    exemption: { single: 90_100, joint: 140_200, separate: 70_100, head: 90_100 },
    from: { single: 500_000, joint: 1_000_000, separate: 500_000, head: 500_000 },
    upper: 244_500,
  },
};

const Y2027: UsaFigures = {
  ...Y2026,
  year: 2027,
  sources: [
    'The 2027 revenue procedure of October 2026 (bands, standard deduction, credits)',
    ...Y2026.sources.slice(1, 3),
    'The saver’s credit gives way to the Saver’s Match, paid into the account',
  ],
  opens: '2028-01-24',
  // 15 April is a Saturday, and Emancipation Day is observed on the 17th.
  due: '2028-04-18',
  bands: {
    single: bands([12_800, 52_025, 109_125, 208_325, 264_550, 661_375]),
    joint: bands([25_600, 104_050, 218_250, 416_650, 529_100, 793_650]),
    separate: bands([12_800, 52_025, 109_125, 208_325, 264_550, 396_825]),
    head: bands([18_250, 69_650, 109_100, 208_300, 264_550, 661_350]),
  },
  gains: {
    single: [51_050, 563_200],
    joint: [102_100, 633_600],
    separate: [51_050, 316_800],
    head: [68_350, 598_400],
  },
  standard: { single: 16_600, joint: 33_200, separate: 16_600, head: 24_925 },
  addition: [2_100, 1_700],
  childCredit: 2_300,
  childRefund: 1_800,
  socialSecurityCap: 192_300,
  ira: {
    cap: 7_500,
    from50: 8_600,
    spousal: [250_000, 260_000],
    phase: {
      single: [83_000, 93_000],
      joint: [133_000, 153_000],
      separate: [0, 10_000],
      head: [83_000, 93_000],
    },
  },
  studentLoan: [90_000, 180_000],
  hsa: [4_500, 9_000],
  salt: { cap: 40_804, from: 510_050 },
  saver: null,
  earned: [
    [0.0765, 8_960, 685, 0.0765, 11_210, 18_730],
    [0.34, 13_450, 4_573, 0.1598, 24_660, 32_170],
    [0.4, 18_880, 7_552, 0.2106, 24_660, 32_170],
    [0.45, 18_880, 8_496, 0.2106, 24_660, 32_170],
  ],
  earnedLimit: 12_600,
  business: {
    from: { single: 208_300, joint: 416_600, separate: 208_325, head: 208_300 },
    least: 415,
    leastFrom: 1_030,
  },
  scholarship: 1_700,
  sepLimit: 75_000,
  deferral: [25_500, 34_000],
  minimum: {
    exemption: { single: 93_000, joint: 144_700, separate: 72_350, head: 93_000 },
    from: { single: 515_950, joint: 1_031_900, separate: 515_950, head: 515_950 },
    upper: 252_500,
  },
};

export const USA_YEARS: readonly UsaFigures[] = [Y2026, Y2027];
