import type { TaxIncomeFigures } from './estimate';

/**
 * The shape of one country's tax rules for one year of assessment: the lines
 * of a return a profile tracks, their caps, and the rate bands. A country's
 * module (countries/malaysia) builds these from the profile's setup answers.
 */

/** What a limit tied to income, or a country's own arithmetic (`compute`), reads. */
export interface TaxContext {
  income: TaxIncomeFigures;
  /** Business and rental income less their expenses; below zero for a loss. */
  businessNet: number;
  rentalNet: number;
  /** All of it added up, the spouse's too on a joint return, never below zero. */
  total: number;
  /** What a line gives (its deduction or credit), once it is worked out: lines go in order. */
  value: (key: string) => number;
  /** What was claimed on any line, before its limits. */
  claimed: (key: string) => number;
}

/**
 * - auto: given by the setup answers alone (the individual relief, children).
 * - statement: from a statement or payslip (EPF, insurance, PRS): typed in or
 *   claimed from entries, no receipt needed.
 * - expense: spending that needs a receipt (medical, lifestyle).
 * - business/rental income and expense: the light Form B and rental tracker.
 * - investment income: interest or dividends taxed on a scale of their own.
 * - deduction: comes off income before reliefs (donations).
 * - rebate: comes off the tax itself (zakat).
 */
export type TaxLineKind =
  | 'auto'
  | 'statement'
  | 'expense'
  | 'employment_expense'
  | 'business_income'
  | 'business_expense'
  | 'rental_income'
  | 'rental_expense'
  | 'investment_income'
  | 'deduction'
  | 'rebate';

/** The overview's sections, in order. */
export type TaxLineSection = 'automatic' | 'spending' | 'statements' | 'business' | 'adjustments';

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
  /** Dynamic automatic amount from earned income (e.g. Singapore pre-2024 WMCR). */
  computeAuto?: (earnedIncome: number) => number;
  /** Caps an automatic relief at actual earned income once income is entered (Singapore EIR). */
  capToEarnedIncome?: boolean;
  /** Reduces this line's cap dollar-for-dollar by the allowed amounts on earlier lines (Singapore Life Insurance). */
  offsetBy?: readonly string[];
  /** Multiplier applied to a deduction line (e.g. 2.5 for Singapore's 250% IPC donations). */
  deductionMultiplier?: number;
  /** The i18n key under `tax_relief.line` for its copy, when not `key` (a year's variant). */
  copyKey?: string;
  /** Which entries this line claims from. */
  entryType: 'expense' | 'income';
  /** Entries claimed here should carry a receipt photo. */
  needsReceipt: boolean;
  /** A rule the user must check themselves, shown on the line's page. */
  limitNote?: 'once_two_years' | 'once_in_window' | 'three_years';
  /**
   * Rarely claimed: the overview keeps it under "More reliefs" until it has a
   * claim, so the everyday lines come first.
   */
  more?: boolean;
  /** A deduction that counts in full, outside `donationShare` (gifts to the government). */
  fullDeduction?: boolean;

  // For a country with its own arithmetic (`TaxYearRules.compute`).

  /** `tax`: comes off the tax itself, as a credit. Absent: comes off income. */
  effect?: 'income' | 'tax';
  /** The share of what counts that comes off (0.19 for a 19% credit). Absent: all of it. */
  rate?: number;
  /** What the counted amount gives, by a scale one rate does not describe. */
  gives?: (counted: number, context: TaxContext) => number;
  /** Nothing counts up to here; with `floorShare` too, up to the lower of the two. */
  floor?: number;
  /** The floor as a share of `TaxYearRules.base`. */
  floorShare?: number;
  /** The limit as a share of `TaxYearRules.base`, within `cap` when there is one. */
  capShare?: number;
  /** A limit or a floor by a formula of its own, once there is income to work it out from. */
  capOf?: (context: TaxContext) => number;
  floorOf?: (context: TaxContext) => number;
  /**
   * What to say of `capOf`, when not that it follows income: the earlier line
   * it shares one limit with, or null for nothing (`allowed` says it).
   */
  capWith?: string | null;
  /** What an `auto` line gives once there is income; `autoAmount` until then. */
  autoOf?: (context: TaxContext) => number;
  /** Counted as this until the person adds the real figure (compulsory contributions, from pay). */
  assumed?: (context: TaxContext) => number;
  /** Goes on the return even when it gives nothing (health cover in Australia). */
  reported?: boolean;
  /** On a joint return a typed figure has to be both people's, as the one worked out from pay is. */
  both?: boolean;
  /** The lump sum given anyway, which this line's costs count only once they beat (with others like it). */
  beats?: number;
  /** The limit is one child's or one person's: what one of them has left does not pass to another. */
  each?: 'child' | 'person';
  /** Counts only when it was paid by card or transfer. */
  noCash?: boolean;
  /** Paid out when it is more than the tax. */
  refundable?: boolean;
  /** Where the income page has a tracked income that is not interest or dividends: with pay, or with rent. */
  under?: 'salary' | 'rental';
  /** The return's box takes what the line gives (a payment with tax added back), not what was paid. */
  grossed?: boolean;
  /** Says what it does (`rules.<rule>` in the tax copy), where "off your income" would not be right. */
  rule?: string;
  /** The official amount for each kilometre, hour or day, for a claim worked out from a log. */
  per?: { amount: number; unit: 'day' | 'hour' | 'km' | 'mile' };
  /** The line as the return names it, in the return's language. */
  official?: string;
  /** The rule behind it (`§ 10b EStG`). */
  law?: string;
}

/**
 * A limit several lines share (the medical reliefs' RM10,000). The overview
 * shows a group as one row; its copy is `tax_relief.groups.<key>`.
 */
export interface TaxCapGroup {
  key: string;
  /** Null when only `capShare` limits it, until there is income to take a share of. */
  cap: number | null;
  /** The limit as a share of `TaxYearRules.base`, within `cap`. */
  capShare?: number;
  /** Or worked out from the income, within `cap`. */
  capOf?: (context: TaxContext) => number;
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
  /** Donations allowed as a share of aggregate income (all but `fullDeduction` lines). */
  donationShare: number;
  /** Overall personal income tax relief cap across all relief lines (S$80,000 in Singapore). */
  reliefCap?: number;
  /**
   * Chargeable income at or under which the rebate applies, and its amount
   * per person. It is given again when any of `spouseLines` counts (spouse
   * relief, alimony).
   */
  rebate: { threshold: number; amount: number; spouseLines: readonly string[] };
  /** Assessed jointly: the spouse's income is added to the user's. */
  joint: boolean;
  /** Income the setup asks for by itself (a benefit): with it alone there is a year to work out. */
  answered?: number;
  /**
   * The country's own arithmetic, where bands, reliefs and a rebate alone do
   * not give the tax (credits, splitting, an allowance that shrinks with
   * income). It gets every line worked out; without it, estimateTax follows
   * the steps Malaysia and Singapore share.
   */
  compute?: (context: TaxContext) => TaxWorkings;
  /** The income `capShare` and `floorShare` are shares of. Absent: all of it. */
  base?: (context: TaxContext) => number;
}

/** A tax worked out beside the main one: a surcharge, a levy, a municipal or church tax. */
export interface TaxExtra {
  /** Its name, `extras.<key>` in the tax copy. */
  key: string;
  amount: number;
}

/** What a country's own arithmetic gives: the estimate, step by step. */
export interface TaxWorkings {
  /** The year's income as the law counts it, when that is not what was typed in (a dividend with its company's tax). */
  total?: number;
  /** The part of it taxed on a scale of its own (`extras`), which `chargeable` leaves out. */
  apart?: number;
  /** What of a loss came off nothing this year: the law keeps it for later. */
  waits?: number;
  /** The income the rates apply to. What is missing to the total came off as deductions. */
  chargeable: number;
  /** The tax on it, before credits. */
  tax: number;
  /** Credits, as far as they are used. */
  credits: number;
  extras?: readonly TaxExtra[];
  /** Tax less credits, with the extras: what the year costs. Below zero when credits are paid out. */
  payable: number;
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

/**
 * The lines with claims that new answers would drop (unticking Business drops
 * the business lines), so their claims stop counting until the answers change
 * back. Pure.
 */
export function linesDropped(
  before: TaxYearRules | null,
  after: TaxYearRules | null,
  hasClaims: (lineKey: string) => boolean,
): TaxLine[] {
  const kept = new Set(after?.lines.map((line) => line.key));
  return (before?.lines ?? []).filter((line) => !kept.has(line.key) && hasClaims(line.key));
}

/** Lines whose entries are claimed from the user's transactions (all but `auto`). */
export function takesClaims(line: TaxLine): boolean {
  return line.kind !== 'auto';
}
