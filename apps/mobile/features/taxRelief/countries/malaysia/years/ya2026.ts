import type { MalaysiaYearTable } from './types';

/** YA2026 (income earned in 2026, filed in 2027). */
export const YA2026: MalaysiaYearTable = {
  year: 2026,
  status: 'enacted',
  source:
    'Budget 2026, enacted by the Finance Act 2025 (Act 874, gazetted 31 Dec 2025), on the YA2025 Form BE explanatory notes',
  bands: [
    { upTo: 5_000, rate: 0 },
    { upTo: 20_000, rate: 0.01 },
    { upTo: 35_000, rate: 0.03 },
    { upTo: 50_000, rate: 0.06 },
    { upTo: 70_000, rate: 0.11 },
    { upTo: 100_000, rate: 0.19 },
    { upTo: 400_000, rate: 0.25 },
    { upTo: 600_000, rate: 0.26 },
    { upTo: 2_000_000, rate: 0.28 },
    { upTo: Number.POSITIVE_INFINITY, rate: 0.3 },
  ],

  individual: 9_000,
  disabledSelf: 7_000,
  spouse: 4_000,
  disabledSpouse: 6_000,
  child: {
    under18: 2_000,
    preUniversity: 2_000,
    higherEducation: 8_000,
    disabled: 8_000,
    disabledStudying: 16_000,
  },

  epf: 4_000,
  lifeInsurance: 3_000,
  epfLifeCap: 7_000,
  prs: 3_000,
  eduMedInsurance: 4_000,
  socso: 350,
  lindung: null,
  sspn: 8_000,

  medicalCap: 10_000,
  vaccination: 1_000,
  dental: 1_000,
  checkup: 1_000,
  // Act 874: up from RM6,000 to the whole RM10,000 medical cap.
  learningDisability: 10_000,
  postnatal: null,
  breastfeedingInMedical: null,

  // s46(1)(c): check-ups, vaccines included, up to RM1,000 of the RM8,000.
  parents: { cap: 8_000, checkup: 1_000 },
  disabilityEquipment: 6_000,
  education: {
    cap: 7_000,
    sublines: [{ key: 'upskilling', icon: 'online-course', cap: 2_000 }],
  },
  lifestyle: { cap: 2_500 },
  sports: 1_000,
  sportsShoes: null,
  // Act 874: entrance fees to attractions and cultural programmes, YA2026.
  tourism: 1_000,
  // Act 874: registered care centres too, for a child of 12 or under.
  childcare: { cap: 3_000, youngestUpTo: 'upTo12' },
  breastfeedingStandalone: 1_000,
  sustainability: 2_500,
  homeLoanInterest: { upTo500k: 7_000, upTo750k: 5_000 },

  // s44(6), (11B), (11C), (11D) together; gifts to the government count in full.
  donationShare: 0.1,
  rebate: { threshold: 35_000, amount: 400 },
};
