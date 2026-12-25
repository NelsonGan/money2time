import { I18n } from '~/lib/i18n';
import { parseTypedPercent } from '~/utils/typedAmount';

import {
  accrue,
  addMonths,
  type InterestSchedule,
  type InterestTerms,
  termLength,
  worthAtEnd,
} from './interest';
import { decimalInputValue } from './investmentFormat';

/** The terms offered with one tap, in months. */
export const TERM_MONTHS = [1, 3, 6, 12, 24] as const;
/** No bank pays this in any currency: it is a slip, such as 355 for 3.55. */
const HIGHEST_RATE = 200;

/** How something earns interest, as its form has it. */
export interface InterestDraft {
  /** Percent a year, as typed. */
  rate: string;
  effective: boolean;
  every: InterestSchedule;
  /** Percent withheld, as typed. */
  tax: string;
  paidOut: boolean;
  /** Months, `date` with the day it ends picked (`maturesOn`), or null for money that can stay. */
  term: number | 'date' | null;
  maturesOn: string | null;
  renews: boolean;
}

/** Banks in these currencies advertise the yearly yield, with compounding in it. */
const QUOTED_AS_YIELD: ReadonlySet<string> = new Set(['USD', 'GBP']);

/** What a yearly yield is called where the currency is from. */
export const yieldName = (currency: string) =>
  currency === 'GBP' || currency === 'EUR' ? 'AER' : 'APY';

/** A new form, for something known to pay `every` so often. */
export function newInterest(
  every: InterestSchedule,
  currency: string,
  fixed: boolean,
): InterestDraft {
  return {
    rate: '',
    effective: QUOTED_AS_YIELD.has(currency),
    every,
    tax: '',
    paidOut: false,
    term: fixed ? 12 : null,
    maturesOn: null,
    renews: fixed,
  };
}

/** The form of terms already saved. */
export function interestDraft(terms: InterestTerms): InterestDraft {
  const { startDate, maturesOn, every, effective, tax, paidOut, renews } = terms;
  const length = startDate && maturesOn ? termLength(startDate, maturesOn) : null;
  const months = length && 'months' in length ? length.months : null;
  return {
    rate: '',
    effective,
    every,
    tax: tax > 0 ? decimalInputValue(tax) : '',
    paidOut,
    term: !length ? null : (TERM_MONTHS.find((known) => known === months) ?? 'date'),
    maturesOn,
    renews,
  };
}

/** Another term picked: money in one is usually paid at its end, and without one it cannot be. */
export function withTerm(draft: InterestDraft, term: InterestDraft['term']): InterestDraft {
  const every =
    term === null
      ? draft.every === 'maturity'
        ? 'monthly'
        : draft.every
      : draft.term === null
        ? 'maturity'
        : draft.every;
  return { ...draft, term, every, renews: draft.term === null ? term !== null : draft.renews };
}

/** The day a term begun on `startDate` ends; null without one. */
export function maturityOf({ term, maturesOn }: InterestDraft, startDate: string): string | null {
  return term === null ? null : term === 'date' ? maturesOn : addMonths(startDate, term);
}

export function draftTerms(draft: InterestDraft, startDate: string): InterestTerms {
  const { effective, every, paidOut, renews } = draft;
  const maturesOn = maturityOf(draft, startDate);
  return {
    every,
    effective,
    tax: parseTypedPercent(draft.tax) ?? 0,
    paidOut,
    startDate: maturesOn && startDate,
    maturesOn,
    renews: maturesOn !== null && renews,
  };
}

/** What keeps a form from being saved, by field. */
export function interestErrors(draft: InterestDraft, startDate: string, rateRequired: boolean) {
  const rate = parseTypedPercent(draft.rate);
  const tax = parseTypedPercent(draft.tax);
  const maturesOn = maturityOf(draft, startDate);
  return {
    rate:
      (draft.rate.trim() !== '' || rateRequired) &&
      (rate === null || rate < 0 || rate > HIGHEST_RATE) &&
      I18n.t('investments.interest.rate_invalid'),
    maturesOn:
      draft.term !== null &&
      (maturesOn === null || maturesOn <= startDate) &&
      I18n.t('investments.interest.matures_invalid'),
    tax:
      draft.tax.trim() !== '' &&
      (tax === null || tax < 0 || tax >= 100) &&
      I18n.t('form_errors.amount_invalid'),
  };
}

/** What an amount put in on the first day of a term comes to on its last; null without a term. */
export function worthAtMaturity(terms: InterestTerms, rate: number, amount: number): number | null {
  const { startDate, maturesOn } = terms;
  if (!startDate || !maturesOn) return null;
  const line = { date: startDate, keptIn: false, standsIn: false, moved: false };
  const entries = [
    { ...line, type: 'buy', quantity: amount, price: 1 },
    { ...line, type: 'rate', quantity: 0, price: rate },
  ];
  return worthAtEnd(terms, accrue(terms, entries, maturesOn), maturesOn);
}
