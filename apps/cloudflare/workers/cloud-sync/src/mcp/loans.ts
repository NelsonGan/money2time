// The app's loan maths (apps/mobile features/loans/lib/loanMath.ts), as the
// Web Dashboard ports it (apps/web/src/lib/backup/loans.ts): the monthly
// interest walk that turns a loan's movements into today's debt, and the
// progress a loan card shows. Kept line for line with that port, on day
// keys (YYYY-MM-DD) instead of local Dates.
type Raw = Record<string, unknown>;
type RateChange = { from: string; annualRatePercent: number };
export type LoanMovement = { date: string; delta: number };

const MAX_LOAN_TERM_MONTHS = 480;
const MAX_MONTHLY_RATE = 1;
const MAX_INTEREST_RESTS = 1200;
const INSTALMENT_ROUNDING_SLACK = 0.01;
const MAX_DAY_KEY_YEAR = 9999;

const numberOr = (value: unknown, fallback: number | null = null) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

export function money(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  const rounded = Math.round(amount * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

const toDayKey = (value: unknown) =>
  typeof value === 'string' && value ? (value.length > 10 ? value.slice(0, 10) : value) : '';

function clampDay(year: number, month0: number, day: number): string {
  const first = new Date(Date.UTC(year, month0, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(Math.max(day, 1), last));
  return first.toISOString().slice(0, 10);
}

function addMonthsToDayKey(dayKey: string, months: number): string {
  const [y, m, d] = dayKey.split('-').map(Number);
  return clampDay(y, m - 1 + months, d);
}

function nextOccurrenceOfMonthDay(day: number, todayKey: string): string {
  const [y, m] = todayKey.split('-').map(Number);
  const same = clampDay(y, m - 1, day);
  return same > todayKey ? same : clampDay(y, m, day);
}

function isUsableContract(principal: number, termMonths: number): boolean {
  return (
    Number.isFinite(principal) &&
    principal > 0 &&
    Number.isInteger(termMonths) &&
    termMonths > 0 &&
    termMonths <= MAX_LOAN_TERM_MONTHS
  );
}

function instalmentFor(principal: number, monthlyRate: number, termMonths: number): number {
  if (monthlyRate <= 0) return principal / termMonths;
  return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths));
}

function monthlyRateForInstalment(principal: number, target: number, termMonths: number) {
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

function contractMonthlyRate(principal: number, total: number | null, term: number | null) {
  if (
    total == null ||
    total <= 0 ||
    term == null ||
    !Number.isInteger(term) ||
    term <= 0 ||
    !(principal > 0)
  )
    return null;
  return monthlyRateForInstalment(principal, total / term, term);
}

function monthlyRateFrom(annual: number | null): number {
  if (annual == null || !Number.isFinite(annual) || annual <= 0) return 0;
  return annual / 100 / 12;
}

function rateChanges(account: Raw): RateChange[] {
  const raw = account.loan_rate_changes_json;
  if (typeof raw !== 'string' || !raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (change): change is RateChange =>
          change != null &&
          typeof change.from === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(change.from) &&
          typeof change.annualRatePercent === 'number' &&
          Number.isFinite(change.annualRatePercent) &&
          change.annualRatePercent >= 0,
      )
      .sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
  } catch {
    return [];
  }
}

function accrualRatePercent(account: Raw): number | null {
  const monthly = contractMonthlyRate(
    numberOr(account.loan_original_principal, 0)!,
    numberOr(account.loan_total_repayable),
    numberOr(account.loan_term_months),
  );
  const annual = monthly != null ? monthly * 1200 : numberOr(account.loan_interest_rate);
  if (annual == null || annual <= 0) return null;
  return annual;
}

export function loanAccruesInterest(account: Raw): boolean {
  if (account.type !== 'loan') return false;
  if (accrualRatePercent(account) != null) return true;
  return rateChanges(account).some((change) => change.annualRatePercent > 0);
}

function ledgerAnchor(account: Raw, todayKey: string): string {
  const explicit = account.loan_ledger_anchor_date;
  if (typeof explicit === 'string' && /^\d{4}-\d{2}-\d{2}/.test(explicit))
    return toDayKey(explicit);
  // The app takes the UTC day of the creation stamp here.
  if (typeof account.created_at === 'string') {
    const created = new Date(account.created_at);
    if (!Number.isNaN(created.getTime())) return created.toISOString().slice(0, 10);
  }
  if (
    typeof account.loan_start_date === 'string' &&
    /^\d{4}-\d{2}-\d{2}/.test(account.loan_start_date)
  )
    return toDayKey(account.loan_start_date);
  return todayKey;
}

/**
 * A loan's debt on `todayKey`, walking its movements (in the owed sense) and
 * charging interest at each monthly rest from its anchor, as the app does.
 */
export function accrueLoan(account: Raw, movements: LoanMovement[], todayKey: string): number {
  const opening = numberOr(account.starting_balance, 0)!;
  const net = movements.reduce((sum, m) => sum + (Number.isFinite(m.delta) ? m.delta : 0), 0);
  const changes = rateChanges(account);
  const baseRate = monthlyRateFrom(accrualRatePercent(account));
  const rateAt = (rest: string) => {
    if (changes.length === 0) return baseRate;
    let inForce = changes[0];
    for (const change of changes) {
      if (change.from <= rest) inForce = change;
      else break;
    }
    return monthlyRateFrom(inForce.annualRatePercent);
  };
  const accrues =
    changes.length === 0
      ? baseRate > 0
      : changes.some((c) => monthlyRateFrom(c.annualRatePercent) > 0);
  if (!accrues) return money(opening + net);
  const anchor = ledgerAnchor(account, todayKey);
  const sorted = movements
    .map((m) => ({ date: toDayKey(m.date), delta: m.delta }))
    .filter((m) => m.date !== '' && Number.isFinite(m.delta))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  let balance = opening;
  let next = 0;
  while (next < sorted.length && sorted[next].date <= anchor) balance += sorted[next++].delta;
  for (let period = 1; period <= MAX_INTEREST_RESTS; period += 1) {
    const rest = addMonthsToDayKey(anchor, period);
    if (rest > todayKey) break;
    while (next < sorted.length && sorted[next].date < rest) balance += sorted[next++].delta;
    const rate = rateAt(rest);
    if (balance > 0 && rate > 0) balance += money(balance * rate);
  }
  for (; next < sorted.length; next += 1) balance += sorted[next].delta;
  return money(balance);
}

function paymentsToClear(balance: number, payment: number, rate: number): number | null {
  if (payment <= 0 || balance <= 0) return null;
  if (rate <= 0) return balance / payment;
  if (payment <= balance * rate) return null;
  return -Math.log(1 - (rate * balance) / payment) / Math.log(1 + rate);
}

/** What a loan card shows, as the app's `computeLoanProgress`. */
export function loanProgress(account: Raw, balance: number, todayKey: string) {
  const interestModel = account.loan_interest_model === 'reducing' ? 'reducing' : 'flat';
  const remaining = Math.max(0, money(balance));
  const principal =
    numberOr(account.loan_original_principal) ?? numberOr(account.starting_balance, 0)!;
  const term = numberOr(account.loan_term_months);
  const instalmentsTotal = term != null && Number.isInteger(term) && term > 0 ? term : null;
  const monthly = numberOr(account.loan_monthly_payment);
  const total =
    numberOr(account.loan_total_repayable) ??
    (monthly != null && term != null ? monthly * term : null);
  const contractTotal = total != null && total > 0 ? money(total) : null;
  const payment = monthly != null && monthly > 0 ? monthly : 0;
  if (money(balance) <= 0)
    return {
      interest_model: interestModel,
      paid_off: true,
      left_to_pay: 0,
      payments_left: 0,
      instalments_total: instalmentsTotal,
    };
  const agreementRate = contractMonthlyRate(principal, contractTotal, instalmentsTotal);
  const annual = numberOr(account.loan_interest_rate);
  const hasRate = agreementRate != null ? agreementRate > 0 : annual != null && annual > 0;
  const monthlyRate = agreementRate ?? (hasRate ? (annual as number) / 100 / 12 : 0);
  const exact = paymentsToClear(remaining, payment, monthlyRate);
  const slack =
    payment > 0 && instalmentsTotal != null
      ? Math.min(0.01, (instalmentsTotal * INSTALMENT_ROUNDING_SLACK) / payment)
      : 0;
  const paymentsLeft = exact == null ? null : Math.max(1, Math.ceil(exact - slack));
  const paymentDay = numberOr(account.loan_payment_day);
  const nextDue = paymentDay == null ? null : nextOccurrenceOfMonthDay(paymentDay, todayKey);
  let payoff: string | null = null;
  if (nextDue && paymentDay != null && paymentsLeft != null) {
    const [y, m] = nextDue.split('-').map(Number);
    const year = y + Math.floor((m - 1 + paymentsLeft - 1) / 12);
    if (year <= MAX_DAY_KEY_YEAR) payoff = clampDay(y, m - 1 + paymentsLeft - 1, paymentDay);
  }
  const interestLeft = hasRate && exact != null ? money(payment * exact - remaining) : null;
  const withInterest = interestLeft == null ? null : money(remaining + interestLeft);
  const instalmentsPaid =
    instalmentsTotal != null && paymentsLeft != null
      ? Math.min(instalmentsTotal, Math.max(0, instalmentsTotal - paymentsLeft))
      : null;
  const paidSoFar =
    instalmentsPaid != null && payment > 0 ? money(instalmentsPaid * payment) : null;
  const leftToPay =
    interestModel === 'reducing'
      ? (withInterest ?? remaining)
      : contractTotal != null && paidSoFar != null
        ? Math.max(0, money(contractTotal - paidSoFar))
        : (withInterest ?? remaining);
  return {
    interest_model: interestModel,
    paid_off: false,
    left_to_pay: leftToPay,
    payments_left: paymentsLeft,
    instalments_total: instalmentsTotal,
    instalments_paid: instalmentsPaid,
    ...(interestLeft != null ? { interest_left: interestLeft } : {}),
    next_due: nextDue,
    payoff_date: payoff,
  };
}
