import type { Bands, TaxYearFigures } from '../../lib/standard';

/** The part of income everyone keeps, by region where it differs from the State's. */
export interface Minimum {
  self: number;
  /** In place of `self` from 65, where a region raises that too. */
  selfFrom65?: number;
  /** More from 65, and more again from 75. */
  from65: number;
  from75: number;
  /** The first, second, third and every later child. */
  children: readonly [number, number, number, number];
  under3: number;
  /** A disability of 33%, of 65%, and help needed on top of the latter. */
  disabled: readonly [number, number];
  help: number;
}

export type RegionCode = keyof typeof REGION_NAMES;

export const REGION_NAMES = {
  andalucia: 'Andalucía',
  aragon: 'Aragón',
  asturias: 'Asturias',
  baleares: 'Illes Balears',
  canarias: 'Canarias',
  cantabria: 'Cantabria',
  mancha: 'Castilla-La Mancha',
  leon: 'Castilla y León',
  cataluna: 'Cataluña',
  valencia: 'Comunitat Valenciana',
  extremadura: 'Extremadura',
  galicia: 'Galicia',
  rioja: 'La Rioja',
  madrid: 'Madrid',
  murcia: 'Murcia',
  ceuta: 'Ceuta',
  melilla: 'Melilla',
} as const;

export interface SpainFigures extends TaxYearFigures {
  regions: Record<RegionCode, Bands>;
  /** Social security from pay: rate, monthly ceiling, and the solidarity rates above it. */
  social: { rate: number; ceiling: number; above: Bands };
  /** Costs hard to prove, for the self-employed: rate and the most. */
  hardCosts: readonly [rate: number, most: number];
  /** Low-wage credit: the most, up to this pay, falling by a fifth of what is above. */
  lowWage: readonly [most: number, upTo: number];
  /** Credits for insulation, solar panels and electric cars, which end with 2026. */
  green: boolean;
}

/** `0:9.5,12450:12` as bands: from each lower limit, a rate in percent. */
function bands(text: string): Bands {
  const steps = text.split(',').map((step) => step.split(':').map(Number));
  return steps.map(([, rate = 0], index) => [
    steps[index + 1]?.[0] ?? Infinity,
    Math.round(rate * 100) / 10_000,
  ]);
}

export const STATE = bands('0:9.5,12450:12,20200:15,35200:18.5,60000:22.5,300000:24.5');
/** Interest, dividends and gains: the State's half, and each region's. */
export const SAVINGS = bands('0:9.5,6000:10.5,50000:11.5,200000:13.5,300000:15');

const LIKE_STATE = bands('0:9.5,12450:12,20200:15,35200:18.5,60000:22.5');
const REGIONS_2026: Record<RegionCode, Bands> = {
  // Andalucía, Galicia and Canarias: passed in December 2026 for the whole year.
  andalucia: bands('0:9.25,13000:11.75,21100:14.75,35200:18.25,60000:22.5'),
  aragon: bands(
    '0:9.5,13072.5:12,21210:15,36960:18.5,52500:20.5,60000:23,80000:24,90000:25,130000:25.5',
  ),
  asturias: bands(
    '0:9,12450:12,17707.2:14,33007.2:19.2,53407.2:21.5,70000:22.5,90000:25,175000:26',
  ),
  baleares: bands(
    '0:9,10000:11.25,18000:14.25,30000:17.5,48000:19,70000:21.75,90000:22.75,120000:23.75,175000:24.75',
  ),
  canarias: bands('0:9,14064:11.5,19869:14,36750:18.5,58890:23.5,95413:25,126591:26'),
  cantabria: bands('0:8.5,13000:11,21000:14.5,35200:18,60000:22.5,90000:24.5'),
  mancha: LIKE_STATE,
  leon: bands('0:9,12450:12,20200:14,35200:18.5,53407.2:21.5'),
  cataluna: bands(
    '0:9.5,12500:12.5,22000:16,33000:19,53000:21.5,90000:23.5,120000:24.5,175000:25.5',
  ),
  valencia: bands(
    '0:8.8,12000:11.7,22000:14.6,32000:17,42000:19.4,52000:21.9,62000:24.4,72000:26.1,100000:27.35,150000:28.35,200000:29.35',
  ),
  extremadura: bands(
    '0:7.75,12450:9.75,20200:16,24200:17.5,35200:21,60000:23.5,80200:24,99200:24.5,120200:25',
  ),
  galicia: bands('0:8.75,12985.35:11.4,21068.6:14.65,35200:18.15,60000:22.5'),
  rioja: bands('0:8,12450:10.6,20200:13.6,35200:17.8,40000:18.3,50000:19,60000:24.5,120000:27'),
  madrid: bands('0:8.5,13362.22:10.7,19004.63:12.8,35425.68:17.4,57320.4:20.5'),
  murcia: bands('0:9.5,12450:11.2,20200:13.3,34000:17.9,60000:22.5'),
  ceuta: LIKE_STATE,
  melilla: LIKE_STATE,
};

export const STATE_MINIMUM: Minimum = {
  self: 5_550,
  from65: 1_150,
  from75: 1_400,
  children: [2_400, 2_700, 4_000, 4_500],
  under3: 2_800,
  disabled: [3_000, 9_000],
  help: 3_000,
};
const TENTH_MORE: Minimum = {
  self: 6_105,
  from65: 1_265,
  from75: 1_540,
  children: [2_640, 2_970, 4_400, 4_950],
  under3: 3_080,
  disabled: [3_300, 9_900],
  help: 3_300,
};
/** Regions with amounts of their own; the State's hold elsewhere. */
export const REGION_MINIMUM: Partial<Record<RegionCode, Minimum>> = {
  andalucia: {
    self: 5_790,
    from65: 1_200,
    from75: 1_460,
    children: [2_510, 2_820, 4_170, 4_700],
    under3: 2_920,
    disabled: [3_130, 9_390],
    help: 3_130,
  },
  asturias: TENTH_MORE,
  valencia: TENTH_MORE,
  baleares: {
    self: 5_550,
    selfFrom65: 6_105,
    from65: 1_265,
    from75: 1_540,
    children: [2_400, 2_970, 4_400, 4_950],
    under3: 2_800,
    disabled: [3_300, 9_900],
    help: 3_300,
  },
  canarias: {
    self: 5_606,
    from65: 1_162,
    from75: 1_414,
    children: [2_424, 2_727, 4_040, 4_545],
    under3: 2_828,
    disabled: [3_030, 9_090],
    help: 3_030,
  },
  galicia: {
    self: 5_789,
    from65: 1_199,
    from75: 1_460,
    children: [2_503, 2_816, 4_172, 4_694],
    under3: 2_920,
    disabled: [3_129, 9_387],
    help: 3_129,
  },
  madrid: {
    self: 5_956.65,
    from65: 1_234.26,
    from75: 1_502.58,
    children: [2_575.85, 2_897.83, 4_400, 4_950],
    under3: 3_005.16,
    disabled: [3_219.81, 9_659.44],
    help: 3_219.81,
  },
};

const BOE = 'https://www.boe.es/buscar/act.php?id=';
const Y2026: SpainFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Income Tax Act 35/2006 (articles on each line): ${BOE}BOE-A-2006-20764`,
    `Regulation: ${BOE}BOE-A-2007-6820`,
    'Regional scales 2026: https://www.hacienda.gob.es/sgfal/financiacionterritorial/autonomica/capitulo-iv-tributacion-autonomica-2026.pdf',
    `Contributions 2026: ${BOE}BOE-A-2026-7296`,
    'Home rent credit: https://www.boe.es/buscar/doc.php?id=BOE-A-2026-23755',
    'The method matches the examples of the tax agency’s manual',
  ],
  opens: '2027-04-06',
  due: '2027-06-30',
  regions: REGIONS_2026,
  social: {
    rate: 0.065,
    ceiling: 5_101.2,
    above: [
      [5_611.32, 0.0019],
      [7_651.8, 0.0021],
      [Infinity, 0.0024],
    ],
  },
  hardCosts: [0.1, 3_000],
  lowWage: [590.89, 17_094],
  green: true,
};

/** 2027: the low-wage credit and Valencia's scale are law; the contributions are a draft order. */
const Y2027: SpainFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  sources: [
    ...Y2026.sources,
    'Low-wage credit from 2027: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24120',
    'Regional cuts for 2027: https://guiafiscal.es/actualidad/rebajas-irpf-2027-comunidades/',
  ],
  opens: '2028-04-05',
  due: '2028-06-30',
  regions: {
    ...REGIONS_2026,
    aragon: bands(
      '0:9.25,13072.5:11.75,21210:14.75,36960:18.25,52500:20.5,60000:23,80000:24,90000:25,130000:25.5',
    ),
    extremadura: bands(
      '0:7.5,12450:9.5,20200:16,24200:17.5,35200:21,60000:23.5,80200:24,99200:24.5,120200:25',
    ),
    leon: bands('0:8.75,12450:12,20200:14,35200:18.5,53407.2:21.5'),
    valencia: bands(
      '0:8.7,12000:11.6,22000:14.5,32000:16.9,42000:19.3,52000:21.8,62000:24.3,72000:26,100000:27.25,150000:28.25,200000:29.25',
    ),
  },
  social: {
    rate: 0.0652,
    ceiling: 5_341.2,
    above: [
      [5_875.32, 0.0023],
      [8_011.8, 0.0025],
      [Infinity, 0.0029],
    ],
  },
  hardCosts: [0.05, 2_000],
  lowWage: [1_033.58, 18_004],
  green: false,
};

export const SPAIN_YEARS: readonly SpainFigures[] = [Y2026, Y2027];
