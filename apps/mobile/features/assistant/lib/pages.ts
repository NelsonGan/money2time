import { useEffect, useSyncExternalStore } from 'react';

import type { AssistantEntryContext } from './suggestions';

/**
 * What each main page is showing, for the floating Assistant button: the page
 * tells it (the period, the category on top, the figure the questions are
 * about) and the button's sheet offers questions about exactly that. A page
 * that says nothing gets its tab's general questions.
 */
export interface AssistantPage {
  context: AssistantEntryContext;
  /** Up to three questions about what the page shows; the first leads. */
  questions: string[];
}

const pages = new Map<string, AssistantPage>();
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
  useEffect(() => {
    if (!page) return;
    pages.set(tab, page);
    emit();
    return () => {
      if (pages.get(tab) !== page) return;
      pages.delete(tab);
      emit();
    };
  }, [page, tab]);
}

/** What `tab` says it shows, or null. */
export function useAssistantPageFor(tab: string): AssistantPage | null {
  return useSyncExternalStore(
    subscribe,
    () => pages.get(tab) ?? null,
    () => pages.get(tab) ?? null,
  );
}
