import type { TaxBand } from '../../../lib/rules';
import type { SgAgeBand, SgNsmanSelf } from '../answers';

/**
 * Everything that changes between Singapore Years of Assessment, as data.
 * Singapore uses a preceding-year basis: `year` is the income year (`2026`),
 * and `ya` is the Year of Assessment (`2027`, filed in March–April 2027).
 */
export interface SingaporeYearTable {
  /** Income year (matches transaction dates). */
  year: number;
  /** Year of Assessment (`year + 1`). */
  ya: number;
  /** `proposed`: announced in a Budget, not yet law. */
  status: 'enacted' | 'proposed';
  /** Where the year's figures come from, for whoever updates them next. */
  source: string;
  bands: readonly TaxBand[];
  /** Overall personal income tax relief cap across all relief lines (S$80,000). */
  reliefCap: number;

  // Automatic reliefs.
  earnedIncome: Record<SgAgeBand, number>;
  earnedIncomeDisabled: Record<SgAgeBand, number>;
  spouse: number;
  spouseDisabled: number;
  child: {
    qualifying: number;
    disabled: number;
    /** Combined QCR/HCR + WMCR cap per child (S$50,000). */
    combinedCap: number;
  };
  wmcr: {
    /** Percentage of mother's earned income for SC children born/adopted before 1 Jan 2024: [1st, 2nd, 3rd+]. */
    pre2024Rates: readonly [number, number, number];
    /** Cumulative cap on pre-2024 WMCR as a share of mother's earned income (1.0 = 100%). */
    maxRateTotal: number;
    /** Fixed dollar amounts for SC children born/adopted from 1 Jan 2024: [1st, 2nd, 3rd+]. */
    from2024Amounts: readonly [number, number, number];
  };
  grandparentCaregiver: number;
  parent: {
    staying: number;
    notStaying: number;
    stayingDisabled: number;
    notStayingDisabled: number;
    maxDependants: number;
  };
  disabledSibling: number;
  nsman: {
    self: Record<Exclude<SgNsmanSelf, 'none'>, number>;
    wife: number;
    parent: number;
  };

  // Statements & contributions.
  cpfEmployeeCap: number;
  cpfSelfEmployedCap: number;
  cpfTopUpSelfCap: number;
  cpfTopUpFamilyCap: number;
  srsCitizenPrCap: number;
  srsForeignerCap: number;
  lifeInsuranceCap: number;

  // Donations (250% = 2.5x tax deduction).
  donationMultiplier: number;
}
