import type { MonthCycle, MonthCycleInput, UserSettings } from '~/types';
import {
  dayKeyFromDateLocal,
  monthKeyFromDateLocal,
  monthKeyFromIsoLocal,
} from '~/utils/formatters';
import { daysInCalendarMonth, localDayOfTime } from '~/utils/localDate';
import { isZonedDate } from '~/utils/transactionDate';

/**
 * Configurable month cycle ("first day of month") support.
 *
 * A financial month lets the user anchor their spending cycle to a day other
 * than the 1st (e.g. payday on the 25th). A financial month keyed `YYYY-MM`
 * starts on its own configured day and runs until the day before the next
 * month's cycle starts, and is labelled by the calendar month it STARTS in —
 * so with day 25, the period Oct 25 to Nov 24 is "October" (`2025-10`).
 *
 * The start day is a `MonthCycle`, not a single number: a default day every
 * month follows, plus per-`YYYY-MM` overrides for the months whose cycle the
 * user pinned somewhere else (a payday that lands differently in December, a
 * bonus month, a landlord who moves rent day). Consumers accept a
 * `MonthCycleInput`, so a bare number still works and still means "this day,
 * every month".
 *
 * Every helper here is written so that at a plain `1` it returns exactly what
 * the calendar-month helpers in `utils/formatters` return (by delegating to
 * them). That makes threading the setting through the app with its default of
 * 1 a guaranteed no-op for existing users — the shifted logic only activates
 * when a user opts in.
 *
 * A start day is 1..31 and is resolved against the month it lands in: a day
 * past the end of a short month becomes that month's last day, so a default of
 * 31 means "the last day", which is a real payday pattern. February is where
 * that shows, and it moves with the leap year on its own.
 *
 * That resolution is what keeps the per-month form safe. Every resolved day is
 * within its own calendar month, so `start(M) < start(M + 1)` always holds,
 * which means the cycles tile the calendar with no gap and no overlap however
 * the user mixes the days — and which day a given date falls under is decided
 * entirely by that date's own calendar month.
 */

export const MIN_FIRST_DAY_OF_MONTH = 1;
export const MAX_FIRST_DAY_OF_MONTH = 31;

export function clampFirstDayOfMonth(value: number | null | undefined): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) return MIN_FIRST_DAY_OF_MONTH;
  if (value < MIN_FIRST_DAY_OF_MONTH) return MIN_FIRST_DAY_OF_MONTH;
  if (value > MAX_FIRST_DAY_OF_MONTH) return MAX_FIRST_DAY_OF_MONTH;
  return value;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function monthKeyFromParts(year: number, month1: number): string {
  return `${year}-${pad2(month1)}`;
}

/**
 * Days in a calendar month. Arithmetic for a real month, as this runs once per
 * transaction when bucketing by a month cycle; anything else takes day 0 of
 * the next month, which is the last of this one.
 */
export function daysInMonth(year: number, month1: number): number {
  if (Number.isInteger(year) && year >= 1970 && month1 >= 1 && month1 <= 12) {
    return daysInCalendarMonth(year, month1);
  }
  return new Date(year, month1, 0).getDate();
}

/**
 * The day a start day actually lands on in a given month: itself, or that
 * month's last day when the month is too short for it. This is the whole of
 * what "the 31st" means for February.
 */
function resolveDayInMonth(day: number, year: number, month1: number): number {
  return Math.min(day, daysInMonth(year, month1));
}

/** The day every month starts on unless it carries an override. */
export function monthCycleDefaultDay(cycle: MonthCycleInput): number {
  return clampFirstDayOfMonth(typeof cycle === 'number' ? cycle : cycle?.defaultDay);
}

/** The months the user pinned to their own day, `YYYY-MM` -> day. */
function monthCycleOverrides(cycle: MonthCycleInput): Readonly<Record<string, number>> {
  if (typeof cycle === 'number' || !cycle?.overrides) return EMPTY_OVERRIDES;
  return cycle.overrides;
}

const EMPTY_OVERRIDES: Readonly<Record<string, number>> = Object.freeze({});

/**
 * Whether a cycle pins any month at all. Deliberately not `Object.keys(...)
 * .length`: `firstDayForParts` and `isCalendarCycle` below run once per
 * transaction when bucketing, and that would allocate a keys array per row.
 */
function hasAnyOverride(overrides: Readonly<Record<string, number>> | undefined): boolean {
  if (!overrides) return false;
  for (const key in overrides) {
    if (Object.prototype.hasOwnProperty.call(overrides, key)) return true;
  }
  return false;
}

/** How many months the user has pinned away from the default. */
export function monthCycleOverrideCount(cycle: MonthCycleInput): number {
  return Object.keys(monthCycleOverrides(cycle)).length;
}

/** The day a given financial month (`YYYY-MM`) starts on, resolved to it. */
export function firstDayForMonthKey(cycle: MonthCycleInput, monthKey: string): number {
  const parts = parseMonthKeyParts(monthKey);
  if (!parts) return monthCycleDefaultDay(cycle);
  return firstDayForParts(cycle, parts.year, parts.month1);
}

/**
 * The day the financial month labelled `year`/`month1` starts on. Split from
 * `firstDayForMonthKey` so the hot paths (bucketing thousands of transactions)
 * skip building a key string when the cycle has no overrides at all.
 */
function firstDayForParts(cycle: MonthCycleInput, year: number, month1: number): number {
  if (typeof cycle === 'number') {
    return resolveDayInMonth(clampFirstDayOfMonth(cycle), year, month1);
  }
  const overrides = cycle?.overrides;
  // Building the key string is the only allocation on this path, so skip it
  // entirely for the overwhelmingly common cycle that pins nothing.
  const override = cycleShape(cycle).hasOverrides
    ? overrides![monthKeyFromParts(year, month1)]
    : undefined;
  const day = clampFirstDayOfMonth(override ?? cycle?.defaultDay);
  return resolveDayInMonth(day, year, month1);
}

interface CycleShape {
  hasOverrides: boolean;
  /** Exactly the calendar month: day 1 and nothing pinned. */
  isCalendar: boolean;
}

// What the last cycle asked about looks like. A pass over every transaction
// asks about one cycle thousands of times, and working it out again each time
// (the walk over `overrides`, mostly) cost more than reading the row's date.
// Only a frozen cycle is remembered, since only that one cannot change under
// us; `monthCycleOf` freezes and interns the cycles the app passes around.
let rememberedCycle: object | null = null;
let rememberedShape: CycleShape = { hasOverrides: false, isCalendar: true };

function cycleShape(cycle: Exclude<MonthCycleInput, number>): CycleShape {
  if (cycle != null && cycle === rememberedCycle) return rememberedShape;
  const hasOverrides = hasAnyOverride(cycle?.overrides);
  const shape = {
    hasOverrides,
    isCalendar: clampFirstDayOfMonth(cycle?.defaultDay) === 1 && !hasOverrides,
  };
  if (cycle != null && Object.isFrozen(cycle) && Object.isFrozen(cycle.overrides)) {
    rememberedCycle = cycle;
    rememberedShape = shape;
  }
  return shape;
}

/**
 * True when the cycle is exactly the calendar month, in which case the helpers
 * hand straight off to `utils/formatters` and the behaviour is bit-identical to
 * the app before financial months existed.
 */
function isCalendarCycle(cycle: MonthCycleInput): boolean {
  if (typeof cycle === 'number') return clampFirstDayOfMonth(cycle) === 1;
  return cycleShape(cycle).isCalendar;
}

/**
 * Financial month key for a `YYYY-MM-DD` day's calendar parts. `month1` is
 * 1-based. When the day-of-month is before the cycle start the day belongs to
 * the previous month's cycle.
 */
function financialMonthKeyFromParts(
  year: number,
  month1: number,
  day: number,
  firstDay: number,
): string {
  let y = year;
  let m = month1;
  if (day < firstDay) {
    m -= 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
  }
  return monthKeyFromParts(y, m);
}

interface SimpleDayKeyParts {
  year: number;
  month1: number;
  day: number;
}

/**
 * Parse a literal `YYYY-MM-DD` key into its parts without constructing a
 * `Date` (avoids the UTC/local month-shift that bites timezones behind UTC).
 * Returns null for anything that isn't a simple day key.
 */
function parseSimpleDayKey(dateText: string): SimpleDayKeyParts | null {
  if (dateText.length !== 10) return null;
  if (dateText.charCodeAt(4) !== 45 || dateText.charCodeAt(7) !== 45) return null;
  for (let index = 0; index < dateText.length; index += 1) {
    if (index === 4 || index === 7) continue;
    const code = dateText.charCodeAt(index);
    if (code < 48 || code > 57) return null;
  }
  const year = Number(dateText.slice(0, 4));
  const month1 = Number(dateText.slice(5, 7));
  const day = Number(dateText.slice(8, 10));
  if (month1 < 1 || month1 > 12 || day < 1 || day > 31) return null;
  return { year, month1, day };
}

/** Parse a `YYYY-MM` key into 1-based parts, or null when malformed. */
function parseMonthKeyParts(monthKey: string): { year: number; month1: number } | null {
  const [yearRaw, monthRaw] = monthKey.split('-');
  const year = Number(yearRaw);
  const month1 = Number(monthRaw);
  if (!Number.isInteger(year) || !Number.isInteger(month1)) return null;
  if (month1 < 1 || month1 > 12) return null;
  return { year, month1 };
}

/** The `YYYY-MM` key one calendar month after `monthKey`. */
function nextMonthKey(monthKey: string): string {
  const parts = parseMonthKeyParts(monthKey);
  if (!parts) return monthKey;
  return parts.month1 === 12
    ? monthKeyFromParts(parts.year + 1, 1)
    : monthKeyFromParts(parts.year, parts.month1 + 1);
}

/** Financial month key (`YYYY-MM`) that a local `Date` falls in. */
export function financialMonthKeyForDate(date: Date, cycle: MonthCycleInput = 1): string {
  const year = date.getFullYear();
  const month1 = date.getMonth() + 1;
  const firstDay = firstDayForParts(cycle, year, month1);
  if (firstDay === 1) return monthKeyFromDateLocal(date);
  return financialMonthKeyFromParts(year, month1, date.getDate(), firstDay);
}

/** Financial month key (`YYYY-MM`) that an ISO date / day-key falls in. */
export function financialMonthKeyForIso(dateIso: string, cycle: MonthCycleInput = 1): string {
  if (isCalendarCycle(cycle)) return monthKeyFromIsoLocal(dateIso);
  // A stored date's day is its first ten characters; only an instant an older
  // version stored is read in the phone's zone (see `utils/transactionDate`).
  const simple = isZonedDate(dateIso) ? null : parseSimpleDayKey(dateIso.slice(0, 10));
  if (simple) {
    const firstDay = firstDayForParts(cycle, simple.year, simple.month1);
    return financialMonthKeyFromParts(simple.year, simple.month1, simple.day, firstDay);
  }
  const time = Date.parse(dateIso);
  if (Number.isNaN(time)) return monthKeyFromIsoLocal(dateIso);
  // The same answer as `financialMonthKeyForDate(new Date(dateIso), cycle)`,
  // from the cached local day instead of a `Date`'s local getters.
  const local = localDayOfTime(time);
  const firstDay = firstDayForParts(cycle, local.year, local.month1);
  if (firstDay === 1) return local.monthKey;
  return financialMonthKeyFromParts(local.year, local.month1, local.day, firstDay);
}

/** Local start `Date` of a financial month key (its own configured start day). */
export function financialMonthStartDate(monthKey: string, cycle: MonthCycleInput = 1): Date {
  const parts = parseMonthKeyParts(monthKey);
  if (!parts) {
    const [yearRaw, monthRaw] = monthKey.split('-');
    return new Date(Number(yearRaw), Number(monthRaw) - 1, monthCycleDefaultDay(cycle));
  }
  return new Date(parts.year, parts.month1 - 1, firstDayForParts(cycle, parts.year, parts.month1));
}

/**
 * Inclusive `[start, endInclusive]` local date range of a financial month. The
 * end is the day before the NEXT month's cycle starts, so a month the user
 * pinned to a different day simply lends or borrows days from its neighbour
 * rather than leaving a gap.
 */
export function financialMonthRange(
  monthKey: string,
  cycle: MonthCycleInput = 1,
): { start: Date; endInclusive: Date } {
  const start = financialMonthStartDate(monthKey, cycle);
  const nextStart = financialMonthStartDate(nextMonthKey(monthKey), cycle);
  const endInclusive = new Date(
    nextStart.getFullYear(),
    nextStart.getMonth(),
    nextStart.getDate() - 1,
  );
  return { start, endInclusive };
}

/**
 * Last local day of `date`'s calendar year, as the month cycle sees it: the end
 * of the financial month labelled December of that year. At the default cycle
 * that is Dec 31. On a payday cycle it runs into January, so the December
 * cycle is counted whole rather than cut off mid-month.
 *
 * The year is the **calendar** year of `date`, not the year of the financial
 * month containing it: on Jan 10 with a cycle starting on the 25th, today sits
 * in the cycle labelled the previous December, but "this year" is still the
 * new one. Reading the year off that label instead would end "this year" two
 * weeks out. Either way the result is never before the end of `date`'s own
 * financial month.
 */
export function financialYearEndForDate(date: Date, cycle: MonthCycleInput = 1): Date {
  return financialMonthRange(`${date.getFullYear()}-12`, cycle).endInclusive;
}

/** Start `Date` of the financial month `offset` cycles away from `date`'s cycle. */
export function addFinancialMonths(date: Date, offset: number, cycle: MonthCycleInput = 1): Date {
  const key = financialMonthKeyForDate(date, cycle);
  const parts = parseMonthKeyParts(key);
  if (!parts) return new Date(date.getFullYear(), date.getMonth() + offset, 1);
  // Normalize the month first (so an offset that crosses a year rolls over),
  // then apply THAT month's own start day.
  const targetMonth = new Date(parts.year, parts.month1 - 1 + offset, 1);
  return financialMonthStartDate(
    monthKeyFromParts(targetMonth.getFullYear(), targetMonth.getMonth() + 1),
    cycle,
  );
}

/** Start `Date` of the financial month containing today. */
export function financialMonthAnchorForToday(cycle: MonthCycleInput = 1): Date {
  const key = financialMonthKeyForDate(new Date(), cycle);
  return financialMonthStartDate(key, cycle);
}

/** Ordered `YYYY-MM-DD` day keys spanning a financial month (start → end inclusive). */
export function financialMonthDayKeys(monthKey: string, cycle: MonthCycleInput = 1): string[] {
  const { start, endInclusive } = financialMonthRange(monthKey, cycle);
  const keys: string[] = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (cursor.getTime() <= endInclusive.getTime()) {
    keys.push(dayKeyFromDateLocal(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return keys;
}

/**
 * Whole-financial-month delta between an anchor financial-month key and the
 * financial month a `YYYY-MM-DD` day key falls in. Positive when the day is in
 * a later cycle. Returns null for a malformed anchor/day key so callers can
 * fall back to a safe default (mirrors `monthOffsetForDayKey`).
 */
export function financialMonthOffsetForDayKey(
  anchorMonthKey: string,
  dayKey: string,
  cycle: MonthCycleInput = 1,
): number | null {
  const anchor = parseMonthKeyParts(anchorMonthKey);
  const day = parseMonthKeyParts(financialMonthKeyForIso(dayKey, cycle));
  if (!anchor || !day) return null;
  return (day.year - anchor.year) * 12 + (day.month1 - anchor.month1);
}

/* -------------------------------------------------------------------------
 * Persistence + editing
 *
 * The default day lives in its own `settings.first_day_of_month` column (it
 * predates overrides and several consumers — the monthly-review notification
 * trigger, its copy — want the scalar). The overrides ride alongside it as a
 * JSON object in `settings.first_day_overrides_json`, built into a `MonthCycle`
 * by the settings mapper so nothing above the repository layer parses JSON.
 * ---------------------------------------------------------------------- */

const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** True for a well-formed `YYYY-MM` key. */
function isMonthKey(value: string): boolean {
  return MONTH_KEY_PATTERN.test(value);
}

/**
 * Parse the stored overrides blob. Deliberately tolerant: a malformed blob (a
 * hand-edited backup, a future format) degrades to "no overrides" rather than
 * throwing on every settings read.
 */
export function parseMonthCycleOverrides(json: string | null | undefined): Record<string, number> {
  if (!json) return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return {};
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
  const overrides: Record<string, number> = {};
  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (!isMonthKey(key)) continue;
    if (typeof value !== 'number' || !Number.isInteger(value)) continue;
    if (value < MIN_FIRST_DAY_OF_MONTH || value > MAX_FIRST_DAY_OF_MONTH) continue;
    overrides[key] = value;
  }
  return overrides;
}

/** Serialize overrides for storage. Empty serializes to null, not `"{}"`. */
export function serializeMonthCycleOverrides(
  overrides: Readonly<Record<string, number>>,
): string | null {
  const keys = Object.keys(overrides).sort();
  if (keys.length === 0) return null;
  const ordered: Record<string, number> = {};
  for (const key of keys) ordered[key] = overrides[key];
  return JSON.stringify(ordered);
}

/**
 * Build a `MonthCycle` from the two stored columns.
 *
 * Frozen because `monthCycleOf` interns the result: one object ends up shared
 * by every consumer in the app, so a stray write to `overrides` would corrupt
 * all of them at once rather than one caller's copy.
 */
export function buildMonthCycle(
  defaultDay: number | null | undefined,
  overridesJson: string | null | undefined,
): MonthCycle {
  return Object.freeze({
    defaultDay: clampFirstDayOfMonth(defaultDay),
    overrides: Object.freeze(parseMonthCycleOverrides(overridesJson)),
  });
}

/** What `monthCycleOf` needs off a settings object. */
type MonthCycleSettings = Pick<UserSettings, 'firstDayOfMonth' | 'firstDayOverridesJson'>;

/**
 * Cycles interned by their two stored columns, so equal inputs are the SAME
 * object. Dozens of `useMemo`s across Insights, Calendar, Budget and the
 * widgets take the cycle as a dependency, and `settingsRepository.get()` hands
 * back a fresh settings object on every refresh — so interning by value, rather
 * than caching per settings object, is what stops an unrelated settings write
 * (a haptics toggle) from invalidating every month aggregation in the app.
 *
 * Bounded because editing months walks through many distinct blobs; only one or
 * two are ever live, and evicting the oldest costs at most a re-parse.
 */
const INTERNED_CYCLE_LIMIT = 8;
const internedCycles = new Map<string, MonthCycle>();

/**
 * The month cycle a settings object describes: its default day plus its parsed
 * per-month exceptions. This, not the raw columns, is what every consumer that
 * buckets or ranges by month passes to the helpers above.
 */
export function monthCycleOf(settings: MonthCycleSettings): MonthCycle {
  const defaultDay = clampFirstDayOfMonth(settings.firstDayOfMonth);
  const json = settings.firstDayOverridesJson ?? null;
  const key = `${defaultDay}|${json ?? ''}`;
  const cached = internedCycles.get(key);
  if (cached) return cached;
  const cycle = buildMonthCycle(defaultDay, json);
  if (internedCycles.size >= INTERNED_CYCLE_LIMIT) {
    const oldest = internedCycles.keys().next();
    if (!oldest.done) internedCycles.delete(oldest.value);
  }
  internedCycles.set(key, cycle);
  return cycle;
}

/**
 * Set (or clear, with `null`) one month's start day.
 *
 * A day equal to the default clears the override instead of storing it, so
 * "customized" always means "differs from the default" — and a month the user
 * put back on the default follows a later change of default, which is what
 * putting it back means.
 */
export function withMonthCycleOverride(
  cycle: MonthCycleInput,
  monthKey: string,
  day: number | null,
): MonthCycle {
  const defaultDay = monthCycleDefaultDay(cycle);
  const overrides = { ...monthCycleOverrides(cycle) };
  if (day === null || clampFirstDayOfMonth(day) === defaultDay) {
    delete overrides[monthKey];
  } else {
    overrides[monthKey] = clampFirstDayOfMonth(day);
  }
  return { defaultDay, overrides };
}

/** Drop every override, leaving every month on the default day. */
export function withoutMonthCycleOverrides(cycle: MonthCycleInput): MonthCycle {
  return { defaultDay: monthCycleDefaultDay(cycle), overrides: {} };
}

/**
 * Re-point the default day, keeping every pinned month exactly as it was.
 *
 * Deliberately NOT the mirror of `withMonthCycleOverride`'s pruning. There, a
 * day matching the default is the user saying "this month follows the default";
 * here the default is moving underneath months the user pinned on purpose, and
 * dropping one because it happens to coincide would silently forget the pin,
 * so moving the default back would not bring it back. A pinned month that
 * currently matches the default still reads as customized, which is what it is.
 */
export function withMonthCycleDefaultDay(cycle: MonthCycleInput, day: number): MonthCycle {
  return { defaultDay: clampFirstDayOfMonth(day), overrides: { ...monthCycleOverrides(cycle) } };
}
