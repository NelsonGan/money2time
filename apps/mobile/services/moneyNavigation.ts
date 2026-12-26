import AsyncStorage from '@react-native-async-storage/async-storage';

import { isMoneyPage, type MoneyPage } from '~/features/money/lib/moneyPages';
import { requestOpenTab } from '~/services/tabNavigation';

// Holds the request until the Money tab reads it: opening that tab resets it
// to its first page, which is where it looks for one.
let requested: MoneyPage | null = null;
const widgetListeners = new Set<(page: MoneyPage) => void>();

/** Opens the Money tab (Accounts in the bottom bar) on one of its pages. */
export function requestOpenMoneyPage(page: MoneyPage): void {
  requested = page;
  requestOpenTab('accounts');
}

/**
 * The same from a widget. A page that stays mounted is told first, so it can go
 * back to what the widget shows.
 */
export function openMoneyPageFromWidget(page: MoneyPage): void {
  widgetListeners.forEach((listener) => listener(page));
  requestOpenMoneyPage(page);
}

export function subscribeWidgetOpen(listener: (page: MoneyPage) => void): () => void {
  widgetListeners.add(listener);
  return () => {
    widgetListeners.delete(listener);
  };
}

/** The page asked for, until the tab has read it. */
export function pendingMoneyPageRequest(): MoneyPage | null {
  return requested;
}

/** Reads and clears a request to open on a page. */
export function consumeMoneyPageRequest(): MoneyPage | null {
  const page = requested;
  requested = null;
  return page;
}

// The page the Money tab was last on, for `settings.stayOnMoneyPage`. Each
// phone's own, like the Albums page's list: AsyncStorage, not the settings.
const LAST_PAGE_KEY = 'money2time.money.page';
let lastPage: MoneyPage | null = null;

// Read as the app starts.
const lastPageLoaded: Promise<MoneyPage | null> = AsyncStorage.getItem(LAST_PAGE_KEY)
  .then((stored) => {
    // One opened while this was still being read is the newer one.
    if (isMoneyPage(stored)) lastPage ??= stored;
    return lastPage;
  })
  .catch(() => lastPage);

/** The page the Money tab was last on (null before it is read, or never opened). */
export function lastMoneyPage(): MoneyPage | null {
  return lastPage;
}

/** The same, once it has been read: the tab can mount before that when it is home. */
export function loadLastMoneyPage(): Promise<MoneyPage | null> {
  return lastPageLoaded;
}

/** Keeps the page the user is on, for the tab's next visit and the next launch. */
export function rememberMoneyPage(page: MoneyPage): void {
  if (lastPage === page) return;
  lastPage = page;
  // Best-effort: a failed write only opens the tab on an older page next time.
  AsyncStorage.setItem(LAST_PAGE_KEY, page).catch(() => undefined);
}
