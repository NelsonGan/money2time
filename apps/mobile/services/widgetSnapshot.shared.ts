import { getThemeColorSwatch } from '~/constants/designSystem';
import { budgetPeriodRange } from '~/features/budget/lib/budgetPeriods';
import {
  buildSavingsIncludePredicate,
  filterModeOf,
  parseInsightsFilterModes,
  type SavingsIncludePredicate,
} from '~/features/insights/insightsFilterModes';
import type { InstalmentProgress } from '~/features/instalments/lib/instalmentPlan';
import { filterSpendingTransactions } from '~/features/reimbursements/lib/reimbursementMath';
import { I18n } from '~/lib/i18n';
import type {
  Account,
  Album,
  BudgetTemplate,
  Category,
  MonthCycleInput,
  PeriodBudget,
  RateTable,
  RecurringTransactionRule,
  ThemeMode,
  TransactionWithRelations,
  UserSettings,
  WageConfig,
} from '~/types';
import { currencySymbolForCode } from '~/utils/currency';
import {
  addFinancialMonths,
  financialMonthKeyForDate,
  financialMonthStartDate,
  monthCycleOf,
} from '~/utils/financialMonth';
import { dateFromDayKeyLocal, dayKeyFromDateLocal, dayKeyFromIsoLocal } from '~/utils/formatters';
import { addDaysToDayKey } from '~/utils/recurringRules';
import { DEFAULT_SELECTION_FILTER_MODE, type SelectionFilterMode } from '~/utils/selectionFilter';
import { toSpendingRows } from '~/utils/spending';

import {
  buildBudgetWidgetUrl,
  buildGoalWidgetUrl,
  buildHourlyValueWidgetUrl,
  buildQuickAddWidgetUrl,
  buildRecurringWidgetUrl,
  buildWidgetProUrl,
  WIDGET_DEFINITIONS,
} from './widgetRegistry';
import { type WidgetArtwork, WidgetArtworkList } from './widgets/artwork';
import {
  billSource,
  budgetSource,
  buildBudgets,
  buildGoal,
  buildPriceInHours,
  buildSavingsHistory,
  buildSavingsRate,
  buildUpcomingBills,
  buildWorkDays,
  runningBudget,
  SAVINGS_HISTORY_MONTHS,
} from './widgets/planning';
import { type WidgetPrefs, widgetPrefsOf } from './widgets/prefs';
import { sampleWidgetInput } from './widgets/sample';
import {
  buildCalendarMonth,
  buildMoneyChick,
  buildMonthOverview,
  buildToday,
  buildTopCategories,
  buildWeeklyExpense,
  type CategoryBook,
  monthChart,
  monthHeadline,
  quickCategories,
  USUAL_DAYS_BACK,
  widgetDay,
  type WidgetMonth,
  widgetMonth,
} from './widgets/spending';
import { sumWidgetRows } from './widgets/sums';

export { buildSavingsIncludePredicate, type SavingsIncludePredicate };

/**
 * Everything the home screen widgets show, worked out here because a widget
 * runs without the app: its database, its translations and its currency are
 * all out of reach. Read by plugins/widgets/ios/WidgetSnapshot.swift and
 * plugins/widgets/android/kotlin/WidgetSnapshot.kt.
 */
export type WidgetSections = ReturnType<ReturnType<typeof widgetSections>>;

export interface Money2TimeWidgetSnapshot extends WidgetSections {
  schemaVersion: 3;
  generatedAt: string;
  isPro: boolean;
  locale: string;
  currencySymbol: string;
  /** The day the sections below stand on. */
  dayKey: string;
  /** The widgets' color, for the light and dark ones. */
  accentLight: string;
  accentDark: string;
  /** Which of the two they are: `system` follows the phone. */
  theme: ThemeMode;
  /** For Live Earnings, whose amounts do not come from here. The others' are dots already. */
  hideAmounts: boolean;
  /** The words a widget draws itself: its buttons, and its locked state. */
  strings: ReturnType<typeof widgetStrings>;
  proUnlockUrlByWidgetId: Record<string, string>;
  /**
   * The coming days, each with only the sections that change by then if nothing
   * more is logged. Without them "Today" would keep yesterday's spending, and a
   * new month last month's, until the app was next opened. Empty while the app
   * is open: they are worked out as it is left.
   */
  frames: ({ dayKey: string } & Partial<WidgetSections>)[];
  /** The pictures it names. Written as files, not sent with it. */
  artwork: WidgetArtwork[];
}

function widgetStrings() {
  return {
    income: I18n.t('news.showcase.income'),
    expense: I18n.t('news.showcase.expense'),
    type: I18n.t('widgets.way_type'),
    scan: I18n.t('widgets.way_scan'),
    speak: I18n.t('widgets.way_speak'),
    split: I18n.t('add_action.tab_split'),
    unlock: I18n.t('widgets.unlock_pro'),
    open: I18n.t('widgets.open_app'),
  };
}

/**
 * Reads the two savings category lists, and the mode each is read through, out
 * of `settings.insightsPrefsJson`. A list whose row was never flipped excludes.
 */
export function parseSavingsExclusions(insightsPrefsJson: string | null | undefined): {
  income: string[];
  expense: string[];
  incomeMode: SelectionFilterMode;
  expenseMode: SelectionFilterMode;
} {
  const none = {
    income: [],
    expense: [],
    incomeMode: DEFAULT_SELECTION_FILTER_MODE,
    expenseMode: DEFAULT_SELECTION_FILTER_MODE,
  };
  if (!insightsPrefsJson) return none;
  try {
    const parsed = JSON.parse(insightsPrefsJson) as Record<string, unknown>;
    const toList = (value: unknown) =>
      Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
    const modes = parseInsightsFilterModes(parsed.insightsFilterModes) ?? {};
    return {
      income: toList(parsed.excludedSavingsIncomeCategoryIds),
      expense: toList(parsed.excludedSavingsExpenseCategoryIds),
      incomeMode: filterModeOf(modes, 'savingsIncomeCategories'),
      expenseMode: filterModeOf(modes, 'savingsExpenseCategories'),
    };
  } catch {
    return none;
  }
}

/**
 * The live transactions a widget can show. Every builder reads a window that ends
 * today: the last seven days, a usual day's two months, the savings history's
 * six months, or the period of the budget running on one of the days. So the
 * rows before the earliest of those starts are dropped here, once, instead of
 * walking years of history. A row whose date cannot be read is kept, for the
 * builders to judge as they always have.
 */
function rowsInWidgetWindow(
  transactions: TransactionWithRelations[],
  periodBudgets: PeriodBudget[],
  prefs: WidgetPrefs,
  monthCycle: MonthCycleInput,
  [todayKey, ...comingDays]: WidgetDays,
): TransactionWithRelations[] {
  const monthKey = financialMonthKeyForDate(dateFromDayKeyLocal(todayKey), monthCycle);
  const oldestMonth = addFinancialMonths(
    financialMonthStartDate(monthKey, monthCycle),
    1 - SAVINGS_HISTORY_MONTHS,
    monthCycle,
  );
  const starts = [addDaysToDayKey(todayKey, -USUAL_DAYS_BACK), dayKeyFromDateLocal(oldestMonth)];
  for (const dayKey of [todayKey, ...comingDays]) {
    const budget = runningBudget(periodBudgets, { dayKey, monthCycle, prefs });
    if (budget) starts.push(budgetPeriodRange(budget.period, budget.periodKey, monthCycle).start);
  }
  const firstDayKey = starts.reduce((earliest, key) => (key < earliest ? key : earliest));
  return transactions.filter((transaction) => {
    if (transaction.deletedAt) return false;
    const key = dayKeyFromIsoLocal(transaction.date);
    return key.length < firstDayKey.length || key >= firstDayKey;
  });
}

export interface WidgetSnapshotInput {
  transactions: TransactionWithRelations[];
  settings: UserSettings;
  isPro: boolean;
  getTrueHourlyRateForDate: (dateIso: string) => number;
  /** This month's wage, for how many days of work the month holds. */
  wage?: WageConfig | null;
  /** Names and icons, and each transaction's root category for the savings filter. */
  categories?: (Pick<Category, 'id' | 'parentId' | 'name' | 'icon'> &
    Partial<Pick<Category, 'type'>>)[];
  albums?: Pick<Album, 'id' | 'name' | 'icon'>[];
  /** Frozen week, month and year budgets; the budget widgets read the running one. */
  periodBudgets?: PeriodBudget[];
  /** What the app makes the next period's budget from. */
  budgetTemplates?: BudgetTemplate[];
  recurringRules?: RecurringTransactionRule[];
  instalmentPlans?: InstalmentProgress[];
  /** Every account, in the user's order; the Goal widget reads the goals among them. */
  accounts?: Account[];
  accountBalances?: { accountId: string; balance: number }[];
  /** Insights "Savings rate" category picks; applied to the savings widgets. */
  excludedSavingsIncomeCategoryIds?: string[];
  excludedSavingsExpenseCategoryIds?: string[];
  /** How each of those lists is read (the Savings rate row's Exclude | Include). */
  savingsIncomeMode?: SelectionFilterMode;
  savingsExpenseMode?: SelectionFilterMode;
  /** The latest rates, for a budget or a bill in another currency. */
  rateTable?: RateTable | null;
  /** The album each entry is in: its spending counts under the album, on no category. */
  albumIdByTransaction?: ReadonlyMap<string, string>;
  /** False leaves out the coming days (`frames`), which are most of the work. */
  daysAhead?: boolean;
  now?: Date;
}

/** Today, then the days worked out ahead. */
type WidgetDays = [todayKey: string, ...comingDays: string[]];

/** Builds the sections for each of the days from one reading of the data. */
function widgetSections(
  {
    transactions,
    settings,
    getTrueHourlyRateForDate,
    wage = null,
    categories = [],
    albums = [],
    periodBudgets = [],
    budgetTemplates = [],
    recurringRules = [],
    instalmentPlans = [],
    accounts = [],
    accountBalances = [],
    excludedSavingsIncomeCategoryIds = [],
    excludedSavingsExpenseCategoryIds = [],
    savingsIncomeMode = DEFAULT_SELECTION_FILTER_MODE,
    savingsExpenseMode = DEFAULT_SELECTION_FILTER_MODE,
    rateTable = null,
    albumIdByTransaction,
  }: WidgetSnapshotInput,
  days: WidgetDays,
  artwork: WidgetArtworkList,
) {
  const [todayKey] = days;
  const prefs = widgetPrefsOf(settings);
  const monthCycle = monthCycleOf(settings);
  const recent = rowsInWidgetWindow(transactions, periodBudgets, prefs, monthCycle, days);
  // Every widget is a spending readout, so the reimbursement rows come out here
  // once rather than in each builder.
  const rows = toSpendingRows(
    filterSpendingTransactions(recent, settings.reimbursementsCountAsExpense),
  );
  const sums = sumWidgetRows({
    rows,
    monthCycle,
    categories,
    includeInSavings: buildSavingsIncludePredicate(
      categories,
      excludedSavingsIncomeCategoryIds,
      excludedSavingsExpenseCategoryIds,
      savingsIncomeMode,
      savingsExpenseMode,
    ),
    albumIdByTransaction,
    usedSince: addDaysToDayKey(todayKey, -USUAL_DAYS_BACK),
  });
  const book: CategoryBook = { categories, albums, artwork };
  const budgets = budgetSource({
    periodBudgets,
    templates: budgetTemplates,
    transactions: rows,
    categories,
    clock: { monthCycle, weekStartsOn: settings.weekStartsOn ?? 1 },
    rateTable,
    albumIdByTransaction,
    todayKey,
  });
  const bills = billSource(
    recurringRules,
    instalmentPlans,
    recent,
    settings.currencyCode,
    rateTable,
    todayKey,
  );
  const balances = new Map(accountBalances.map(({ accountId, balance }) => [accountId, balance]));
  const incomeUrl = buildQuickAddWidgetUrl('income');
  const expenseUrl = buildQuickAddWidgetUrl('expense');
  const hourlyUrl = buildHourlyValueWidgetUrl();
  const quickAddCategories = quickCategories(
    sums.categoryUses,
    book,
    (categoryId) => buildQuickAddWidgetUrl('expense', categoryId),
    prefs.categoryIds,
  );
  const goal = buildGoal(
    accounts,
    prefs.goalId,
    // Balances lag one refresh right after a goal is made; its starting balance
    // is the right value until they catch up.
    (account) => balances.get(account.id) ?? account.startingBalance,
    book,
    {
      moneyOf: (currency) => ({
        symbol:
          currency === settings.currencyCode
            ? settings.currencySymbol
            : currencySymbolForCode(currency),
        isHidden: prefs.hideAmounts,
      }),
      urlOf: buildGoalWidgetUrl,
    },
  );

  // Sections that stay the same all month are built once for it.
  const buildMonth = (month: WidgetMonth) => ({
    calendarMonth: buildCalendarMonth(month),
    topCategories: buildTopCategories(month, book),
    savingsRate: buildSavingsRate(month),
    savingsHistory: buildSavingsHistory(month),
    priceInHours: buildPriceInHours(month, hourlyUrl),
    workDays: buildWorkDays(month, wage, hourlyUrl),
  });
  const months = new Map<string, { month: WidgetMonth; sections: ReturnType<typeof buildMonth> }>();
  const monthOf = (dayKey: string) => {
    const monthKey = financialMonthKeyForDate(dateFromDayKeyLocal(dayKey), monthCycle);
    let built = months.get(monthKey);
    if (!built) {
      // A date squarely inside the financial month, so the wage lookup resolves
      // to this cycle's rate (never the previous one for an early day).
      const start = dayKeyFromDateLocal(financialMonthStartDate(monthKey, monthCycle));
      const hourlyRate = getTrueHourlyRateForDate(`${start}T12:00:00`);
      const month = widgetMonth(monthKey, sums, settings, prefs, monthCycle, hourlyRate);
      built = { month, sections: buildMonth(month) };
      months.set(monthKey, built);
    }
    return built;
  };

  return (dayKey: string) => {
    const { month, sections } = monthOf(dayKey);
    const day = widgetDay(dayKey, month);
    const entry = { ...monthHeadline(day), incomeUrl, expenseUrl };
    return {
      ...sections,
      monthlyExpenseQuickLog: { ...entry, ...monthChart(day) },
      quickAddSmall: { ...entry, categories: quickAddCategories },
      today: buildToday(day),
      weeklyExpense: buildWeeklyExpense(day),
      monthOverview: buildMonthOverview(day),
      moneyChick: buildMoneyChick(day),
      upcomingBills: buildUpcomingBills(day, bills, book, buildRecurringWidgetUrl()),
      ...buildBudgets(day, budgets, book, buildBudgetWidgetUrl()),
      goal,
    };
  };
}

const DAYS_WORKED_OUT_AHEAD = 7;

/** A week of days, then the first of the next month. */
function daysWorkedOutAhead(todayKey: string, monthCycle: MonthCycleInput): string[] {
  const days = Array.from({ length: DAYS_WORKED_OUT_AHEAD }, (_, index) =>
    addDaysToDayKey(todayKey, index + 1),
  );
  const nextMonth = dayKeyFromDateLocal(
    addFinancialMonths(dateFromDayKeyLocal(todayKey), 1, monthCycle),
  );
  return days.includes(nextMonth) ? days : [...days, nextMonth];
}

export function buildMoney2TimeWidgetSnapshot(
  input: WidgetSnapshotInput,
): Money2TimeWidgetSnapshot {
  const { settings, isPro, daysAhead = true, now = new Date() } = input;
  const todayKey = dayKeyFromDateLocal(now);
  const comingDays = daysAhead ? daysWorkedOutAhead(todayKey, monthCycleOf(settings)) : [];
  const artwork = new WidgetArtworkList();
  const sectionsOn = widgetSections(input, [todayKey, ...comingDays], artwork);
  const today = sectionsOn(todayKey);
  // Written out once each, for all the days to be compared with.
  const written = new Map<string, string>();
  const isAsToday = (key: string, section: unknown) => {
    const current = today[key as keyof WidgetSections];
    if (section === current) return true;
    if (!written.has(key)) written.set(key, JSON.stringify(current));
    return JSON.stringify(section) === written.get(key);
  };
  const frames = comingDays.map((dayKey) => {
    const changed = Object.entries(sectionsOn(dayKey)).filter(
      ([key, section]) => !isAsToday(key, section),
    );
    return { dayKey, ...(Object.fromEntries(changed) as Partial<WidgetSections>) };
  });

  const { theme, color, hideAmounts } = widgetPrefsOf(settings);
  const accent = color ?? settings.themeColor;
  return {
    schemaVersion: 3,
    generatedAt: new Date().toISOString(),
    isPro,
    locale: settings.locale,
    currencySymbol: settings.currencySymbol,
    dayKey: todayKey,
    accentLight: getThemeColorSwatch(accent, 'light'),
    accentDark: getThemeColorSwatch(accent, 'dark'),
    theme,
    hideAmounts,
    strings: widgetStrings(),
    ...today,
    frames,
    proUnlockUrlByWidgetId: Object.fromEntries(
      WIDGET_DEFINITIONS.filter(({ access }) => access === 'pro').map(({ id }) => [
        id,
        buildWidgetProUrl(id),
      ]),
    ),
    artwork: artwork.all(),
  };
}

/** The made-up month the widget gallery shows, in the user's language and currency. */
export function buildSampleWidgetSnapshot(
  settings: UserSettings,
  now?: Date,
): Money2TimeWidgetSnapshot {
  return buildMoney2TimeWidgetSnapshot({ ...sampleWidgetInput(settings, now), daysAhead: false });
}
