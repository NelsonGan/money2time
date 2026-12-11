/**
 * How the app stores the date of a transaction (and of a recurring rule's
 * runs): the calendar day it happened on, plus the clock time when that is
 * known, both as they read where it happened. No time zone:
 *
 * - `2026-12-01`: a day without a time. A day picked in the editor or Quick
 *   Add, a recurring rule's run, a settle-up, a group bill, an import that
 *   only knows the day.
 * - `2026-12-01T23:30:05.120`: a day with the local clock time it happened.
 *   Something added today, a captured payment alert or tap, an adjustment.
 *
 * The day is always the first ten characters, so it never moves: a lunch on
 * 1 December in Kuala Lumpur stays on 1 December when the phone is in Hanoi.
 * Text order is the order of day and time, so stored dates sort and compare
 * as text, against each other and against `storedDateNow()`.
 *
 * Earlier versions stored most dates as UTC instants
 * (`2026-11-30T16:00:00.000Z`) and read their day in whatever zone the phone
 * was in, which moved them a day when travelling. Migration 105 rewrote those
 * in the zone they were written in; an instant that still arrives (a backup, a
 * phone on an older version) is read in the phone's zone, as it always was,
 * and stored in this form the next time it is written.
 *
 * Both forms parse as local time with `new Date(...)` only when they carry a
 * time: a bare day parses as UTC midnight. Read them with `dateOfStoredDate`.
 */

const MINUTE_MS = 60_000;

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function pad3(value: number): string {
  return value < 10 ? `00${value}` : value < 100 ? `0${value}` : String(value);
}

function isDigit(code: number): boolean {
  return code >= 48 && code <= 57;
}

/** `YYYY-MM-DD` (shape only). */
export function isDayOnlyDate(text: string): boolean {
  if (text.length !== 10) return false;
  if (text.charCodeAt(4) !== 45 || text.charCodeAt(7) !== 45) return false;
  for (let i = 0; i < 10; i += 1) {
    if (i === 4 || i === 7) continue;
    if (!isDigit(text.charCodeAt(i))) return false;
  }
  return true;
}

/**
 * Whether `text` names an instant: it ends in `Z` or a UTC offset
 * (`+08:00`, `-0500`). Those are what older versions stored.
 */
export function isZonedDate(text: string): boolean {
  const length = text.length;
  if (length <= 10) return false;
  const last = text.charCodeAt(length - 1);
  if (last === 90 /* Z */ || last === 122 /* z */) return true;
  // ±HH:MM or ±HHMM after the time.
  const colonSign = text.charCodeAt(length - 6);
  if ((colonSign === 43 || colonSign === 45) && text.charCodeAt(length - 3) === 58) return true;
  const plainSign = text.charCodeAt(length - 5);
  return (
    (plainSign === 43 || plainSign === 45) &&
    text.indexOf('T') > 0 &&
    text.indexOf('T') < length - 5
  );
}

const LOCAL_DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?)?$/;

interface WallClock {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
  ms: number;
}

/** The parts of a stored date without a zone, or null for anything else. */
function wallClockOf(text: string): WallClock | null {
  const match = LOCAL_DATE_TIME.exec(text);
  if (!match) return null;
  const fraction = match[7];
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hours: Number(match[4] ?? 0),
    minutes: Number(match[5] ?? 0),
    seconds: Number(match[6] ?? 0),
    ms: fraction ? Number(fraction.slice(0, 3).padEnd(3, '0')) : 0,
  };
}

/** `YYYY-MM-DDTHH:mm:ss.sss` from a wall clock; a bare day when it is exactly midnight. */
function storedFromWallClock(clock: WallClock): string {
  const day = `${String(clock.year).padStart(4, '0')}-${pad2(clock.month)}-${pad2(clock.day)}`;
  if (clock.hours === 0 && clock.minutes === 0 && clock.seconds === 0 && clock.ms === 0) {
    return day;
  }
  return `${day}T${pad2(clock.hours)}:${pad2(clock.minutes)}:${pad2(clock.seconds)}.${pad3(clock.ms)}`;
}

/** The wall clock `date` shows in the phone's zone, as a stored date with its time. */
export function localDateTimeText(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad2(date.getMonth() + 1)}-${pad2(
    date.getDate(),
  )}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}.${pad3(
    date.getMilliseconds(),
  )}`;
}

/** Now, as a stored date with its time. Compare stored dates against this, not `toISOString()`. */
export function storedDateNow(now: Date = new Date()): string {
  return localDateTimeText(now);
}

/**
 * The wall clock of `timeMs` at a fixed offset east of UTC, in minutes
 * (`+480` for Kuala Lumpur), as a stored date (a bare day at midnight).
 */
export function storedDateAtOffset(timeMs: number, eastOffsetMinutes: number): string {
  const shifted = new Date(timeMs + eastOffsetMinutes * MINUTE_MS);
  return storedFromWallClock({
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hours: shifted.getUTCHours(),
    minutes: shifted.getUTCMinutes(),
    seconds: shifted.getUTCSeconds(),
    ms: shifted.getUTCMilliseconds(),
  });
}

/** The phone's offset east of UTC at `timeMs`, in minutes. */
export function deviceEastOffsetMinutes(timeMs: number): number {
  return -new Date(timeMs).getTimezoneOffset();
}

/**
 * `text` in the stored form. A day stays a day; a date with a time keeps it,
 * except exactly midnight, which is how day pickers handed over a bare day,
 * and becomes the day. An instant (`…Z`, `…+08:00`) becomes the wall clock
 * it shows in the phone's zone: what every writer that still builds
 * `toISOString()` meant. Text that is not a date is returned unchanged.
 */
export function toStoredDate(text: string): string {
  if (isDayOnlyDate(text)) return text;
  if (isZonedDate(text)) {
    const time = Date.parse(text);
    if (Number.isNaN(time)) return text;
    return storedDateAtOffset(time, deviceEastOffsetMinutes(time));
  }
  const clock = wallClockOf(text);
  return clock ? storedFromWallClock(clock) : text;
}

/** `toStoredDate` for an optional value. */
export function toStoredDateOrNull(text: string | null | undefined): string | null {
  return text == null ? null : toStoredDate(text);
}

/**
 * The stored date as a local `Date`: a bare day is its local midnight, a date
 * with a time that time on the phone's clock, and an older instant itself.
 * Invalid text gives an invalid `Date`.
 */
export function dateOfStoredDate(text: string): Date {
  if (isZonedDate(text)) return new Date(text);
  const clock = wallClockOf(text);
  if (!clock) return new Date(Number.NaN);
  return new Date(
    clock.year,
    clock.month - 1,
    clock.day,
    clock.hours,
    clock.minutes,
    clock.seconds,
    clock.ms,
  );
}

/** Epoch milliseconds of `dateOfStoredDate`, or NaN. */
export function timeOfStoredDate(text: string): number {
  return dateOfStoredDate(text).getTime();
}

const HOUR_MS = 3_600_000;
const SECOND_MS = 1_000;

/**
 * Milliseconds since the start of its day on the clock it was written on:
 * `0` for a bare day (and for text that is not a date), 13:30 is 48 600 000.
 * An older instant is read on the phone's clock, as `dayKeyFromIsoLocal`
 * reads its day. Daylight saving does not bend it: it is the wall clock.
 */
export function timeOfDayOfStoredDate(text: string): number {
  if (isZonedDate(text)) {
    const date = new Date(text);
    if (Number.isNaN(date.getTime())) return 0;
    return (
      date.getHours() * HOUR_MS +
      date.getMinutes() * MINUTE_MS +
      date.getSeconds() * SECOND_MS +
      date.getMilliseconds()
    );
  }
  if (text.length <= 10) return 0;
  const clock = wallClockOf(text);
  if (!clock) return 0;
  return clock.hours * HOUR_MS + clock.minutes * MINUTE_MS + clock.seconds * SECOND_MS + clock.ms;
}

/** Whether a stored date carries a clock time (anything but a bare day or exact midnight). */
export function storedDateHasTime(text: string): boolean {
  return timeOfDayOfStoredDate(text) !== 0;
}

/** The clock time of a stored date in whole minutes after midnight, or null when it has none. */
export function minutesOfStoredDate(text: string): number | null {
  const timeOfDay = timeOfDayOfStoredDate(text);
  return timeOfDay === 0 ? null : Math.floor(timeOfDay / MINUTE_MS);
}

/**
 * `dayKey` at a clock time the user picked, `minutes` after midnight. Exact
 * midnight is how a bare day used to be stored (see `storedDateHasTime`), so
 * a picked 12:00 AM is written a millisecond past it and stays a time.
 */
export function storedDateAtMinutes(dayKey: string, minutes: number): string {
  const clamped = Math.min(Math.max(Math.round(minutes), 0), 24 * 60 - 1);
  const hours = Math.floor(clamped / 60);
  return `${dayKey}T${pad2(hours)}:${pad2(clamped % 60)}:00.${clamped === 0 ? '001' : '000'}`;
}

/**
 * `stored` moved onto `dayKey`, keeping its clock time (a bare day stays a
 * bare day). `stored` must be in the stored form.
 */
export function withStoredDay(stored: string, dayKey: string): string {
  if (isDayOnlyDate(stored) || stored.length <= 10) return dayKey;
  return `${dayKey}${stored.slice(10)}`;
}

/**
 * A date range (`toRange`: whole days, as instants) as bounds stored dates
 * compare against as text: from its first day, which a bare day of it sorts
 * at, to the end of its last. Taken by day, since a day can start after
 * midnight where daylight saving begins at midnight.
 */
export function storedDayRange(range: { start: string; end: string }): {
  start: string;
  end: string;
} {
  return {
    start: toStoredDate(range.start).slice(0, 10),
    end: `${toStoredDate(range.end).slice(0, 10)}T23:59:59.999`,
  };
}
