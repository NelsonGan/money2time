import { isBillPaymentEntry } from '~/features/albums/lib/albumBillSides';
import { countsInAlbumBreakdown, personalBreakdownRow } from '~/features/albums/lib/memberShare';
import { buildBudgetSummary } from '~/features/budget/lib/budgetMath';
import { budgetCoveringDay, budgetPeriodRange } from '~/features/budget/lib/budgetPeriods';
import {
  assetHistoryTotalForMonth,
  buildAssetHistoryLedger,
} from '~/features/insights/assetHistory';
import { buildInstalmentPlans } from '~/features/instalments/lib/instalmentPlan';
import { loanInterestModelOf } from '~/features/loans/lib/loanMath';
import { countsTowardSpending } from '~/features/reimbursements/lib/reimbursementMath';
import type { AccountType, BudgetPeriod, TransactionWithRelations } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { getNetAssetContribution, isLiabilityAccountType } from '~/utils/accountBalances';
import {
  projectRecurringOccurrences,
  recurringAmountPerMonth,
  recurringRunFeeSpend,
  recurringRunRuleId,
  recurringRunSpend,
} from '~/utils/recurringRules';
import { asSpendingRow } from '~/utils/spending';

import {
  creditFacts,
  factFields,
  goalFacts,
  instalmentCounts,
  loanFacts,
  planEnd,
  sharedBalances,
} from './accountFacts';
import {
  addDays,
  currentMonthKey,
  type DayRange,
  daysBetween,
  type Flow,
  flowOf,
  hasWage,
  hours,
  hoursOf,
  isDayKey,
  isMonthKey,
  matchesSearch,
  money,
  monthKeyOf,
  monthRange,
  payeeKey,
  ratio,
  readRange,
  reportingValue,
  resolveAccounts,
  resolveAlbums,
  resolveCategories,
  rootCategoryOf,
  shiftMonthKey,
  titleOf,
  txDay,
  WEEKDAY_NAMES,
  weekdayOf,
  weekStartOf,
} from './data';
import { getGroup } from './groupTool';
import type {
  AssistantData,
  Cell,
  Column,
  ColumnFormat,
  Row,
  SeriesInfo,
  ToolError,
  ToolOutput,
} from './types';
import { isToolError } from './types';

type Input = Record<string, unknown>;

/** Groups a breakdown or series can be cut by. */
const GROUPS = [
  'none',
  'category',
  'subcategory',
  'account',
  'payee',
  'place',
  'sentiment',
  'year',
  'month',
  'week',
  'day',
  'weekday',
] as const;
type GroupBy = (typeof GROUPS)[number];
const TIME_GROUPS = new Set<GroupBy>(['year', 'month', 'week', 'day']);

/** Days a `day` series may span, so one call cannot return thousands of rows. */
const MAX_DAY_ROWS = 400;
/** The longest week and month series a tool returns, so a result stays a few KB. */
const MAX_WEEK_ROWS = 160;
const MAX_MONTH_ROWS = 180;
const MAX_LIST = 50;

interface FlowItem {
  tx: TransactionWithRelations;
  /** The row as spending sees it (a counted repayment reads as an expense on its funding account). */
  row: TransactionWithRelations;
  flow: Flow;
  value: number;
  day: string;
}

/**
 * Where a word search's matches sit, when they span several categories
 * ("grab" finds rides and GrabFood): so an answer can say what the total
 * mixes, or narrow it to the category asked about. Null for one category.
 */
function searchCategories(items: readonly FlowItem[]): string | null {
  const totals = new Map<string, { value: number; count: number }>();
  for (const { row, value } of items) {
    const label = !row.categoryId
      ? 'Uncategorized'
      : row.categoryParentName
        ? `${row.categoryParentName} › ${row.categoryName ?? ''}`
        : (row.categoryName ?? 'Uncategorized');
    const entry = totals.get(label) ?? { value: 0, count: 0 };
    entry.value += value;
    entry.count += 1;
    totals.set(label, entry);
  }
  if (totals.size < 2) return null;
  return [...totals]
    .sort((a, b) => b[1].value - a[1].value)
    .slice(0, 6)
    .map(([label, entry]) => `${label} ${money(entry.value)} (${entry.count})`)
    .join('; ');
}

function str(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function num(value: unknown): number | undefined {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined;
}

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = num(value);
  if (n === undefined) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function readGroup(value: unknown, fallback: GroupBy): GroupBy | ToolError {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'string' && (GROUPS as readonly string[]).includes(value)) {
    return value as GroupBy;
  }
  return { error: `group_by must be one of ${GROUPS.join(', ')}` };
}

/** The earliest live entry, so an open-ended search covers all history. */
function firstDay(data: AssistantData): string {
  let first = data.today;
  for (const tx of data.transactions) {
    if (tx.deletedAt) continue;
    const day = txDay(tx);
    if (day < first) first = day;
  }
  return first;
}

interface Filters {
  categories: Set<string> | null;
  excluded: Set<string> | null;
  accounts: Set<string> | null;
  search: string | undefined;
  /** Group (album) name of an entry, which a search also matches. */
  groupOf: (tx: TransactionWithRelations) => string | null;
  /** Ids of the entries in the albums and groups asked for. */
  albums: Set<string> | null;
  /** Original currencies (ISO codes) the entry was paid in. */
  currencies: Set<string> | null;
  min: number | undefined;
  max: number | undefined;
  sentiment: string | undefined;
  /** Expenses marked to be paid back: still waiting, or paid back. */
  reimbursement: 'pending' | 'paid' | undefined;
  /** With (true) or without (false) a receipt attached. */
  receipt: boolean | undefined;
}

/** ISO currency codes; a code that is not one is an error, not a filter quietly dropped. */
function readCurrencies(value: unknown): Set<string> | ToolError | null {
  if (value === undefined || value === null) return null;
  const list = (Array.isArray(value) ? value : [value]).filter(
    (c) => !(typeof c === 'string' && c.trim() === ''),
  );
  if (list.length === 0) return null;
  const bad = list.filter((c) => typeof c !== 'string' || !/^[a-z]{3}$/i.test(c.trim()));
  if (bad.length) {
    return { error: `currencies must be ISO codes such as JPY, not ${JSON.stringify(bad)}` };
  }
  return new Set((list as string[]).map((c) => c.trim().toUpperCase()));
}

/** An optional number; text that is not one is an error. */
function readAmount(value: unknown, key: string): number | undefined | ToolError {
  if (value === undefined || value === null || value === '') return undefined;
  const n = num(value);
  return n === undefined ? { error: `${key} must be a number` } : n;
}

/** An optional choice among `allowed`; anything else is an error. */
function readChoice<T extends string>(
  value: unknown,
  key: string,
  allowed: readonly T[],
): T | undefined | ToolError {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'string' && (allowed as readonly string[]).includes(value.trim())) {
    return value.trim() as T;
  }
  return { error: `${key} must be one of ${allowed.join(', ')}` };
}

function isError(value: unknown): value is ToolError {
  return !!value && typeof value === 'object' && 'error' in value;
}

function readFilters(data: AssistantData, input: Input): Filters | ToolError {
  const categories = resolveCategories(data, input.categories);
  if (categories && isToolError(categories as ToolOutput)) return categories as ToolError;
  const excluded = resolveCategories(data, input.exclude_categories);
  if (excluded && isToolError(excluded as ToolOutput)) return excluded as ToolError;
  const accounts = resolveAccounts(data, input.accounts);
  if (accounts && isToolError(accounts as ToolOutput)) return accounts as ToolError;
  const albums = resolveAlbums(data, input.albums);
  if (albums && isToolError(albums as ToolOutput)) return albums as ToolError;
  const currencies = readCurrencies(input.currencies);
  if (isError(currencies)) return currencies;
  const min = readAmount(input.min_amount, 'min_amount');
  if (isError(min)) return min;
  const max = readAmount(input.max_amount, 'max_amount');
  if (isError(max)) return max;
  const sentiment = readChoice(input.sentiment, 'sentiment', ['happy', 'neutral', 'sad']);
  if (isError(sentiment)) return sentiment;
  const reimbursement = readChoice(input.reimbursement, 'reimbursement', ['pending', 'paid']);
  if (isError(reimbursement)) return reimbursement;
  if (input.receipt !== undefined && input.receipt !== null && typeof input.receipt !== 'boolean') {
    return { error: 'receipt must be true or false' };
  }
  return {
    categories: (categories as { ids: Set<string> } | null)?.ids ?? null,
    excluded: (excluded as { ids: Set<string> } | null)?.ids ?? null,
    accounts: (accounts as { ids: Set<string> } | null)?.ids ?? null,
    search: str(input.search),
    groupOf: (tx) => data.albumOf?.(tx.id)?.name ?? null,
    albums: (albums as { transactionIds: Set<string> } | null)?.transactionIds ?? null,
    currencies,
    min,
    max,
    sentiment,
    reimbursement,
    receipt: typeof input.receipt === 'boolean' ? input.receipt : undefined,
  };
}

/** An entry on one of the accounts: a transfer is on both of its ends. */
function touchesAccount(row: TransactionWithRelations, ids: Set<string>): boolean {
  if (row.accountId && ids.has(row.accountId)) return true;
  return (
    row.type === 'transfer' &&
    ((!!row.fromAccountId && ids.has(row.fromAccountId)) ||
      (!!row.toAccountId && ids.has(row.toAccountId)))
  );
}

function passes(item: FlowItem, filters: Filters): boolean {
  const { row } = item;
  if (filters.categories && !(row.categoryId && filters.categories.has(row.categoryId))) {
    return false;
  }
  if (filters.excluded && row.categoryId && filters.excluded.has(row.categoryId)) return false;
  if (filters.accounts && !touchesAccount(row, filters.accounts)) return false;
  if (filters.albums && !filters.albums.has(item.tx.id)) return false;
  if (filters.search && !matchesSearch(item.tx, filters.search, filters.groupOf(item.tx)))
    return false;
  if (filters.currencies && !filters.currencies.has((item.tx.currency ?? '').toUpperCase()))
    return false;
  if (filters.min !== undefined && item.value < filters.min) return false;
  if (filters.max !== undefined && item.value > filters.max) return false;
  if (filters.sentiment && item.tx.sentiment !== filters.sentiment) return false;
  if (filters.reimbursement) {
    if (!item.tx.reimbursable) return false;
    if ((filters.reimbursement === 'paid') !== Boolean(item.tx.reimbursedAt)) return false;
  }
  if (filters.receipt !== undefined && Boolean(item.tx.receiptUri) !== filters.receipt)
    return false;
  return true;
}

/**
 * The data a grouping reads. Looking inside named albums ("Danang by
 * category") counts their entries in their own categories, or the whole
 * result would be one line per album.
 */
function groupingData(data: AssistantData, input: Input): AssistantData {
  return namesAlbums(input) ? { ...data, albumOf: undefined } : data;
}

/** Whether the input names an album, the way resolveAlbums reads it (an empty list is none). */
function namesAlbums(input: Input): boolean {
  const names = Array.isArray(input.albums) ? input.albums : [input.albums];
  return names.some((name) => typeof name === 'string' && name.trim().length > 0);
}

/** Asked for claims, they count even when the setting leaves them out of spending. */
function withClaims(data: AssistantData, filters: Filters): AssistantData {
  return filters.reimbursement ? { ...data, reimbursementsCountAsExpense: true } : data;
}

function collect(
  data: AssistantData,
  range: DayRange,
  wanted: Flow | 'both',
  filters: Filters,
): FlowItem[] {
  const items: FlowItem[] = [];
  const flowData = withClaims(data, filters);
  for (const tx of data.transactions) {
    const day = txDay(tx);
    if (day < range.from || day > range.to) continue;
    const flow = flowOf(flowData, tx);
    if (!flow) continue;
    if (wanted !== 'both' && flow.flow !== wanted) continue;
    const item = { tx, row: flow.row, flow: flow.flow, value: flow.value, day };
    if (passes(item, filters)) items.push(item);
  }
  return items;
}

/**
 * A range running past today counts only up to today: entries dated later
 * (a planned bill, an instalment) have not been spent yet. The rest of the
 * range is given apart, so its planned part can be named on its own.
 */
function splitAtToday(
  data: AssistantData,
  range: DayRange,
): { done: DayRange; later: DayRange | null } {
  if (range.from <= data.today && range.to > data.today) {
    return {
      done: { from: range.from, to: data.today },
      later: { from: addDays(data.today, 1), to: range.to },
    };
  }
  return { done: range, later: null };
}

/** The planned part of a running range, for meta: what it comes to and how many entries. */
function afterTodayMeta(items: readonly FlowItem[], cashflow = false): Record<string, Cell> {
  if (items.length === 0) return {};
  const sum = (flow?: Flow) =>
    money(items.filter((x) => !flow || x.flow === flow).reduce((s, x) => s + x.value, 0));
  return cashflow
    ? {
        after_today_income: sum('income'),
        after_today_expense: sum('expense'),
        after_today_count: items.length,
      }
    : { after_today: sum(), after_today_count: items.length };
}

const WEEKDAYS = WEEKDAY_NAMES.map((name) => name.slice(0, 3));

interface GroupKey {
  key: string;
  label: string;
  icon?: string | null;
  categoryId?: string | null;
  /** A group's (album's) own line: drawn with the group's icon or initial. */
  album?: boolean;
}

function groupKeyOf(data: AssistantData, item: FlowItem, group: GroupBy): GroupKey {
  const { row, tx } = item;
  switch (group) {
    case 'none':
      return { key: 'all', label: 'Total' };
    case 'category': {
      // Like the Insights breakdown: an entry in a group (album) counts on
      // that group's own line, everything else on its root category.
      const album = data.albumOf?.(tx.id);
      if (album)
        return {
          key: `album:${album.id}`,
          label: album.name,
          icon: album.icon ?? null,
          album: true,
        };
      if (row.albumCategory) {
        return {
          key: `albumCategory:${row.albumCategory}`,
          label: row.categoryName ?? row.albumCategory,
          icon: row.categoryIcon,
        };
      }
      const root = rootCategoryOf(data, row);
      return root
        ? { key: root.id, label: root.name, icon: root.icon, categoryId: root.id }
        : { key: 'none', label: 'Uncategorized' };
    }
    case 'subcategory': {
      if (row.albumCategory) {
        return {
          key: `albumCategory:${row.albumCategory}`,
          label: row.categoryName ?? row.albumCategory,
          icon: row.categoryIcon,
        };
      }
      if (!row.categoryId) return { key: 'none', label: 'Uncategorized' };
      const name = row.categoryParentName
        ? `${row.categoryParentName} › ${row.categoryName ?? ''}`
        : (row.categoryName ?? 'Uncategorized');
      return {
        key: row.categoryId,
        label: name,
        icon: row.categoryIcon,
        categoryId: row.categoryId,
      };
    }
    case 'account': {
      const account = data.accounts.find((a) => a.id === row.accountId);
      return { key: row.accountId ?? 'none', label: account?.name ?? 'No account' };
    }
    case 'payee': {
      const title = titleOf(tx);
      const key = payeeKey(title);
      return key ? { key, label: title } : { key: 'none', label: 'No title' };
    }
    case 'place':
      return tx.placeName
        ? { key: tx.placeName.toLowerCase(), label: tx.placeName }
        : { key: 'none', label: 'No place' };
    case 'sentiment':
      return { key: tx.sentiment, label: tx.sentiment };
    case 'year':
      // Calendar years, like the year ranges: a payday cycle would put late
      // December in next year's January and split a single year in two.
      return { key: item.day.slice(0, 4), label: item.day.slice(0, 4) };
    case 'month': {
      const month = monthKeyOf(data, tx);
      return { key: month, label: month };
    }
    case 'week': {
      const week = weekStartOf(item.day, data.weekStartsOn);
      return { key: week, label: week };
    }
    case 'day':
      return { key: item.day, label: item.day };
    case 'weekday': {
      const weekday = weekdayOf(item.day);
      return { key: String((weekday - data.weekStartsOn + 7) % 7), label: WEEKDAYS[weekday] };
    }
  }
}

/** An error the model can act on when a time series would run too long to send. */
function seriesTooLong(group: GroupBy, range: DayRange): ToolError | null {
  const days = daysBetween(range.from, range.to);
  if (group === 'day' && days >= MAX_DAY_ROWS) {
    return { error: `group_by day covers at most ${MAX_DAY_ROWS} days; use week or month` };
  }
  if (group === 'week' && days / 7 >= MAX_WEEK_ROWS) {
    return { error: `group_by week covers at most ${MAX_WEEK_ROWS} weeks; use month` };
  }
  if (group === 'month' && days / 30.44 >= MAX_MONTH_ROWS) {
    return { error: `group_by month covers at most ${MAX_MONTH_ROWS} months; use year` };
  }
  return null;
}

/** The key of the time bucket that holds today, as `timeBuckets` writes it. */
function currentBucketKey(data: AssistantData, group: GroupBy): string | null {
  return bucketKeyOf(data, group, data.today);
}

/** The time bucket a day falls in (its key sorts with the others), or null for other groups. */
function bucketKeyOf(data: AssistantData, group: GroupBy, day: string): string | null {
  if (group === 'day') return day;
  if (group === 'week') return weekStartOf(day, data.weekStartsOn);
  if (group === 'month') return monthKeyOf(data, { date: day });
  if (group === 'year') return day.slice(0, 4);
  return null;
}

/** Every bucket of a time series in the range, so empty months read as 0, not as missing. */
function timeBuckets(data: AssistantData, group: GroupBy, range: DayRange): GroupKey[] {
  const keys: GroupKey[] = [];
  if (group === 'day') {
    for (let day = range.from; day <= range.to && keys.length < MAX_DAY_ROWS; ) {
      keys.push({ key: day, label: day });
      day = addDays(day, 1);
    }
  } else if (group === 'week') {
    for (let week = weekStartOf(range.from, data.weekStartsOn); week <= range.to; ) {
      keys.push({ key: week, label: week });
      week = addDays(week, 7);
    }
  } else if (group === 'month') {
    const last = monthKeyOf(data, { date: range.to });
    for (let month = monthKeyOf(data, { date: range.from }); month <= last; ) {
      keys.push({ key: month, label: month });
      month = shiftMonthKey(month, 1);
    }
  } else if (group === 'year') {
    for (let year = Number(range.from.slice(0, 4)); year <= Number(range.to.slice(0, 4)); year++) {
      keys.push({ key: String(year), label: String(year) });
    }
  } else if (group === 'weekday') {
    for (let i = 0; i < 7; i++) {
      keys.push({ key: String(i), label: WEEKDAYS[(i + data.weekStartsOn) % 7] });
    }
  }
  return keys;
}

function labelFormat(group: GroupBy): ColumnFormat {
  if (group === 'month') return 'month';
  if (group === 'week') return 'week';
  if (group === 'day') return 'date';
  if (group === 'weekday') return 'weekday';
  return 'text';
}

interface Bucket extends GroupKey {
  value: number;
  count: number;
  hours: number;
  income: number;
  expense: number;
}

function bucketize(
  data: AssistantData,
  items: FlowItem[],
  group: GroupBy,
  range: DayRange,
): Bucket[] {
  const buckets = new Map<string, Bucket>();
  const ensure = (key: GroupKey) => {
    let bucket = buckets.get(key.key);
    if (!bucket) {
      bucket = { ...key, value: 0, count: 0, hours: 0, income: 0, expense: 0 };
      buckets.set(key.key, bucket);
    }
    return bucket;
  };
  if (TIME_GROUPS.has(group) || group === 'weekday') {
    timeBuckets(data, group, range).forEach(ensure);
  }
  for (const item of items) {
    const bucket = ensure(groupKeyOf(data, item, group));
    bucket.count += 1;
    if (item.flow === 'income') bucket.income += item.value;
    else bucket.expense += item.value;
    bucket.value += item.value;
    bucket.hours += hoursOf(data, item.tx, item.value);
  }
  return [...buckets.values()];
}

/**
 * Groups a breakdown keeps by name before the rest become "Other": one less
 * than the limit, so the rows stay within it, but never none (a limit of 1
 * still names the biggest group).
 */
function keptBeforeOther(limit: number): number {
  return Math.max(1, limit - 1);
}

function readFlow(value: unknown): 'expense' | 'income' | 'cashflow' | ToolError {
  if (value === undefined || value === null || value === '') return 'expense';
  if (value === 'expense' || value === 'income' || value === 'cashflow') return value;
  return { error: 'type must be expense, income or cashflow' };
}

// ── summarize ────────────────────────────────────────────────────────────────

function summarize(data: AssistantData, input: Input, ref: string): ToolOutput {
  const type = readFlow(input.type);
  if (typeof type !== 'string') return type;
  const filters = readFilters(data, input);
  if (isToolError(filters as ToolOutput)) return filters as ToolError;
  const defaultRange = filtersAskAllTime(input)
    ? { from: firstDay(data), to: data.today }
    : undefined;
  const range = readRange(data, input, defaultRange);
  if ('error' in range) return range;
  const group = readGroup(input.group_by, type === 'cashflow' ? 'month' : 'category');
  if (typeof group !== 'string') return group;
  const tooLong = seriesTooLong(group, range);
  if (tooLong) return tooLong;
  const wanted = type === 'cashflow' ? 'both' : type;
  // Up to today only; what is dated later in the range is planned (meta after_today).
  const { done, later } = splitAtToday(data, range);
  const items = collect(data, done, wanted, filters as Filters);
  const planned = later ? collect(data, later, wanted, filters as Filters) : [];
  const buckets = bucketize(groupingData(data, input), items, group, range);
  const isTime = TIME_GROUPS.has(group) || group === 'weekday';
  const wage = hasWage(data);
  const meta: Record<string, Cell> = { type, from: range.from, to: range.to, group_by: group };
  if (range.to > data.today && range.from <= data.today) {
    meta.in_progress_until = data.today;
    // The bucket holding today, for the app's charts to open on (a payday
    // cycle's month can start before or after the calendar month).
    const current = currentBucketKey(data, group);
    if (current) meta._current = current;
  }
  Object.assign(meta, afterTodayMeta(planned, type === 'cashflow'));

  if (type === 'cashflow') {
    let shown = buckets;
    if (!isTime) {
      buckets.sort((a, b) => b.income + b.expense - (a.income + a.expense));
      const limit = clampInt(input.limit, 12, 1, MAX_LIST);
      if (buckets.length > limit) {
        const keep = keptBeforeOther(limit);
        const rest = buckets.slice(keep);
        shown = [
          ...buckets.slice(0, keep),
          {
            key: 'other',
            label: `Other (${rest.length})`,
            value: rest.reduce((sum, b) => sum + b.value, 0),
            count: rest.reduce((sum, b) => sum + b.count, 0),
            hours: rest.reduce((sum, b) => sum + b.hours, 0),
            income: rest.reduce((sum, b) => sum + b.income, 0),
            expense: rest.reduce((sum, b) => sum + b.expense, 0),
          },
        ];
      }
    }
    const rows: Row[] = shown.map((b) => ({
      _key: b.key,
      label: b.label,
      income: money(b.income),
      expense: money(b.expense),
      net: money(b.income - b.expense),
      saved: savedRatio(b.income, b.expense),
    }));
    const income = buckets.reduce((s, b) => s + b.income, 0);
    const expense = buckets.reduce((s, b) => s + b.expense, 0);
    Object.assign(meta, {
      income: money(income),
      expense: money(expense),
      net: money(income - expense),
      saved: savedRatio(income, expense),
    });
    return {
      ref,
      kind: 'cashflow',
      columns: [
        { key: 'label', format: labelFormat(group) },
        { key: 'income', format: 'money' },
        { key: 'expense', format: 'money' },
        { key: 'net', format: 'signed_money' },
        { key: 'saved', format: 'percent' },
      ],
      rows,
      meta,
      open: { screen: 'insights', insight: 'savings_rate' },
    };
  }

  const total = buckets.reduce((s, b) => s + b.value, 0);
  const totalHours = buckets.reduce((s, b) => s + b.hours, 0);
  if (isTime) {
    if (group !== 'weekday') buckets.sort((a, b) => a.key.localeCompare(b.key));
    else buckets.sort((a, b) => Number(a.key) - Number(b.key));
  } else {
    buckets.sort((a, b) => b.value - a.value);
  }
  const limit = clampInt(input.limit, 12, 1, MAX_LIST);
  let shown = buckets;
  if (!isTime && buckets.length > limit) {
    const keep = keptBeforeOther(limit);
    shown = buckets.slice(0, keep);
    const rest = buckets.slice(keep);
    shown.push({
      key: 'other',
      label: `Other (${rest.length})`,
      value: rest.reduce((s, b) => s + b.value, 0),
      count: rest.reduce((s, b) => s + b.count, 0),
      hours: rest.reduce((s, b) => s + b.hours, 0),
      income: 0,
      expense: 0,
    });
  }
  const split = isTime ? splitSeries(data, items, group, input) : null;
  if (split && isToolError(split as ToolOutput)) return split as ToolError;
  const splitBy = split as SplitResult | null;
  const rows: Row[] = shown.map((b) => {
    const row: Row = { _key: b.key, label: b.label };
    if (splitBy) {
      for (const s of splitBy.series) row[s.key] = money(splitBy.values.get(b.key)?.get(s.id) ?? 0);
    }
    row.value = money(b.value);
    row.count = b.count;
    if (!isTime) row.share = ratio(b.value, total);
    if (wage) row.hours = hours(b.hours);
    if (b.icon) row._icon = b.icon;
    if (b.album) {
      row._album = true;
      // The model reads it too: an album's line is a trip or event, not a category.
      if (!isTime) row.album = true;
    }
    if (b.categoryId) row._categoryId = b.categoryId;
    return row;
  });
  const columns: Column[] = [
    { key: 'label', format: labelFormat(group) },
    ...(splitBy?.series.map((s): Column => ({ key: s.key, format: 'money' })) ?? []),
    { key: 'value', format: 'money' },
    { key: 'count', format: 'count' },
  ];
  if (!isTime) columns.push({ key: 'share', format: 'percent' });
  if (wage) columns.push({ key: 'hours', format: 'hours' });
  Object.assign(meta, { total: money(total), count: items.length });
  if (wage) meta.hours = hours(totalHours);
  if ((filters as Filters).search && group !== 'category' && group !== 'subcategory') {
    const where = searchCategories(items);
    if (where) meta.search_categories = where;
  }
  if (isTime && buckets.length > 0) {
    // Buckets after today hold nothing yet (what is planned there is
    // after_today), and buckets the range only partly covers (a payday month
    // cut by a calendar year, the week a range starts mid-way): neither is
    // ranked or averaged.
    const current = TIME_GROUPS.has(group) ? bucketKeyOf(data, group, data.today) : null;
    const due = current ? buckets.filter((b) => b.key <= current) : buckets;
    const whole = due.filter((b) => !isPartialBucket(data, group, b.key, range));
    const ranked = whole.length > 0 ? whole : due.length > 0 ? due : buckets;
    if (whole.length < due.length) {
      meta.partial = due
        .filter((b) => !whole.includes(b))
        .map((b) => b.label)
        .join(', ');
    }
    // The average leaves out a bucket still running, which would drag it down,
    // and those before anything was recorded (zeros that are not spending).
    const started = bucketKeyOf(data, group, firstDay(data));
    const complete = ranked.filter(
      (b) => !isOngoingBucket(data, group, b.key) && (!started || b.key >= started),
    );
    const base = complete.length > 0 ? complete : ranked;
    meta.average = money(base.reduce((s, b) => s + b.value, 0) / base.length);
    if (started && ranked[0].key < started && complete.length > 0) {
      meta.average_from = complete[0].label;
    }
    const peak = ranked.reduce((best, b) => (b.value > best.value ? b : best), ranked[0]);
    meta.peak = peak.label;
    // The top few read off, so "which days / months were biggest" is not ranked by eye.
    if (ranked.length > 3) {
      meta.highest = [...ranked]
        .filter((b) => b.value > 0)
        .sort((x, y) => y.value - x.value)
        .slice(0, 3)
        .map((b) => `${b.label} ${money(b.value)}`)
        .join('; ');
    }
  }
  const days = daysBetween(range.from, range.to < data.today ? range.to : data.today) + 1;
  if (days > 0) meta.per_day = money(total / days);
  if (splitBy) meta.split_by = splitBy.group;
  return {
    ref,
    kind: isTime ? 'series' : 'breakdown',
    columns,
    rows,
    meta,
    ...(splitBy ? { series: splitBy.series.map(({ id: _id, ...rest }) => rest) } : {}),
    open: {
      screen: 'insights',
      insight: isTime
        ? type === 'income'
          ? 'income_trend'
          : 'expense_trend'
        : type === 'income'
          ? 'income_breakdown'
          : 'expense_breakdown',
    },
  };
}

/** Groups a time series can be split into, one line or stack per group. */
const SPLIT_GROUPS = new Set<GroupBy>([
  'category',
  'subcategory',
  'account',
  'payee',
  'place',
  'sentiment',
]);
/** Keys a series column may not take, since the row already uses them. */
const RESERVED_KEYS = new Set(['label', 'value', 'count', 'hours', 'share']);

interface SplitResult {
  group: GroupBy;
  /** In the order drawn: the biggest first, "Other" last. `key` is the row key (the label). */
  series: (SeriesInfo & { id: string })[];
  /** Time bucket key → series id → total. */
  values: Map<string, Map<string, number>>;
}

/**
 * A time series cut into its biggest groups (`split_by`): one column per
 * group, named by the group, so the chart can stack or draw a line for each.
 * Groups past `split_limit` (default 5, at most 8) add up to one "Other".
 */
function splitSeries(
  data: AssistantData,
  items: FlowItem[],
  group: GroupBy,
  input: Input,
): SplitResult | ToolError | null {
  if (input.split_by === undefined || input.split_by === null || input.split_by === 'none')
    return null;
  const by = readGroup(input.split_by, 'category');
  if (typeof by !== 'string') return by;
  if (!SPLIT_GROUPS.has(by)) {
    return { error: `split_by must be one of ${[...SPLIT_GROUPS].join(', ')}` };
  }
  const limit = clampInt(input.split_limit, 5, 1, 8);
  // Splitting named categories ("Food, Transport and Lifestyle") counts a
  // group's (album's) entries in their own category, or a trip would take a
  // line of its own that the question never asked about.
  const keyData =
    by === 'category' && input.categories !== undefined
      ? { ...data, albumOf: undefined }
      : groupingData(data, input);
  const totals = new Map<string, GroupKey & { total: number }>();
  const cells: { time: string; id: string; value: number }[] = [];
  for (const item of items) {
    const key = groupKeyOf(keyData, item, by);
    const entry = totals.get(key.key) ?? { ...key, total: 0 };
    entry.total += item.value;
    totals.set(key.key, entry);
    cells.push({ time: groupKeyOf(data, item, group).key, id: key.key, value: item.value });
  }
  const ranked = [...totals.values()].sort((a, b) => b.total - a.total);
  const kept = ranked.length > limit ? ranked.slice(0, limit - 1) : ranked;
  const keptIds = new Set(kept.map((entry) => entry.key));
  const rest = ranked.length - kept.length;
  const used = new Set<string>();
  const uniqueKey = (label: string) => {
    let base = label.startsWith('_') ? label.slice(1) || 'Other' : label;
    if (RESERVED_KEYS.has(base.toLowerCase())) base = `${base} `;
    let key = base;
    for (let n = 2; used.has(key); n++) key = `${base} (${n})`;
    used.add(key);
    return key;
  };
  const series: SplitResult['series'] = kept.map((entry) => {
    const info: SplitResult['series'][number] = { id: entry.key, key: uniqueKey(entry.label) };
    if (entry.icon) info.icon = entry.icon;
    if (entry.album) info.album = true;
    if (entry.categoryId) info.categoryId = entry.categoryId;
    return info;
  });
  if (rest > 0) series.push({ id: '__other', key: uniqueKey(`Other (${rest})`), other: true });
  const values = new Map<string, Map<string, number>>();
  for (const cell of cells) {
    const id = keptIds.has(cell.id) ? cell.id : '__other';
    const row = values.get(cell.time) ?? new Map<string, number>();
    row.set(id, (row.get(id) ?? 0) + cell.value);
    values.set(cell.time, row);
  }
  return { group: by, series, values };
}

/** Savings rate; null when there is too little income for a rate to mean anything. */
function savedRatio(income: number, expense: number): number | null {
  const value = ratio(income - expense, income);
  return value === null || value < -1 ? null : value;
}

/** A search (words or currencies) with no dates looks across all history. */
function filtersAskAllTime(input: Input): boolean {
  return (
    input.from === undefined &&
    input.to === undefined &&
    (!!str(input.search) ||
      input.currencies !== undefined ||
      namesAlbums(input) ||
      input.reimbursement === 'pending' ||
      input.reimbursement === 'paid')
  );
}

/**
 * Whether the range covers only part of a time bucket: it starts after the
 * bucket does, or ends before it does (an end at today or later is a bucket
 * still running, which the average handles on its own).
 */
function isPartialBucket(
  data: AssistantData,
  group: GroupBy,
  key: string,
  range: DayRange,
): boolean {
  let span: DayRange;
  if (group === 'week') span = { from: key, to: addDays(key, 6) };
  else if (group === 'month') span = monthRange(data, key);
  else if (group === 'year') span = { from: `${key}-01-01`, to: `${key}-12-31` };
  else return false;
  return span.from < range.from || (span.to > range.to && range.to < data.today);
}

function isOngoingBucket(data: AssistantData, group: GroupBy, key: string): boolean {
  if (group === 'month') return key === currentMonthKey(data);
  if (group === 'week') return key === weekStartOf(data.today, data.weekStartsOn);
  if (group === 'year') return key === data.today.slice(0, 4);
  if (group === 'day') return key === data.today;
  return false;
}

// ── compare ──────────────────────────────────────────────────────────────────

function compare(data: AssistantData, input: Input, ref: string): ToolOutput {
  const type = readFlow(input.type);
  if (typeof type !== 'string') return type;
  if (type === 'cashflow') return { error: 'compare takes type expense or income' };
  const filters = readFilters(data, input);
  if (isToolError(filters as ToolOutput)) return filters as ToolError;
  const thisMonth = monthRange(data, currentMonthKey(data));
  const lastMonth = monthRange(data, shiftMonthKey(currentMonthKey(data), -1));
  // A bare string ("2026-11") is that one period.
  const asRange = (value: unknown): Input | null => {
    if (value === undefined || value === null) return {};
    if (typeof value === 'string') return { from: value, to: value };
    return typeof value === 'object' && !Array.isArray(value) ? (value as Input) : null;
  };
  const periodInput = asRange(input.period);
  if (!periodInput) return { error: 'period must be {from, to} or one date string' };
  const baselineInput = asRange(input.baseline);
  if (!baselineInput) return { error: 'baseline must be {from, to} or one date string' };
  const period = readRange(data, periodInput, thisMonth);
  if ('error' in period) return { error: `period: ${period.error}` };
  const baseline = readRange(data, baselineInput, lastMonth);
  if ('error' in baseline) return { error: `baseline: ${baseline.error}` };
  const group = readGroup(input.group_by, 'category');
  if (typeof group !== 'string') return group;
  if (TIME_GROUPS.has(group))
    return { error: 'compare groups by a category-like field; use summarize for a time series' };

  // A period still running is compared like for like: a baseline of the same
  // length (last month, the same month last year, last year) counts only up
  // to the same day, in its total and in every group.
  const running = period.to >= data.today && period.from <= data.today;
  const lengthOf = (range: DayRange) => daysBetween(range.from, range.to) + 1;
  // "1–9 Dec" asked as days is still this month so far, not a 9-day period;
  // the same for this year and this week so far.
  const year = data.today.slice(0, 4);
  const week = weekStartOf(data.today, data.weekStartsOn);
  const unit: DayRange =
    period.to !== data.today
      ? period
      : period.from === thisMonth.from
        ? thisMonth
        : period.from === `${year}-01-01`
          ? { from: period.from, to: `${year}-12-31` }
          : period.from === week
            ? { from: week, to: addDays(week, 6) }
            : period;
  const sameLength = Math.abs(lengthOf(unit) - lengthOf(baseline)) <= 3;
  const elapsed = running ? daysBetween(period.from, data.today) : 0;
  const cutDay = addDays(baseline.from, elapsed);
  const cut: DayRange =
    running && sameLength && cutDay < baseline.to ? { from: baseline.from, to: cutDay } : baseline;

  const keyed = groupingData(data, input);
  // Each side up to today: entries dated later have not been spent yet.
  const periodSplit = splitAtToday(data, period);
  const a = bucketize(
    keyed,
    collect(data, periodSplit.done, type, filters as Filters),
    group,
    period,
  );
  const b = bucketize(
    keyed,
    collect(data, splitAtToday(data, cut).done, type, filters as Filters),
    group,
    cut,
  );
  const byKey = new Map<
    string,
    {
      label: string;
      icon?: string | null;
      album?: boolean;
      cat?: string | null;
      a: number;
      b: number;
    }
  >();
  for (const bucket of a)
    byKey.set(bucket.key, {
      label: bucket.label,
      icon: bucket.icon,
      album: bucket.album,
      cat: bucket.categoryId,
      a: bucket.value,
      b: 0,
    });
  for (const bucket of b) {
    const entry = byKey.get(bucket.key);
    if (entry) entry.b = bucket.value;
    else
      byKey.set(bucket.key, {
        label: bucket.label,
        icon: bucket.icon,
        album: bucket.album,
        cat: bucket.categoryId,
        a: 0,
        b: bucket.value,
      });
  }
  const limit = clampInt(input.limit, 10, 1, 40);
  const entries = [...byKey.entries()].sort(
    ([, x], [, y]) => Math.abs(y.a - y.b) - Math.abs(x.a - x.b),
  );
  const rows: Row[] = entries.slice(0, limit).map(([key, e]) => {
    const row: Row = {
      _key: key,
      label: e.label,
      period: money(e.a),
      baseline: money(e.b),
      diff: money(e.a - e.b),
      change: ratio(e.a - e.b, e.b),
    };
    if (e.icon) row._icon = e.icon;
    if (e.album) {
      row._album = true;
      row.album = true;
    }
    if (e.cat) row._categoryId = e.cat;
    return row;
  });
  const totalA = a.reduce((s, x) => s + x.value, 0);
  const totalB = b.reduce((s, x) => s + x.value, 0);
  const meta: Record<string, Cell> = {
    type,
    period_from: period.from,
    period_to: period.to,
    baseline_from: cut.from,
    baseline_to: cut.to,
    period_total: money(totalA),
    baseline_total: money(totalB),
    diff: money(totalA - totalB),
    change: ratio(totalA - totalB, totalB),
    // App-only: names the table's first column ("Category").
    _group_by: group,
  };
  if (running) {
    meta.period_in_progress = true;
    meta.days_elapsed = elapsed + 1;
  }
  if (periodSplit.later) {
    Object.assign(meta, afterTodayMeta(collect(data, periodSplit.later, type, filters as Filters)));
  }
  if (cut !== baseline) {
    // The whole baseline, for "last month came to …".
    const whole = collect(data, splitAtToday(data, baseline).done, type, filters as Filters);
    meta.baseline_full_to = baseline.to;
    meta.baseline_full_total = money(whole.reduce((s, x) => s + x.value, 0));
  }
  if (hasWage(data)) {
    meta.diff_hours = hours(
      a.reduce((s, x) => s + x.hours, 0) - b.reduce((s, x) => s + x.hours, 0),
    );
  }
  return {
    ref,
    kind: 'comparison',
    columns: [
      { key: 'label', format: 'text' },
      { key: 'period', format: 'money' },
      { key: 'baseline', format: 'money' },
      { key: 'diff', format: 'signed_money' },
      { key: 'change', format: 'percent' },
    ],
    rows,
    meta,
    open: {
      screen: 'insights',
      insight: type === 'income' ? 'income_breakdown' : 'expense_breakdown',
    },
  };
}

// ── list_transactions ────────────────────────────────────────────────────────

function listTransactions(data: AssistantData, input: Input, ref: string): ToolOutput {
  const type = str(input.type) ?? 'expense';
  if (!['expense', 'income', 'transfer', 'all'].includes(type)) {
    return { error: 'type must be expense, income, transfer or all' };
  }
  const read = readFilters(data, input);
  if (isToolError(read as ToolOutput)) return read as ToolError;
  const filters = read as Filters;
  const allTime = input.from === undefined && input.to === undefined;
  const range = readRange(
    data,
    input,
    allTime &&
      (str(input.search) ||
        filters.categories ||
        filters.accounts ||
        filters.albums ||
        filters.currencies ||
        filters.reimbursement)
      ? { from: firstDay(data), to: data.today }
      : undefined,
  );
  if ('error' in range) return range;
  const sortChoice = readChoice(input.sort, 'sort', [
    'date_desc',
    'date_asc',
    'amount_desc',
    'amount_asc',
  ]);
  if (isError(sortChoice)) return sortChoice;
  const sort = sortChoice ?? 'date_desc';
  const limit = clampInt(input.limit, 10, 1, MAX_LIST);

  const items: FlowItem[] = [];
  // A range running past today lists up to today; entries dated later are
  // planned, counted apart (meta after_today) rather than listed as spent.
  const { later } = splitAtToday(data, range);
  const planned: FlowItem[] = [];
  // What each listed entry is, for type all: spending, income or a transfer.
  const kindOf = new Map<FlowItem, 'expense' | 'income' | 'transfer'>();
  const flowData = withClaims(data, filters);
  for (const tx of data.transactions) {
    if (tx.deletedAt) continue;
    const day = txDay(tx);
    if (day < range.from || day > range.to) continue;
    const flow = flowOf(flowData, tx);
    let item: FlowItem | null = null;
    if (type === 'transfer') {
      // Every transfer, also a loan repayment counted as spending: it is
      // still a transfer between two of the user's accounts (both ends match
      // an accounts filter).
      if (tx.type === 'transfer') {
        item = { tx, row: tx, flow: 'expense', value: reportingValue(data, tx), day };
      }
    } else if (flow && (type === 'all' || type === flow.flow)) {
      item = { tx, row: flow.row, flow: flow.flow, value: flow.value, day };
    } else if (!flow && tx.type === 'transfer' && type === 'all') {
      item = { tx, row: tx, flow: 'expense', value: reportingValue(data, tx), day };
    }
    if (item && passes(item, filters)) {
      (later && day > data.today ? planned : items).push(item);
      kindOf.set(item, flow && type !== 'transfer' ? flow.flow : 'transfer');
    }
  }
  const byDate = (x: FlowItem, y: FlowItem) =>
    x.day === y.day ? x.tx.createdAt.localeCompare(y.tx.createdAt) : x.day.localeCompare(y.day);
  items.sort((x, y) => {
    switch (sort) {
      case 'date_asc':
        return byDate(x, y);
      case 'amount_desc':
        return y.value - x.value;
      case 'amount_asc':
        return x.value - y.value;
      default:
        return byDate(y, x);
    }
  });
  const wage = hasWage(data);
  const rulesById = new Map(data.recurringRules.map((rule) => [rule.id, rule]));
  const rows: Row[] = items.slice(0, limit).map((item) => {
    const { tx, row, value, day } = item;
    const account = data.accounts.find((a) => a.id === (row.accountId ?? tx.fromAccountId));
    const out: Row = {
      _id: tx.id,
      _type: tx.type,
      date: day,
      title: titleOf(tx),
      category: tx.categoryParentName
        ? `${tx.categoryParentName} › ${tx.categoryName ?? ''}`
        : (tx.categoryName ?? (tx.type === 'transfer' ? 'Transfer' : '')),
      account: account?.name ?? null,
      amount: money(value),
    };
    // Mixed lists say what each row is: amounts are unsigned.
    if (type === 'all') out.type = kindOf.get(item) ?? null;
    if (tx.currency !== data.currency) out.original = `${tx.amount} ${tx.currency}`;
    if (tx.placeName && tx.placeName !== out.title) out.place = tx.placeName;
    const album = data.albumOf?.(tx.id);
    if (album) out.album = album.name;
    // Which way a transfer went: account is where it left from.
    if (tx.type === 'transfer') {
      out.to = data.accounts.find((a) => a.id === tx.toAccountId)?.name ?? null;
    }
    // One payment of a plan, and what the whole plan costs: the purchase.
    if (tx.instalmentNumber && tx.instalmentCount) {
      out.instalment = `${tx.instalmentNumber}/${tx.instalmentCount}`;
      // The plan's own price when it has one: payments rounded to cents
      // (499.92 × 12) do not add up to it exactly.
      const plan = rulesById.get(tx.instalmentRuleId ?? recurringRunRuleId(tx.id) ?? '');
      out.plan_total = money(
        plan?.instalmentTotal != null && plan.instalmentTotal > 0
          ? data.toReporting(plan.instalmentTotal, plan.currency)
          : value * tx.instalmentCount,
      );
    }
    if (tx.reimbursable) out.reimbursement = tx.reimbursedAt ? 'paid' : 'pending';
    if (wage) out.hours = hours(hoursOf(data, tx, value));
    if (tx.categoryIcon) out._icon = tx.categoryIcon;
    return out;
  });
  const columns: Column[] = [
    { key: 'date', format: 'date' },
    { key: 'title', format: 'text' },
    { key: 'category', format: 'text' },
    { key: 'account', format: 'text' },
    { key: 'amount', format: 'money' },
  ];
  if (wage) columns.push({ key: 'hours', format: 'hours' });
  const meta: Record<string, Cell> = {
    from: range.from,
    to: range.to,
    matched: items.length,
    shown: rows.length,
    sort,
  };
  if (type === 'all') {
    // Spending, income and transfers never add up to one meaningful total.
    const totalOf = (kind: 'expense' | 'income' | 'transfer', list = items) =>
      money(list.filter((x) => kindOf.get(x) === kind).reduce((s, x) => s + x.value, 0));
    meta.spending_total = totalOf('expense');
    meta.income_total = totalOf('income');
    meta.transfer_total = totalOf('transfer');
    if (planned.length) {
      meta.after_today_spending = totalOf('expense', planned);
      meta.after_today_income = totalOf('income', planned);
      meta.after_today_count = planned.length;
    }
  } else {
    Object.assign(meta, afterTodayMeta(planned));
    meta.matched_total = money(items.reduce((s, x) => s + x.value, 0));
    if (filters.search) {
      const where = searchCategories(items);
      if (where) meta.search_categories = where;
    }
    // What the rows listed add up to, so "the top five come to…" needs no sum.
    if (rows.length < items.length) {
      meta.shown_total = money(items.slice(0, limit).reduce((s, x) => s + x.value, 0));
    }
    // All paid in one foreign currency (a trip, a currency filter): its own total too.
    const currencies = new Set(items.map((x) => x.tx.currency));
    const [only] = currencies;
    if (items.length && currencies.size === 1 && only !== data.currency) {
      const native = items.reduce((s, x) => s + Math.abs(x.row.amount), 0);
      meta.original_total = `${money(native)} ${only}`;
    }
  }
  return { ref, kind: 'transactions', columns, rows, meta };
}

// ── get_budgets ──────────────────────────────────────────────────────────────

function getBudgets(data: AssistantData, input: Input, ref: string): ToolOutput {
  const period = (str(input.period) ?? 'month') as BudgetPeriod;
  if (!['week', 'month', 'year'].includes(period)) {
    return { error: 'period must be week, month or year' };
  }
  if (input.date !== undefined && input.date !== null && typeof input.date !== 'string') {
    return { error: 'date must be YYYY-MM-DD or YYYY-MM' };
  }
  const date = str(input.date) ?? data.today;
  let day: string;
  if (isDayKey(date)) day = date;
  else if (isMonthKey(date)) day = monthRange(data, date).from;
  else if (/^\d{4}$/.test(date) && period === 'year') day = `${date}-01-01`;
  else return { error: `date "${date}" is not a real date as YYYY-MM-DD or YYYY-MM` };
  const live = data.periodBudgets.filter((b) => !b.deletedAt);
  const budget = budgetCoveringDay(live, period, day, data.monthCycle);
  if (!budget) {
    const kinds = [...new Set(live.map((b) => b.period))];
    return {
      error: `No ${period} budget covers ${day}`,
      hint: kinds.length
        ? `Budgets exist for: ${kinds.join(', ')}; latest ${live
            .map((b) => b.periodKey)
            .sort()
            .at(-1)}`
        : 'The user has not set up any budget',
    };
  }
  const summary = buildBudgetSummary({
    budget,
    // What the Budget page passes: spending rows (a counted loan repayment as
    // an expense on its funding account), without reimbursed ones when the
    // setting leaves them out. Entries dated later in the period count, as there.
    transactions: data.transactions
      .filter((tx) => !tx.deletedAt && countsTowardSpending(tx, data.reimbursementsCountAsExpense))
      .map(asSpendingRow),
    categories: data.categories.filter((c) => !c.deletedAt),
    monthCycle: data.monthCycle,
    albumIdOf: data.albumOf ? (id) => data.albumOf?.(id)?.id ?? null : undefined,
  });
  if (!summary) return { error: 'No budget' };
  const range = budgetPeriodRange(budget.period, budget.periodKey, data.monthCycle);
  const byId = new Map(data.categories.map((c) => [c.id, c]));
  const rows: Row[] = summary.categories.map((line) => {
    const category = byId.get(line.categoryId);
    return {
      _categoryId: line.categoryId,
      _icon: category?.icon ?? null,
      label: category?.name ?? 'Category',
      budget: money(line.budgeted),
      spent: money(line.spent),
      left: money(line.remaining),
      used: ratio(line.spent, line.budgeted),
      line: 'budget',
    };
  });
  rows.sort((x, y) => Number(y.used ?? 0) - Number(x.used ?? 0));
  const lineBudget = summary.categories.reduce((sum, line) => sum + line.budgeted, 0);
  const lineSpent = summary.categories.reduce((sum, line) => sum + line.spent, 0);
  // Spending outside the lines, named, so an answer can say where it went:
  // categories with no line (counted in the total only when the budget says
  // so) and groups (always counted, never in a category line).
  for (const line of summary.unbudgeted) {
    const category = line.categoryId ? byId.get(line.categoryId) : undefined;
    rows.push({
      _key: `unbudgeted:${line.categoryId ?? ''}`,
      _icon: category?.icon ?? null,
      label: category?.name ?? 'Uncategorized',
      budget: null,
      spent: money(line.spent),
      left: null,
      used: null,
      // Whether it is in spent and left says the budget, not the line.
      line: summary.countUnbudgeted ? 'no line, counted in spent' : 'no line, not counted',
    });
  }
  if (summary.albums.length) {
    const wanted = new Set(summary.albums.map((album) => album.albumId));
    const albumsById = new Map<string, { name: string; icon?: string | null }>();
    for (const tx of data.transactions) {
      const album = data.albumOf?.(tx.id);
      if (album && wanted.has(album.id)) albumsById.set(album.id, album);
      if (albumsById.size === wanted.size) break;
    }
    for (const album of summary.albums) {
      const found = albumsById.get(album.albumId);
      rows.push({
        _key: `group:${album.albumId}`,
        _album: true,
        _icon: found?.icon ?? null,
        label: found?.name ?? 'Group',
        budget: null,
        spent: money(album.spent),
        left: null,
        used: null,
        line: 'group',
      });
    }
  }
  const totalDays = daysBetween(range.start, range.end) + 1;
  const ongoing = data.today >= range.start && data.today <= range.end;
  const elapsed = ongoing
    ? daysBetween(range.start, data.today) + 1
    : data.today > range.end
      ? totalDays
      : 0;
  // While the budget runs, each line's pace: "fast" when its share used runs
  // ahead of the share of the period gone (it will go over at this rate).
  if (ongoing) {
    const timeUsed = elapsed / totalDays;
    for (const row of rows) {
      if (row.line !== 'budget' || row.used === null) continue;
      row.pace = Number(row.used) > timeUsed + 0.05 ? 'fast' : 'ok';
    }
  }
  const meta: Record<string, Cell> = {
    period: budget.period,
    period_key: budget.periodKey,
    from: range.start,
    to: range.end,
    total_budget: money(summary.totalBudget),
    spent: money(summary.totalSpent),
    left: money(summary.remaining),
    over_by: money(summary.exceededBy),
    used: ratio(summary.totalSpent, summary.totalBudget),
    days_elapsed: elapsed,
    days_total: totalDays,
    time_used: ratio(elapsed, totalDays),
    counts_unbudgeted: summary.countUnbudgeted,
    unbudgeted_spent: money(summary.unbudgetedSpent),
    group_spent: money(summary.albumSpent),
    // The category lines alone, without what falls outside them.
    lines_budget: money(lineBudget),
    lines_spent: money(lineSpent),
  };
  // No straight-line projection: rent paid on the 1st would make it several
  // times the real month. Used against time_used says the pace instead.
  if (ongoing && elapsed > 0) {
    meta.safe_per_day = money(Math.max(0, summary.remaining) / (totalDays - elapsed + 1));
  }
  if (budget.currency && budget.currency !== data.currency) meta.currency = budget.currency;
  return {
    ref,
    kind: 'budget',
    columns: [
      { key: 'label', format: 'text' },
      { key: 'budget', format: 'money' },
      { key: 'spent', format: 'money' },
      { key: 'left', format: 'signed_money' },
      { key: 'used', format: 'percent' },
    ],
    rows,
    meta,
    open: { screen: 'budget' },
  };
}

// ── get_accounts ─────────────────────────────────────────────────────────────

const ACCOUNT_TYPES: readonly unknown[] = [
  'debit',
  'credit',
  'goal',
  'loan',
] satisfies AccountType[];

function getAccounts(data: AssistantData, input: Input, ref: string): ToolOutput {
  let types: Set<string> | null = null;
  if (input.types !== undefined && input.types !== null) {
    const list = (Array.isArray(input.types) ? input.types : [input.types]).filter((t) => t !== '');
    if (list.some((t) => typeof t !== 'string' || !ACCOUNT_TYPES.includes(t))) {
      return { error: `types must be a list of ${ACCOUNT_TYPES.join(', ')}` };
    }
    if (list.length) types = new Set(list as string[]);
  }
  const includeArchived = input.include_archived === true;
  const balanceById = new Map(data.accountBalances.map((b) => [b.accountId, b]));
  let assets = 0;
  let liabilities = 0;
  // Named in meta: the model otherwise counts them as drivers of net worth.
  const outside: string[] = [];
  const rows: Row[] = [];
  for (const account of data.accounts) {
    if (account.deletedAt) continue;
    const archived = isAccountArchived(account);
    if (!account.includeInTotals && !archived) outside.push(account.name);
    if (archived && !includeArchived) continue;
    const balance = balanceById.get(account.id);
    const ledger = balance?.balance ?? account.startingBalance;
    // A flat-rate loan reads as everything still to hand over, interest
    // included, the figure its statement and the Accounts page show.
    const loan = account.type === 'loan' ? loanFacts(data, account) : null;
    const native =
      loan && loanInterestModelOf(account) === 'flat' && !loan.paid_off ? loan.left_to_pay : ledger;
    const converted = balance?.convertedBalance ?? data.toReporting(ledger, account.currency);
    const rate = ledger ? converted / ledger : data.toReporting(1, account.currency);
    const reporting = native === ledger ? converted : rate * native;
    // Net worth always counts every account, whatever the filter shows.
    if (account.includeInTotals && !archived) {
      const contribution = getNetAssetContribution(account.type, reporting);
      if (contribution >= 0) assets += contribution;
      else liabilities -= contribution;
    }
    if (types && !types.has(account.type)) continue;
    const row: Row = {
      _id: account.id,
      _logo: account.logoId ?? null,
      name: account.name,
      type: account.type,
      balance: money(native),
      currency: account.currency,
      owed: isLiabilityAccountType(account.type),
    };
    if (account.currency !== data.currency) row.balance_reporting = money(reporting);
    // What the account's card says beyond its balance (accountFacts.ts).
    if (account.type === 'goal') Object.assign(row, factFields(goalFacts(data, account)));
    if (loan) {
      row.original = account.loanOriginalPrincipal ?? null;
      Object.assign(row, factFields(loan));
    }
    if (account.type === 'credit') Object.assign(row, factFields(creditFacts(data, account)));
    if (account.accountGroup?.trim()) row.group = account.accountGroup.trim();
    if (!account.includeInTotals) row.in_net_worth = false;
    if (account.note) row.note = account.note;
    rows.push(row);
  }
  return {
    ref,
    kind: 'accounts',
    columns: [
      { key: 'name', format: 'text' },
      { key: 'type', format: 'text' },
      { key: 'balance', format: 'money' },
      { key: 'progress', format: 'percent' },
    ],
    rows,
    meta: {
      net_worth: money(assets - liabilities),
      assets: money(assets),
      liabilities: money(liabilities),
      ...(outside.length ? { not_in_net_worth: outside.join(', ') } : {}),
      count: rows.length,
    },
    open: { screen: 'accounts' },
  };
}

// ── get_recurring ────────────────────────────────────────────────────────────

const PATTERN_UNIT: Record<string, string> = {
  daily: 'day',
  weekly: 'week',
  monthly: 'month',
  yearly: 'year',
};

function getRecurring(data: AssistantData, input: Input, ref: string): ToolOutput {
  const type = str(input.type) ?? 'expense';
  if (!['expense', 'income', 'all'].includes(type)) {
    return { error: 'type must be expense, income or all' };
  }
  const activeOnly = input.include_inactive !== true;
  const only = resolveCategories(data, input.categories);
  if (only && isToolError(only as ToolOutput)) return only as ToolError;
  const onlyIds = (only as { ids: Set<string> } | null)?.ids ?? null;
  const rows: Row[] = [];
  let monthly = 0;
  let monthlyIncome = 0;
  // Instalment plans: what is paid and still to pay, as the Instalments page shows it.
  const plans = new Map(
    buildInstalmentPlans(data.recurringRules, data.transactions).map((plan) => [
      plan.rule.id,
      plan,
    ]),
  );
  let instalmentsLeft = 0;
  const byCategory = new Map<string, { value: number; count: number }>();
  for (const rule of data.recurringRules) {
    if (rule.deletedAt) continue;
    if (activeOnly && !rule.isActive) continue;
    if (onlyIds && !(rule.categoryId && onlyIds.has(rule.categoryId))) continue;
    const spend = recurringRunSpend(rule, data.toReporting);
    const isIncome = rule.type === 'income';
    if (type === 'expense' && (isIncome || spend === 0)) continue;
    if (type === 'income' && !isIncome) continue;
    // What one run moves: a loan repayment's whole instalment (and its fee),
    // even when only the fee counts as spending. The totals stay spending.
    const amount =
      rule.type === 'transfer'
        ? data.toReporting(rule.amount, rule.currency) +
          recurringRunFeeSpend(rule, data.toReporting)
        : isIncome
          ? data.toReporting(rule.amount, rule.currency)
          : spend;
    const perMonth = recurringAmountPerMonth(
      isIncome ? amount : spend,
      rule.recurrencePattern,
      rule.recurrenceInterval,
    );
    const rowPerMonth = recurringAmountPerMonth(
      amount,
      rule.recurrencePattern,
      rule.recurrenceInterval,
    );
    const category = rule.categoryId ? data.categories.find((c) => c.id === rule.categoryId) : null;
    if (rule.isActive) {
      if (isIncome) monthlyIncome += perMonth;
      else if (perMonth > 0) {
        monthly += perMonth;
        // Each category's part of the bills, read off: "my subscriptions"
        // often means one category, which the model would add up by hand.
        // A repayment not counted as spending adds nothing to them.
        const key = category?.name ?? (rule.type === 'transfer' ? 'Repayments' : 'Uncategorized');
        const entry = byCategory.get(key) ?? { value: 0, count: 0 };
        entry.value += perMonth;
        entry.count += 1;
        byCategory.set(key, entry);
      }
    }
    const unit = PATTERN_UNIT[rule.recurrencePattern] ?? rule.recurrencePattern;
    rows.push({
      _id: rule.id,
      _logo: rule.logoId ?? null,
      _icon: category?.icon ?? null,
      name: rule.name || rule.note || category?.name || 'Recurring',
      amount: money(amount),
      every: rule.recurrenceInterval > 1 ? `${rule.recurrenceInterval} ${unit}s` : unit,
      next: rule.nextRunDate ? txDay({ date: rule.nextRunDate }) : null,
      per_month: money(rowPerMonth),
      per_year: money(rowPerMonth * 12),
      // A repayment not counted as spending: what of it is in the bills' totals.
      ...(!isIncome && Math.abs(amount - spend) > 0.005
        ? { spending_per_month: money(perMonth) }
        : {}),
      category: category?.name ?? null,
      kind: rule.instalmentCount
        ? 'instalment'
        : rule.type === 'transfer'
          ? 'repayment'
          : 'subscription',
      active: rule.isActive,
    });
    const plan = plans.get(rule.id);
    if (plan) {
      const left = data.toReporting(plan.leftAmount, rule.currency);
      instalmentsLeft += left;
      Object.assign(rows[rows.length - 1], {
        payments: plan.rule.instalmentCount,
        paid: plan.paidCount,
        ...instalmentCounts(plan),
        left_to_pay: money(left),
        ends: planEnd(plan),
      });
    }
  }
  rows.sort((x, y) => Number(y.per_month) - Number(x.per_month));
  if (input.within_days !== undefined) return dueSoon(data, input, ref, rows);
  const rate = data.hourlyRateForDate(data.today);
  const inHours = (value: number) => (rate > 0 ? `, ${hours(value / rate)} h` : '');
  const categoryTotals =
    byCategory.size > 1
      ? [...byCategory]
          .sort((x, y) => y[1].value - x[1].value)
          .map(([name, { value, count }]) => `${name} ${money(value)} (${count}${inHours(value)})`)
          .join('; ')
      : null;
  return {
    ref,
    kind: 'recurring',
    columns: [
      { key: 'name', format: 'text' },
      { key: 'amount', format: 'money' },
      { key: 'every', format: 'text' },
      { key: 'next', format: 'date' },
      { key: 'per_month', format: 'money' },
      { key: 'category', format: 'text' },
    ],
    rows,
    // Bills and income are never added together: with type all, the totals
    // are the bills' and income has its own.
    meta: {
      type,
      count: rows.length,
      ...(type === 'income'
        ? { per_month_total: money(monthlyIncome), per_year_total: money(monthlyIncome * 12) }
        : { per_month_total: money(monthly), per_year_total: money(monthly * 12) }),
      ...(type === 'all'
        ? {
            income_per_month_total: money(monthlyIncome),
            net_per_month: money(monthlyIncome - monthly),
          }
        : {}),
      ...(rate > 0 && type !== 'income' ? { per_month_hours: hours(monthly / rate) } : {}),
      ...(categoryTotals ? { per_month_by_category: categoryTotals } : {}),
      ...(instalmentsLeft > 0 ? { instalments_left_to_pay: money(instalmentsLeft) } : {}),
    },
    open: { screen: 'recurring' },
  };
}

/**
 * get_recurring with within_days: each charge and payday due from today on,
 * once per time it falls in the window (a weekly entry twice in two weeks),
 * by date, with what they add up to. A run already overdue counts once, today.
 */
function dueSoon(data: AssistantData, input: Input, ref: string, listed: Row[]): ToolOutput {
  const days = clampInt(input.within_days, 14, 1, 92);
  const to = addDays(data.today, days - 1);
  const byId = new Map(listed.map((row) => [row._id as string, row]));
  const rules = data.recurringRules.filter((rule) => !rule.deletedAt && byId.has(rule.id));
  let due = 0;
  let income = 0;
  const rows: Row[] = projectRecurringOccurrences(rules, { fromDayKey: data.today, days }).map(
    ({ rule, dayKey }) => {
      const row = byId.get(rule.id)!;
      if (rule.type === 'income') income += Number(row.amount);
      else due += Number(row.amount);
      return {
        _id: rule.id,
        _logo: row._logo,
        _icon: row._icon,
        name: row.name,
        amount: row.amount,
        next: dayKey,
        // 0 is today, 1 tomorrow: so an answer need not count days itself.
        in_days: daysBetween(data.today, dayKey),
        every: row.every,
        category: row.category,
        kind: rule.type === 'income' ? 'income' : row.kind,
      };
    },
  );
  return {
    ref,
    kind: 'recurring',
    columns: [
      { key: 'name', format: 'text' },
      { key: 'amount', format: 'money' },
      { key: 'next', format: 'date' },
      { key: 'category', format: 'text' },
    ],
    rows,
    meta: {
      from: data.today,
      to,
      count: rows.length,
      due_total: money(due),
      ...(income > 0 ? { income_total: money(income) } : {}),
    },
    open: { screen: 'recurring' },
  };
}

// ── net_worth_history ────────────────────────────────────────────────────────

function netWorthHistory(data: AssistantData, input: Input, ref: string): ToolOutput {
  const months = clampInt(input.months, 12, 2, 60);
  const last = currentMonthKey(data);
  // The accounts Insights' Asset History counts by default: archived ones
  // too, since they held money in the months before they were closed.
  // With accounts, the history of just their balances (what is owed below zero).
  const only = resolveAccounts(data, input.accounts);
  if (only && 'error' in only) return only;
  const included = data.accounts.filter(
    (a) => !a.deletedAt && (only ? only.ids.has(a.id) : a.includeInTotals),
  );
  const outside = only ? included.filter((a) => !a.includeInTotals).map((a) => a.name) : [];
  // Up to today: entries dated later (a planned bill, an instalment) have not
  // happened yet. The Accounts page's balances count them already, so what
  // they will still change is given apart (after_today) to tell the two apart.
  const live = data.transactions.filter((tx) => !tx.deletedAt);
  const ledger = buildAssetHistoryLedger({
    accounts: included,
    transactions: live.filter((tx) => txDay(tx) <= data.today),
    monthKeyOf: (tx) => monthKeyOf(data, tx),
  });
  const planned = live.filter((tx) => txDay(tx) > data.today);
  const afterToday = planned.length
    ? assetHistoryTotalForMonth(
        buildAssetHistoryLedger({
          accounts: included,
          transactions: live,
          monthKeyOf: () => last,
        }),
        {
          monthKey: last,
          monthEndDayKey: data.today,
          todayDayKey: data.today,
          toReportingCurrency: data.toReporting,
        },
      ) -
      assetHistoryTotalForMonth(ledger, {
        monthKey: last,
        monthEndDayKey: data.today,
        todayDayKey: data.today,
        toReportingCurrency: data.toReporting,
      })
    : 0;
  const totalAt = (monthKey: string) =>
    assetHistoryTotalForMonth(ledger, {
      monthKey,
      monthEndDayKey: monthRange(data, monthKey).to,
      todayDayKey: data.today,
      toReportingCurrency: data.toReporting,
    });
  const rows: Row[] = [];
  let previous: number | null = null;
  for (let i = months - 1; i >= 0; i--) {
    const monthKey = shiftMonthKey(last, -i);
    const total = totalAt(monthKey);
    rows.push({
      label: monthKey,
      net_worth: money(total),
      change: previous === null ? null : money(total - previous),
    });
    previous = total;
  }
  const first = Number(rows[0]?.net_worth ?? 0);
  const end = Number(rows.at(-1)?.net_worth ?? 0);
  // Read off for the model, which misreads a peak in a long series, and the
  // year so far measured from the end of last year (often outside the window).
  const byValue = [...rows].sort((a, b) => Number(b.net_worth) - Number(a.net_worth));
  const byChange = rows
    .filter((row) => row.change !== null)
    .sort((a, b) => Number(b.change) - Number(a.change));
  const rise = byChange[0];
  const fall = byChange.at(-1);
  // Last year by the calendar (today's year), not by the month cycle's label:
  // early January on a payday cycle still sits in last December's cycle.
  const lastYearEnd = totalAt(`${Number(data.today.slice(0, 4)) - 1}-12`);
  // The Accounts page's figure, which also counts entries dated later and a
  // flat-rate loan's interest still to pay: given, not left to the model's sum.
  const page = only ? null : getAccounts(data, {}, ref);
  const pageNetWorth = page && !isToolError(page) ? page.meta?.net_worth : undefined;
  return {
    ref,
    kind: 'series',
    columns: [
      { key: 'label', format: 'month' },
      { key: 'net_worth', format: 'money' },
      { key: 'change', format: 'signed_money' },
    ],
    rows,
    meta: {
      start: money(first),
      end: money(end),
      change: money(end - first),
      months,
      peak: byValue[0]?.net_worth ?? null,
      peak_month: byValue[0]?.label ?? null,
      low: byValue.at(-1)?.net_worth ?? null,
      low_month: byValue.at(-1)?.label ?? null,
      ...(rise && Number(rise.change) > 0
        ? { biggest_rise: rise.change, biggest_rise_month: rise.label }
        : {}),
      ...(fall && Number(fall.change) < 0
        ? { biggest_fall: fall.change, biggest_fall_month: fall.label }
        : {}),
      last_year_end: money(lastYearEnd),
      change_this_year: money(end - lastYearEnd),
      ...(Math.abs(afterToday) >= 0.5 ? { after_today: money(afterToday) } : {}),
      ...(pageNetWorth !== undefined ? { accounts_page: pageNetWorth } : {}),
      ...(only ? { accounts: only.labels.join(', ') } : {}),
      ...(outside.length ? { not_in_net_worth: outside.join(', ') } : {}),
    },
    open: { screen: 'insights', insight: 'asset_history' },
  };
}

// ── get_albums ───────────────────────────────────────────────────────────────

/**
 * Every album and group with what was spent in it (the way its card on the
 * Albums page adds it up), its entries, dates and place, the biggest first.
 * With from/to only the entries in that range count; an album with none
 * there is left out.
 */
function getAlbums(data: AssistantData, input: Input, ref: string): ToolOutput {
  const kind = str(input.kind) ?? 'all';
  if (!['albums', 'groups', 'all'].includes(kind)) {
    return { error: 'kind must be albums, groups or all' };
  }
  const dated = input.from !== undefined || input.to !== undefined;
  const range = readRange(data, input, { from: firstDay(data), to: data.today });
  if ('error' in range) return range;
  const includeArchived = input.include_archived !== false;
  const byId = new Map(data.transactions.map((tx) => [tx.id, tx]));
  const wage = hasWage(data);
  const rows: (Row & { value: number })[] = [];
  let total = 0;
  let totalHours = 0;
  let entries = 0;
  const groupById = new Map((data.groups ?? []).map((group) => [group.id, group]));
  for (const album of data.albums ?? []) {
    if (kind === 'albums' && album.kind !== 'album') continue;
    if (kind === 'groups' && album.kind !== 'group') continue;
    if (album.archived && !includeArchived) continue;
    const group = groupById.get(album.id) ?? null;
    const selfId = group?.members.find((member) => member.self)?.id ?? null;
    const groupBills = group ? new Map(group.bills.map((bill) => [bill.id, bill])) : null;
    const toRep = group?.toReporting ?? data.toReporting;
    const isSharedOrEnded = !!group || album.kind === 'group';
    let spent = 0;
    let spentHours = 0;
    let count = 0;
    let first: string | null = null;
    let last: string | null = null;
    for (const id of album.transactionIds) {
      if (group && isBillPaymentEntry(id)) continue;
      const tx = byId.get(id);
      if (!tx || tx.deletedAt) continue;
      const day = txDay(tx);
      if (dated && (day < range.from || day > range.to)) continue;
      count += 1;
      if (first === null || day < first) first = day;
      if (last === null || day > last) last = day;
      if (group && groupBills) {
        const bill = groupBills.get(tx.id);
        if (!countsInAlbumBreakdown(tx, { isBill: !!bill }, data.reimbursementsCountAsExpense)) {
          continue;
        }
        if (bill) {
          if (!selfId) continue;
          const share = bill.shares
            .filter((item) => item.memberId === selfId)
            .reduce((sum, item) => sum + item.amount, 0);
          if (!(share > 0)) continue;
          const value = money(toRep(share, bill.currency));
          spent += value;
          spentHours += hoursOf(data, tx, value);
          continue;
        }
        const own = personalBreakdownRow(tx, { kind: 'self' });
        if (!own) continue;
        const value = own.reportingAmount ?? own.amount;
        spent += value;
        spentHours += hoursOf(data, own, value);
        continue;
      }
      if (isSharedOrEnded) {
        if (!countsInAlbumBreakdown(tx, null, data.reimbursementsCountAsExpense)) continue;
        const own = personalBreakdownRow(tx, { kind: 'self' });
        if (!own) continue;
        const value = own.reportingAmount ?? own.amount;
        spent += value;
        spentHours += hoursOf(data, own, value);
        continue;
      }
      const flow = flowOf(data, tx);
      if (flow?.flow !== 'expense') continue;
      spent += flow.value;
      spentHours += hoursOf(data, flow.row, flow.value);
    }
    if (dated && count === 0) continue;
    total += spent;
    totalHours += spentHours;
    entries += count;
    const row: Row & { value: number } = {
      _key: `album:${album.id}`,
      _album: true,
      label: album.name,
      type: album.kind,
      value: money(spent),
      count,
      start: album.startDate ?? first,
      end: album.endDate ?? last,
      place: album.placeName,
      status: album.archived ? 'archived' : album.autoAdd ? 'auto-add' : 'current',
    };
    if (wage) row.hours = hours(spentHours);
    if (album.icon) row._icon = album.icon;
    rows.push(row);
  }
  rows.sort((a, b) => b.value - a.value);
  for (const row of rows) row.share = ratio(row.value, total);
  const limit = clampInt(input.limit, MAX_LIST, 1, MAX_LIST);
  const columns: Column[] = [
    { key: 'label', format: 'text' },
    { key: 'value', format: 'money' },
    { key: 'count', format: 'count' },
    { key: 'share', format: 'percent' },
  ];
  if (wage) columns.push({ key: 'hours', format: 'hours' });
  columns.push(
    { key: 'type', format: 'text' },
    { key: 'start', format: 'date' },
    { key: 'end', format: 'date' },
    { key: 'place', format: 'text' },
    { key: 'status', format: 'text' },
  );
  const meta: Record<string, Cell> = {
    albums: rows.filter((row) => row.type === 'album').length,
    groups: rows.filter((row) => row.type === 'group').length,
    total: money(total),
    count: entries,
  };
  if (dated) Object.assign(meta, { from: range.from, to: range.to });
  if (wage) meta.hours = hours(totalHours);
  if (rows.length > limit) meta.more = rows.length - limit;
  return {
    ref,
    kind: 'breakdown',
    columns,
    rows: rows.slice(0, limit),
    meta,
    open: { screen: 'albums', tab: kind === 'groups' ? 'groups' : 'albums' },
  };
}

// ── dispatch ─────────────────────────────────────────────────────────────────

// ── get_shared_balances ──────────────────────────────────────────────────────

/**
 * The Balances (Settle Up) page: bills split with people outside shared
 * groups (a group keeps its own balances), per person, in the reporting
 * currency. Positive net: they owe the user; negative: the user owes them.
 */
function getSharedBalances(data: AssistantData, input: Input, ref: string): ToolOutput {
  const summary = sharedBalances(data);
  const includeSettled = input.include_settled === true;
  const rows: Row[] = summary.people
    .filter((person) => includeSettled || person.unpaidBillCount > 0)
    .map((person) => ({
      _key: person.key,
      label: person.name ?? 'Someone',
      value: money(Math.abs(person.netReporting)),
      owes_you: money(person.totalReporting),
      you_owe: money(person.owedReporting),
      net: money(person.netReporting),
      unpaid_bills: person.unpaidBillCount,
      since: txDay({ date: person.oldestDate }),
    }));
  return {
    ref,
    kind: 'breakdown',
    columns: [
      { key: 'label', format: 'text' },
      { key: 'net', format: 'signed_money' },
      { key: 'unpaid_bills', format: 'count' },
      { key: 'since', format: 'date' },
    ],
    rows,
    meta: {
      owed_to_you: money(summary.owedToYouReporting),
      you_owe: money(summary.youOweReporting),
      net: money(summary.netReporting),
      people: rows.length,
    },
  };
}

const TOOLS: Record<string, (data: AssistantData, input: Input, ref: string) => ToolOutput> = {
  summarize,
  compare,
  list_transactions: listTransactions,
  get_budgets: getBudgets,
  get_accounts: getAccounts,
  get_recurring: getRecurring,
  net_worth_history: netWorthHistory,
  get_albums: getAlbums,
  get_shared_balances: getSharedBalances,
  get_group: getGroup,
};

export const ASSISTANT_TOOL_NAMES = Object.keys(TOOLS);

/** Runs one tool call. Never throws: a failure is an error the model can read and recover from. */
export function runAssistantTool(
  data: AssistantData,
  name: string,
  input: unknown,
  ref: string,
): ToolOutput {
  const tool = TOOLS[name];
  if (!tool) return { error: `Unknown tool ${name}` };
  if (input && typeof input === 'object' && '_invalid_arguments' in input) {
    return {
      error: 'The arguments were not valid JSON. Call the tool again with valid arguments.',
    };
  }
  try {
    return tool(data, (input && typeof input === 'object' ? input : {}) as Input, ref);
  } catch (caught) {
    return {
      error: `The tool failed: ${caught instanceof Error ? caught.message : String(caught)}`,
    };
  }
}
