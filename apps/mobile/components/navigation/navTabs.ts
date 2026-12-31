import type { MoneyPage } from '~/features/money/lib/moneyPages';

/**
 * Which pages sit in the bottom bar, and in what order. Stored as a JSON array
 * of tab names in `settings.nav_tabs_json`; null (or anything that does not
 * parse into a valid bar) means the default five.
 *
 * Settings is where the bar is edited, so it is pinned: it can move but never
 * leave. Everything else is the user's choice, from two to five pages. The
 * first page is the home page: the app opens on it. The + button lives on
 * Calendar, and on home when Calendar is not in the bar. Never on Accounts:
 * there it covered the last expanded card's buttons (an account opened from it
 * has its own + for that account).
 */
export type TabName =
  // The pages of the Accounts tab can each have a place of their own too.
  | MoneyPage
  | 'calendar'
  | 'insights'
  | 'albums'
  | 'settings'
  | 'reimbursements'
  | 'receipts'
  | 'settleUp';

/** Every page that can sit in the bar, in the order "More pages" lists them. */
export const ALL_NAV_TABS: readonly TabName[] = [
  'calendar',
  'accounts',
  'insights',
  'albums',
  'settings',
  'recurring',
  'instalments',
  'goals',
  'budget',
  'investments',
  'taxRelief',
  'items',
  'reimbursements',
  'receipts',
  'settleUp',
];

/** The pages of the Accounts tab that can have a place of their own in the bar. */
export const MONEY_NAV_TABS = [
  'recurring',
  'instalments',
  'goals',
  'budget',
  'investments',
  'taxRelief',
  'items',
] as const satisfies readonly MoneyPage[];

export const DEFAULT_NAV_TABS: readonly TabName[] = [
  'calendar',
  'accounts',
  'insights',
  'albums',
  'settings',
];

export const PINNED_NAV_TABS: readonly TabName[] = ['settings'];

/** The bar holds two to five pages: Settings and at least one other. */
export const MIN_NAV_TABS = 2;
export const MAX_NAV_TABS = 5;

export function isNavTab(value: unknown): value is TabName {
  return typeof value === 'string' && (ALL_NAV_TABS as readonly string[]).includes(value);
}

export function isPinnedNavTab(tab: TabName): boolean {
  return PINNED_NAV_TABS.includes(tab);
}

function isValidBar(tabs: readonly TabName[]): boolean {
  return (
    tabs.length >= MIN_NAV_TABS &&
    tabs.length <= MAX_NAV_TABS &&
    new Set(tabs).size === tabs.length &&
    PINNED_NAV_TABS.every((tab) => tabs.includes(tab))
  );
}

/** The stored bar, or the default one when nothing valid is stored. */
export function parseNavTabs(rawValue: string | null | undefined): TabName[] {
  if (!rawValue) return [...DEFAULT_NAV_TABS];
  try {
    const parsed: unknown = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [...DEFAULT_NAV_TABS];
    // A page a later version added and this one does not know is dropped
    // rather than throwing the whole bar away.
    const tabs = parsed.filter(isNavTab);
    return isValidBar(tabs) ? tabs : [...DEFAULT_NAV_TABS];
  } catch {
    return [...DEFAULT_NAV_TABS];
  }
}

/** What to store: null for the default bar, so it follows future defaults. */
export function serializeNavTabs(tabs: readonly TabName[]): string | null {
  if (!isValidBar(tabs)) return null;
  const isDefault =
    tabs.length === DEFAULT_NAV_TABS.length &&
    tabs.every((tab, index) => tab === DEFAULT_NAV_TABS[index]);
  return isDefault ? null : JSON.stringify(tabs);
}

/** Adds a page at the end of the bar, before Settings when Settings is last. */
export function addNavTab(tabs: readonly TabName[], tab: TabName): TabName[] {
  if (tabs.includes(tab) || tabs.length >= MAX_NAV_TABS) return [...tabs];
  const next = [...tabs];
  const insertAt = next[next.length - 1] === 'settings' ? next.length - 1 : next.length;
  next.splice(insertAt, 0, tab);
  return next;
}

/** The page the app opens on. */
export function homeNavTab(tabs: readonly TabName[]): TabName {
  return tabs[0] ?? DEFAULT_NAV_TABS[0];
}

/**
 * A tab mounts on its first visit and stays mounted across switches. When
 * the ledger changes, a hidden tab must forget the old visit, even if the
 * user switches straight back to that ledger without opening the tab.
 */
export function mountedTabKey(
  previous: string | null,
  key: string,
  active: boolean,
): string | null {
  return active || previous === key ? key : null;
}

/** The home glyph follows the first page; other pages keep their own glyph. */
export function navTabIcon(tab: TabName, tabs: readonly TabName[]): TabName | 'home' {
  return tab === homeNavTab(tabs) ? 'home' : tab;
}

/** The + button shows on Calendar, or on home when Calendar is out of the bar, never on Accounts. */
export function showsTransactionFab(activeTab: TabName, tabs: readonly TabName[]): boolean {
  if (activeTab === 'accounts') return false;
  return activeTab === 'calendar' || (!tabs.includes('calendar') && activeTab === homeNavTab(tabs));
}

/** Whether a page can leave the bar: never Settings, and never below two. */
export function canRemoveNavTab(tabs: readonly TabName[], tab: TabName): boolean {
  return !isPinnedNavTab(tab) && tabs.includes(tab) && tabs.length > MIN_NAV_TABS;
}

/** Removes a page from the bar. Pinned pages stay, and the bar keeps two. */
export function removeNavTab(tabs: readonly TabName[], tab: TabName): TabName[] {
  if (!canRemoveNavTab(tabs, tab)) return [...tabs];
  return tabs.filter((candidate) => candidate !== tab);
}

/** The pages not in the bar, in their "More pages" order. */
export function availableNavTabs(tabs: readonly TabName[]): TabName[] {
  return ALL_NAV_TABS.filter((tab) => !tabs.includes(tab));
}
