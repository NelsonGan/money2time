import type { TaxYearFigures } from '../../lib/standard';

/** A province's scale and the amounts its credits are worked out from, at its lowest rate. */
export interface Province {
  /** Each rate, and where every one after the first starts. */
  rates: readonly number[];
  from: readonly number[];
  basic: number;
  /** For a spouse or an eligible dependant: the amount, and what they may earn first. */
  spouse: readonly [most: number, free: number];
  /** From 65: the amount, and the income above which it shrinks. */
  age: readonly [most: number, from: number];
  disability: number;
  /** On top of it for a child under 18, and for an infirm adult you support. */
  disabledChild: number;
  caregiver: number;
  pension: number;
  medicalFloor: number;
  /** Gifts: on the first $200, and on the rest. */
  gifts: readonly [first: number, rest: number];
  tuition: boolean;
}

export type ProvinceCode =
  | 'AB'
  | 'BC'
  | 'MB'
  | 'NB'
  | 'NL'
  | 'NS'
  | 'NT'
  | 'NU'
  | 'ON'
  | 'PE'
  | 'SK'
  | 'YT';

export interface CanadaFigures extends TaxYearFigures {
  /** Federal: where every rate after the first starts. */
  from: readonly number[];
  /** Basic amount, less from the first income to nothing more than `least` at the second. */
  basic: { most: number; least: number; from: number; to: number };
  employment: number;
  age: readonly [most: number, from: number];
  disability: number;
  disabledChild: number;
  /** Canada caregiver amount: a child under 18, and any other adult relative. */
  caregiver: readonly [child: number, adult: number];
  medicalFloor: number;
  /** Workers benefit: the most, and the income above which it shrinks, alone and as a family. */
  worker: readonly [readonly [most: number, from: number], readonly [most: number, from: number]];
  /** What the lower earner of a couple may make before the workers benefit shrinks for it. */
  secondEarner: number;
  /** More of it with a disability: the most, and where it shrinks, alone and as a family. */
  workerDisabled: { most: number; from: readonly [number, number] };
  /** Child care above this takes the disability amount of a child back. */
  careFree: number;
  /** Net income above which old age security is paid back. */
  oasFrom: number;
  rrsp: number;
  /** Pension plan: the two ceilings, and the base rate an employee pays outside and inside Quebec. */
  pension: { first: number; second: number; base: number; quebec: number };
  /** Employment insurance: the ceiling, and the rate outside and inside Quebec. */
  insurance: { ceiling: number; rate: number; quebec: number };
  /** Quebec's parental insurance: ceiling and rate. */
  parental: readonly [ceiling: number, rate: number];
  ontario: {
    surtax: readonly [number, number];
    reduction: number;
    child: number;
  };
  albertaFloor: number;
  /** What a low income takes off the tax, alone and with a family, and where it shrinks. */
  newBrunswick: { less: number; from: number };
  newfoundland: { less: readonly [number, number]; from: readonly [number, number] };
  /** Amounts for each child under 18, and from 65. */
  saskatchewan: { child: number; senior: number };
  /** Manitoba's family benefit: for you, a partner and from 65, and for a child or a disability. */
  manitoba: { person: number; child: number };
  provinces: Record<ProvinceCode, Province>;
}

const CRA = 'https://www.canada.ca/en/revenue-agency/services';

const PROVINCES_2026: Record<ProvinceCode, Province> = {
  AB: {
    rates: [0.08, 0.1, 0.12, 0.13, 0.14, 0.15],
    from: [61_200, 154_259, 185_111, 246_813, 370_220],
    basic: 22_769,
    spouse: [22_769, 0],
    age: [6_345, 47_234],
    disability: 17_563,
    disabledChild: 13_180,
    caregiver: 13_180,
    pension: 1_753,
    medicalFloor: 2_942,
    gifts: [0.6, 0.21],
    tuition: false,
  },
  BC: {
    rates: [0.056, 0.077, 0.105, 0.1229, 0.147, 0.168, 0.205],
    from: [50_363, 100_728, 115_648, 140_430, 190_405, 265_545],
    basic: 13_216,
    spouse: [11_317, 1_132],
    age: [5_927, 44_119],
    disability: 9_913,
    disabledChild: 5_783,
    caregiver: 5_784,
    pension: 1_000,
    medicalFloor: 2_748,
    gifts: [0.056, 0.168],
    tuition: true,
  },
  MB: {
    rates: [0.108, 0.1275, 0.174],
    from: [47_000, 100_000],
    basic: 15_780,
    spouse: [9_134, 0],
    age: [3_728, 27_749],
    disability: 6_180,
    disabledChild: 3_605,
    caregiver: 3_605,
    pension: 1_000,
    medicalFloor: 1_728,
    gifts: [0.108, 0.174],
    tuition: true,
  },
  NB: {
    rates: [0.094, 0.14, 0.16, 0.195],
    from: [52_333, 104_666, 193_861],
    basic: 13_664,
    spouse: [10_709, 1_072],
    age: [6_158, 45_844],
    disability: 10_210,
    disabledChild: 5_956,
    caregiver: 5_957,
    pension: 1_000,
    medicalFloor: 2_854,
    gifts: [0.094, 0.1795],
    tuition: true,
  },
  NL: {
    rates: [0.087, 0.145, 0.158, 0.178, 0.198, 0.208, 0.213, 0.218],
    from: [44_678, 89_354, 159_528, 223_340, 285_319, 570_638, 1_141_275],
    basic: 13_094,
    spouse: [9_142, 915],
    age: [7_142, 39_138],
    disability: 7_549,
    disabledChild: 3_553,
    caregiver: 3_553,
    pension: 1_000,
    medicalFloor: 2_437,
    gifts: [0.087, 0.218],
    tuition: true,
  },
  NS: {
    rates: [0.0879, 0.1495, 0.1667, 0.175, 0.21],
    from: [30_995, 61_991, 97_417, 157_124],
    basic: 11_932,
    spouse: [11_932, 888],
    age: [5_826, 30_828],
    disability: 7_341,
    disabledChild: 3_449,
    caregiver: 4_898,
    pension: 1_173,
    medicalFloor: 1_637,
    gifts: [0.0879, 0.21],
    tuition: true,
  },
  NT: {
    rates: [0.059, 0.086, 0.122, 0.1405],
    from: [53_003, 106_009, 172_346],
    basic: 18_198,
    spouse: [18_198, 0],
    age: [8_902, 46_432],
    disability: 14_758,
    disabledChild: 6_032,
    caregiver: 6_032,
    pension: 1_000,
    medicalFloor: 2_890,
    gifts: [0.059, 0.1405],
    tuition: true,
  },
  NU: {
    rates: [0.04, 0.07, 0.09, 0.115],
    from: [55_801, 111_602, 181_439],
    basic: 19_659,
    spouse: [19_659, 0],
    age: [12_550, 46_432],
    disability: 16_733,
    disabledChild: 6_032,
    caregiver: 6_032,
    pension: 2_000,
    medicalFloor: 2_890,
    gifts: [0.04, 0.115],
    tuition: true,
  },
  ON: {
    rates: [0.0505, 0.0915, 0.1116, 0.1216, 0.1316],
    from: [53_891, 107_785, 150_000, 220_000],
    basic: 12_989,
    spouse: [11_029, 1_103],
    age: [6_342, 47_210],
    disability: 10_494,
    disabledChild: 6_121,
    caregiver: 6_122,
    pension: 1_796,
    medicalFloor: 2_940,
    gifts: [0.0505, 0.1116],
    tuition: false,
  },
  PE: {
    rates: [0.095, 0.1347, 0.166, 0.1762, 0.19, 0.2],
    from: [33_928, 65_820, 106_890, 142_520, 200_000],
    basic: 15_000,
    spouse: [12_740, 1_274],
    age: [6_510, 36_600],
    disability: 6_890,
    disabledChild: 4_019,
    caregiver: 2_446,
    pension: 1_000,
    medicalFloor: 1_678,
    // The gift rate did not follow the band added for 2026.
    gifts: [0.095, 0.19],
    tuition: true,
  },
  SK: {
    rates: [0.105, 0.125, 0.145],
    from: [54_532, 155_805],
    basic: 20_381,
    spouse: [20_381, 2_038],
    age: [5_901, 43_927],
    disability: 14_266,
    disabledChild: 14_266,
    caregiver: 14_266,
    pension: 1_000,
    medicalFloor: 2_735,
    gifts: [0.105, 0.145],
    tuition: false,
  },
  // Its basic, spouse and age amounts are the federal ones.
  YT: {
    rates: [0.064, 0.09, 0.109, 0.128, 0.15],
    from: [58_523, 117_045, 181_440, 500_000],
    basic: 16_452,
    spouse: [16_452, 0],
    age: [9_208, 46_432],
    disability: 10_341,
    disabledChild: 6_032,
    caregiver: 8_773,
    pension: 2_000,
    medicalFloor: 2_890,
    gifts: [0.064, 0.128],
    tuition: true,
  },
};

/** A province a year on: its published scale, its other amounts raised by its own index. */
function indexed(code: ProvinceCode, by: number, from: readonly number[], basic: number): Province {
  const before = PROVINCES_2026[code];
  const up = (amount: number) => Math.round(amount * (1 + by));
  return {
    ...before,
    from,
    basic,
    spouse: [up(before.spouse[0]), up(before.spouse[1])],
    age: [up(before.age[0]), up(before.age[1])],
    disability: up(before.disability),
    disabledChild: up(before.disabledChild),
    caregiver: up(before.caregiver),
  };
}

const Y2026: CanadaFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Rates, contributions and provincial formulas, T4127: ${CRA}/forms-publications/payroll/t4127-payroll-deductions-formulas.html`,
    `Indexed amounts: ${CRA}/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html`,
    'Income Tax Act: Bill C-4 (14% rate) and Bill C-15 (top-up credit, support workers)',
    'Provincial amounts: TD1 forms 2026 and KPMG Tax Facts 2026-2027',
    'Checked against the CRA payroll booklet’s examples and KPMG’s table of 13 jurisdictions',
  ],
  opens: '2027-02-22',
  due: '2027-04-30',
  ends: '2027-06-15',
  from: [58_523, 117_045, 181_440, 258_482],
  basic: { most: 16_452, least: 14_829, from: 181_440, to: 258_482 },
  employment: 1_501,
  age: [9_208, 46_432],
  disability: 10_341,
  disabledChild: 6_032,
  caregiver: [2_740, 8_773],
  medicalFloor: 2_890,
  worker: [
    [1_665, 27_392],
    [2_869, 31_251],
  ],
  secondEarner: 16_714,
  workerDisabled: { most: 860, from: [38_495, 50_377] },
  careFree: 3_533,
  oasFrom: 95_323,
  rrsp: 33_810,
  pension: { first: 74_600, second: 85_000, base: 0.0495, quebec: 0.053 },
  insurance: { ceiling: 68_900, rate: 0.0163, quebec: 0.013 },
  parental: [103_000, 0.0043],
  ontario: { surtax: [5_818, 7_446], reduction: 300, child: 554 },
  albertaFloor: 4_896,
  newBrunswick: { less: 818, from: 22_358 },
  newfoundland: { less: [842, 563], from: [24_191, 40_905] },
  saskatchewan: { child: 8_358, senior: 2_569 },
  manitoba: { person: 2_065, child: 2_752 },
  provinces: PROVINCES_2026,
};

/** 2027: federal amounts are indexed by law; some provinces had not published theirs yet. */
const Y2027: CanadaFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  sources: [
    ...Y2026.sources,
    'Base CPP rate of 4.75% from 2027: https://gazette.gc.ca/rp-pr/p2/2026/2026-11-18/html/si-tr62-eng.html',
  ],
  opens: '2028-02-21',
  // 30 April is a Sunday.
  due: '2028-05-01',
  ends: '2028-06-15',
  from: [60_044, 120_088, 186_157, 265_203],
  basic: { most: 16_879, least: 15_214, from: 186_157, to: 265_203 },
  employment: 1_540,
  age: [9_448, 47_639],
  disability: 10_610,
  disabledChild: 6_189,
  caregiver: [2_812, 9_001],
  medicalFloor: 2_966,
  worker: [
    [1_709, 28_104],
    [2_943, 32_064],
  ],
  secondEarner: 17_148,
  workerDisabled: { most: 882, from: [39_495, 51_687] },
  careFree: 3_625,
  oasFrom: 97_801,
  rrsp: 35_390,
  pension: { first: 76_700, second: 87_400, base: 0.0475, quebec: 0.053 },
  insurance: { ceiling: 70_800, rate: 0.0164, quebec: 0.0129 },
  parental: [106_000, 0.0043],
  ontario: { surtax: [5_940, 7_603], reduction: 306, child: 566 },
  albertaFloor: 4_993.92,
  newBrunswick: { less: 839, from: 22_939 },
  newfoundland: { less: [870, 582], from: [24_989, 42_255] },
  // Raised by $500 besides, as its law sets each year to 2028.
  saskatchewan: { child: 9_075, senior: 3_136 },
  provinces: {
    AB: {
      ...indexed('AB', 0.02, [62_424, 157_344, 188_813, 251_750, 377_625], 23_225),
      pension: 1_788,
      medicalFloor: 3_001,
    },
    BC: PROVINCES_2026.BC,
    MB: PROVINCES_2026.MB,
    NB: { ...indexed('NB', 0.026, [53_693, 107_388, 198_902], 14_019), medicalFloor: 2_928 },
    NL: {
      ...indexed(
        'NL',
        0.033,
        [46_152, 92_303, 164_792, 230_710, 294_734, 589_469, 1_178_938],
        15_495,
      ),
      medicalFloor: 2_517,
    },
    // Only the basic, spouse and age amounts rose (its 2027 TD1); the rest stands as in 2026.
    NS: {
      ...PROVINCES_2026.NS,
      from: [32_080, 64_160, 100_827, 162_624],
      basic: 12_350,
      spouse: [12_350, 919],
      age: [6_030, 30_828],
    },
    NT: { ...indexed('NT', 0.026, [54_381, 108_765, 176_827], 18_672), medicalFloor: 2_966 },
    NU: { ...indexed('NU', 0.026, [57_252, 114_503, 186_156], 20_170), medicalFloor: 2_966 },
    ON: {
      ...indexed('ON', 0.021, [55_023, 110_049, 150_000, 220_000], 13_261),
      pension: 1_834,
      medicalFloor: 3_002,
    },
    PE: PROVINCES_2026.PE,
    SK: {
      ...indexed('SK', 0.026, [55_950, 159_856], 21_411),
      spouse: [21_411, 2_141],
      medicalFloor: 2_806,
    },
    YT: {
      ...indexed('YT', 0.026, [60_044, 120_088, 186_157, 500_000], 16_879),
      spouse: [16_879, 0],
      age: [9_448, 47_639],
      caregiver: 9_001,
      medicalFloor: 2_966,
    },
  },
};

export const CANADA_YEARS: readonly CanadaFigures[] = [Y2026, Y2027];
