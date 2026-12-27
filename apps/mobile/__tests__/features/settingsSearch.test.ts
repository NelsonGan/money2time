import {
  INDEXED_SETTINGS,
  searchSettings,
  settingsSearchEntries,
} from '~/features/settings/lib/settingsSearch';
import de from '~/lib/i18n/locales/de';
import en from '~/lib/i18n/locales/en';
import ja from '~/lib/i18n/locales/ja';
import { setSettingToShow, takeSettingToShow } from '~/services/settingToShow';

type Tree = { [key: string]: string | Tree };

const translate = (locale: Tree) => (key: string) => {
  const text = key
    .split('.')
    .reduce<
      string | Tree | undefined
    >((node, part) => (typeof node === 'object' ? node[part] : undefined), locale);
  if (typeof text !== 'string') throw new Error(`No copy for ${key}`);
  return text;
};

const everything = {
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
};

function entriesIn(locale: Tree, conditions = everything, code = 'en') {
  const t = translate(locale);
  const pages = [
    {
      id: 'display' as const,
      label: t('settings.display'),
      section: t('settings.section_personal'),
    },
    {
      id: 'exchangeRates' as const,
      label: t('exchange_rates.title'),
      section: t('settings.section_money'),
    },
    {
      id: 'money' as const,
      label: t('settings.section_money'),
      section: t('settings.section_money'),
    },
    {
      id: 'recurring' as const,
      label: t('settings.recurring'),
      section: t('settings.section_money'),
    },
  ];
  return settingsSearchEntries(pages, conditions, t, code);
}

const find = (query: string, locale: Tree = en) =>
  searchSettings(entriesIn(locale), query).map(({ label }) => label);

describe('settings search', () => {
  it('has copy for every setting it finds', () => {
    const t = translate(en);
    for (const { label, words = [] } of INDEXED_SETTINGS) {
      for (const key of [label, ...words]) expect(t(key)).not.toBe('');
    }
    const labels = INDEXED_SETTINGS.map(({ page, label }) => `${page} ${label}`);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('finds a setting by its name, its choices and what it does', () => {
    expect(find('haptics')).toEqual(['Haptics']);
    expect(find('dark')).toEqual(['Theme']);
    expect(find('rosewood')).toEqual(['Theme color']);
    expect(find('touch feedback')).toEqual(['Haptics']);
  });

  it('puts names that start with what was typed first', () => {
    expect(find('cur')).toEqual([
      'Multi currency',
      'Display currency',
      'Main currency',
      'Recurring transactions',
      'Tint recurring entries',
    ]);
    expect(find('theme')[0]).toBe('Theme');
  });

  it('needs every word, in any order, and ignores case and spaces', () => {
    expect(find('  CURRENCY display ')).toContain('Display currency');
    expect(find('zebra')).toEqual([]);
    // One word that fits is better than nothing.
    expect(find('currency zebra')[0]).toBe('Multi currency');
    expect(find('   ')).toEqual([]);
  });

  it('ignores accents and finds words inside unspaced text', () => {
    expect(find('anzeigewahrung', de)).toEqual(['Anzeigewährung']);
    expect(find('通貨', ja)).toContain('表示通貨');
  });

  it('leaves out settings this phone does not show', () => {
    const labels = entriesIn(en, {
      ios: false,
      currencies: false,
      entryCurrencies: false,
      people: false,
      groups: false,
      voice: false,
      hourlyValue: false,
      prices: false,
      goals: false,
      budgets: false,
    }).map(({ label }) => label);
    expect(labels).not.toContain('Display currency');
    expect(labels).not.toContain('Show name');
    // Quick Entry has no tile here, so nothing on it is offered.
    expect(labels).not.toContain('Default account');
  });
});

describe('the setting a page is opened for', () => {
  it('is taken once, and only while it is fresh', () => {
    setSettingToShow('Haptics', 1000);
    expect(takeSettingToShow(1500)).toBe('Haptics');
    expect(takeSettingToShow(1500)).toBeNull();
    setSettingToShow('Haptics', 1000);
    expect(takeSettingToShow(10_000)).toBeNull();
  });
});
