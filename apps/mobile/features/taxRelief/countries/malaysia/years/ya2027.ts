import type { MalaysiaYearTable } from './types';
import { YA2026 } from './ya2026';

/**
 * YA2027 (income earned in 2027, filed in 2028): YA2026 with Budget 2027's
 * changes. Proposed until the Finance Bill 2026 (passed the Dewan Rakyat on
 * 30 Nov 2026) is gazetted; then set `status` to 'enacted'.
 */
export const YA2027: MalaysiaYearTable = {
  ...YA2026,
  year: 2027,
  status: 'proposed',
  source: 'Budget 2027 and the Finance Bill 2026 as tabled (clauses 6, 12 and 35)',
  // 19% to 18% (RM70k-100k), 25% to 24% (RM100k-150k), 30% from RM1m.
  bands: [
    { upTo: 5_000, rate: 0 },
    { upTo: 20_000, rate: 0.01 },
    { upTo: 35_000, rate: 0.03 },
    { upTo: 50_000, rate: 0.06 },
    { upTo: 70_000, rate: 0.11 },
    { upTo: 100_000, rate: 0.18 },
    { upTo: 150_000, rate: 0.24 },
    { upTo: 400_000, rate: 0.25 },
    { upTo: 600_000, rate: 0.26 },
    { upTo: 1_000_000, rate: 0.28 },
    { upTo: Number.POSITIVE_INFINITY, rate: 0.3 },
  ],
  individual: 12_000,
  lindung: 150,
  postnatal: 3_000,
  breastfeedingInMedical: 1_000,
  // Any recognised course, TVET for self or spouse, and courses or a
  // child's tuition (upskilling moves here from lifestyle).
  education: {
    cap: 7_000,
    copyKey: 'education_2027',
    sublines: [
      { key: 'education_tvet', icon: 'toolbox', cap: 3_000 },
      { key: 'education_course', icon: 'pencil', cap: 2_000 },
    ],
  },
  // Adds AI subscriptions and pet costs; drops upskilling courses.
  lifestyle: { cap: 2_500, copyKey: 'lifestyle_2027' },
  sportsShoes: 300,
  // Carer costs no longer need a doctor's certification.
  parents: { ...YA2026.parents, copyKey: 'parents_medical_2027' },
  breastfeedingStandalone: null,
};
