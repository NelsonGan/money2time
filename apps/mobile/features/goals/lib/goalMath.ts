import type { GoalPace, GoalProgress, RecurringTransactionRule } from '~/types';
import { dayKeyFromIsoLocal, MAX_DAY_KEY_YEAR } from '~/utils/formatters';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
/** Average Gregorian month length, used for fractional month arithmetic. */
const DAYS_PER_MONTH = 365.2425 / 12;

export interface GoalMathInput {
  /** Current account balance in the goal's currency (may be negative). */
  balance: number;
  /** Balance the goal was created with; anchors the expected pace line. */
  startingBalance: number;
  /** Goal target amount, > 0. */
  target: number;
  /** Account createdAt (ISO). */
  createdAt: string;
  /** Optional deadline (YYYY-MM-DD). */
  targetDate: string | null;
  /** Persisted achievement stamp; treated as achieved regardless of balance. */
  achievedAt: string | null;
  /** Monthly-equivalent auto-save rate in the goal currency, or null. */
  monthlyRate: number | null;
  /** The evaluation date (YYYY-MM-DD or ISO); injected so the math stays pure. */
  todayIso: string;
}

function toUtcDayMs(dateIso: string): number {
  // Normalize both bare day keys and full ISO stamps to a UTC day boundary so
  // elapsed/total ratios never wobble with the device timezone.
  const dayKey = dateIso.length > 10 ? dayKeyFromIsoLocal(dateIso) : dateIso;
  return Date.parse(`${dayKey}T00:00:00Z`);
}

/** The day key `days` after `fromMs`, or null past what a day key can hold. */
function addDaysAsDayKey(fromMs: number, days: number): string | null {
  // Stay in UTC end-to-end (toUtcDayMs anchors at UTC midnight) so the
  // rendered day never shifts with the device timezone.
  const date = new Date(fromMs + Math.ceil(days) * MS_PER_DAY);
  // A tiny rate against a big target lands thousands of years out, or past
  // the Date range altogether. Either key throws "Invalid time value" when the
  // detail screen formats it, so there is no projection to show.
  if (Number.isNaN(date.getTime()) || date.getUTCFullYear() > MAX_DAY_KEY_YEAR) return null;
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${date.getUTCFullYear()}-${month}-${day}`;
}

/**
 * Monthly-equivalent contribution rate (in the goal's currency) from the
 * active recurring transfer rules that pay into the goal. Cross-currency
 * rules credit `toAmount` in the goal currency, so it wins over `amount`.
 */
export function monthlyEquivalentRate(
  rules: readonly RecurringTransactionRule[],
  goalAccountId: string,
): number | null {
  let total = 0;
  let found = false;
  for (const rule of rules) {
    if (!rule.isActive || rule.type !== 'transfer' || rule.toAccountId !== goalAccountId) continue;
    const perRun = rule.toAmount ?? rule.amount;
    const interval = Math.max(1, rule.recurrenceInterval);
    let perMonth = 0;
    switch (rule.recurrencePattern) {
      case 'daily':
        perMonth = (perRun * DAYS_PER_MONTH) / interval;
        break;
      case 'weekly':
        perMonth =
          ((perRun * DAYS_PER_MONTH) / (7 * interval)) * (rule.recurrenceWeekdays?.length ?? 1);
        break;
      case 'monthly':
        perMonth = perRun / interval;
        break;
      case 'yearly':
        perMonth = perRun / (12 * interval);
        break;
    }
    if (perMonth > 0) {
      total += perMonth;
      found = true;
    }
  }
  return found ? total : null;
}

export type GoalAutoSaveCadence = 'monthly' | 'weekly';

export interface GoalAutoSaveRule {
  rule: RecurringTransactionRule;
  /**
   * Whether the goal editor's inline section can represent the rule: a single
   * same-currency transfer every month or every week. Anything richer (an
   * interval, a daily or yearly pattern, a cross-currency amount, several
   * rules) was built in the full recurring editor and is left to it, since
   * saving it back through the inline form would flatten what it cannot show.
   */
  inlineEditable: boolean;
}

/**
 * The active auto-save rule behind a goal, for the goal editor. Uses the same
 * match as `monthlyEquivalentRate` (active transfers into the goal), so the
 * editor shows exactly the rules the pace line counts.
 */
export function findGoalAutoSaveRule(
  rules: RecurringTransactionRule[],
  goalAccountId: string,
  goalCurrency: string,
): GoalAutoSaveRule | null {
  const matches = rules.filter(
    (rule) => rule.isActive && rule.type === 'transfer' && rule.toAccountId === goalAccountId,
  );
  const rule = matches[0];
  if (!rule) return null;
  const inlineEditable =
    matches.length === 1 &&
    (rule.recurrencePattern === 'monthly' || rule.recurrencePattern === 'weekly') &&
    Math.max(1, rule.recurrenceInterval) === 1 &&
    // The goal's own editor has no weekdays to show.
    !rule.recurrenceWeekdays &&
    rule.toAmount == null &&
    rule.currency === goalCurrency;
  return { rule, inlineEditable };
}

/** Whether the goal counts as achieved: stamped, or balance at/over target. */
export function isGoalAchieved(input: Pick<GoalMathInput, 'balance' | 'target' | 'achievedAt'>) {
  // A non-positive target (unreachable via the editor, but possible in
  // hand-imported data) must not read as trivially achieved.
  return input.achievedAt != null || (input.target > 0 && input.balance >= input.target);
}

/**
 * Pace against the target date. The expected line is starting-balance
 * adjusted so a goal created part-funded is not scored as ahead:
 * expected(t) = S + (T - S) * elapsed(created -> t) / total(created -> date).
 */
function computePace(input: GoalMathInput): GoalPace | null {
  if (isGoalAchieved(input)) return 'achieved';
  if (!input.targetDate) return null;

  const createdMs = toUtcDayMs(input.createdAt);
  const targetMs = toUtcDayMs(input.targetDate);
  const todayMs = toUtcDayMs(input.todayIso);
  const total = targetMs - createdMs;
  // A window that never existed (date at/before creation) or has fully passed
  // without achievement is behind by definition.
  if (total <= 0 || todayMs >= targetMs) return 'behind';

  const elapsed = Math.min(Math.max(todayMs - createdMs, 0), total);
  const expected =
    input.startingBalance + (input.target - input.startingBalance) * (elapsed / total);
  return input.balance >= expected ? 'onTrack' : 'behind';
}

export function computeGoalProgress(input: GoalMathInput): GoalProgress {
  const target = input.target;
  const ratio = target > 0 ? Math.max(0, input.balance) / target : 0;
  const achieved = isGoalAchieved(input);
  const remaining = target - input.balance;

  let projectedDate: string | null = null;
  if (!achieved && input.monthlyRate != null && input.monthlyRate > 0 && remaining > 0) {
    const daysLeft = (remaining / input.monthlyRate) * DAYS_PER_MONTH;
    projectedDate = addDaysAsDayKey(toUtcDayMs(input.todayIso), daysLeft);
  }

  let requiredMonthly: number | null = null;
  if (!achieved && input.targetDate && remaining > 0) {
    const monthsRemaining =
      (toUtcDayMs(input.targetDate) - toUtcDayMs(input.todayIso)) / MS_PER_DAY / DAYS_PER_MONTH;
    // With no time left, the required pace is simply everything that remains.
    requiredMonthly = monthsRemaining > 0 ? remaining / monthsRemaining : remaining;
  }

  return {
    saved: input.balance,
    target,
    ratio,
    pace: computePace(input),
    monthlyRate: input.monthlyRate,
    projectedDate,
    requiredMonthly,
  };
}
