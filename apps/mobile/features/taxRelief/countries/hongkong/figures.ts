import type { Bands, TaxYearFigures } from '../../lib/standard';

/** What changes between Hong Kong's years of assessment (Inland Revenue Ordinance, Cap. 112). */
export interface HongKongFigures extends TaxYearFigures {
  /** Progressive rates, after deductions and allowances (Sch. 2). */
  bands: Bands;
  /** Standard rates, after deductions only (Sch. 1): the lower of the two taxes is charged. */
  standard: Bands;
  /** Off income after deductions (Sch. 4). */
  allowances: {
    basic: number;
    married: number;
    child: number;
    /** On top, for a child born in the year or the one before. */
    youngChild: number;
    singleParent: number;
    /** A parent or grandparent of 60 or over; as much again when they live with you. */
    parent60: number;
    parent55: number;
    sibling: number;
    disabled: number;
  };
  /** The limit on each deduction (Sch. 3 to 3H). */
  limits: {
    mpf: number;
    education: number;
    home: number;
    /** On top, living with a child born from 25 October 2023. */
    homeWithChild: number;
    vhis: number;
    annuity: number;
    careHome: number;
    fertility: number;
  };
  /** Monthly pay from and up to which an employee pays 5% into MPF. */
  mpf: { from: number; upTo: number };
  donationShare: number;
  /** Freelance and sole trader profits (Sch. 8A), and rent after a fifth for repairs. */
  profits: Bands;
  propertyRate: number;
}

const Y2026: HongKongFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    'Inland Revenue Ordinance (Cap. 112), consolidated 4 Dec 2026; rates and allowances for 2026/27 by Ordinance No. 2 of 2026 (22 May 2026): https://www.elegislation.gov.hk/hk/cap112!en/sch4',
    'IRD PAM 61 (Aug 2026): https://www.ird.gov.hk/eng/pdf/pam61e.pdf',
    'Worked examples run in the IRD 2026/27 calculators: https://www.ird.gov.hk/eng/ese/st_comp_2026_27/stcfrm.htm',
    'Dates follow the 2025/26 pattern (issued on the first working day of May); the 2026/27 ones are not announced',
  ],
  opens: '2027-05-03',
  due: '2027-06-03',
  ends: '2027-09-03',
  bands: [
    [50_000, 0.02],
    [100_000, 0.06],
    [150_000, 0.1],
    [200_000, 0.14],
    [Infinity, 0.17],
  ],
  standard: [
    [5_000_000, 0.15],
    [Infinity, 0.16],
  ],
  allowances: {
    basic: 145_000,
    married: 290_000,
    child: 140_000,
    youngChild: 140_000,
    singleParent: 145_000,
    parent60: 55_000,
    parent55: 27_500,
    sibling: 37_500,
    disabled: 75_000,
  },
  limits: {
    mpf: 18_000,
    education: 100_000,
    home: 100_000,
    homeWithChild: 20_000,
    vhis: 8_000,
    annuity: 60_000,
    careHome: 110_000,
    fertility: 100_000,
  },
  mpf: { from: 7_100, upTo: 30_000 },
  donationShare: 0.35,
  profits: [
    [2_000_000, 0.075],
    [Infinity, 0.15],
  ],
  propertyRate: 0.15,
};

/**
 * 2027/28: the ordinance sets the 2026/27 amounts "and for each year after".
 * Announced and not law yet, so left out: 160,000 for a second or later child
 * born from 16 September 2026.
 */
const Y2027: HongKongFigures = {
  ...Y2026,
  year: 2027,
  // 2 May 2028 is the Buddha's Birthday.
  opens: '2028-05-03',
  due: '2028-06-03',
  ends: '2028-09-03',
};

export const HONG_KONG_YEARS: readonly HongKongFigures[] = [Y2026, Y2027];
