export type WidgetAccess = 'free' | 'pro';

export const WIDGET_DEEP_LINK_SCHEME = 'money2time';

/**
 * Every home screen widget, on both platforms. The native half keeps its own
 * list, with these ids for the paywall links: `SnapshotWidget` in
 * plugins/widgets/ios/Money2TimeWidget.swift and `WidgetKind` in
 * plugins/widgets/android/kotlin/WidgetKinds.kt.
 */
export const WIDGET_IDS = {
  monthlyExpenseQuickLog: 'monthly_expense_quick_log',
  quickAddSmall: 'quick_add_small',
  today: 'today',
  waysToAdd: 'ways_to_add',
  priceInHours: 'price_in_hours',
  monthOverview: 'month_overview',
  upcomingBills: 'upcoming_bills',
  topCategories: 'top_categories',
  weeklyExpense: 'weekly_expense',
  calendarMonth: 'calendar_month',
  goal: 'goal',
  workDays: 'work_days',
  moneyChick: 'money_chick',
  savingsRate: 'savings_rate',
  savingsHistory: 'savings_history',
  budgetRing: 'budget_ring',
  budgetBreakdown: 'budget_breakdown',
} as const;

export type WidgetId = (typeof WIDGET_IDS)[keyof typeof WIDGET_IDS];

export interface WidgetDefinition {
  id: WidgetId;
  access: WidgetAccess;
}

/** In the order the widget gallery lists them. */
export const WIDGET_DEFINITIONS: WidgetDefinition[] = [
  { id: WIDGET_IDS.monthlyExpenseQuickLog, access: 'free' },
  { id: WIDGET_IDS.quickAddSmall, access: 'free' },
  { id: WIDGET_IDS.today, access: 'free' },
  { id: WIDGET_IDS.waysToAdd, access: 'free' },
  { id: WIDGET_IDS.priceInHours, access: 'free' },
  { id: WIDGET_IDS.monthOverview, access: 'pro' },
  { id: WIDGET_IDS.upcomingBills, access: 'pro' },
  { id: WIDGET_IDS.topCategories, access: 'pro' },
  { id: WIDGET_IDS.weeklyExpense, access: 'pro' },
  { id: WIDGET_IDS.calendarMonth, access: 'pro' },
  { id: WIDGET_IDS.goal, access: 'pro' },
  { id: WIDGET_IDS.workDays, access: 'pro' },
  { id: WIDGET_IDS.moneyChick, access: 'pro' },
  { id: WIDGET_IDS.savingsRate, access: 'pro' },
  { id: WIDGET_IDS.savingsHistory, access: 'pro' },
  { id: WIDGET_IDS.budgetRing, access: 'pro' },
  { id: WIDGET_IDS.budgetBreakdown, access: 'pro' },
];

/** What the paywall's comparison says: how many widgets each plan has. */
export const FREE_WIDGET_COUNT = WIDGET_DEFINITIONS.filter(
  ({ access }) => access === 'free',
).length;
export const WIDGET_COUNT = WIDGET_DEFINITIONS.length;

/** Opens a new entry, with a category already chosen when one is given. */
export function buildQuickAddWidgetUrl(type: 'income' | 'expense', categoryId?: string) {
  const category = categoryId ? `&category=${encodeURIComponent(categoryId)}` : '';
  return `${WIDGET_DEEP_LINK_SCHEME}://quick-add?type=${type}${category}`;
}

export function buildWidgetProUrl(widgetId: WidgetId) {
  return `${WIDGET_DEEP_LINK_SCHEME}://pro?source=widget_${widgetId}`;
}

export function buildBudgetWidgetUrl() {
  return `${WIDGET_DEEP_LINK_SCHEME}://budget`;
}

export function buildRecurringWidgetUrl() {
  return `${WIDGET_DEEP_LINK_SCHEME}://recurring`;
}

/** The goal's own page, or the list of goals without one. */
export function buildGoalWidgetUrl(goalId?: string) {
  const id = goalId ? `?id=${encodeURIComponent(goalId)}` : '';
  return `${WIDGET_DEEP_LINK_SCHEME}://goals${id}`;
}

export function buildHourlyValueWidgetUrl() {
  return `${WIDGET_DEEP_LINK_SCHEME}://hourly-value`;
}
