type Translations = Record<string, string>;

const translations: Translations = {
  'common.today': 'Today',
  'common.yesterday': 'Yesterday',
  'common.hour_unit': 'h',
  'common.minute_unit': 'm',
  'common.day_unit': 'd',
  'common.year_unit': 'y',
  'errors.generic_operation_failed': 'Operation failed',
  'errors.recurring_fallback_name': 'Recurring rule',
  'widgets.saved': 'Saved',
  'widgets.overspent': 'Overspent',
  'widgets.spent': 'Spent',
  'widgets.of_income_saved': 'of income saved',
  'widgets.add_income_hint': 'Add income to see your rate',
  'widgets.set_hourly_value': 'Set hourly value in app',
  'widgets.of_work': '{hours} of work',
  'widgets.of_work_kept': '≈ {hours} of work kept',
  'widgets.of_work_behind': '≈ {hours} of work behind',
  'widgets.a_day': '{amount} a day',
  'widgets.usual_day': 'Usual day {amount}',
  'widgets.less_than': '{amount} less than {month}',
  'widgets.more_than': '{amount} more than {month}',
  'widgets.same_as': 'Same as {month}',
  'widgets.versus': 'vs {month}',
  'widgets.less': '{amount} less',
  'widgets.more': '{amount} more',
  'widgets.about_same': 'About the same',
  'widgets.nothing_yet': 'Nothing yet',
  'widgets.per_day': 'A day',
  'widgets.saved_this_month': 'Saved this month',
  'widgets.spent_this_month': 'Spent this month',
  'widgets.saved_in_months': 'Saved in {count} months',
  'widgets.on_average': '{rate} on average',
  'widgets.budget_left_for_one': 'left for {count} day',
  'widgets.budget_left_for_other': 'left for {count} days',
  'widgets.budget_over_line': '{amount} over',
  'widgets.bills_week_one': '{count} bill in 7 days',
  'widgets.bills_week_other': '{count} bills in 7 days',
  'widgets.bills_week_none': 'No bills in 7 days',
  'widgets.bills_setup': 'Add a recurring bill',
  'widgets.goal_to_go': '{amount} to go',
  'widgets.goal_reached': 'Reached',
  'widgets.goal_setup': 'Set a savings goal',
  'widgets.work_days_one': '{days} work day',
  'widgets.work_days_other': '{days} work days',
  'widgets.work_days_basis': '{amount}, at {hours} a day',
  'widgets.way_type': 'Type',
  'widgets.way_scan': 'Scan',
  'widgets.way_speak': 'Speak',
  'widgets.unlock_pro': 'Unlock Pro',
  'widgets.open_app': 'Open Money2Time',
  'widgets.budget_left': '{amount} left',
  'widgets.budget_left_of': 'left of {total}',
  'widgets.budget_over': 'over budget',
  'widgets.budget_setup': 'Set a monthly budget',
  'widgets.live.of_total': 'of {total}',
  'widgets.live.wage_action': 'Set my hourly value',
  'news.showcase.past_7_days': 'Past 7 days',
  'news.showcase.income': 'Income',
  'news.showcase.expense': 'Expense',
  'news.showcase.goal_trip': 'Japan trip',
  'recurring.due_tomorrow': 'Tomorrow',
  'onboarding.welcome.rate_key': '1 hour = {rate}',
  'add_action.tab_split': 'Split',
  'common.other': 'Other',
  'albums.categories.food': 'Food',
  'albums.categories.transport': 'Transport',
  'albums.categories.groceries': 'Groceries',
  'albums.categories.shopping': 'Shopping',
  'albums.categories.healthcare': 'Healthcare',
  'category_icon.group_leisure': 'Leisure',
  'locations.category_coffee': 'Coffee',
  'notifications.review.every_month_on': 'Day {day} of every month',
  'notifications.review.day_of_month_short': 'Day {day}',
  'review.range': '{start} to {end}',
  'review.range_short': '{start} – {end}',
  'review.in_progress': 'In progress, ends {date}',
  'widgets.budget_days_left_one': '{count} day left',
  'widgets.budget_days_left_other': '{count} days left',
  'budget.week_range': '{start} – {end}',
};

export const I18n = {
  locale: 'en',
  defaultLocale: 'en',
  t(key: string, options?: Record<string, unknown>): string {
    const template = translations[key];
    if (!template) return key;
    if (!options) return template;
    return Object.entries(options).reduce(
      (acc, [name, value]) => acc.replace(new RegExp(`\\{${name}\\}`, 'g'), String(value)),
      template,
    );
  },
};

export const SUPPORTED_LOCALES = [
  'da',
  'de',
  'en',
  'es',
  'fil',
  'fr',
  'hi',
  'id',
  'it',
  'ja',
  'ko',
  'ms',
  'nb',
  'nl',
  'pl',
  'pt',
  'ru',
  'sv',
  'th',
  'tr',
  'uk',
  'vi',
  'zh',
  'zh-Hant',
];
export const LOCALE_LABELS: Record<string, string> = {
  da: 'Dansk',
  de: 'Deutsch',
  en: 'English',
  es: 'Español',
  fil: 'Filipino',
  fr: 'Français',
  hi: 'हिन्दी',
  id: 'Bahasa Indonesia',
  it: 'Italiano',
  ja: '日本語',
  ko: '한국어',
  ms: 'Bahasa Melayu',
  nb: 'Norsk',
  nl: 'Nederlands',
  pl: 'Polski',
  pt: 'Português',
  ru: 'Русский',
  sv: 'Svenska',
  th: 'ภาษาไทย',
  tr: 'Türkçe',
  uk: 'Українська',
  vi: 'Tiếng Việt',
  zh: '简体中文',
  'zh-Hant': '繁體中文',
};
export function getDeviceLocale() {
  return 'en';
}
export function getLocaleLabel(locale: string) {
  return LOCALE_LABELS[locale] ?? locale;
}
export function setAppLocale(locale: string) {
  I18n.locale = locale;
}
export function orderedLocales(currentLocale: string): string[] {
  const pinned: string[] = [];
  if (SUPPORTED_LOCALES.includes(currentLocale)) {
    pinned.push(currentLocale);
  }
  if (currentLocale !== 'en') {
    pinned.push('en');
  }
  return [...pinned, ...SUPPORTED_LOCALES.filter((locale) => !pinned.includes(locale))];
}
