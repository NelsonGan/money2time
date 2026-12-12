import type { InstalmentProgress } from '~/features/instalments/lib/instalmentPlan';
import { countsTowardSpending } from '~/features/reimbursements/lib/reimbursementMath';
import type { Category, RecurringTransactionRule, TransactionWithRelations } from '~/types';
import { financialMonthKeyForIso, financialMonthRange } from '~/utils/financialMonth';
import { dayKeyFromDateLocal, dayKeyFromIsoLocal, normalizeMoneyAmount } from '~/utils/formatters';
import { asSpendingRow, countsAsExpenseRow } from '~/utils/spending';

import type { AssistantData, ToolError } from './types';

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_KEY = /^\d{4}-(0[1-9]|1[0-2])$/;

/** A real calendar day as YYYY-MM-DD (not 2026-02-31 or 2026-13-01). */
export function isDayKey(text: string): boolean {
  return DAY_KEY.test(text) && addDays(text, 0) === text;
}

/** A month as YYYY-MM, 01 to 12. */
export function isMonthKey(text: string): boolean {
  return MONTH_KEY.test(text);
}

/**
 * The recurring rules the assistant reads: the app's own list (which leaves
 * instalment plans out, they have their own page) with every plan's rule, so
 * get_recurring sees plans as the Instalments page does.
 */
export function assistantRecurringRules(
  rules: readonly RecurringTransactionRule[],
  plans: readonly Pick<InstalmentProgress, 'rule'>[],
): RecurringTransactionRule[] {
  const ids = new Set(rules.map((rule) => rule.id));
  return [...rules, ...plans.map((plan) => plan.rule).filter((rule) => !ids.has(rule.id))];
}

/** Rounds money to cents, the precision every figure the app shows has (never -0 or NaN). */
export const money = normalizeMoneyAmount;

/** Hours rounded to a tenth, enough for "about 12.5 h of work". */
export function hours(value: number): number {
  return Math.round(value * 10) / 10;
}

export function ratio(part: number, whole: number): number | null {
  if (!whole) return null;
  return Math.round((part / whole) * 1000) / 1000;
}

function partsOf(dayKey: string): [number, number, number] {
  const [y, m, d] = dayKey.split('-').map(Number);
  return [y, m, d];
}

/** Calendar arithmetic on day keys, done in UTC so no daylight saving shift can skip a day. */
export function addDays(dayKey: string, days: number): string {
  const [y, m, d] = partsOf(dayKey);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  const [y1, m1, d1] = partsOf(from);
  const [y2, m2, d2] = partsOf(to);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

/** English weekday names, by `weekdayOf` (the tools and the model's context use them). */
export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/** 0 = Sunday … 6 = Saturday. */
export function weekdayOf(dayKey: string): number {
  const [y, m, d] = partsOf(dayKey);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** The first day of the week `dayKey` is in, by the user's week start. */
export function weekStartOf(dayKey: string, weekStartsOn: number): string {
  const offset = (weekdayOf(dayKey) - weekStartsOn + 7) % 7;
  return addDays(dayKey, -offset);
}

export function txDay(tx: Pick<TransactionWithRelations, 'date'>): string {
  return dayKeyFromIsoLocal(tx.date);
}

export function monthKeyOf(data: AssistantData, tx: Pick<TransactionWithRelations, 'date'>) {
  return financialMonthKeyForIso(tx.date, data.monthCycle);
}

/** The inclusive day range of a financial month (`YYYY-MM`), by the user's month start day. */
export function monthRange(data: AssistantData, monthKey: string): { from: string; to: string } {
  const range = financialMonthRange(monthKey, data.monthCycle);
  return { from: dayKeyFromDateLocal(range.start), to: dayKeyFromDateLocal(range.endInclusive) };
}

export function currentMonthKey(data: AssistantData): string {
  return financialMonthKeyForIso(data.today, data.monthCycle);
}

export function shiftMonthKey(monthKey: string, months: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const index = y * 12 + (m - 1) + months;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;
}

export interface DayRange {
  from: string;
  to: string;
}

/**
 * Reads a `from`/`to` pair. Each side takes a day (2026-11-03) or a month
 * (2026-11, its whole financial month); a missing side defaults to the current
 * month's edge. Returns an error the model can act on for anything else.
 */
export function readRange(
  data: AssistantData,
  input: { from?: unknown; to?: unknown },
  defaults?: DayRange,
): DayRange | ToolError {
  const current = defaults ?? monthRange(data, currentMonthKey(data));
  const side = (value: unknown, edge: 'from' | 'to'): string | ToolError => {
    if (value === undefined || value === null || value === '') return current[edge];
    if (typeof value !== 'string') return { error: `${edge} must be a date string` };
    const text = value.trim();
    if (isDayKey(text)) return text;
    if (isMonthKey(text)) return monthRange(data, text)[edge];
    if (/^\d{4}$/.test(text)) return edge === 'from' ? `${text}-01-01` : `${text}-12-31`;
    return { error: `${edge} "${text}" is not a real date as YYYY-MM-DD, YYYY-MM or YYYY` };
  };
  const from = side(input.from, 'from');
  if (typeof from !== 'string') return from;
  const to = side(input.to, 'to');
  if (typeof to !== 'string') return to;
  if (from > to) return { error: `from (${from}) is after to (${to})` };
  return { from, to };
}

/**
 * The names a list filter was given: a name or a list of them. Anything but
 * text is an error, not a filter quietly dropped (which would widen the result
 * to everything). Empty strings are skipped. Null when nothing was asked.
 */
function readNames(names: unknown, what: string): string[] | ToolError | null {
  if (names === undefined || names === null) return null;
  const raw = Array.isArray(names) ? names : [names];
  if (raw.some((name) => typeof name !== 'string')) {
    return { error: `${what} must be a list of names (strings)` };
  }
  const list = (raw as string[]).filter((name) => name.trim().length > 0);
  return list.length ? list : null;
}

/** True for a live row: deleted ones never count. */
function isLive(tx: TransactionWithRelations): boolean {
  return !tx.deletedAt;
}

/** The value of a row in the reporting currency, frozen at write time like Insights reads it. */
export function reportingValue(data: AssistantData, tx: TransactionWithRelations): number {
  if (tx.reportingAmount != null) return tx.reportingAmount;
  if (tx.currency === data.currency) return tx.amount;
  return data.toReporting(tx.amount, tx.currency);
}

export type Flow = 'expense' | 'income';

/**
 * The row as spending or income, or null when it is neither. Follows the
 * Insights rules: an expense, or a loan repayment the user asked to count;
 * a reimbursed expense and its refund drop out when the setting says so.
 */
export function flowOf(
  data: AssistantData,
  tx: TransactionWithRelations,
): { flow: Flow; row: TransactionWithRelations; value: number } | null {
  if (!isLive(tx)) return null;
  if (!countsTowardSpending(tx, data.reimbursementsCountAsExpense)) return null;
  if (countsAsExpenseRow(tx)) {
    const row = asSpendingRow(tx);
    const value = reportingValue(data, row);
    return Number.isFinite(value) && value > 0 ? { flow: 'expense', row, value } : null;
  }
  if (tx.type === 'income') {
    const value = reportingValue(data, tx);
    return Number.isFinite(value) && value > 0 ? { flow: 'income', row: tx, value } : null;
  }
  return null;
}

export function hoursOf(data: AssistantData, tx: TransactionWithRelations, value: number): number {
  const rate = data.hourlyRateForDate(tx.date);
  return rate > 0 ? value / rate : 0;
}

export function hasWage(data: AssistantData): boolean {
  return data.hourlyRateForDate(data.today) > 0;
}

/**
 * The one item a partial name means: a name that starts with it, or has a word
 * that does ("car" → "Car Loan", not "Healthcare"), else any name holding it.
 * Several equally good matches mean none: the model is asked to pick.
 */
export function partialMatch<T>(
  items: readonly T[],
  nameOf: (item: T) => string,
  wanted: string,
  alsoContained = false,
  /** True for an item another candidate already covers (a subcategory of a matched parent). */
  covered?: (item: T, others: readonly T[]) => boolean,
): { match?: T; ambiguous: string[] } {
  if (!wanted) return { ambiguous: [] };
  const candidates = items.filter((item) => {
    const name = normalize(nameOf(item));
    return name.includes(wanted) || (alsoContained && name.length > 2 && wanted.includes(name));
  });
  const wordStart = candidates.filter((item) =>
    ` ${normalize(nameOf(item))}`.includes(` ${wanted}`),
  );
  for (const all of [wordStart, candidates]) {
    const tier = covered ? all.filter((item) => !covered(item, all)) : all;
    if (tier.length === 1) return { match: tier[0], ambiguous: [] };
    if (tier.length > 1) return { ambiguous: tier.map(nameOf) };
  }
  return { ambiguous: [] };
}

export function normalize(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** A label for a note-like text, for grouping "GRAB*RIDE 1234" with "Grab ride". */
export function payeeKey(text: string): string {
  return normalize(text)
    .replace(/\b\d[\d ]*\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function liveCategories(data: AssistantData): Category[] {
  return data.categories.filter((category) => !category.deletedAt);
}

/**
 * Category ids for the names the model gave (a parent name brings its
 * subcategories). Matches ignore case and accents, then fall back to a
 * unique partial match. Unknown names come back as an error listing the
 * real ones, so the model can retry.
 */
export function resolveCategories(
  data: AssistantData,
  names: unknown,
): { ids: Set<string>; labels: string[] } | ToolError | null {
  const list = readNames(names, 'categories');
  if (list === null || !Array.isArray(list)) return list;
  const categories = liveCategories(data);
  const ids = new Set<string>();
  const labels: string[] = [];
  const missing: string[] = [];
  const ambiguous: string[] = [];
  for (const name of list) {
    const wanted = normalize(name);
    let matches = categories.filter((c) => c.id === name || normalize(c.name) === wanted);
    if (matches.length === 0) {
      const partial = partialMatch(
        categories,
        (c) => c.name,
        wanted,
        true,
        (c, others) => others.some((other) => other.id === c.parentId),
      );
      if (partial.match) matches = [partial.match];
      else if (partial.ambiguous.length) {
        ambiguous.push(`"${name}" (${partial.ambiguous.join(', ')})`);
        continue;
      }
    }
    if (matches.length === 0) {
      missing.push(name);
      continue;
    }
    for (const match of matches) {
      ids.add(match.id);
      labels.push(match.name);
      for (const child of categories) if (child.parentId === match.id) ids.add(child.id);
    }
  }
  if (ambiguous.length > 0) {
    return {
      error: `More than one category matches ${ambiguous.join('; ')}: give the full name`,
      hint: `Categories: ${categoryNameList(data)}`,
    };
  }
  if (missing.length > 0) {
    return {
      error: `No category named ${missing.map((m) => `"${m}"`).join(', ')}`,
      hint: `Categories: ${categoryNameList(data)}`,
    };
  }
  return { ids, labels };
}

export function categoryNameList(data: AssistantData): string {
  const categories = liveCategories(data);
  return categories
    .filter((c) => !c.parentId)
    .map((root) => {
      const children = categories.filter((c) => c.parentId === root.id).map((c) => c.name);
      return children.length ? `${root.name} (${children.join(', ')})` : root.name;
    })
    .join('; ');
}

export function resolveAccounts(
  data: AssistantData,
  names: unknown,
): { ids: Set<string>; labels: string[] } | ToolError | null {
  const list = readNames(names, 'accounts');
  if (list === null || !Array.isArray(list)) return list;
  const accounts = data.accounts.filter((a) => !a.deletedAt);
  const ids = new Set<string>();
  const labels: string[] = [];
  const missing: string[] = [];
  const ambiguous: string[] = [];
  for (const name of list) {
    const wanted = normalize(name);
    let matches = accounts.filter((a) => a.id === name || normalize(a.name) === wanted);
    if (matches.length === 0) {
      const partial = partialMatch(accounts, (a) => a.name, wanted);
      if (partial.match) matches = [partial.match];
      else if (partial.ambiguous.length) {
        ambiguous.push(`"${name}" (${partial.ambiguous.join(', ')})`);
        continue;
      }
    }
    if (matches.length === 0) missing.push(name);
    for (const match of matches) {
      ids.add(match.id);
      labels.push(match.name);
    }
  }
  if (ambiguous.length > 0) {
    return {
      error: `More than one account matches ${ambiguous.join('; ')}: give the full name`,
      hint: `Accounts: ${accounts.map((a) => a.name).join(', ')}`,
    };
  }
  if (missing.length > 0) {
    return {
      error: `No account named ${missing.map((m) => `"${m}"`).join(', ')}`,
      hint: `Accounts: ${accounts.map((a) => a.name).join(', ')}`,
    };
  }
  return { ids, labels };
}

/** Album names an unknown-album error lists. */
const MAX_HINT_ALBUMS = 30;

/**
 * Entry ids of the albums and groups the model named, matched like accounts
 * (exact, then a unique partial name). Unknown names come back as an error
 * listing the real ones.
 */
export function resolveAlbums(
  data: AssistantData,
  names: unknown,
): { ids: Set<string>; transactionIds: Set<string>; labels: string[] } | ToolError | null {
  const list = readNames(names, 'albums');
  if (list === null || !Array.isArray(list)) return list;
  const albums = data.albums ?? [];
  // A capped list, like the context's: get_albums gives the rest.
  const more = albums.length - MAX_HINT_ALBUMS;
  const hint = albums.length
    ? `Albums and groups: ${albums
        .slice(0, MAX_HINT_ALBUMS)
        .map((a) => a.name)
        .join(', ')}${more > 0 ? ` and ${more} more (get_albums lists them)` : ''}`
    : 'There are no albums or groups.';
  const ids = new Set<string>();
  const transactionIds = new Set<string>();
  const labels: string[] = [];
  const missing: string[] = [];
  const ambiguous: string[] = [];
  for (const name of list) {
    const wanted = normalize(name);
    let matches = albums.filter((a) => a.id === name || normalize(a.name) === wanted);
    if (matches.length === 0) {
      const partial = partialMatch(albums, (a) => a.name, wanted);
      if (partial.match) matches = [partial.match];
      else if (partial.ambiguous.length) {
        ambiguous.push(`"${name}" (${partial.ambiguous.join(', ')})`);
        continue;
      }
    }
    if (matches.length === 0) missing.push(name);
    for (const match of matches) {
      ids.add(match.id);
      labels.push(match.name);
      for (const id of match.transactionIds) transactionIds.add(id);
    }
  }
  if (ambiguous.length > 0) {
    return {
      error: `More than one album matches ${ambiguous.join('; ')}: give the full name`,
      hint,
    };
  }
  if (missing.length > 0) {
    return { error: `No album or group named ${missing.map((m) => `"${m}"`).join(', ')}`, hint };
  }
  return { ids, transactionIds, labels };
}

/** The words a row is searched by: its title, details, place, category and group. */
function searchText(tx: TransactionWithRelations, group?: string | null): string {
  return normalize(
    [tx.note, tx.details, tx.placeName, tx.categoryName, tx.categoryParentName, group]
      .filter(Boolean)
      .join(' '),
  );
}

export function matchesSearch(
  tx: TransactionWithRelations,
  query: string,
  group?: string | null,
): boolean {
  const words = normalize(query).split(' ').filter(Boolean);
  if (words.length === 0) return true;
  const text = searchText(tx, group);
  return words.every((word) => text.includes(word));
}

/** The row's root category (its parent when it is a subcategory). */
export function rootCategoryOf(
  data: AssistantData,
  tx: TransactionWithRelations,
): { id: string; name: string; icon: string | null } | null {
  if (!tx.categoryId) return null;
  const byId = categoryById(data);
  const category = byId.get(tx.categoryId);
  if (!category) return null;
  const root = category.parentId ? (byId.get(category.parentId) ?? category) : category;
  return { id: root.id, name: root.name, icon: root.icon };
}

const categoryMaps = new WeakMap<readonly Category[], Map<string, Category>>();

export function categoryById(data: AssistantData): Map<string, Category> {
  let map = categoryMaps.get(data.categories);
  if (!map) {
    map = new Map(data.categories.map((category) => [category.id, category]));
    categoryMaps.set(data.categories, map);
  }
  return map;
}

/** What a transaction is called on its row: its title, else its category. */
export function titleOf(tx: TransactionWithRelations): string {
  return tx.note?.trim() || tx.placeName || tx.categoryName || '';
}
