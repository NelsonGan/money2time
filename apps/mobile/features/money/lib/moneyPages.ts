import type { ClayIconName } from '~/components/ui/ClayIcon';

/**
 * The pages of the Money tab: what the user has, saves, plans and owes. The
 * strip of icons on the tab, the sections of the Money settings and the Money
 * card in Settings all list them, in the order the user picked.
 *
 * This is the usual order: the most used first, since a phone shows about six
 * icons. Tax Relief and Items, opened least often, are the two to swipe to.
 */
export const MONEY_PAGES = [
  'accounts',
  'investments',
  'recurring',
  'goals',
  'budget',
  'instalments',
  'taxRelief',
  'items',
] as const;

export type MoneyPage = (typeof MONEY_PAGES)[number];

export const MONEY_PAGE_META: Record<
  MoneyPage,
  {
    icon: ClayIconName;
    labelKey: string;
    /** What teaches it, linked from the page while it is empty. */
    tutorial: string;
  }
> = {
  accounts: { icon: 'settings/accounts', labelKey: 'assets.tab_accounts', tutorial: 'accounts' },
  investments: {
    icon: 'settings/investments',
    labelKey: 'assets.tab_investments',
    tutorial: 'investments',
  },
  goals: { icon: 'status/goal-target', labelKey: 'assets.tab_goals', tutorial: 'goals' },
  items: { icon: 'settings/items', labelKey: 'assets.tab_items', tutorial: 'items' },
  budget: { icon: 'settings/budget', labelKey: 'budget.title', tutorial: 'budgets' },
  recurring: { icon: 'settings/recurring', labelKey: 'nav.tab_recurring', tutorial: 'recurring' },
  instalments: {
    icon: 'settings/instalments',
    labelKey: 'nav.tab_instalments',
    tutorial: 'instalment-plans',
  },
  taxRelief: {
    icon: 'settings/tax-relief',
    labelKey: 'nav.tab_tax_relief',
    tutorial: 'tax-relief',
  },
};

export const isMoneyPage = (value: unknown): value is MoneyPage =>
  MONEY_PAGES.some((page) => page === value);

/**
 * The stored order (`settings.money_pages_json`), or the usual one. Always
 * every page once: one this version does not know is dropped, and one the
 * order was saved without goes at the end.
 */
export function parseMoneyPages(stored: string | null | undefined): MoneyPage[] {
  let saved: unknown = null;
  try {
    saved = stored ? JSON.parse(stored) : null;
  } catch {
    // Not an order: the usual one.
  }
  const known = Array.isArray(saved) ? saved.filter(isMoneyPage) : [];
  return [...new Set([...known, ...MONEY_PAGES])];
}

/** What to store: null for the usual order, so it follows a later version's. */
export function serializeMoneyPages(pages: readonly MoneyPage[]): string | null {
  return pages.every((page, index) => page === MONEY_PAGES[index]) ? null : JSON.stringify(pages);
}
