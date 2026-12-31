import type { MoneyPage } from '~/features/money/lib/moneyPages';
import type { OpenableSettingsScreen } from '~/services/settingsNavigation';
import { foldText } from '~/utils/foldText';
import { UNSPACED_SCRIPT } from '~/utils/singleWord';

import { settingsSearchAliases } from './settingsSearchAliases';

/** A tile on the settings home, or a row or button around them: what the search calls a page. */
export type SettingsPageId =
  | 'display'
  | 'hourlyValue'
  | 'notifications'
  | 'quickEntry'
  | 'automation'
  | 'appLock'
  | 'widgets'
  | MoneyPage
  /** The settings of the money pages. */
  | 'money'
  | 'categories'
  | 'tags'
  | 'exchangeRates'
  | 'albums'
  | 'groups'
  | 'map'
  | 'receipts'
  | 'settleUp'
  | 'reimbursements'
  | 'cloudSync'
  | 'statementImport'
  | 'dataManagement'
  | 'webDashboard'
  | 'mcp'
  | 'tutorials'
  | 'pro'
  | 'replay'
  | 'news'
  | 'rate'
  | 'contact'
  | 'ledger'
  | 'account'
  | 'profile'
  | 'photo'
  | 'shareEarn'
  | 'version';

/** What decides whether a setting's row is on its page. */
interface SettingConditions {
  ios: boolean;
  /** More than one currency to choose from. */
  currencies: boolean;
  /** The same for Quick Entry, which counts only everyday accounts. */
  entryCurrencies: boolean;
  /** A shared ledger, whose rows name people. */
  people: boolean;
  /** A group, whose activity can be notified about. */
  groups: boolean;
  /** Speech recognition. */
  voice: boolean;
  /** An hourly value, for the widgets that show hours. */
  hourlyValue: boolean;
  /** Pro as well, for the one that lists prices. */
  prices: boolean;
  /** More than one goal, or budget, for its widget to show. */
  goals: boolean;
  budgets: boolean;
}

interface IndexedSetting {
  page: SettingsPageId;
  /** Its row's label, which is also how the page finds the row to show. */
  label: string;
  /** The screen it is on; left out, its page's tile is opened as if tapped. */
  screen?: OpenableSettingsScreen;
  /** More copy that finds it: its choices, and what sits under it. */
  words?: readonly string[];
  when?: keyof SettingConditions;
  /** Cannot be undone, so it is only found by its name or an alias, never by a guess. */
  explicit?: boolean;
}

const themeColors = [
  'sage',
  'ocean',
  'terracotta',
  'slate',
  'amber',
  'indigo',
  'emerald',
  'rosewood',
].map((color) => `settings.theme_color_${color}`);
const themes = ['settings.theme_dark', 'settings.theme_light', 'settings.theme_system'];
const homeCards = ['nav.income', 'nav.expense', 'nav.balance'];

const display = (
  label: string,
  words?: readonly string[],
  when?: keyof SettingConditions,
): IndexedSetting => ({ page: 'display', screen: 'DisplaySettings', label, words, when });
const widget = (
  label: string,
  words?: readonly string[],
  when?: keyof SettingConditions,
): IndexedSetting => ({ page: 'widgets', screen: 'Widgets', label, words, when });
const notification = (key: string, when?: keyof SettingConditions): IndexedSetting => ({
  when,
  page: 'notifications',
  screen: 'Notifications',
  label: `notifications.${key}.label`,
  words: [`notifications.${key}.description`],
});
const data = (label: string): IndexedSetting => ({
  page: 'dataManagement',
  screen: 'DataManagement',
  label,
});

/** Every single setting the search finds, by the i18n keys of its copy. Add a new row here too. */
export const INDEXED_SETTINGS: readonly IndexedSetting[] = [
  display('settings.theme', themes),
  display('settings.theme_color', themeColors),
  display('settings.icon_style', ['settings.icon_style_clay', 'settings.icon_style_flat']),
  display('app_icon.title'),
  display('settings.bottom_bar.title'),
  display('settings.language'),
  display('settings.display_currency', ['settings.display_currency_help'], 'currencies'),
  display('settings.first_day_of_week', [
    'settings.first_day_monday',
    'settings.first_day_sunday',
    'settings.first_day_saturday',
  ]),
  display('settings.first_day_of_month', ['settings.month_cycle.title']),
  display('settings.home_summary_left', homeCards),
  display('settings.home_summary_right', homeCards),
  display('settings.show_transaction_account'),
  display('settings.show_transaction_time'),
  display('settings.show_transaction_details'),
  display('settings.show_transaction_person', undefined, 'people'),
  display('settings.haptics', ['settings.haptics_subtitle']),
  display('locations.settings_title', ['locations.settings_subtitle', 'locations.auto_tag']),
  { page: 'version', screen: 'Version', label: 'settings.user_id' },
  {
    page: 'hourlyValue',
    screen: 'HourlyValueSettings',
    label: 'settings.workday_display',
    words: ['settings.time_display', 'settings.working_hours_per_day'],
  },
  notification('daily_checkin'),
  notification('recurring'),
  notification('bill_due'),
  notification('group_activity', 'groups'),
  notification('weekly_review'),
  notification('monthly_review'),
  {
    page: 'quickEntry',
    screen: 'QuickEntrySettings',
    label: 'settings.quick_entry.add_button.sheet_label',
    words: [
      'settings.quick_entry.add_button.section_title',
      'settings.quick_entry.add_button.tap_label',
      'settings.quick_entry.add_button.hold_label',
    ],
  },
  {
    page: 'quickEntry',
    screen: 'QuickEntrySettings',
    label: 'settings.quick_entry.default_account_label',
  },
  {
    page: 'quickEntry',
    screen: 'QuickEntrySettings',
    label: 'settings.quick_entry.default_currency_label',
    when: 'entryCurrencies',
  },
  {
    page: 'quickEntry',
    screen: 'QuickEntrySettings',
    label: 'settings.quick_entry.voice.skip_confirmation_label',
    words: ['settings.quick_entry.voice.section_title'],
    when: 'voice',
  },
  {
    page: 'automation',
    screen: 'AutoLogSettings',
    label: 'settings.auto_log.auto_categorize_label',
    when: 'ios',
  },
  {
    page: 'automation',
    screen: 'AutoLogSettings',
    label: 'settings.auto_log.save_screenshot_label',
  },
  {
    page: 'appLock',
    label: 'settings.app_lock.toggle_label',
    words: ['settings.app_lock.delay_section'],
  },
  widget('settings.theme', themes),
  widget('settings.theme_color', themeColors),
  widget('widgets.hide_amounts'),
  widget('widgets.hours_of_work', undefined, 'hourlyValue'),
  widget('widgets.quick_add', ['categories.title']),
  widget('widgets.price_in_hours', undefined, 'prices'),
  widget('widgets.goal', undefined, 'goals'),
  widget(
    'widgets.budget',
    ['budget.period_month', 'budget.period_week', 'budget.period_year'],
    'budgets',
  ),
  widget('widgets.live.title', ['widgets.live.subtitle'], 'ios'),
  { page: 'money', label: 'settings.stay_on_last_page' },
  { page: 'money', label: 'accounts.groups_title' },
  { page: 'money', label: 'investments.show_in_accounts' },
  { page: 'money', label: 'investments.include_in_net_assets' },
  {
    page: 'money',
    label: 'items.sort_label',
    words: ['items.title', 'items.purchase_date_label', 'items.sort_custom'],
  },
  { page: 'money', label: 'budget.templates_title' },
  { page: 'money', label: 'recurring.highlight_label' },
  {
    page: 'money',
    label: 'recurring.calendar_design',
    words: [
      'recurring.design_poster',
      'recurring.design_kuda',
      'recurring.design_journal',
      'recurring.design_graph',
      'recurring.design_midnight',
    ],
  },
  {
    page: 'exchangeRates',
    screen: 'ExchangeRates',
    label: 'exchange_rates.main_currency',
    words: ['exchange_rates.subcurrencies_title'],
  },
  { page: 'receipts', screen: 'ReceiptSettings', label: 'receipts.save_scanned_label' },
  {
    page: 'reimbursements',
    screen: 'ReimbursementSettings',
    label: 'reimbursements.count_as_expense_label',
  },
  {
    page: 'dataManagement',
    screen: 'AutoBackupSettings',
    label: 'auto_backup.entry_title',
    words: ['auto_backup.destination_label'],
  },
  data('data_management.export_title'),
  data('data_management.export_excel_title'),
  data('data_management.import_title'),
  data('data_management.import_money_manager_title'),
  { ...data('settings.reset_data_title'), explicit: true },
];

/** What the search calls each money page: in full, where its tab is shortened. */
export const MONEY_SEARCH_LABEL_KEYS: Record<MoneyPage, string> = {
  accounts: 'settings.accounts',
  investments: 'assets.tab_investments',
  goals: 'assets.tab_goals',
  items: 'items.title',
  budget: 'budget.title',
  recurring: 'settings.recurring',
  instalments: 'instalments.title',
  taxRelief: 'tax_relief.tile_label',
};

/** What a page is called elsewhere in the app, by i18n key. */
const PAGE_NAMES: Partial<Record<SettingsPageId, readonly string[]>> = {
  automation: ['payment_alerts.search_name', 'payment_alerts.title'],
  // Its tab has a shorter name, another word in some languages.
  recurring: ['nav.tab_recurring'],
};

export interface SettingsSearchEntry {
  id: string;
  label: string;
  page: SettingsPageId;
  /** Where it is: its page, or the section of a page. */
  path: string;
  screen?: OpenableSettingsScreen;
  /** Its choices and what sits under it. */
  words: string;
  /** Other names people give it. */
  aliases: readonly string[];
  explicit?: boolean;
}

/** The pages on the settings home, and the settings on them that this device and data have. */
export function settingsSearchEntries(
  pages: readonly { id: SettingsPageId; label: string; section: string }[],
  conditions: SettingConditions,
  t: (key: string) => string,
  locale: string,
): SettingsSearchEntry[] {
  const labels = new Map(pages.map(({ id, label }) => [id, label]));
  return [
    ...pages.map(({ id, label, section }) => ({
      id,
      label,
      page: id,
      path: section,
      words: '',
      aliases: [...(PAGE_NAMES[id] ?? []).map(t), ...settingsSearchAliases(id, locale)],
    })),
    ...INDEXED_SETTINGS.flatMap(({ page, label, screen, words = [], when, explicit }) => {
      const pageLabel = labels.get(page);
      if (pageLabel === undefined || (when && !conditions[when])) return [];
      return [
        {
          id: label,
          label: t(label),
          page,
          path: pageLabel,
          screen,
          words: words.map(t).join(' '),
          aliases: settingsSearchAliases(label, locale),
          explicit,
        },
      ];
    }),
  ];
}

const startsAWord = (text: string, word: string) =>
  UNSPACED_SCRIPT.test(word) ? text.includes(word) : ` ${text}`.includes(` ${word}`);

const unspace = (text: string) => text.replaceAll(' ', '');

/** An entry with its texts folded once, not on every try. */
interface Target {
  entry: SettingsSearchEntry;
  index: number;
  label: string;
  aliases: string[];
  /** Everything it can be found by. */
  all: string;
}

/** How well `typed` names the target, lower is better; null when a word is not in it. */
function rankOf({ entry, label, aliases, all }: Target, typed: string): number | null {
  const compact = unspace(typed);
  if (label === typed || unspace(label) === compact) return 0;
  if (aliases.some((alias) => alias === typed || unspace(alias) === compact)) return 1;
  if (label.startsWith(typed)) return 2;
  if (!entry.explicit && startsAWord(label, typed)) return 3;
  if (aliases.some((alias) => alias.startsWith(typed) || unspace(alias).startsWith(compact))) {
    return 4;
  }
  if (entry.explicit) return null;
  const words = typed.split(' ');
  if (words.every((word) => startsAWord(label, word))) return 5;
  if (words.every((word) => startsAWord(all, word))) return 6;
  // The middle of a word says little until there is some of it.
  if (words.every((word) => word.length > 2 && label.includes(word))) return 7;
  return null;
}

function ranked(targets: readonly Target[], rank: (target: Target) => number | null) {
  return targets
    .flatMap((target) => {
      const value = rank(target);
      return value === null ? [] : [{ target, value }];
    })
    .sort((a, b) => a.value - b.value || a.target.index - b.target.index)
    .map(({ target }) => target.entry);
}

/** English words that say nothing about which setting is meant. */
const FILLER = new Set(
  'a an and are can change disable do does enable find for get how i in is it make me my of off on or set setting settings show the this to turn use want what where why with you your'.split(
    ' ',
  ),
);

/** Whether two words are one slip apart (a letter wrong, missing, extra or swapped), two when long. */
function isSlip(typed: string, word: string): boolean {
  const allowed = typed.length > 7 ? 2 : 1;
  if (Math.abs(typed.length - word.length) > allowed) return false;
  let before: number[] = [];
  let previous = Array.from({ length: word.length + 1 }, (_, i) => i);
  for (let i = 1; i <= typed.length; i++) {
    const current = [i];
    for (let j = 1; j <= word.length; j++) {
      const same = typed[i - 1] === word[j - 1];
      let cost = Math.min(previous[j]! + 1, current[j - 1]! + 1, previous[j - 1]! + (same ? 0 : 1));
      if (i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1]) {
        cost = Math.min(cost, before[j - 2]! + 1);
      }
      current.push(cost);
    }
    before = previous;
    previous = current;
  }
  return previous[word.length]! <= allowed;
}

/** `typed` with each unknown word swapped for the one it is a slip of; null when nothing changes. */
function corrected(typed: string, vocabulary: readonly string[]): string | null {
  const words = typed.split(' ').map((word) => {
    if (word.length < 4 || UNSPACED_SCRIPT.test(word)) return word;
    if (vocabulary.some((known) => known.startsWith(word))) return word;
    return vocabulary.find((known) => known.length > 3 && isSlip(word, known)) ?? word;
  });
  const next = words.join(' ');
  return next === typed ? null : next;
}

/**
 * The entries for what was typed, those named by it first. When nothing has
 * every word, it tries again without filler words, then with slips put right,
 * then settles for the entries with the most of the words.
 */
export function searchSettings(
  entries: readonly SettingsSearchEntry[],
  query: string,
): SettingsSearchEntry[] {
  const typed = foldText(query);
  if (!typed) return [];
  const targets = entries.map((entry, index): Target => {
    const label = foldText(entry.label);
    const aliases = entry.aliases.map(foldText);
    const all = [label, ...aliases, foldText(entry.words), foldText(entry.path)].join(' ');
    return { entry, index, label, aliases, all };
  });
  const find = (text: string) => ranked(targets, (target) => rankOf(target, text));

  const exact = find(typed);
  if (exact.length > 0) return exact;

  const meant = typed
    .split(' ')
    .filter((word) => !FILLER.has(word))
    .join(' ');
  if (!meant) return [];
  const withoutFiller = find(meant);
  if (withoutFiller.length > 0) return withoutFiller;

  const vocabulary = [...new Set(targets.flatMap(({ all }) => all.split(' ')))];
  const fixed = corrected(meant, vocabulary) ?? meant;
  const guessable = targets.filter(({ entry }) => !entry.explicit);
  const withoutSlips = ranked(guessable, (target) => rankOf(target, fixed));
  if (withoutSlips.length > 0) return withoutSlips;

  const words = fixed.split(' ');
  if (words.length < 2) return [];
  return ranked(guessable, (target) => {
    const ranks = words.flatMap((word) => rankOf(target, word) ?? []);
    if (ranks.length === 0) return null;
    // One more word found outweighs any difference in how it was found.
    return (words.length - ranks.length) * 10 + Math.min(...ranks);
  });
}
