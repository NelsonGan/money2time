import { categoryIconToEmoji } from '~/constants/categoryIcons';
import { budgetRateToFreeze, withBudgetCurrency } from '~/features/budget/lib/budgetCurrency';
import { buildBudgetSummary, pickAutoCreateTemplate } from '~/features/budget/lib/budgetMath';
import {
  BUDGET_PERIODS,
  budgetCoveringDay,
  budgetDaysLeft,
  type BudgetPeriodClock,
  budgetPeriodKeyForDate,
  budgetPeriodRange,
  budgetRangeLength,
  budgetWeekOverlaps,
} from '~/features/budget/lib/budgetPeriods';
import { budgetPeriodLabel, budgetShortDayLabel } from '~/features/budget/lib/format';
import { weekdayColumnIndex } from '~/features/calendar/lib/calendarBuild';
import { isGoalAchieved } from '~/features/goals/lib/goalMath';
import type {
  InstalmentEntry,
  InstalmentProgress,
} from '~/features/instalments/lib/instalmentPlan';
import { collectRecurringRuns } from '~/features/settings/lib/recurringMonth';
import { I18n } from '~/lib/i18n';
import type {
  Account,
  BudgetCategoryProgress,
  BudgetPeriod,
  BudgetSummary,
  BudgetTemplate,
  Category,
  PeriodBudget,
  RateTable,
  RecurringTransactionRule,
  TransactionWithRelations,
  WageConfig,
} from '~/types';
import { MASKED_AMOUNT } from '~/utils/amountMask';
import { convert } from '~/utils/currency';
import { addFinancialMonths, financialMonthKeyForDate } from '~/utils/financialMonth';
import {
  computeHourlyRates,
  dateFromDayKeyLocal,
  dayKeyFromIsoLocal,
  formatCompactCurrency,
  formatHours,
  normalizeMoneyAmount,
} from '~/utils/formatters';
import {
  addDaysToDayKey,
  projectRecurringOccurrences,
  recurringRunSpend,
} from '~/utils/recurringRules';
import { compareText } from '~/utils/transactionSorting';

import {
  counted,
  dayAhead,
  figureMoney,
  hoursOf,
  type MoneyStyle,
  monthName,
  oneDecimal,
  signedMoney,
  weekdayLetter,
} from './labels';
import {
  type CategoryBook,
  hoursUnder,
  weekdayLetters,
  type WidgetDay,
  type WidgetMonth,
} from './spending';

/* ---------------------------------------------------------------------- Savings */

export function buildSavingsRate(month: WidgetMonth) {
  const { sums, money, monthKey } = month;
  const income = sums.savingsIncomeIn(monthKey);
  const expense = sums.savingsExpenseIn(monthKey);
  const saved = normalizeMoneyAmount(income - expense);
  const hasIncome = income > 0;
  const savingsRate = hasIncome ? saved / income : 0;
  const isPositive = saved >= 0;
  const percent = Math.round(savingsRate * 100);
  const hours = saved === 0 ? '' : hoursUnder(Math.abs(saved), month);
  // Without an hourly value: what the percentage is of. Overspending is of nothing.
  const share = isPositive ? I18n.t('widgets.of_income_saved') : '';
  return {
    monthKey,
    titleLabel: I18n.t('widgets.saved_this_month'),
    income,
    expense,
    /** income − expense; negative when the month is overspent. */
    saved,
    /** saved / income as a fraction; 0 when there is no income. */
    savingsRate,
    /** "68%", "−24%", or "—" when there is no income yet. */
    rateLabel: hasIncome ? `${percent < 0 ? '−' : ''}${Math.abs(percent)}%` : '—',
    expenseLabel: figureMoney(expense, money),
    /** Never negative: `savedCaption` says which way it went. */
    savedLabel: figureMoney(saved, money),
    savedCaption: I18n.t(isPositive ? 'widgets.saved' : 'widgets.overspent'),
    spentCaption: I18n.t('widgets.spent'),
    hintLabel: I18n.t('widgets.add_income_hint'),
    isPositive,
    hasIncome,
    timeEquivalentLabel: hours
      ? I18n.t(isPositive ? 'widgets.of_work_kept' : 'widgets.of_work_behind', { hours })
      : share,
  };
}

export const SAVINGS_HISTORY_MONTHS = 6;

export function buildSavingsHistory(month: WidgetMonth) {
  const { sums, settings, money, monthDays, monthCycle } = month;
  const anchor = dateFromDayKeyLocal(monthDays[0]!);
  const months = Array.from({ length: SAVINGS_HISTORY_MONTHS }, (_, index) => {
    const monthKey = financialMonthKeyForDate(
      addFinancialMonths(anchor, -index, monthCycle),
      monthCycle,
    );
    const income = sums.savingsIncomeIn(monthKey);
    const expense = sums.savingsExpenseIn(monthKey);
    const saved = normalizeMoneyAmount(income - expense);
    const hasActivity = income > 0 || expense > 0;
    return {
      monthKey,
      monthLabel: monthName(monthKey, settings.locale, 'short'),
      income,
      expense,
      saved,
      /** Without a sign or symbol: the column's side of the line says which. */
      savedLabel: hasActivity && !money.isHidden ? formatCompactCurrency(Math.abs(saved), '') : '',
      hasIncome: income > 0,
      hasActivity,
    };
  });
  const rates = months.filter(({ hasIncome }) => hasIncome).map((m) => m.saved / m.income);
  const average = rates.length
    ? Math.round((rates.reduce((sum, rate) => sum + rate, 0) / rates.length) * 100)
    : null;
  const averageRateLabel =
    average === null ? '—' : `${average < 0 ? '−' : ''}${Math.abs(average)}%`;
  const totalSaved = normalizeMoneyAmount(months.reduce((sum, { saved }) => sum + saved, 0));
  return {
    titleLabel: I18n.t('widgets.saved_in_months', { count: SAVINGS_HISTORY_MONTHS }),
    /** Most recent month first. */
    months,
    averageLabel: average === null ? '' : I18n.t('widgets.on_average', { rate: averageRateLabel }),
    totalSavedLabel: signedMoney(totalSaved, money),
    totalIsPositive: totalSaved >= 0,
  };
}

/* ----------------------------------------------------------------------- Budget */

/** As many as the tallest widget takes; a shorter one shows the first few. */
const BUDGET_LINES = 6;

/** From here a budget is nearly used up, as on the budget page. */
const NEARLY_USED = 0.8;

/**
 * Which running budget the widgets show: the one the user picked, else this
 * month's, else this week's, else this year's. `comingOf` gives the one a day
 * still to come will have.
 */
export function runningBudget(
  periodBudgets: readonly PeriodBudget[],
  day: Pick<WidgetDay, 'dayKey' | 'monthCycle' | 'prefs'>,
  comingOf: (period: BudgetPeriod) => PeriodBudget | null = () => null,
): PeriodBudget | null {
  const live = periodBudgets.filter((entry) => !entry.deletedAt);
  const { budget: picked } = day.prefs;
  for (const period of [...(picked ? [picked] : []), 'month', 'week', 'year'] as const) {
    const budget = budgetCoveringDay(live, period, day.dayKey, day.monthCycle) ?? comingOf(period);
    if (budget) return budget;
  }
  return null;
}

/** The periods with a budget on a day, which the user can choose between. */
export function budgetPeriodsOn(
  periodBudgets: readonly PeriodBudget[],
  { dayKey, monthCycle }: Pick<WidgetDay, 'dayKey' | 'monthCycle'>,
): BudgetPeriod[] {
  const live = periodBudgets.filter((entry) => !entry.deletedAt);
  return BUDGET_PERIODS.filter((period) => budgetCoveringDay(live, period, dayKey, monthCycle));
}

export interface BudgetSource {
  running: (day: WidgetDay) => PeriodBudget | null;
  summaryOf: (budget: PeriodBudget | null) => BudgetSummary | null;
}

export function budgetSource({
  periodBudgets,
  templates,
  transactions,
  categories,
  clock,
  rateTable,
  albumIdByTransaction,
  todayKey,
}: {
  periodBudgets: readonly PeriodBudget[];
  templates: BudgetTemplate[];
  transactions: TransactionWithRelations[];
  categories: Pick<Category, 'id' | 'parentId'>[];
  clock: BudgetPeriodClock;
  rateTable: RateTable | null;
  /** Album spending counts toward the total, as on the budget page. */
  albumIdByTransaction?: ReadonlyMap<string, string>;
  todayKey: string;
}): BudgetSource {
  const { monthCycle } = clock;
  const weekKeys = periodBudgets
    .filter(({ period }) => period === 'week')
    .map(({ periodKey }) => periodKey);
  /**
   * The budget the app will make by itself when a coming week, month or year
   * begins, from the template that repeats. Without it, a widget would ask for
   * a new budget on the first of every month.
   */
  const comingBudget = (period: BudgetPeriod, dayKey: string): PeriodBudget | null => {
    const periodKey = budgetPeriodKeyForDate(period, dateFromDayKeyLocal(dayKey), clock);
    // One that has already begun without a budget had it deleted.
    if (budgetPeriodRange(period, periodKey, monthCycle).start <= todayKey) return null;
    // Nor does the app make a week's while another, from before the first day of
    // the week was changed, still covers some of it.
    if (period === 'week' && budgetWeekOverlaps(periodKey, weekKeys)) return null;
    const template = pickAutoCreateTemplate({
      period,
      currentPeriodHasEverHadBudget: false,
      templates,
    });
    return (
      template && {
        ...template,
        id: `${period}:${periodKey}`,
        periodKey,
        templateId: template.id,
        templateName: template.name,
        templateEmoji: template.emoji,
        fxRate: rateTable ? budgetRateToFreeze(template.currency, rateTable) : null,
        lines: template.allocations,
      }
    );
  };
  // Walks every row, and the coming days mostly share one budget.
  const summaries = new Map<string, BudgetSummary | null>();
  return {
    running: (day) =>
      runningBudget(periodBudgets, day, (period) => comingBudget(period, day.dayKey)),
    summaryOf: (budget) => {
      if (!budget) return null;
      let summary = summaries.get(budget.id);
      if (summary === undefined) {
        summary = buildBudgetSummary({
          budget,
          transactions,
          categories,
          monthCycle,
          rateTable,
          albumIdOf: albumIdByTransaction
            ? (id) => albumIdByTransaction.get(id) ?? null
            : undefined,
        });
        summaries.set(budget.id, summary);
      }
      return summary;
    },
  };
}

export function buildBudgets(
  day: WidgetDay,
  source: BudgetSource,
  book: CategoryBook,
  url: string,
) {
  const { settings, monthCycle, dayKey } = day;
  const { locale } = settings;
  const budget = source.running(day);
  // Without any running budget the set-up state names the current month.
  const monthKey = budget?.periodKey ?? day.monthKey;
  const period = budget?.period ?? 'month';
  const range = budgetPeriodRange(period, monthKey, monthCycle);
  const start = dateFromDayKeyLocal(range.start);
  const now = dateFromDayKeyLocal(dayKey);
  const summary = source.summaryOf(budget);
  // A budget in another currency reads in its own.
  const { currencySymbol: symbol } = withBudgetCurrency(settings, budget?.currency);
  const money = { ...day.money, symbol };

  const length = budgetRangeLength(range);
  const elapsed = Math.round((now.getTime() - start.getTime()) / 86_400_000) + 1;
  const paceRatio = Math.max(0, Math.min(elapsed / length, 1));
  // Today included, as the budget page counts them (on the last day: 1 day left).
  const daysLeft = budgetDaysLeft(range, now);
  const daysLeftLabel = counted('widgets.budget_days_left', daysLeft, locale);
  // Most of it is gone sooner than most of the period is. Late in a month a
  // budget is meant to be nearly used up, and says nothing by being so.
  const isRunningOut = (usageRatio: number) => usageRatio >= NEARLY_USED && usageRatio > paceRatio;
  const isOver = (summary?.remaining ?? 0) < 0;
  const remaining = figureMoney(
    isOver ? (summary?.exceededBy ?? 0) : (summary?.remaining ?? 0),
    money,
  );
  const totalLabel = figureMoney(summary?.totalBudget ?? 0, money);
  const shared = {
    monthKey,
    hasBudget: summary != null,
    /** Spent / budget; past 1 when over. */
    usageRatio: summary?.usageRatio ?? 0,
    isOver,
    isRunningOut: isRunningOut(summary?.usageRatio ?? 0),
    /** How far through the period today is, 0 to 1. */
    paceRatio,
    setupLabel: I18n.t('widgets.budget_setup'),
    budgetUrl: url,
  };

  const categoryById = new Map(book.categories.map((category) => [category.id, category]));
  // What needs watching first: the ones over, then the closest to it. One spent
  // to the cent, as a rent is all month, is settled, and comes last.
  const place = ({ isOver: isLineOver, remaining: left }: BudgetCategoryProgress) =>
    isLineOver ? 0 : left > 0 ? 1 : 2;
  const lines = [...(summary?.categories ?? [])]
    .sort((a, b) => place(a) - place(b) || b.usageRatio - a.usageRatio)
    .slice(0, BUDGET_LINES);

  return {
    budgetRing: {
      ...shared,
      remainingLabel: remaining,
      captionLabel: isOver
        ? I18n.t('widgets.budget_over')
        : I18n.t('widgets.budget_left_of', { total: totalLabel }),
      leftWord: isOver
        ? I18n.t('widgets.budget_over')
        : counted('widgets.budget_left_for', daysLeft, locale),
    },
    budgetBreakdown: {
      ...shared,
      monthLabel:
        period === 'week'
          ? I18n.t('budget.week_range', {
              start: budgetShortDayLabel(range.start, locale),
              end: budgetShortDayLabel(range.end, locale),
            })
          : period === 'month'
            ? monthName(monthKey, locale)
            : budgetPeriodLabel(period, monthKey, locale, monthCycle),
      /** "RM418 left" / "RM20 over". */
      remainingLabel: I18n.t(isOver ? 'widgets.budget_over_line' : 'widgets.budget_left', {
        amount: remaining,
      }),
      detailLabel: `${I18n.t('widgets.live.of_total', { total: totalLabel })} · ${daysLeftLabel}`,
      categories: lines.map((line) => {
        const category = categoryById.get(line.categoryId);
        const left = figureMoney(line.isOver ? line.spent - line.budgeted : line.remaining, money);
        return {
          categoryId: line.categoryId,
          name: category?.name ?? '',
          emoji: categoryIconToEmoji(category?.icon),
          icon: book.artwork.icon(category?.icon),
          usageRatio: line.usageRatio,
          isOver: line.isOver,
          isRunningOut: isRunningOut(line.usageRatio),
          leftLabel: I18n.t(line.isOver ? 'widgets.budget_over_line' : 'widgets.budget_left', {
            amount: left,
          }),
          spentLabel: figureMoney(line.spent, money),
          budgetedLabel: figureMoney(line.budgeted, money),
        };
      }),
    },
  };
}

/* --------------------------------------------------------------- Upcoming Bills */

interface Charge {
  dayKey: string;
  /** In the reporting currency. */
  amount: number;
  logoId: string | null;
  categoryId: string | null;
}

interface Bill extends Charge {
  name: string;
}

export interface BillSource {
  /** Charged already, by a rule or as a plan's payment. */
  paid: Charge[];
  /** Still to come, soonest first. */
  coming: Bill[];
}

/** Long enough for a single monthly bill to fill the list of the next ones. */
const DAYS_AHEAD = 130;
/** For the bills that next run later than that, such as a yearly one. */
const DAYS_AHEAD_LATER = 400;

export function billSource(
  rules: readonly RecurringTransactionRule[],
  plans: readonly InstalmentProgress[],
  transactions: readonly TransactionWithRelations[],
  reportingCurrency: string,
  rateTable: RateTable | null,
  todayKey: string,
): BillSource {
  const toReporting = (amount: number, currency: string) =>
    currency === reportingCurrency || !rateTable
      ? amount
      : convert(amount, currency, reportingCurrency, rateTable).value;

  /** A plan's payment: once made, at the rate of its day, as its entry was saved. */
  const paymentAmount = ({ amount, transactionId }: InstalmentEntry, currency: string) => {
    if (currency === reportingCurrency) return amount;
    const made = transactionId ? transactions.find(({ id }) => id === transactionId) : undefined;
    return made?.reportingAmount ?? toReporting(amount, currency);
  };
  const planBills = (status: InstalmentEntry['status']) =>
    plans.flatMap(({ rule, entries }) =>
      entries
        .filter((entry) => entry.status === status)
        .map(
          (entry): Bill => ({
            dayKey: dayKeyFromIsoLocal(entry.paidDateIso ?? entry.dateIso),
            name: rule.name,
            amount: paymentAmount(entry, rule.currency),
            logoId: rule.logoId,
            categoryId: rule.categoryId,
          }),
        ),
    );

  const ruleById = new Map(rules.map((rule) => [rule.id, rule]));
  const planIds = new Set(plans.map(({ rule }) => rule.id));
  const charged = collectRecurringRuns(transactions, planIds, toReporting)
    .filter(({ spend }) => spend > 0)
    .map(({ ruleId, dayKey, transaction, spend }): Charge => {
      // Only its entries are left of a rule since deleted.
      const rule = ruleById.get(ruleId);
      return {
        dayKey,
        amount: spend,
        logoId: rule?.logoId ?? null,
        categoryId: rule?.categoryId ?? transaction.categoryId,
      };
    });

  // Bills are what goes out: a salary and a move between accounts are not.
  const spending = rules.filter((rule) => recurringRunSpend(rule, toReporting) > 0);
  const lastDayKey = addDaysToDayKey(todayKey, DAYS_AHEAD - 1);
  const isLater = (rule: RecurringTransactionRule) =>
    dayKeyFromIsoLocal(rule.nextRunDate) > lastDayKey;
  const due = [
    ...projectRecurringOccurrences(
      spending.filter((rule) => !isLater(rule)),
      { fromDayKey: todayKey, days: DAYS_AHEAD },
    ),
    ...projectRecurringOccurrences(spending.filter(isLater), {
      fromDayKey: todayKey,
      days: DAYS_AHEAD_LATER,
    }),
  ].map(
    ({ rule, dayKey }): Bill => ({
      dayKey,
      name: rule.name,
      amount: recurringRunSpend(rule, toReporting),
      logoId: rule.logoId,
      categoryId: rule.categoryId,
    }),
  );
  // One already behind is charged as soon as the app is opened: due today, as a
  // rule that is behind is.
  const instalmentsDue = planBills('upcoming').map((bill) =>
    bill.dayKey < todayKey ? { ...bill, dayKey: todayKey } : bill,
  );
  return {
    paid: [...charged, ...planBills('paid')],
    coming: [...due, ...instalmentsDue].sort(
      (a, b) => compareText(a.dayKey, b.dayKey) || b.amount - a.amount,
    ),
  };
}

const DAYS_IN_STRIP = 7;
const NEXT_BILLS = 4;

export function buildUpcomingBills(
  day: WidgetDay,
  source: BillSource,
  book: CategoryBook,
  url: string,
) {
  const { settings, money, dayKey, monthKey, monthDays } = day;
  const categoryById = new Map(book.categories.map((category) => [category.id, category]));
  const artOf = (bill: Charge) => {
    const icon = categoryById.get(bill.categoryId ?? '')?.icon;
    return {
      icon: book.artwork.logo(bill.logoId) ?? book.artwork.icon(icon),
      emoji: categoryIconToEmoji(icon) || '🧾',
    };
  };

  const coming = source.coming.filter((bill) => bill.dayKey >= dayKey);
  const lastDayInStrip = addDaysToDayKey(dayKey, DAYS_IN_STRIP - 1);
  const thisWeek = coming.filter((bill) => bill.dayKey <= lastDayInStrip);
  // Every bill of the month: on a day worked out ahead, also the ones due before it.
  const firstDay = monthDays[0]!;
  const lastDay = monthDays[monthDays.length - 1]!;
  const inMonth: Charge[] = [...source.paid, ...source.coming].filter(
    (bill) => bill.dayKey >= firstDay && bill.dayKey <= lastDay,
  );

  const dayOf = (key: string, bills: readonly Charge[]) => {
    const own = bills.filter((bill) => bill.dayKey === key);
    return {
      dayKey: key,
      weekdayLabel: weekdayLetter(key, settings.locale),
      dayNumber: Number(key.slice(8, 10)),
      billCount: own.length,
      ...(own[0] ? artOf(own[0]) : { icon: null, emoji: '' }),
    };
  };
  const sum = (bills: readonly Charge[]) =>
    normalizeMoneyAmount(bills.reduce((total, bill) => total + bill.amount, 0));

  return {
    hasBills: coming.length > 0,
    titleLabel:
      thisWeek.length > 0
        ? counted('widgets.bills_week', thisWeek.length, settings.locale)
        : I18n.t('widgets.bills_week_none'),
    totalLabel: figureMoney(sum(thisWeek), money, true),
    monthTitle: monthName(monthKey, settings.locale),
    monthTotalLabel: figureMoney(sum(inMonth), money, true),
    week: Array.from({ length: DAYS_IN_STRIP }, (_, index) =>
      dayOf(addDaysToDayKey(dayKey, index), thisWeek),
    ),
    /** Others due the same day as the next one. */
    alsoDue: Math.max(0, coming.filter((bill) => bill.dayKey === coming[0]?.dayKey).length - 1),
    next: coming.slice(0, NEXT_BILLS).map((bill) => ({
      name: bill.name,
      amountLabel: figureMoney(bill.amount, money, true),
      whenLabel: dayAhead(bill.dayKey, dayKey, settings.locale),
      ...artOf(bill),
    })),
    weekdayLabels: weekdayLetters(day),
    leadingSpacers: weekdayColumnIndex(firstDay, settings.weekStartsOn ?? 1),
    month: monthDays.map((key) => dayOf(key, inMonth)),
    setupLabel: I18n.t('widgets.bills_setup'),
    url,
  };
}

/* ------------------------------------------------------------------------- Goal */

/** The goals a widget can show, in the user's own order. */
export const shownGoals = (accounts: readonly Account[]): Account[] =>
  accounts.filter(
    ({ type, goalArchivedAt, goalTargetAmount }) =>
      type === 'goal' && !goalArchivedAt && (goalTargetAmount ?? 0) > 0,
  );

/**
 * The goal the user picked, else the first one still being saved for, or the
 * first of all when they are all reached.
 */
export function buildGoal(
  accounts: readonly Account[],
  pickedId: string | null,
  balanceOf: (account: Account) => number,
  book: CategoryBook,
  { moneyOf, urlOf }: { moneyOf: (currency: string) => MoneyStyle; urlOf: (id?: string) => string },
) {
  const goals = shownGoals(accounts);
  const isReached = (account: Account) =>
    isGoalAchieved({
      balance: balanceOf(account),
      target: account.goalTargetAmount ?? 0,
      achievedAt: account.goalAchievedAt ?? null,
    });
  const goal =
    goals.find(({ id }) => id === pickedId) ??
    goals.find((account) => !isReached(account)) ??
    goals[0];
  const setupLabel = I18n.t('widgets.goal_setup');
  if (!goal) {
    return {
      hasGoal: false,
      name: '',
      emoji: '',
      icon: null,
      cover: null,
      ratio: 0,
      leftLabel: '',
      setupLabel,
      url: urlOf(),
    };
  }
  const target = goal.goalTargetAmount ?? 0;
  const balance = balanceOf(goal);
  const reached = isReached(goal);
  const ratio = reached ? 1 : Math.min(Math.max(0, balance) / target, 1);
  return {
    hasGoal: true,
    name: goal.name,
    emoji: categoryIconToEmoji(goal.goalEmoji),
    icon: book.artwork.icon(goal.goalEmoji),
    cover: book.artwork.cover(goal.goalCoverUri),
    ratio: Math.round(ratio * 1000) / 1000,
    leftLabel: reached
      ? I18n.t('widgets.goal_reached')
      : I18n.t('widgets.goal_to_go', {
          amount: figureMoney(target - balance, moneyOf(goal.currency)),
        }),
    setupLabel,
    url: urlOf(goal.id),
  };
}

/* ------------------------------------------------- Price in Hours and Work Days */

/** The nearest 1, 2 or 5 followed by zeros: a price someone would see on a shelf. */
export function shelfPrice(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value));
  const lead = value / power;
  return (lead < 1.5 ? 1 : lead < 3.5 ? 2 : lead < 7.5 ? 5 : 10) * power;
}

/** What they come to in hours of work. */
const PRICE_HOURS = [0.6, 3.3, 7, 33];

/** Everyday prices that suit an hourly value: from a snack to a week's pay. */
export const usualPrices = (hourlyRate: number): number[] => [
  ...new Set(PRICE_HOURS.map((hours) => shelfPrice(hours * hourlyRate))),
];

export function buildPriceInHours(month: WidgetMonth, url: string) {
  const { settings, prefs, money, hourlyRate } = month;
  const prices = prefs.prices.length > 0 ? prefs.prices : usualPrices(hourlyRate);
  return {
    hasRate: hourlyRate > 0,
    titleLabel: I18n.t('onboarding.welcome.rate_key', {
      rate: figureMoney(hourlyRate, money),
    }),
    rows:
      hourlyRate > 0
        ? prices.map((price) => ({
            // The user's own prices say nothing about them, but the usual ones
            // follow the hourly value, and the hours beside a price give it away.
            price: figureMoney(price, {
              ...money,
              isHidden: money.isHidden && prefs.prices.length === 0,
            }),
            time: money.isHidden ? MASKED_AMOUNT : hoursOf(price, hourlyRate, settings),
          }))
        : [],
    setupLabel: I18n.t('widgets.live.wage_action'),
    url,
  };
}

const MOST_WORK_DAYS = 31;

/**
 * The month's spending as days of work, out of the days its work comes to. A
 * day is as long as the app's own working days (`workingHoursPerDay`), so the
 * month's hours, commute included, are counted in the same ones.
 */
export function buildWorkDays(month: WidgetMonth, wage: WageConfig | null, url: string) {
  const { sums, settings, money, monthKey, monthDays, hourlyRate } = month;
  const hoursPerDay = settings.workingHoursPerDay > 0 ? settings.workingHoursPerDay : 8;
  const hoursPerWeek = wage ? computeHourlyRates(wage).trueHoursPerWeek : 0;
  const hasRate = hourlyRate > 0 && hoursPerWeek > 0;
  const spent = sums.expenseIn(monthKey);
  const used = hasRate ? Math.round((spent / hourlyRate / hoursPerDay) * 10) / 10 : 0;
  const total = Math.round(((hoursPerWeek / 7) * monthDays.length) / hoursPerDay);
  return {
    hasRate,
    titleLabel: I18n.t('widgets.spent_this_month'),
    figureLabel: counted('widgets.work_days', used, settings.locale, {
      days: money.isHidden ? MASKED_AMOUNT : oneDecimal(used, settings.locale),
    }),
    captionLabel: I18n.t('widgets.work_days_basis', {
      amount: figureMoney(spent, money),
      hours: formatHours(hoursPerDay),
    }),
    used,
    total: Math.min(MOST_WORK_DAYS, Math.max(1, total)),
    setupLabel: I18n.t('widgets.live.wage_action'),
    url,
  };
}
