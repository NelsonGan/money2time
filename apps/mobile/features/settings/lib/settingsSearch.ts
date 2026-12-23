import type { OpenableSettingsScreen } from '~/services/settingsNavigation';

/** A tile on the settings home, which is also what the search calls a page. */
export type SettingsPageId =
  | 'display'
  | 'hourlyValue'
  | 'notifications'
  | 'quickEntry'
  | 'automation'
  | 'appLock'
  | 'widgets'
  | 'accounts'
  | 'investments'
  | 'items'
  | 'budget'
  | 'categories'
  | 'tags'
  | 'recurring'
  | 'instalments'
  | 'exchangeRates'
  | 'albums'
  | 'groups'
  | 'map'
  | 'receipts'
  | 'settleUp'
  | 'reimbursements'
  | 'taxRelief'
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
  | 'contact';

/** What decides whether a setting's row is on its page. */
export interface SettingConditions {
  ios: boolean;
  /** More than one currency to choose from. */
  currencies: boolean;
  /** A shared ledger, whose rows name people. */
  people: boolean;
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
const homeCards = ['nav.income', 'nav.expense', 'nav.balance'];

const display = (
  label: string,
  words?: readonly string[],
  when?: keyof SettingConditions,
): IndexedSetting => ({ page: 'display', screen: 'DisplaySettings', label, words, when });
const notification = (key: string): IndexedSetting => ({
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
  display('settings.theme', [
    'settings.theme_dark',
    'settings.theme_light',
    'settings.theme_system',
  ]),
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
  display('settings.show_transaction_person', undefined, 'people'),
  display('settings.haptics', ['settings.haptics_subtitle']),
  display('locations.settings_title', ['locations.settings_subtitle', 'locations.auto_tag']),
  display('settings.user_id'),
  {
    page: 'hourlyValue',
    screen: 'HourlyValueSettings',
    label: 'settings.workday_display',
    words: ['settings.time_display', 'settings.working_hours_per_day'],
  },
  notification('daily_checkin'),
  notification('recurring'),
  notification('bill_due'),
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
    when: 'currencies',
  },
  {
    page: 'quickEntry',
    screen: 'QuickEntrySettings',
    label: 'settings.quick_entry.voice.skip_confirmation_label',
    words: ['settings.quick_entry.voice.section_title'],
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
  { page: 'investments', screen: 'Investments', label: 'investments.show_in_accounts' },
  { page: 'investments', screen: 'Investments', label: 'investments.include_in_net_assets' },
  { page: 'recurring', screen: 'RecurringSettings', label: 'recurring.highlight_label' },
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
  data('settings.reset_data_title'),
];

export interface SettingsSearchEntry {
  id: string;
  label: string;
  page: SettingsPageId;
  /** Where it is: its page, or the section of a page. */
  path: string;
  screen?: OpenableSettingsScreen;
  words: string;
}

/** The pages on the settings home, and the settings on them that this device and data have. */
export function settingsSearchEntries(
  pages: readonly { id: SettingsPageId; label: string; section: string }[],
  conditions: SettingConditions,
  t: (key: string) => string,
): SettingsSearchEntry[] {
  const labels = new Map(pages.map(({ id, label }) => [id, label]));
  return [
    ...pages.map(({ id, label, section }) => ({
      id,
      label,
      page: id,
      path: section,
      words: '',
    })),
    ...INDEXED_SETTINGS.flatMap(({ page, label, screen, words = [], when }) => {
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
        },
      ];
    }),
  ];
}

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Thai, Chinese, Japanese and Korean, where a word can start anywhere in the text. */
const UNSPACED = /[\u0E00-\u0E7F\u1100-\u11FF\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/;

const startsAWord = (text: string, word: string) =>
  UNSPACED.test(word) ? text.includes(word) : ` ${text}`.includes(` ${word}`);

/**
 * The entries every typed word is found in, those named by it first. A name is
 * matched anywhere, the rest only from the start of a word.
 */
export function searchSettings(
  entries: readonly SettingsSearchEntry[],
  query: string,
): SettingsSearchEntry[] {
  const typed = fold(query);
  if (!typed) return [];
  const words = typed.split(' ');
  return entries
    .flatMap((entry, index) => {
      const label = fold(entry.label);
      const rest = fold(`${entry.path} ${entry.words}`);
      if (!words.every((word) => label.includes(word) || startsAWord(rest, word))) return [];
      const rank = label.startsWith(typed)
        ? 0
        : startsAWord(label, typed)
          ? 1
          : words.every((word) => label.includes(word))
            ? 2
            : 3;
      return [{ entry, rank, index }];
    })
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ entry }) => entry);
}
