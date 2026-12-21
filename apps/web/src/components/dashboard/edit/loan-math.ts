/**
 * The contract maths the app's loan editor runs while the form is typed
 * (features/loans/lib/loanMath.ts and loanContractFields.ts in the app):
 * the rate and the total repayable as two views of one number, the monthly
 * instalment they imply, and the quote shown under the form. Ported line for
 * line so the web previews what the phone will save; the phone works the
 * contract out again from the same form on Save.
 */
import { addMonthsToDayKey, clampDate, dayKeyOf, parseLocalDate } from "../../../lib/backup/dates.ts";
import { loanAccrualRatePercent, loanLedgerAnchor, money } from "../../../lib/backup/loans.ts";
import type { AccountRow } from "@/lib/backup/types";

export type LoanModel = "reducing" | "flat";

export const MAX_LOAN_TERM_MONTHS = 480;
const MAX_MONTHLY_RATE = 1;
const INSTALMENT_ROUNDING_SLACK = 0.01;

function isUsableContract(principal: number, termMonths: number): boolean {
  return Number.isFinite(principal) && principal > 0 && Number.isInteger(termMonths) && termMonths > 0 && termMonths <= MAX_LOAN_TERM_MONTHS;
}

function instalmentFor(principal: number, monthlyRate: number, termMonths: number): number {
  if (monthlyRate <= 0) return principal / termMonths;
  return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths));
}

function monthlyRateFrom(annual: number | null): number {
  if (annual == null || !Number.isFinite(annual) || annual <= 0) return 0;
  return annual / 100 / 12;
}

function monthlyRateForInstalment(principal: number, target: number, termMonths: number): number | null {
  if (!isUsableContract(principal, termMonths) || !Number.isFinite(target)) return null;
  if (target <= principal / termMonths) return 0;
  if (instalmentFor(principal, MAX_MONTHLY_RATE, termMonths) < target) return null;
  let low = 0;
  let high = MAX_MONTHLY_RATE;
  for (let i = 0; i < 60; i += 1) {
    const mid = (low + high) / 2;
    if (instalmentFor(principal, mid, termMonths) < target) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

function scheduledBalanceAfter(principal: number, monthlyRate: number, termMonths: number, elapsed: number): number {
  if (elapsed >= termMonths) return 0;
  if (elapsed <= 0) return principal;
  if (monthlyRate <= 0) return (principal * (termMonths - elapsed)) / termMonths;
  const growth = Math.pow(1 + monthlyRate, termMonths);
  return (principal * (growth - Math.pow(1 + monthlyRate, elapsed))) / (growth - 1);
}

/** The app's `toBalanceInputValue`: cents, never "-0". */
export function inputValue(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

function totalRepayableForFlatRate(principal: number, rate: number | null, termMonths: number): number | null {
  if (!isUsableContract(principal, termMonths)) return null;
  if (rate == null || !Number.isFinite(rate) || rate < 0) return null;
  return money(principal + (principal * (rate / 100) * termMonths) / 12);
}

function flatRateForTotalRepayable(principal: number, total: number, termMonths: number): number | null {
  if (!isUsableContract(principal, termMonths)) return null;
  if (!Number.isFinite(total) || total < principal) return null;
  return Math.round(((total - principal) / principal) * (12 / termMonths) * 100 * 100) / 100;
}

function instalmentForContract(principal: number, rate: number | null, termMonths: number): number | null {
  if (!isUsableContract(principal, termMonths)) return null;
  return money(instalmentFor(principal, monthlyRateFrom(rate), termMonths));
}

export function totalRepayableFor(principal: number, rate: number | null, termMonths: number): number | null {
  const instalment = instalmentForContract(principal, rate, termMonths);
  return instalment == null ? null : money(instalment * termMonths);
}

/** The effective annual rate a total repayable implies, two decimals. */
export function rateForTotalRepayable(principal: number, total: number, termMonths: number): number | null {
  const monthly = monthlyRateForInstalment(principal, total / termMonths, termMonths);
  return monthly == null ? null : Math.round(monthly * 1200 * 100) / 100;
}

function totalRepayableForModel(model: LoanModel, principal: number, rate: number | null, termMonths: number): number | null {
  if (rate == null || !Number.isFinite(rate) || rate < 0) return null;
  return model === "reducing" ? totalRepayableFor(principal, rate, termMonths) : totalRepayableForFlatRate(principal, rate, termMonths);
}

function rateForModel(model: LoanModel, principal: number, total: number, termMonths: number): number | null {
  if (!Number.isFinite(total) || total < principal - termMonths * INSTALMENT_ROUNDING_SLACK) return null;
  return model === "reducing" ? rateForTotalRepayable(principal, total, termMonths) : flatRateForTotalRepayable(principal, total, termMonths);
}

/** What the rate and total fields show: the one typed last drives, the other follows. */
export function contractFields(input: { model: LoanModel; principal: number; termMonths: number; driver: "rate" | "total"; rate: number | null; total: number | null }): {
  rate: number | null;
  total: number | null;
} {
  if (input.driver === "rate") {
    return { rate: input.rate, total: totalRepayableForModel(input.model, input.principal, input.rate, input.termMonths) };
  }
  return { rate: input.total == null ? null : rateForModel(input.model, input.principal, input.total, input.termMonths), total: input.total };
}

type LoanQuote = {
  instalment: number;
  totalRepayable: number;
  openingBalance: number;
  totalInterest: number;
  leftToPay: number;
  remainingPeriods: number;
  paymentDay: number;
  payoffDate: string;
  firstInstalmentDate: string;
};

/** The app's `computeLoanQuote`. Null when the contract cannot produce one. */
export function computeLoanQuote(input: {
  principal: number;
  termMonths: number;
  paidPeriods: number;
  startDate: string;
  totalRepayable: number | null;
  instalment: number | null;
}): LoanQuote | null {
  const { principal, termMonths, paidPeriods } = input;
  if (!Number.isFinite(principal) || principal <= 0) return null;
  if (!Number.isInteger(termMonths) || termMonths <= 0 || termMonths > MAX_LOAN_TERM_MONTHS) return null;
  if (!Number.isInteger(paidPeriods) || paidPeriods < 0 || paidPeriods >= termMonths) return null;
  const typed = input.instalment != null && Number.isFinite(input.instalment) && input.instalment > 0 ? money(input.instalment) : null;
  const total =
    input.totalRepayable != null && Number.isFinite(input.totalRepayable) && input.totalRepayable > 0 ? money(input.totalRepayable) : typed != null ? money(typed * termMonths) : null;
  if (total != null && total < principal - termMonths * INSTALMENT_ROUNDING_SLACK) return null;
  const level = total == null ? null : total / termMonths;
  const r = level != null ? monthlyRateForInstalment(principal, level, termMonths) : 0;
  if (r == null) return null;
  const instalment = typed ?? money(level ?? instalmentFor(principal, r, termMonths));
  const whole = total ?? instalment * termMonths;
  const day = Number(input.startDate.slice(8, 10));
  return {
    instalment,
    totalRepayable: money(whole),
    openingBalance: money(scheduledBalanceAfter(principal, r, termMonths, paidPeriods)),
    totalInterest: Math.max(0, money(whole - principal)),
    leftToPay: Math.max(0, money(whole - instalment * paidPeriods)),
    remainingPeriods: termMonths - paidPeriods,
    paymentDay: day,
    payoffDate: addMonthsToDayKey(input.startDate, termMonths),
    firstInstalmentDate: addMonthsToDayKey(input.startDate, paidPeriods + 1),
  };
}

/**
 * Whether the app's editor would ask "When does the new rate apply?" for this
 * save: a reducing balance loan, staying one, whose rate moves after its
 * interest walk has started. The rates are the ones the phone compares.
 */
export function pendingRateChange(
  row: AccountRow,
  next: { model: LoanModel; principal: number | null; totalRepayable: number | null; termMonths: number | null; rate: number | null },
  today: string,
): { from: number; to: number; effectiveFrom: string } | null {
  if (row.type !== "loan" || row.loan_interest_model !== "reducing" || next.model !== "reducing") return null;
  const from = loanAccrualRatePercent(row) ?? 0;
  const to =
    loanAccrualRatePercent({
      ...row,
      loan_original_principal: next.principal,
      loan_total_repayable: next.totalRepayable,
      loan_term_months: next.termMonths,
      loan_interest_rate: next.rate,
    }) ?? 0;
  if (Math.abs(from - to) < 0.000001) return null;
  const anchor = loanLedgerAnchor(row, today);
  if (anchor >= today) return null;
  // The phone's `effectiveFrom`: a change made on one of the loan's monthly
  // rests starts the next day, so the month that ended on it stays at the old rate.
  return { from, to, effectiveFrom: lastRestOnOrBefore(anchor, today) === today ? addDays(today, 1) : today };
}

function lastRestOnOrBefore(anchor: string, today: string): string {
  let rest = anchor;
  for (let months = 1; months <= 1200; months += 1) {
    const next = addMonthsToDayKey(anchor, months);
    if (next > today) break;
    rest = next;
  }
  return rest;
}

function addDays(dayKey: string, days: number): string {
  const [y, m, d] = dayKey.split("-").map(Number) as [number, number, number];
  const date = new Date(y, m - 1, d + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function paymentsToClear(balance: number, payment: number, rate: number): number | null {
  if (payment <= 0 || balance <= 0) return null;
  if (rate <= 0) return balance / payment;
  if (payment <= balance * rate) return null;
  return -Math.log(1 - (rate * balance) / payment) / Math.log(1 + rate);
}

/**
 * The app's `instalmentAfterRateChange`: the instalment "From today" saves,
 * the balance owed when the new rate takes effect repaid at it over the
 * instalments left, with this month's instalment, due but not yet in the
 * balance, left to be paid at its old amount. Without a real start date the
 * instalments left are the ones the balance and the old instalment give.
 */
export function instalmentAfterRateChange(input: {
  balance: number;
  annualRatePercent: number | null;
  termMonths: number | null | undefined;
  startDate: string | null | undefined;
  effectiveFrom: string;
  previousInstalment?: number | null;
  previousRatePercent?: number | null;
  /** The due date of an instalment fallen due and not paid (`unpaidDueDate` below), or null. */
  unpaidDueDate?: string | null;
  today: string;
}): { instalment: number; instalmentsLeft: number } | null {
  const { balance, termMonths, startDate } = input;
  if (!Number.isFinite(balance) || balance <= 0) return null;
  if (termMonths == null || !Number.isInteger(termMonths) || termMonths <= 0) return null;
  const newRate = monthlyRateFrom(input.annualRatePercent);
  const previous = input.previousInstalment;
  const oldRate = monthlyRateFrom(input.previousRatePercent ?? null);
  const start = startDate && /^\d{4}-\d{2}-\d{2}/.test(startDate) ? startDate.slice(0, 10) : null;
  if (start == null || start >= input.today) {
    if (previous == null || !Number.isFinite(previous) || previous <= 0) return null;
    const left = paymentsToClear(balance, previous, oldRate);
    if (left == null) return null;
    const instalmentsLeft = Math.min(termMonths, Math.max(1, Math.round(left)));
    return { instalment: money(instalmentFor(balance, newRate, instalmentsLeft)), instalmentsLeft };
  }
  let behind = 0;
  while (behind < termMonths && addMonthsToDayKey(start, behind + 1) < input.effectiveFrom) behind += 1;
  const instalmentsLeft = termMonths - behind;
  if (instalmentsLeft <= 0) return null;
  // Both the repayments and the balance have to say this month's instalment is unpaid.
  let owedAtOldAmount = 0;
  const unpaid = input.unpaidDueDate ?? null;
  if (unpaid != null && unpaid > start && unpaid < input.effectiveFrom && previous != null && Number.isFinite(previous) && previous > 0) {
    const clearedByOld = oldRate > 0 ? (previous * (1 - Math.pow(1 + oldRate, -instalmentsLeft))) / oldRate : previous * instalmentsLeft;
    if (balance - clearedByOld >= previous / 2) owedAtOldAmount = Math.min(balance, previous);
  }
  const toClear = balance - owedAtOldAmount;
  if (!(toClear > 0)) return null;
  return { instalment: money(instalmentFor(toClear, newRate, instalmentsLeft)), instalmentsLeft };
}


type Repayment = { type: string; date: Date; toAccountId: string | null; originalAmount?: number; toAmount?: number | null };

/**
 * The app's `loanAdvanceCover`: what has been repaid since the app started
 * watching the loan, less every instalment due since, as a semi-flexi home
 * loan's advance payment ("Cr Advance Pymt" in, "Dr Advance Pymt" out on each
 * due date). Negative is arrears; null without an instalment or payment day.
 */
export function loanAdvance(row: AccountRow, repayments: Repayment[], now: Date): number | null {
  const day = row.loan_payment_day;
  const instalment = row.loan_monthly_payment ?? 0;
  if (day == null || !(instalment > 0) || Number.isNaN(now.getTime())) return null;
  const start = parseLocalDate(row.loan_start_date ?? null);
  const firstDue = start ? clampDate(start.getFullYear(), start.getMonth() + 1, start.getDate()) : null;
  const createdAt = parseLocalDate(row.created_at ?? null);
  const created = createdAt ? new Date(createdAt.getFullYear(), createdAt.getMonth(), createdAt.getDate()) : null;
  if (firstDue == null && created == null) return null;
  const from = firstDue != null && (created == null || firstDue.getTime() > created.getTime()) ? firstDue : created!;
  const year = from.getFullYear();
  let month = from.getMonth();
  const watched = (date: Date) => (firstDue == null || date.getTime() >= firstDue.getTime()) && (created == null || date.getTime() > created.getTime());
  // The first watched due date falls in the month of the later anchor or the one after.
  if (!watched(clampDate(year, month, day))) month += 1;
  const dueAt = (offset: number) => clampDate(year, month + offset, day);
  const first = dueAt(0);
  const grace = new Date(first.getFullYear(), first.getMonth(), first.getDate() - 7);
  const windowStart = dayKeyOf(created != null && created.getTime() < grace.getTime() ? created : grace);
  // Nothing dated after today: a scheduled repayment has not reached the lender yet.
  const today = dayKeyOf(now);
  let advance = 0;
  for (const tx of repayments) {
    if (tx.type !== "transfer" || tx.toAccountId !== row.id) continue;
    const txDay = dayKeyOf(tx.date);
    if (txDay < windowStart || txDay > today) continue;
    const credited = tx.toAmount ?? tx.originalAmount ?? 0;
    if (Number.isFinite(credited) && credited > 0) advance += credited;
  }
  // Due dates on or before `now`, counted rather than walked, so a decades-old loan is charged every one.
  let elapsed = (now.getFullYear() - year) * 12 + (now.getMonth() - month) + 1;
  if (elapsed > 0 && dueAt(elapsed - 1).getTime() > now.getTime()) elapsed -= 1;
  return money(advance - instalment * Math.max(0, elapsed));
}

/**
 * The app's `overdueSince`: the most recent due date, on or before `now`, with
 * no repayment into the loan from a week before it and no advance payment to
 * take it from, or null when it is paid or not one the app was watching
 * (before the first instalment, or on or before the day the loan was added).
 */
export function unpaidDueDate(row: AccountRow, repayments: Repayment[], now: Date): string | null {
  const day = row.loan_payment_day;
  if (day == null) return null;
  const thisMonth = clampDate(now.getFullYear(), now.getMonth(), day);
  const lastDue = thisMonth.getTime() <= now.getTime() ? thisMonth : clampDate(now.getFullYear(), now.getMonth() - 1, day);
  if (lastDue.getTime() > now.getTime()) return null;
  const start = parseLocalDate(row.loan_start_date ?? null);
  if (start) {
    const firstDue = clampDate(start.getFullYear(), start.getMonth() + 1, start.getDate());
    if (lastDue.getTime() < firstDue.getTime()) return null;
  }
  const created = parseLocalDate(row.created_at ?? null);
  if (created) {
    const createdDay = new Date(created.getFullYear(), created.getMonth(), created.getDate());
    if (lastDue.getTime() <= createdDay.getTime()) return null;
  }
  const windowStart = dayKeyOf(new Date(lastDue.getFullYear(), lastDue.getMonth(), lastDue.getDate() - 7));
  const paid = repayments.some((tx) => tx.type === "transfer" && tx.toAccountId === row.id && dayKeyOf(tx.date) >= windowStart);
  if (paid) return null;
  const advance = loanAdvance(row, repayments, now);
  return advance != null && advance >= -0.005 ? null : dayKeyOf(lastDue);
}
