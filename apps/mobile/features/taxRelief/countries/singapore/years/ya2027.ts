import type { SingaporeYearTable } from './types';

/** YA2027 (income earned in 2026, filed in March–April 2027). */
export const YA2027: SingaporeYearTable = {
  year: 2026,
  ya: 2027,
  status: 'enacted',
  source:
    'IRAS resident tax rates (YA 2024 onwards), Budget 2025 & Budget 2026 (CPF OW ceiling S$8,000 from Jan 2026, 250% IPC donations extended through 31 Dec 2029, Course Fees lapsed YA 2026, FDWL lapsed YA 2025, Life Insurance expanded YA 2026)',
  bands: [
    { upTo: 20_000, rate: 0 },
    { upTo: 30_000, rate: 0.02 },
    { upTo: 40_000, rate: 0.035 },
    { upTo: 80_000, rate: 0.07 },
    { upTo: 120_000, rate: 0.115 },
    { upTo: 160_000, rate: 0.15 },
    { upTo: 200_000, rate: 0.18 },
    { upTo: 240_000, rate: 0.19 },
    { upTo: 280_000, rate: 0.195 },
    { upTo: 320_000, rate: 0.2 },
    { upTo: 500_000, rate: 0.22 },
    { upTo: 1_000_000, rate: 0.23 },
    { upTo: Number.POSITIVE_INFINITY, rate: 0.24 },
  ],
  reliefCap: 80_000,

  earnedIncome: {
    under55: 1_000,
    '55to59': 6_000,
    '60plus': 8_000,
  },
  earnedIncomeDisabled: {
    under55: 4_000,
    '55to59': 10_000,
    '60plus': 12_000,
  },
  spouse: 2_000,
  spouseDisabled: 5_500,
  child: {
    qualifying: 4_000,
    disabled: 7_500,
    combinedCap: 50_000,
  },
  wmcr: {
    pre2024Rates: [0.15, 0.2, 0.25],
    maxRateTotal: 1,
    from2024Amounts: [8_000, 10_000, 12_000],
  },
  grandparentCaregiver: 3_000,
  parent: {
    staying: 9_000,
    notStaying: 5_500,
    stayingDisabled: 14_000,
    notStayingDisabled: 10_000,
    maxDependants: 2,
  },
  disabledSibling: 5_500,
  nsman: {
    self: {
      general_no_activity: 1_500,
      general_active: 3_000,
      kah_no_activity: 3_500,
      kah_active: 5_000,
    },
    wife: 750,
    parent: 750,
  },

  // 20% employee CPF on the S$102,000 annual wage ceiling.
  cpfEmployeeCap: 20_400,
  // 37% CPF annual limit on the S$102,000 annual wage ceiling.
  cpfSelfEmployedCap: 37_740,
  cpfTopUpSelfCap: 8_000,
  cpfTopUpFamilyCap: 8_000,
  srsCitizenPrCap: 15_300,
  srsForeignerCap: 35_700,
  lifeInsuranceCap: 5_000,

  donationMultiplier: 2.5,
};
