import {
  addNavTab,
  ALL_NAV_TABS,
  availableNavTabs,
  canRemoveNavTab,
  DEFAULT_NAV_TABS,
  homeNavTab,
  MAX_NAV_TABS,
  MONEY_NAV_TABS,
  mountedTabKey,
  navTabIcon,
  parseNavTabs,
  removeNavTab,
  serializeNavTabs,
  showsTransactionFab,
} from '~/components/navigation/navTabs';
import { MONEY_PAGES } from '~/features/money/lib/moneyPages';

describe('transaction entry button', () => {
  it('is on Calendar but not Accounts in the default bar', () => {
    expect(showsTransactionFab('calendar', DEFAULT_NAV_TABS)).toBe(true);
    expect(showsTransactionFab('accounts', DEFAULT_NAV_TABS)).toBe(false);
  });

  it('stays off Accounts when Accounts is home', () => {
    expect(showsTransactionFab('accounts', ['accounts', 'calendar', 'settings'])).toBe(false);
    expect(showsTransactionFab('accounts', ['accounts', 'insights', 'settings'])).toBe(false);
  });

  it('keeps entry on the home page when Calendar is removed', () => {
    const tabs = ['insights', 'accounts', 'settings'] as const;
    expect(showsTransactionFab('insights', tabs)).toBe(true);
    expect(showsTransactionFab('accounts', tabs)).toBe(false);
    expect(showsTransactionFab('settings', tabs)).toBe(false);
  });

  it('does not add transaction buttons to other tabs while Calendar is in the bar', () => {
    for (const tab of ['accounts', 'insights', 'albums', 'settings'] as const) {
      expect(showsTransactionFab(tab, DEFAULT_NAV_TABS)).toBe(false);
    }
  });
});

describe('parseNavTabs', () => {
  it('falls back to the default bar when nothing is stored', () => {
    expect(parseNavTabs(null)).toEqual(DEFAULT_NAV_TABS);
    expect(parseNavTabs('')).toEqual(DEFAULT_NAV_TABS);
  });

  it('reads a stored bar in its stored order', () => {
    const stored = JSON.stringify(['calendar', 'receipts', 'settleUp', 'settings']);
    expect(parseNavTabs(stored)).toEqual(['calendar', 'receipts', 'settleUp', 'settings']);
  });

  it('reads a bar without Calendar, whose first page is then home', () => {
    const tabs = parseNavTabs(JSON.stringify(['accounts', 'insights', 'settings']));
    expect(tabs).toEqual(['accounts', 'insights', 'settings']);
    expect(homeNavTab(tabs)).toBe('accounts');
  });

  it('rejects a bar without Settings or with Settings alone', () => {
    expect(parseNavTabs(JSON.stringify(['calendar', 'accounts']))).toEqual(DEFAULT_NAV_TABS);
    expect(parseNavTabs(JSON.stringify(['settings']))).toEqual(DEFAULT_NAV_TABS);
  });

  it('rejects duplicates, too many pages and junk', () => {
    expect(parseNavTabs(JSON.stringify(['calendar', 'calendar', 'settings']))).toEqual(
      DEFAULT_NAV_TABS,
    );
    expect(
      parseNavTabs(
        JSON.stringify(['calendar', 'accounts', 'insights', 'albums', 'receipts', 'settings']),
      ),
    ).toEqual(DEFAULT_NAV_TABS);
    expect(parseNavTabs('{"tabs":[]}')).toEqual(DEFAULT_NAV_TABS);
    expect(parseNavTabs('not json')).toEqual(DEFAULT_NAV_TABS);
  });

  it('drops a page it does not know and keeps the rest', () => {
    const stored = JSON.stringify(['calendar', 'future-page', 'receipts', 'settings']);
    expect(parseNavTabs(stored)).toEqual(['calendar', 'receipts', 'settings']);
  });

  it('reads a bar with pages of the Accounts tab, as one stored before they left it', () => {
    const stored = JSON.stringify(['recurring', 'instalments', 'budget', 'goals', 'settings']);
    expect(parseNavTabs(stored)).toEqual([
      'recurring',
      'instalments',
      'budget',
      'goals',
      'settings',
    ]);
  });
});

describe('pages of the Accounts tab', () => {
  it('can all have a place of their own in the bar, except the accounts themselves', () => {
    expect([...MONEY_NAV_TABS].sort()).toEqual(
      MONEY_PAGES.filter((page) => page !== 'accounts').sort(),
    );
    for (const page of MONEY_NAV_TABS) expect(ALL_NAV_TABS).toContain(page);
  });
});

describe('serializeNavTabs', () => {
  it('stores null for the default bar so it follows future defaults', () => {
    expect(serializeNavTabs(DEFAULT_NAV_TABS)).toBeNull();
  });

  it('stores a custom bar and reads it back unchanged', () => {
    const tabs = ['settings', 'receipts', 'calendar'] as const;
    const stored = serializeNavTabs(tabs);
    expect(stored).not.toBeNull();
    expect(parseNavTabs(stored)).toEqual(tabs);
  });

  it('refuses an invalid bar', () => {
    expect(serializeNavTabs(['calendar'])).toBeNull();
  });
});

describe('editing the bar', () => {
  it('adds a page before Settings when Settings is last', () => {
    const tabs = removeNavTab(DEFAULT_NAV_TABS, 'albums');
    expect(addNavTab(tabs, 'receipts')).toEqual([
      'calendar',
      'accounts',
      'insights',
      'receipts',
      'settings',
    ]);
  });

  it('adds at the end when Settings has been moved', () => {
    expect(addNavTab(['settings', 'calendar'], 'receipts')).toEqual([
      'settings',
      'calendar',
      'receipts',
    ]);
  });

  it('never grows past the maximum or adds a page twice', () => {
    expect(DEFAULT_NAV_TABS).toHaveLength(MAX_NAV_TABS);
    expect(addNavTab(DEFAULT_NAV_TABS, 'receipts')).toEqual(DEFAULT_NAV_TABS);
    expect(addNavTab(['calendar', 'settings'], 'calendar')).toEqual(['calendar', 'settings']);
  });

  it('keeps Settings and never shrinks the bar below two pages', () => {
    expect(removeNavTab(DEFAULT_NAV_TABS, 'settings')).toEqual(DEFAULT_NAV_TABS);
    expect(canRemoveNavTab(DEFAULT_NAV_TABS, 'settings')).toBe(false);
    expect(removeNavTab(['receipts', 'settings'], 'receipts')).toEqual(['receipts', 'settings']);
    expect(canRemoveNavTab(['receipts', 'settings'], 'receipts')).toBe(false);
    expect(removeNavTab(DEFAULT_NAV_TABS, 'calendar')).toEqual([
      'accounts',
      'insights',
      'albums',
      'settings',
    ]);
    expect(removeNavTab(DEFAULT_NAV_TABS, 'insights')).toEqual([
      'calendar',
      'accounts',
      'albums',
      'settings',
    ]);
  });

  it('makes the first page home', () => {
    expect(homeNavTab(DEFAULT_NAV_TABS)).toBe('calendar');
    expect(homeNavTab(['settings', 'receipts'])).toBe('settings');
  });

  it('lists the pages not in the bar', () => {
    expect(availableNavTabs(DEFAULT_NAV_TABS)).toEqual([
      ...MONEY_NAV_TABS,
      'reimbursements',
      'receipts',
      'settleUp',
    ]);
  });
});

describe('home page icon', () => {
  it('moves Home to Accounts and restores the Calendar icon', () => {
    const tabs = ['accounts', 'calendar', 'settings'] as const;
    expect(navTabIcon('accounts', tabs)).toBe('home');
    expect(navTabIcon('calendar', tabs)).toBe('calendar');
    expect(navTabIcon('settings', tabs)).toBe('settings');
  });

  it.each(ALL_NAV_TABS)('uses exactly one home icon when %s is first', (home) => {
    const tabs = [
      home,
      ...ALL_NAV_TABS.filter((tab) => tab !== home && tab !== 'settings').slice(
        0,
        MAX_NAV_TABS - 2,
      ),
      ...(home === 'settings' ? [] : (['settings'] as const)),
    ];
    expect(parseNavTabs(serializeNavTabs(tabs))).toEqual(tabs);
    expect(tabs.map((tab) => navTabIcon(tab, tabs)).filter((icon) => icon === 'home')).toHaveLength(
      1,
    );
    expect(navTabIcon(home, tabs)).toBe('home');
    for (const tab of tabs.slice(1)) expect(navTabIcon(tab, tabs)).toBe(tab);
  });

  it('follows a saved reorder and the default bar after reset', () => {
    const tabs = parseNavTabs(serializeNavTabs(['insights', 'accounts', 'calendar', 'settings']));
    expect(navTabIcon('insights', tabs)).toBe('home');
    expect(navTabIcon('calendar', tabs)).toBe('calendar');
    expect(navTabIcon('calendar', parseNavTabs(null))).toBe('home');
    expect(navTabIcon('insights', parseNavTabs(null))).toBe('insights');
  });
});

describe('mountedTabKey', () => {
  it('mounts only the chosen home page on launch, including a reordered bar', () => {
    const tabs = parseNavTabs(JSON.stringify(['settings', 'calendar', 'insights']));
    expect(tabs.map((tab) => mountedTabKey(null, tab, tab === homeNavTab(tabs)))).toEqual([
      'settings',
      null,
      null,
    ]);
  });

  it('keeps a visited tab until a ledger switch, then waits for another visit', () => {
    const visited = mountedTabKey(null, 'a', true);
    expect(mountedTabKey(visited, 'a', false)).toBe('a');
    const hidden = mountedTabKey(visited, 'b', false);
    expect(hidden).toBeNull();
    expect(mountedTabKey(hidden, 'a', false)).toBeNull();
    expect(mountedTabKey(visited, 'b', true)).toBe('b');
  });
});
