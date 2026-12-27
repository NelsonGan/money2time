import type {
  TaxCopy,
  TaxCountryCopy,
  TaxCountryRules,
  TaxDeadline,
  TaxFilingInfo,
  TaxIncomeType,
} from './country';
import type { TaxPeriod } from './period';
import { type AnswersOf, readAnswers, type TaxQuestion, type TaxQuestionStep } from './questions';
import type { TaxLine, TaxYearRules } from './rules';

/**
 * What a country is written with (`countries/<name>/index.ts`): its names,
 * its figures by year, its questions, and three functions that turn a year
 * and a person's answers into lines, arithmetic and a filing guide. The rest
 * (years, periods, shared wording, reading stored answers) is the same for
 * all of them and lives here.
 */

/** What each year of a country's figures says beside its own numbers. */
export interface TaxYearFigures {
  /** The year the income is earned in; the year it starts in, when it spans two. */
  year: number;
  /** `proposed`: not law yet, or not published yet and carried over (shown as such). */
  status: 'enacted' | 'proposed';
  /** Where the figures come from, for whoever checks or updates them next. */
  sources: readonly string[];
  /** The first day the return can be filed, and the last without a penalty. */
  opens: string;
  due: string;
  /** The last day anyone still files it, when some have longer than `due`. */
  ends?: string;
}

/** Names as the return and the payslip print them, filled into the shared wording. */
export interface TaxTerms {
  /** The tax office ("HMRC"). */
  authority: string;
  /** Where the return is filed online, and how one signs in there. */
  portal: string;
  login: string;
  /** The yearly pay certificate ("P60"), and what it calls the pay and the tax withheld. */
  document: string;
  salary: string;
  withheld: string;
}

export interface FilingPlan {
  /** The return, by its own name ("PIT-37"). */
  form: string;
  url: string;
  /** Its deadline, when not the year's `due`. */
  due?: string;
  /** A later date the tax office usually still accepts. */
  grace?: string;
  /** When a balance is due, when not with the return; `bill` when the tax office sends one. */
  payBy?: string | 'bill';
  /** How many years receipts are kept. */
  keep: number;
  /** Instalments and other dates of the year. */
  schedule?: readonly TaxDeadline[];
  /** The steps, by their names in `filing`, when the shared ones do not fit (a claim through an employer). */
  guide?: readonly string[];
  /** Figures those steps name. */
  params?: Readonly<Record<string, string | number>>;
}

export interface CountrySpec<
  Steps extends readonly TaxQuestionStep[],
  Figures extends TaxYearFigures,
> {
  code: string;
  currency: string;
  terms: TaxTerms;
  /** Oldest first. */
  years: readonly Figures[];
  questions: Steps;
  /** Which lines the answers give, and how the tax is worked out from them. */
  rules: (
    figures: Figures,
    answers: AnswersOf<Steps>,
  ) => Pick<TaxYearRules, 'lines' | 'compute'> &
    Partial<Pick<TaxYearRules, 'groups' | 'joint' | 'base'>>;
  filing: (figures: Figures, answers: AnswersOf<Steps>) => FilingPlan;
  /** The days a year covers, when it is not the calendar year. */
  period?: (year: number) => TaxPeriod;
  /** How the country writes a year, when not as `2026`. */
  yearLabel?: (year: number) => string;
  /** False where employers do not take income tax from pay. */
  withholdsFromPay?: boolean;
  /** False where a payment due on a weekend is not due on the Monday after. */
  paysOnMonday?: boolean;
  /** Wording that differs from the shared one. */
  copy?: Partial<TaxCountryCopy>;
}

const text = (key: string) => `tax_country.${key}`;

const SHARED_COPY: TaxCountryCopy = {
  withheld: text('withheld'),
  instalments: text('paid_yourself'),
  incomeHint: text('income_hint'),
  prefilled: text('prefilled'),
  addPaid: text('add_paid'),
  statementHint: text('statement_hint'),
  adjustmentsSection: text('section.donations'),
  otherIncomeInfo: text('other_income'),
  reliefsLabel: text('deductions'),
  rebatesLabel: text('credits'),
  amountPlaceholder: text('amount_placeholder'),
  disclaimer: text('disclaimer'),
  summaryOther: text('summary_other'),
  summaryFooter: text('summary_footer'),
  deadlinesSection: text('payment_dates'),
};

/** For countries where interest and dividends are taxed apart from pay, often for good at source. */
export const OTHER_INCOME_APART = text('other_income_apart');

/** A country from its parts. */
export function defineCountry<
  const Steps extends readonly TaxQuestionStep[],
  Figures extends TaxYearFigures,
>(spec: CountrySpec<Steps, Figures>): TaxCountryRules {
  const read = (answers: Record<string, unknown>) => readAnswers(spec.questions, answers);
  const figuresOf = (year: number) => spec.years.find((figures) => figures.year === year);
  const last = spec.years[spec.years.length - 1];
  const yearLabel = spec.yearLabel ?? String;
  // Not asked where only pay goes on the return.
  const incomeTypesOf = (answers: Record<string, unknown>): readonly TaxIncomeType[] =>
    (read(answers) as { incomeTypes?: readonly TaxIncomeType[] }).incomeTypes ?? ['salary'];

  return {
    code: spec.code,
    currency: spec.currency,
    withholdsFromPay: spec.withholdsFromPay ?? true,
    years: spec.years.map(({ year, status }) => ({ year, status })),
    filingSeasonEnds: (year) => {
      const figures = figuresOf(year) ?? last;
      return figures?.ends ?? figures?.due ?? `${year + 1}-12-31`;
    },
    filingOpens: (year) => (figuresOf(year) ?? last)?.opens ?? `${year + 1}-01-01`,
    period: spec.period,
    defaultAnswers: () => ({ ...read({}) }),
    rules: (year, answers) => {
      const figures = figuresOf(year);
      if (!figures) return null;
      const read_ = read(answers);
      return {
        country: spec.code,
        year,
        currency: spec.currency,
        status: figures.status,
        bands: [],
        groups: [],
        form: spec.filing(figures, read_).form,
        donationShare: 1,
        rebate: { threshold: 0, amount: 0, spouseLines: [] },
        joint: false,
        ...spec.rules(figures, read_),
      };
    },
    filing: (year, answers) => {
      const figures = figuresOf(year) ?? last;
      if (!figures) throw new Error(`${spec.code} has no years`);
      const plan = spec.filing(figures, read(answers));
      const schedule = plan.schedule?.map((payment) =>
        spec.paysOnMonday === false ? payment : { ...payment, date: workday(payment.date) },
      );
      return filingInfo(
        { ...plan, schedule },
        plan.due ?? figures.due,
        yearLabel(year),
        spec.terms,
        incomeTypesOf(answers),
      );
    },
    incomeTypes: incomeTypesOf,
    blocker: (answers) =>
      (read(answers) as { resident?: boolean }).resident === false ? text('non_resident') : null,
    yearLabel,
    copy: { ...SHARED_COPY, ...spec.copy },
    terms: { ...spec.terms },
    questions: spec.questions,
  };
}

function filingInfo(
  plan: FilingPlan,
  due: string,
  year: string,
  terms: TaxTerms,
  incomeTypes: readonly TaxIncomeType[],
): TaxFilingInfo {
  const params = { ...terms, form: plan.form, year, date: due, years: plan.keep, ...plan.params };
  const step = (name: string, more = {}): TaxCopy => ({
    key: text(`filing.${name}`),
    params: { ...params, ...more },
  });
  const other = incomeTypes.some((type) => type !== 'salary');
  const gather = (name: string): TaxCopy => ({ key: text(`checklist.${name}`), params });
  const pay = plan.payBy === 'bill' ? step('pay_bill') : step('pay', { date: plan.payBy ?? due });
  return {
    form: plan.form,
    formIsName: true,
    formCopy: step('form'),
    dueDate: due,
    graceDate: plan.grace ?? null,
    schedule: plan.schedule ?? [],
    checklist: [
      ...(incomeTypes.includes('salary') ? [gather('document')] : []),
      gather('statements'),
      gather('receipts'),
      ...(incomeTypes.includes('business') ? [gather('business')] : []),
      ...(incomeTypes.includes('rental') ? [gather('rental')] : []),
      ...(incomeTypes.includes('investment') ? [gather('investments')] : []),
      gather('keep'),
    ],
    guide: plan.guide?.map((name) => (name === 'pay' ? pay : step(name))) ?? [
      step('sign_in'),
      step('open'),
      ...(incomeTypes.includes('salary') ? [step('check_pay')] : []),
      ...(other ? [step('add_income')] : []),
      step('claims'),
      step('submit'),
      pay,
      step('keep'),
    ],
    filingUrl: plan.url,
  };
}

/** An instalment or another payment date of the year, `n` of `count`. */
export function instalment(date: string, n: number, count: number): TaxDeadline {
  return { date, copy: { key: text('instalment'), params: { n, count } } };
}

/** One payment on account during the year, usually half of last year's tax. */
export function interim(date: string): TaxDeadline {
  return { date, copy: { key: text('interim') } };
}

/** `date`, or when that is a weekend the Monday after (`by` 1) or the Friday before (-1). Pure. */
export function workday(date: string, by: 1 | -1 = 1): string {
  const day = new Date(`${date}T00:00:00Z`);
  while (day.getUTCDay() % 6 === 0) day.setUTCDate(day.getUTCDate() + by);
  return day.toISOString().slice(0, 10);
}

/**
 * Twelve payments, each for one month and due in the next: on `day`, or
 * without one on that month's last working day.
 */
export function monthlyPayments(year: number, day?: number): TaxDeadline[] {
  return Array.from({ length: 12 }, (_, month) => {
    const date = new Date(Date.UTC(year, month + (day ? 1 : 2), day ?? 0));
    return instalment(workday(date.toISOString().slice(0, 10), day ? 1 : -1), month + 1, 12);
  });
}

// Questions most countries ask.

export const RESIDENT = {
  key: 'resident',
  type: 'yes_no',
  initial: true,
} as const satisfies TaxQuestion;

export const MARITAL = {
  key: 'marital',
  type: 'choice',
  options: ['single', 'married', 'divorced', 'widowed'],
  initial: 'single',
} as const satisfies TaxQuestion;

export const DISABLED = {
  key: 'disabled',
  type: 'yes_no',
  initial: false,
} as const satisfies TaxQuestion;

/** How the person earns, from the kinds that go on this return. */
export function incomeQuestion<const Options extends readonly TaxIncomeType[]>(options: Options) {
  return {
    key: 'incomeTypes',
    type: 'checks',
    options,
    initial: ['salary'],
  } as const satisfies TaxQuestion;
}

// Lines.

type LineExtra = Partial<TaxLine>;

/** A limit each child or person has for themselves, said once there are several. */
export function eachOf(who: 'child' | 'person', count: number): LineExtra {
  return count > 1 ? { each: who } : {};
}

/** Given by the answers, or by income (`autoOf`): nothing to claim. */
export function auto(
  key: string,
  icon: string,
  amount: number | NonNullable<TaxLine['autoOf']>,
  extra: LineExtra = {},
): TaxLine {
  return {
    key,
    kind: 'auto',
    section: 'automatic',
    icon,
    cap: null,
    ...(typeof amount === 'number' ? { autoAmount: amount } : { autoOf: amount }),
    entryType: 'expense',
    needsReceipt: false,
    ...extra,
  };
}

/** From a statement or the pay certificate: no receipt. */
export function statement(
  key: string,
  icon: string,
  cap: number | null,
  extra: LineExtra = {},
): TaxLine {
  return {
    key,
    kind: 'statement',
    section: 'statements',
    icon,
    cap,
    entryType: 'expense',
    needsReceipt: false,
    ...extra,
  };
}

/** Spending proved by a receipt. */
export function expense(
  key: string,
  icon: string,
  cap: number | null,
  extra: LineExtra = {},
): TaxLine {
  return {
    key,
    kind: 'expense',
    section: 'spending',
    icon,
    cap,
    entryType: 'expense',
    needsReceipt: true,
    ...extra,
  };
}

/** Gifts: spending with a receipt, in a section of its own. */
export function donation(key: string, cap: number | null, extra: LineExtra = {}): TaxLine {
  return expense(key, 'donation', cap, { section: 'adjustments', ...extra });
}

/** Interest or dividends with a scale of their own, for someone who has them; or a bonus or rent (`under`). */
export function investment(key: string, icon: string, under?: TaxLine['under']): TaxLine {
  return { ...tracked('investment_income', icon, 'income'), key, copyKey: undefined, under };
}

function tracked(
  kind:
    | 'business_income'
    | 'business_expense'
    | 'rental_income'
    | 'rental_expense'
    | 'investment_income',
  icon: string,
  entryType: TaxLine['entryType'],
): TaxLine {
  return {
    key: kind,
    copyKey: `any_${kind}`,
    kind,
    section: 'business',
    icon,
    cap: null,
    entryType,
    needsReceipt: entryType === 'expense',
  };
}

/** Business and rental income with their costs, for the kinds the person earns. */
export function incomeLines(incomeTypes: readonly TaxIncomeType[]): TaxLine[] {
  return [
    ...(incomeTypes.includes('business')
      ? [
          tracked('business_income', 'freelance', 'income'),
          tracked('business_expense', 'briefcase', 'expense'),
        ]
      : []),
    ...(incomeTypes.includes('rental')
      ? [
          tracked('rental_income', 'keys', 'income'),
          tracked('rental_expense', 'property-tax', 'expense'),
        ]
      : []),
  ];
}

// Arithmetic.

/** Rate bands, lowest first: income up to `upTo` is taxed at `rate`. */
export type Bands = readonly (readonly [upTo: number, rate: number])[];

/** Tax on `amount` through `bands`, not rounded. Pure. */
export function throughBands(amount: number, bands: Bands): number {
  let tax = 0;
  let from = 0;
  for (const [upTo, rate] of bands) {
    if (amount <= from) break;
    tax += (Math.min(amount, upTo) - from) * rate;
    from = upTo;
  }
  return tax;
}

/** How far a result is below zero. */
export function lossOf(net: number): number {
  return Math.max(0, -net);
}

/** `value` held between `low` and `high`. Pure. */
export function between(low: number, value: number, high: number): number {
  return Math.max(low, Math.min(value, high));
}

/** Rounded down to a whole `unit` (a krone, 1,000 yen), forgiving a float's last digits. Pure. */
export function floorTo(value: number, unit = 1): number {
  return Math.floor(Math.round((value / unit) * 1e6) / 1e6) * unit;
}

export function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
