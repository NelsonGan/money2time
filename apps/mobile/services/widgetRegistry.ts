/**
 * Every home screen widget, on both platforms, in the order the gallery lists
 * them. The native half keeps its own list with these ids, and which are behind
 * Pro: `SnapshotWidget` in plugins/widgets/ios/Money2TimeWidget.swift and
 * `WidgetKind` in plugins/widgets/android/kotlin/WidgetKinds.kt.
 */
export const WIDGET_DEFINITIONS: readonly { id: string; access: 'free' | 'pro' }[] = [
  { id: 'monthly_expense_quick_log', access: 'free' },
  { id: 'quick_add_small', access: 'free' },
  { id: 'today', access: 'pro' },
  { id: 'ways_to_add', access: 'pro' },
  { id: 'price_in_hours', access: 'pro' },
  { id: 'month_overview', access: 'pro' },
  { id: 'upcoming_bills', access: 'pro' },
  { id: 'top_categories', access: 'pro' },
  { id: 'weekly_expense', access: 'pro' },
  { id: 'calendar_month', access: 'pro' },
  { id: 'goal', access: 'pro' },
  { id: 'work_days', access: 'pro' },
  { id: 'money_chick', access: 'pro' },
  { id: 'savings_rate', access: 'pro' },
  { id: 'savings_history', access: 'pro' },
  { id: 'budget_ring', access: 'pro' },
  { id: 'budget_breakdown', access: 'pro' },
];

/** What the paywall's comparison says: how many widgets each plan has. */
export const FREE_WIDGET_COUNT = WIDGET_DEFINITIONS.filter(
  ({ access }) => access === 'free',
).length;
export const WIDGET_COUNT = WIDGET_DEFINITIONS.length;
