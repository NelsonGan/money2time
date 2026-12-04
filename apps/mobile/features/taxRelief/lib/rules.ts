/**
 * The shape of one country's tax rules for one year of assessment: the lines
 * of a return a profile tracks, their caps, and the rate bands. A country's
 * module (countries/malaysia) builds these from the profile's setup answers.
 */

/**
 * - auto: given by the setup answers alone (the individual relief, children).
 * - statement: from a statement or payslip (EPF, insurance, PRS): typed in or
 *   claimed from entries, no receipt needed.
 * - expense: spending that needs a receipt (medical, lifestyle).
 * - business/rental income and expense: the light Form B and rental tracker.
 * - deduction: comes off income before reliefs (donations).
 * - rebate: comes off the tax itself (zakat).
 */
export type TaxLineKind =
  | 'auto'
  | 'statement'
  | 'expense'
  | 'business_income'
  | 'business_expense'
  | 'rental_income'
  | 'rental_expense'
  | 'deduction'
  | 'rebate';

/** The overview's sections, in order. */
export type TaxLineSection = 'automatic' | 'spending' | 'statements' | 'business' | 'adjustments';

export interface TaxLineSuggest {
  /** Bundled category icon ids (constants/categoryIcons) an entry's category may carry. */
  icons: readonly string[];
  /** Lowercase words an entry's title, details or category name may contain. */
  keywords: readonly string[];
}

export interface TaxLine {
  /** Stable id, stored in `tax_claims.relief_key`. */
  key: string;
  kind: TaxLineKind;
  section: TaxLineSection;
  /** A bundled category icon id. */
  icon: string;
  /** The line's own limit; null when it has none (income, expenses, donations). */
  cap: number | null;
  /** A shared limit this line counts toward too (`medical` within RM10,000). */
  group?: string;
  /** What an `auto` line gives. */
  autoAmount?: number;
  /** The i18n key under `tax_relief.line` for its copy, when not `key` (a year's variant). */
  copyKey?: string;
  /** Which entries this line claims from. */
  entryType: 'expense' | 'income';
  /** Entries claimed here should carry a receipt photo. */
  needsReceipt: boolean;
  suggest?: TaxLineSuggest;
  /** A rule the user must check themselves, shown on the line's page. */
  limitNote?: 'once_two_years' | 'once_in_window' | 'three_years';
  /**
   * Rarely claimed: the overview keeps it under "More reliefs" until it has a
   * claim or a likely entry, so the everyday lines come first.
   */
  more?: boolean;
}

/**
 * A limit several lines share (the medical reliefs' RM10,000). The overview
 * shows a group as one row; its copy is `tax_relief.groups.<key>`.
 */
export interface TaxCapGroup {
  key: string;
  cap: number;
  /** A bundled category icon id, for the group's row. */
  icon: string;
}

/** One rate band: income up to `upTo` (inclusive) is taxed at `rate`. */
export interface TaxBand {
  upTo: number;
  rate: number;
}

export interface TaxYearRules {
  country: string;
  year: number;
  currency: string;
  /** `proposed`: announced in a budget but not yet law. */
  status: 'enacted' | 'proposed';
  bands: readonly TaxBand[];
  lines: readonly TaxLine[];
  groups: readonly TaxCapGroup[];
  /** The return's form, as the country names it (`BE`, `B`). */
  form: string;
  /** Donations allowed as a share of aggregate income. */
  donationShare: number;
  /** Chargeable income at or under which the rebate applies, and its amount per person. */
  rebate: { threshold: number; amount: number; spouse: boolean };
  /** Assessed jointly: the spouse's income is added to the user's. */
  joint: boolean;
}

/** Tax on `chargeable` income through `bands`. Pure. */
export function taxOnIncome(chargeable: number, bands: readonly TaxBand[]): number {
  let tax = 0;
  let floor = 0;
  for (const band of bands) {
    if (chargeable <= floor) break;
    const top = Math.min(chargeable, band.upTo);
    tax += (top - floor) * band.rate;
    floor = band.upTo;
  }
  return Math.round(tax * 100) / 100;
}

export function isReliefLine(line: TaxLine): boolean {
  return line.kind === 'auto' || line.kind === 'statement' || line.kind === 'expense';
}

/** Lines whose entries are claimed from the user's transactions (all but `auto`). */
export function takesClaims(line: TaxLine): boolean {
  return line.kind !== 'auto';
}
