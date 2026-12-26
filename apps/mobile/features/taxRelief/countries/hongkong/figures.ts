import type { Bands, TaxYearFigures } from '../../lib/standard';

/** What changes between Hong Kong's years of assessment (Inland Revenue Ordinance, Cap. 112). */
export interface HongKongFigures extends TaxYearFigures {
  /** Progressive rates on income after deductions and allowances. */
  bands: Bands;
  /** The standard rate, on income after deductions only: the lower of the two taxes is charged. */
  standard: Bands;
  allowances: {
    basic: number;
    married: number;
    child: number;
    /** On top, for a child born in the year. */
    newborn: number;
    singleParent: number;
    /** A parent or grandparent of 60 or over, or with a disability; doubled when living together. */
    parent60: number;
    parent55: number;
    sibling: number;
    disabled: number;
    disabledDependant: number;
  };
  /** The limit on each deduction. */
  limits: {
    mpf: number;
    education: number;
    homeLoan: number;
    rent: number;
    /** On top of home loan interest or rent, with a child born from 25 October 2023. */
    newbornHome: number;
    vhis: number;
    annuity: number;
    elderlyCare: number;
    fertility: number;
  };
  donationShare: number;
}

const Y2026: HongKongFigures = {
  year: 2026,
  status: 'enacted',
  sources: ['DRAFT'],
  opens: '2027-05-03',
  due: '2027-06-03',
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
    newborn: 140_000,
    singleParent: 145_000,
    parent60: 55_000,
    parent55: 27_500,
    sibling: 37_500,
    disabled: 75_000,
    disabledDependant: 75_000,
  },
  limits: {
    mpf: 18_000,
    education: 100_000,
    homeLoan: 100_000,
    rent: 100_000,
    newbornHome: 20_000,
    vhis: 8_000,
    annuity: 60_000,
    elderlyCare: 110_000,
    fertility: 100_000,
  },
  donationShare: 0.35,
};

export const HONG_KONG_YEARS: readonly HongKongFigures[] = [Y2026];
