import type { TaxPeriod } from './period';
import type { TaxQuestionStep } from './questions';
import type { TaxYearRules } from './rules';

/**
 * What a country brings to Tax Relief. Everything country-specific lives in
 * `countries/<name>`: which lines a person gets, caps, rates, forms, deadlines
 * and the setup questions. Pure, with no UI, so the Web Dashboard and the
 * tests read the same rules as the app. The screens and the estimate
 * (lib/estimate.ts) only talk to these interfaces.
 *
 * Adding a country is its folder (start from a small one, such as
 * `countries/hongkong`, and `lib/standard.ts`), a line in `countries/core.ts`
 * and its text in `copy/`. Malaysia and Singapore came first and draw their
 * own setup questions (`setup.tsx`).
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
  /** The days a year covers, when it is not the calendar year (6 April to 5 April). */
  period?: (year: number) => TaxPeriod;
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
  /** Names filled into that text: the tax office, the pay certificate, what it calls pay and tax. */
  terms?: Readonly<Record<string, string>>;
  /** The setup questions after country and year. */
  questions?: readonly TaxQuestionStep[];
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
  /** Estimate row label for what comes off income ("Reliefs"). */
  reliefsLabel: string;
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
  /** Heading over the instalment dates. */
  deadlinesSection: string;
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
  /** Whether it has anything to ask after these answers: an empty page is left out. */
  asks?: (answers: Record<string, unknown>, year: number) => boolean;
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
  /** False for something to tell the tax office, or that others do: nothing is paid. */
  pays?: boolean;
}

export interface TaxFilingInfo {
  /** The form's short name (`BE`, `B`), or its whole name with `formIsName` (`PIT-37`). */
  form: string;
  /** `form` stands on its own; without it, screens say "Form BE". */
  formIsName?: boolean;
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
