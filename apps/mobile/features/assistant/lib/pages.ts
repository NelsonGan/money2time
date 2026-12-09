import { useEffect, useSyncExternalStore } from 'react';

import type { SuggestionFacts } from './suggestionCatalog';
import type { AssistantEntryContext } from './suggestions';

/**
 * What each main page is showing, for the floating Assistant button: the page
 * tells it (the period, the category on top, the figure the questions are
 * about) and the button's sheet offers questions about exactly that. A page
 * that says nothing gets its tab's general questions.
 */
export interface AssistantPage {
  /**
   * The page's id in the suggested questions (served from D1, see
   * lib/suggestionCatalog.ts): a main page ("calendar") or an inner one
   * ("insights/savings_rate", "account/credit"), which offers its parent's
   * questions while none of its own apply.
   */
  id: string;
  context: AssistantEntryContext;
  /**
   * What the page shows, for its questions' conditions ("hasGoals") and blanks
   * ("{{period}}"). They choose questions on the phone and are never sent.
   */
  facts?: SuggestionFacts;
}

// Per tab, every mounted page that tells it, latest last: the same page can be
// mounted twice (Accounts as a tab and as an account's detail, Recurring as a
// tab and in Settings), and the one closing must not erase the other's.
const pages = new Map<string, AssistantPage[]>();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Tells the floating button what `tab` shows while the page is mounted. Pass a
 * memoised value: a new object each render would tell it again every time.
 */
export function useAssistantPage(tab: string, page: AssistantPage | null) {
  useEffect(() => (page ? showAssistantPage(tab, page) : undefined), [page, tab]);
}

/** Tells the button what `tab` shows until the returned function is called. */
export function showAssistantPage(tab: string, page: AssistantPage): () => void {
  pages.set(tab, [...(pages.get(tab) ?? []), page]);
  emit();
  return () => {
    const rest = (pages.get(tab) ?? []).filter((item) => item !== page);
    if (rest.length) pages.set(tab, rest);
    else pages.delete(tab);
    emit();
  };
}

/**
 * What `tab` says it shows, or null. An account's page opens inside the
 * Accounts tab, which then says nothing itself: Accounts answers with that
 * account (the side rail's sheet asks by tab).
 */
export function assistantPageFor(tab: string): AssistantPage | null {
  const own = pages.get(tab)?.at(-1) ?? null;
  return own ?? (tab === 'accounts' ? (pages.get('account')?.at(-1) ?? null) : null);
}

/** What `tab` says it shows, or null (see assistantPageFor). */
export function useAssistantPageFor(tab: string): AssistantPage | null {
  return useSyncExternalStore(
    subscribe,
    () => assistantPageFor(tab),
    () => assistantPageFor(tab),
  );
}
