import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { MONEY_PAGE_META, MONEY_PAGES } from '~/features/money/lib/moneyPages';
import { NEWS_SEARCH_EXAMPLES } from '~/features/news/newsSearchExamples';
import {
  INDEXED_SETTINGS,
  MONEY_SEARCH_LABEL_KEYS,
  searchSettings,
  type SettingsPageId,
  settingsSearchEntries,
} from '~/features/settings/lib/settingsSearch';
import {
  ALIAS_LOCALES,
  ALIASED_IDS,
  settingsSearchAliases,
} from '~/features/settings/lib/settingsSearchAliases';

type Tree = { [key: string]: string | Tree };

/** Each page's name, as its tile on the settings home has it. */
const PAGES: Record<SettingsPageId, string> = {
  display: 'settings.display',
  hourlyValue: 'settings.hourly_value',
  notifications: 'settings.notifications',
  quickEntry: 'settings.quick_entry.title',
  automation: 'settings.auto_log.title',
  appLock: 'settings.app_lock.title',
  widgets: 'widgets.settings_title',
  ...MONEY_SEARCH_LABEL_KEYS,
  money: 'settings.section_money',
  categories: 'settings.categories',
  tags: 'transactions.tags.title',
  exchangeRates: 'exchange_rates.title',
  albums: 'albums.title',
  groups: 'albums.tab_groups',
  map: 'locations.map_title',
  receipts: 'receipts.title',
  settleUp: 'transactions.settleUp.title',
  reimbursements: 'reimbursements.tile_label',
  cloudSync: 'cloud_sync.tile_label',
  statementImport: 'settings.statement_import',
  dataManagement: 'settings.data_management',
  webDashboard: 'settings.web_dashboard',
  mcp: 'settings.web_dashboard',
  tutorials: 'tutorials.title',
  pro: 'pro.manage_subscription',
  replay: 'settings.replay_onboarding',
  news: 'settings.news',
  rate: 'settings.rate_app',
  contact: 'settings.contact.tile',
  ledger: 'ledgers.label',
  account: 'settings.account_title',
  profile: 'settings.profile_edit_name',
  photo: 'settings.profile_edit_photo',
  shareEarn: 'shareEarn.row_label',
  version: 'settings.version_page.title',
};

const LOCALES = readdirSync(join(__dirname, '../../lib/i18n/locales')).map((file) =>
  file.replace('.ts', ''),
);

function entriesOf(locale: string) {
  const tree = (require(`~/lib/i18n/locales/${locale}`) as { default: Tree }).default;
  const t = (key: string) =>
    String(
      key
        .split('.')
        .reduce<
          string | Tree | undefined
        >((node, part) => (typeof node === 'object' ? node[part] : undefined), tree),
    );
  return settingsSearchEntries(
    (Object.keys(PAGES) as SettingsPageId[]).map((id) => ({
      id,
      label: id === 'mcp' ? 'MCP' : t(PAGES[id]),
      section: '',
    })),
    {
      ios: true,
      currencies: true,
      entryCurrencies: true,
      people: true,
      groups: true,
      voice: true,
      hourlyValue: true,
      prices: true,
      goals: true,
      budgets: true,
    },
    t,
    locale,
  );
}

it('has aliases in every language, all for something the search has', () => {
  expect([...ALIAS_LOCALES, 'en'].sort()).toEqual([...LOCALES].sort());
  const ids = new Set([...Object.keys(PAGES), ...INDEXED_SETTINGS.map(({ label }) => label)]);
  expect(ALIASED_IDS.filter((id) => !ids.has(id))).toEqual([]);
});

describe.each(LOCALES)('%s', (locale) => {
  const entries = entriesOf(locale);
  const place = (query: string, id: string) =>
    searchSettings(entries, query).findIndex((entry) => entry.id === id);

  it('finds everything by its own name', () => {
    // Names that differ only in their capitals are the same to someone typing.
    const nameOf = (label: string) => label.toLocaleLowerCase(locale);
    const names = new Map<string, number>();
    entries.forEach(({ label }) => names.set(nameOf(label), (names.get(nameOf(label)) ?? 0) + 1));
    const missed = entries.filter(({ id, label }) => {
      const at = place(label, id);
      return at < 0 || at >= names.get(nameOf(label))!;
    });
    expect(missed.map(({ label }) => label)).toEqual([]);
  });

  it('finds each money page by the name on its tab', () => {
    const tree = (require(`~/lib/i18n/locales/${locale}`) as { default: Tree }).default;
    const missed = MONEY_PAGES.filter((page) => {
      const [group, key] = MONEY_PAGE_META[page].labelKey.split('.');
      return place(String((tree[group] as Tree)[key]), page) !== 0;
    });
    expect(missed).toEqual([]);
  });

  it('puts what an alias means near the top', () => {
    const low = entries.flatMap(({ id }) =>
      settingsSearchAliases(id, locale).flatMap((alias) => {
        const at = place(alias, id);
        return at >= 0 && at < 4 ? [] : [`${alias} -> ${id} (${at + 1})`];
      }),
    );
    expect(low).toEqual([]);
  });
});

it("finds what the What's New card on it shows, first", () => {
  for (const locale of LOCALES) {
    for (const { id } of NEWS_SEARCH_EXAMPLES) {
      const query = settingsSearchAliases(id, locale)[0]!;
      expect([locale, query, first(locale, query)]).toEqual([locale, query, id]);
    }
  }
});

const first = (locale: string, query: string) => searchSettings(entriesOf(locale), query)[0]?.id;

it('tells Thai words apart by their marks', () => {
  expect(first('th', 'หนี้')).toBe('settleUp');
  expect(first('th', 'หุ้น')).toBe('investments');
});

it('offers a spreadsheet for CSV, and never leads with erasing for the word data', () => {
  for (const locale of LOCALES) {
    expect([locale, first(locale, 'csv')]).toEqual([locale, 'data_management.export_excel_title']);
  }
  expect(first('ko', '엑셀')).toBe('data_management.export_excel_title');
  for (const [locale, query] of [
    ['pl', 'dane'],
    ['ru', 'данные'],
    ['uk', 'дані'],
  ]) {
    expect(first(locale!, query!)).not.toBe('settings.reset_data_title');
  }
});

it('finds letters that are not a base and an accent by their plain ones', () => {
  expect(first('vi', 'dia diem')).toBe('locations.settings_title');
});
