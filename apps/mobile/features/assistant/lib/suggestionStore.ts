import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useSyncExternalStore } from 'react';

import { I18n } from '~/lib/i18n';

import { isAssistantAvailable } from '../services/assistantApi';
import { fetchSuggestionCatalog } from '../services/suggestionsApi';
import type { AssistantPage } from './pages';
import {
  catalogQuestions,
  parseCatalog,
  type SuggestionCatalog,
  type SuggestionFacts,
} from './suggestionCatalog';
import type { Suggestion } from './suggestions';

/**
 * The phone's copy of the suggested questions, in the app's language: read
 * from AsyncStorage at once, checked with the Worker at most every 15 minutes
 * (a 304 while nothing changed, mostly from the edge cache), and kept when the
 * Worker cannot be reached. Before the first copy arrives the pages offer no
 * questions, only the box.
 */

const STORAGE_KEY = 'money2time.assistant.suggestions';
const REFRESH_MS = 15 * 60 * 1000;
const RETRY_MS = 60 * 1000;

interface Held {
  locale: string;
  catalog: SuggestionCatalog;
  checkedAt: number;
}

let held: Held | null = null;
let restored = false;
let running: string | null = null;
// The language last asked for: a slower answer for an earlier one is dropped.
let wanted = '';
let attempt = { locale: '', at: 0 };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function restore(locale: string) {
  if (restored) return;
  restored = true;
  try {
    const raw = JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) ?? 'null') as {
      locale?: unknown;
      checkedAt?: unknown;
      catalog?: unknown;
    } | null;
    const catalog = parseCatalog(raw?.catalog);
    if (!held && catalog && raw?.locale === locale) {
      held = { locale, catalog, checkedAt: Number(raw.checkedAt) || 0 };
      emit();
    }
  } catch {
    // An unreadable copy is fetched again.
  }
}

async function refresh(locale: string) {
  await restore(locale);
  const now = Date.now();
  const current = held?.locale === locale ? held : null;
  // A time ahead of now (the clock was set back since) counts as long ago,
  // rather than holding off every check until the clock catches up.
  const recent = (at: number, within: number) => at <= now && now - at < within;
  if (current && recent(current.checkedAt, REFRESH_MS)) return;
  if (attempt.locale === locale && recent(attempt.at, RETRY_MS)) return;
  attempt = { locale, at: now };
  const result = await fetchSuggestionCatalog(locale, current?.catalog.version);
  if (!result || locale !== wanted) return;
  held = {
    locale,
    catalog: result === 'current' && current ? current.catalog : (result as SuggestionCatalog),
    checkedAt: Date.now(),
  };
  emit();
  void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(held)).catch(() => {});
}

/** Fetches the questions for `locale` unless the phone's copy is recent. */
export function refreshSuggestions(locale: string) {
  wanted = locale;
  if (running === locale || !isAssistantAvailable()) return;
  running = locale;
  void refresh(locale)
    .catch(() => {})
    .finally(() => {
      if (running === locale) running = null;
    });
}

/** The phone's copy of the questions in `locale`, or null while it has none. */
export function heldCatalog(locale: string): SuggestionCatalog | null {
  return held?.locale === locale ? held.catalog : null;
}

/**
 * The suggested questions in the app's language, or null before they arrive.
 * Checks for newer ones on mount and whenever `refreshKey` changes (a sheet
 * opening), at most every 15 minutes.
 */
export function useSuggestionCatalog(refreshKey?: unknown): SuggestionCatalog | null {
  const locale = I18n.locale || 'en';
  useEffect(() => {
    refreshSuggestions(locale);
  }, [locale, refreshKey]);
  useSyncExternalStore(
    subscribe,
    () => held,
    () => held,
  );
  return heldCatalog(locale);
}

/** The questions a page offers now, the first leading. */
export function usePageQuestions(
  page: Pick<AssistantPage, 'id' | 'facts'>,
  refreshKey?: unknown,
): Suggestion[] {
  const catalog = useSuggestionCatalog(refreshKey);
  return useMemo(() => catalogQuestions(catalog, page.id, page.facts), [catalog, page]);
}

/** The questions `page` offers for `facts` (the Assistant's start list). */
export function useCatalogQuestions(page: string, facts: SuggestionFacts): Suggestion[] {
  const catalog = useSuggestionCatalog();
  return useMemo(() => catalogQuestions(catalog, page, facts), [catalog, facts, page]);
}
