import type { TaxYearRules } from './rules';

/**
 * What a country brings to Tax Relief. Everything country-specific lives in
 * `countries/<name>`, in two parts:
 * - its rules (`core.ts`, registered in `countries/core.ts`): which lines a
 *   person gets, caps, rates, forms and deadlines. Pure, with no UI, so the
 *   Web Dashboard and the tests read the same rules as the app.
 * - its setup questions (`setup.tsx`), joined to the rules in `index.ts` and
 *   registered in `countries/index.ts` for the app.
 * The screens and the estimate (lib/estimate.ts) only talk to these
 * interfaces. Adding a country is those files and a line in each registry.
 */
export interface TaxCountryRules {
  /** ISO 3166-1 alpha-2. */
  code: string;
  currency: string;
  /** Whether employers withhold income tax from pay (Malaysia's PCB: true; Singapore's GIRO/NOA: false). */
  withholdsFromPay: boolean;
  /** The years of assessment a profile can be for, oldest first. */
  years: readonly TaxYearOption[];
  /**
   * The last day a year's return can still be filed (with any grace): until
   * then, setup suggests that year over a newer one.
   */
  filingSeasonEnds: (year: number) => string;
  /** The first day a year's return can be filed (`YYYY-MM-DD`). */
  filingOpens: (year: number) => string;
  /** Answers a new profile starts from. */
  defaultAnswers: () => Record<string, unknown>;
  /** The lines, caps and rates the answers give for a year; null for a year not supported. */
  rules: (year: number, answers: Record<string, unknown>) => TaxYearRules | null;
  /** Forms, deadlines and the filing checklist. */
  filing: (year: number, answers: Record<string, unknown>) => TaxFilingInfo;
  /** How the person earns ("How do you earn income?"), in the question's order. */
  incomeTypes: (answers: Record<string, unknown>) => readonly TaxIncomeType[];
  /** Why a profile cannot be set up from these answers (e.g. non-resident), or null. */
  blocker: (answers: Record<string, unknown>) => string | null;
  /** How the year is named ("YA2026"). */
  yearLabel: (year: number) => string;
  /** i18n keys for the generic screens' words this country names its own way. */
  copy: TaxCountryCopy;
}

/** The ways of earning a profile's setup asks about, each with its own rows on the overview. */
export type TaxIncomeType = 'salary' | 'business' | 'rental' | 'investment';

export interface TaxCountryCopy {
  /** Tax withheld from pay (PCB / MTD). */
  withheld: string;
  /** Instalments paid during the year (CP500 / GIRO). */
  instalments: string;
  /** Where the income figures come from (the EA form / IR8A). */
  incomeHint: string;
  /** Salary prefilled from entries, to check against that source. */
  prefilled: string;
  /** Shown when nothing withheld or paid is entered yet (only when withholdsFromPay is true). */
  addPaid: string;
  /** A statement line's note: no receipt, use the statement. */
  statementHint: string;
  /** The adjustments section's heading ("Donations & zakat" / "Donations & rebates"). */
  adjustmentsSection: string;
  /** Info tooltip for "Other taxable income". */
  otherIncomeInfo: string;
  /** Estimate row label for rebates ("Rebates & zakat" / "Rebates"). */
  rebatesLabel: string;
  /** Placeholder for a typed-in amount's description ("e.g. EPF statement" / "e.g. CPF statement"). */
  amountPlaceholder: string;
  /** Tax authority disclaimer on overview and filing screens. */
  disclaimer: string;
  /** Filing summary's non-reliefs section heading. */
  summaryOther: string;
  /** Filing summary's footer note. */
  summaryFooter: string;
}

/** A country's rules and the app's setup questions for it. */
export interface TaxCountryModule extends TaxCountryRules {
  /** The setup questions after country and year, one step each. */
  setupSteps: readonly TaxSetupStep[];
}

export interface TaxYearOption {
  year: number;
  status: 'enacted' | 'proposed';
}

export interface TaxSetupStepProps {
  year: number;
  answers: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}

export interface TaxSetupStep {
  key: string;
  /** i18n keys of the step's title and subtitle. */
  titleKey: string;
  subtitleKey: string;
  /** A React component; typed loosely so the rules stay free of React. */
  Component: (props: TaxSetupStepProps) => unknown;
}

/** An i18n key and its interpolations. */
export interface TaxCopy {
  key: string;
  params?: Record<string, string | number>;
}

export interface TaxDeadline {
  /** ISO date (YYYY-MM-DD). */
  date: string;
  copy: TaxCopy;
}

export interface TaxFilingInfo {
  /** The form's short name (`BE`, `B`). */
  form: string;
  formCopy: TaxCopy;
  /** Filing deadline, and the e-filing grace date when there is one. */
  dueDate: string;
  graceDate: string | null;
  /** Instalment and revision dates (CP500 and CP502 in Malaysia), in order. */
  schedule: readonly TaxDeadline[];
  /** What to gather and keep, in order. */
  checklist: readonly TaxCopy[];
  /** How to file, step by step. */
  guide: readonly TaxCopy[];
  /** Where the return is filed online. */
  filingUrl: string;
}
