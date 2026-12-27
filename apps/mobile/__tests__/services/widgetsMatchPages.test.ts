import { createBudgetPager } from '~/features/budget/lib/budgetPager';
import { budgetPeriodKeyForDate } from '~/features/budget/lib/budgetPeriods';
import { buildCalendarMonthFromGrouped } from '~/features/calendar/lib/calendarBuild';
import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import { buildRecurringMonth, collectRecurringRuns } from '~/features/settings/lib/recurringMonth';
import { figureMoney, shortAmount } from '~/services/widgets/labels';
import { buildMoney2TimeWidgetSnapshot } from '~/services/widgetSnapshot.shared';
import type {
  Category,
  PeriodBudget,
  RateTable,
  RecurringTransactionRule,
  TransactionWithRelations,
  UserSettings,
} from '~/types';
import { financialMonthKeyForDate, monthCycleOf } from '~/utils/financialMonth';
import { normalizeMoneyAmount } from '~/utils/formatters';
import { addDaysToDayKey } from '~/utils/recurringRules';

// A small deterministic generator, so a failure reproduces.
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}

const DOLLARS = { symbol: '$', isHidden: false };
/** What a page added up, as a widget writes it. */
const written = (amount: number) => figureMoney(amount, DOLLARS);
const inItsCell = (amount: number) => shortAmount(normalizeMoneyAmount(amount), DOLLARS);

const CATEGORIES = [
  { id: 'food', parentId: null, name: 'Food', icon: null, type: 'expense' },
  { id: 'coffee', parentId: 'food', name: 'Coffee', icon: null, type: 'expense' },
  { id: 'home', parentId: null, name: 'Home', icon: null, type: 'expense' },
  { id: 'pay', parentId: null, name: 'Pay', icon: null, type: 'income' },
] as unknown as Category[];

/** A made-up user on a made-up day, often one where a month or a year turns. */
function world(seed: number) {
  const random = seededRandom(seed);
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
  const upTo = (most: number) => Math.floor(random() * (most + 1));
  const money = () => upTo(90_000) / 100;

  const todayKey = pick(['2026-12-31', '2027-01-01', '2026-02-28', '2026-06-14', '2026-10-25']);
  const now = new Date(`${todayKey}T${pick(['00:05:00', '12:00:00', '23:55:00'])}`);
  const settings = {
    locale: 'en',
    currencyCode: 'USD',
    currencySymbol: '$',
    themeColor: 'rosewood',
    weekStartsOn: pick([0, 1]),
    firstDayOfMonth: pick([1, 1, 15, 25, 31]),
    // This month alone may start on another day.
    firstDayOverridesJson: pick([null, null, `{"${todayKey.slice(0, 7)}":${1 + upTo(27)}}`]),
    workdayDisplayEnabled: false,
    workingHoursPerDay: 8,
    reimbursementsCountAsExpense: pick([true, false]),
  } as UserSettings;
  const clock = { monthCycle: monthCycleOf(settings), weekStartsOn: settings.weekStartsOn };

  const transactions = Array.from({ length: 120 }, (_, index) => {
    const dayKey = addDaysToDayKey(todayKey, 3 - upTo(70));
    const type = pick(['expense', 'expense', 'expense', 'income', 'transfer'] as const);
    const amount = money();
    return {
      ...NO_REIMBURSEMENT,
      // Some were made by a rule, which its id says.
      id: random() < 0.2 ? `rr:rule${upTo(2)}:${index}` : `t${index}`,
      type,
      amount,
      currency: 'USD',
      reportingAmount: pick([null, amount, Math.round(amount * 450) / 100]),
      date: `${dayKey}T${pick(['00:00:00', '12:00:00', '23:59:00'])}`,
      categoryId: type === 'transfer' ? null : pick(['food', 'coffee', 'home', null]),
      countsAsExpense: type === 'transfer' && random() < 0.4,
      countsAsIncome: type === 'transfer' && random() < 0.4,
      reimbursable: type === 'expense' && random() < 0.2,
      reimbursementOfId: type === 'income' && random() < 0.2 ? 't1' : null,
    } as TransactionWithRelations;
  }).sort((a, b) => (a.date < b.date ? 1 : -1));

  const rules = ['rule0', 'rule1', 'rule2'].map(
    (id) =>
      ({
        id,
        name: id,
        type: pick(['expense', 'expense', 'income']),
        amount: money(),
        currency: 'USD',
        logoId: null,
        categoryId: 'home',
        recurrencePattern: pick(['weekly', 'monthly']),
        recurrenceInterval: 1,
        // Some are behind, as they are until the app is opened.
        nextRunDate: addDaysToDayKey(todayKey, upTo(30) - 3),
        anchorDay: null,
        endDate: null,
        isActive: true,
        countsAsExpense: false,
        feeAmount: null,
        feeCurrency: null,
      }) as RecurringTransactionRule,
  );

  const period = pick(['month', 'week', 'year'] as const);
  const budget = {
    id: 'budget',
    period,
    periodKey: budgetPeriodKeyForDate(period, now, clock),
    currency: 'USD',
    fxRate: null,
    totalAmount: 5000,
    lines: [
      { id: 'a', categoryId: 'food', amount: 900 },
      { id: 'b', categoryId: 'home', amount: 900 },
    ],
    deletedAt: null,
  } as unknown as PeriodBudget;

  const input = {
    transactions,
    settings,
    isPro: true,
    getTrueHourlyRateForDate: () => 20,
    categories: CATEGORIES,
    periodBudgets: [budget],
    recurringRules: rules,
    now,
  };
  return { input, now, todayKey, settings, clock, transactions, rules, budget };
}

// A widget that says something else than the page it opens is worse than none.
describe.each(Array.from({ length: 40 }, (_, index) => index + 1))(
  'a made-up ledger (seed %i)',
  (seed) => {
    const { input, now, todayKey, settings, clock, transactions, rules, budget } = world(seed);
    const { monthCycle, weekStartsOn } = clock;
    const { reimbursementsCountAsExpense } = settings;
    const snapshot = buildMoney2TimeWidgetSnapshot(input);
    const monthKey = financialMonthKeyForDate(now, monthCycle);

    it('says what the Calendar page says', () => {
      const { days, leadingSpacers } = snapshot.calendarMonth;
      const page = buildCalendarMonthFromGrouped({
        monthAnchor: now,
        transactions: transactions.filter(({ date }) =>
          days.some(({ dayKey }) => date.startsWith(dayKey)),
        ),
        locale: 'en',
        isTimeMode: false,
        getDisplayValueForTransaction: () => 0,
        todayDayKey: todayKey,
        weekStartsOn,
        monthCycle,
        reimbursementsCountAsExpense,
      });
      const cells = page.cells.flatMap((cell) => (cell.kind === 'day' ? [cell] : []));
      expect(leadingSpacers).toBe(page.cells.findIndex((cell) => cell.kind === 'day'));
      expect(days.map(({ dayKey }) => dayKey)).toEqual(cells.map(({ dayKey }) => dayKey));
      expect(days.map(({ expenseLabel, incomeLabel }) => [expenseLabel, incomeLabel])).toEqual(
        cells.map(({ expense, income }) => [inItsCell(expense), inItsCell(income)]),
      );
      expect(snapshot.calendarMonth.expenseLabel).toBe(written(page.totalExpense));
      expect(snapshot.monthlyExpenseQuickLog.expenseLabel).toBe(written(page.totalExpense));
      expect(snapshot.monthOverview.tiles.find(({ key }) => key === 'income')?.value).toBe(
        written(page.totalIncome),
      );
      expect(snapshot.today.amountLabel).toBe(
        written(page.dailyByDayKey.get(todayKey)?.expense ?? 0),
      );
    });

    it('says what the Budget page says', () => {
      const { summary } = createBudgetPager({
        transactions,
        budgets: [budget],
        clock,
        categories: CATEGORIES,
        rateTable: null as unknown as RateTable,
        albumIdOf: () => null,
        reimbursementsCountAsExpense,
      }).summaryFor(budget)!;
      expect(snapshot.budgetRing.usageRatio).toBeCloseTo(summary.usageRatio);
      expect(snapshot.budgetRing.remainingLabel).toBe(
        written(summary.exceededBy || summary.remaining),
      );
      for (const { categoryId, spent, budgeted, remaining, isOver } of summary.categories) {
        expect(snapshot.budgetBreakdown.categories).toContainEqual(
          expect.objectContaining({
            name: CATEGORIES.find(({ id }) => id === categoryId)!.name,
            leftLabel: isOver ? `${written(spent - budgeted)} over` : `${written(remaining)} left`,
          }),
        );
      }
    });

    it('says what the Recurring page says', () => {
      const convertToReporting = (amount: number) => amount;
      const page = buildRecurringMonth({
        monthKey,
        monthCycle,
        weekStartsOn,
        todayKey,
        rules,
        runs: collectRecurringRuns(transactions, new Set(), convertToReporting),
        convertToReporting,
      });
      const spendingOn = page.weeks
        .flat()
        .filter(({ inMonth }) => inMonth)
        .map(({ charges }) => charges.filter(({ spend }) => spend > 0).length);
      expect(snapshot.upcomingBills.month.map(({ billCount }) => billCount)).toEqual(spendingOn);
      expect(snapshot.upcomingBills.monthTotalLabel).toBe(
        figureMoney(Math.round((page.dueSpend + page.paidSpend) * 100) / 100, DOLLARS, true),
      );
    });

    it('works out the coming days as the app will once it is opened on them', () => {
      for (const frame of snapshot.frames) {
        const later = buildMoney2TimeWidgetSnapshot({
          ...input,
          daysAhead: false,
          now: new Date(`${frame.dayKey}T12:00:00`),
        });
        const shown = { ...snapshot, ...frame };
        // Not the bills: by then the app has caught up on the rules that ran.
        expect(shown.monthlyExpenseQuickLog).toEqual(later.monthlyExpenseQuickLog);
        expect(shown.today).toEqual(later.today);
        expect(shown.weeklyExpense).toEqual(later.weeklyExpense);
        expect(shown.calendarMonth).toEqual(later.calendarMonth);
        expect(shown.topCategories).toEqual(later.topCategories);
        expect(shown.monthOverview).toEqual(later.monthOverview);
        expect(shown.savingsRate).toEqual(later.savingsRate);
        expect(shown.savingsHistory).toEqual(later.savingsHistory);
        expect(shown.moneyChick).toEqual(later.moneyChick);
        expect(shown.workDays).toEqual(later.workDays);
        expect(shown.budgetRing).toEqual(later.budgetRing);
        expect(shown.budgetBreakdown).toEqual(later.budgetBreakdown);
      }
    });
  },
);
