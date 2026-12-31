/** Editor choices mirror the app; the phone still receives only its four stored patterns. */
export type RepeatingPattern = "daily" | "weekly" | "monthly" | "yearly";
export type RecurrenceFrequency = RepeatingPattern | "quarterly" | "semiannually";

export const RECURRENCE_FREQUENCIES: readonly RecurrenceFrequency[] = ["daily", "weekly", "monthly", "quarterly", "semiannually", "yearly"];

export function isRepeatingPattern(value: string): value is RepeatingPattern {
  return value === "daily" || value === "weekly" || value === "monthly" || value === "yearly";
}

function multiplier(frequency: RecurrenceFrequency): number {
  return frequency === "quarterly" ? 3 : frequency === "semiannually" ? 6 : 1;
}

/** The edit protocol caps the stored interval, after scaling, at 999. */
export function maxRecurrenceInterval(frequency: RecurrenceFrequency): number {
  return Math.floor(999 / multiplier(frequency));
}

/** Two or more weekdays (0 for Sunday) in order, or null: one day is the next run's own. As the app's `normalizeWeekdays`. */
export function normalizeWeekdays(days: readonly number[] | null | undefined): number[] | null {
  const known = [0, 1, 2, 3, 4, 5, 6].filter((day) => days?.includes(day));
  return known.length > 1 ? known : null;
}

/** The days a weekly rule runs on, from the app's "1,2,3,4,5" (its migration 125); null from an older app. */
export function parseWeekdays(pattern: string, stored: string | null | undefined): number[] | null {
  if (pattern !== "weekly" || !stored) return null;
  return normalizeWeekdays(stored.split(",").map((day) => (day.trim() ? Number(day) : NaN)));
}

/** The weekday (0 for Sunday) of a `YYYY-MM-DD` day. */
export function weekdayOf(dayKey: string): number {
  return new Date(`${dayKey}T00:00:00Z`).getUTCDay();
}

/** `dayKey`, or the first of `weekdays` after it when it falls on none of them. As the app's `firstRunOnWeekdays`. */
export function firstRunOnWeekdays(dayKey: string, weekdays: readonly number[] | null): string {
  if (!weekdays?.length) return dayKey;
  const date = new Date(`${dayKey}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return dayKey;
  for (let step = 0; step < 7 && !weekdays.includes(date.getUTCDay()); step += 1) date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

type Schedule = { pattern: RecurrenceFrequency; interval: number; weekdays: number[] | null; date: string };

const EVERY_WEEKDAY: readonly number[] = [0, 1, 2, 3, 4, 5, 6];

/** The weekdays the editor shows as picked, or null when it shows none. As the app's `shownWeekdays`. */
export function shownWeekdays({ pattern, interval, weekdays, date }: Schedule): readonly number[] | null {
  if (pattern === "daily") return interval === 1 ? EVERY_WEEKDAY : null;
  if (pattern !== "weekly") return null;
  return weekdays ?? (date ? [weekdayOf(date)] : null);
}

/** What a click on a weekday changes. As the app's `toggleWeekday`. */
export function toggleWeekday(schedule: Schedule, day: number): Partial<Schedule> {
  const shown = shownWeekdays(schedule);
  if (!shown) return {};
  const next = shown.includes(day) ? shown.filter((item) => item !== day) : [...shown, day];
  if (next.length === 0) return {};
  if (next.length === EVERY_WEEKDAY.length && schedule.interval === 1) return { pattern: "daily", weekdays: null };
  return { pattern: "weekly", weekdays: normalizeWeekdays(next), date: firstRunOnWeekdays(schedule.date, next) };
}

/** Weekdays from Monday, three or more in a row as a range: "Mon–Fri". As the app's `formatWeekdays`. */
export function formatWeekdays(weekdays: readonly number[], nameOf: (day: number) => string): string {
  const days = [1, 2, 3, 4, 5, 6, 0].filter((day) => weekdays.includes(day));
  const place = (day: number) => (day + 6) % 7;
  const first = days[0]!;
  const last = days[days.length - 1]!;
  return days.length >= 3 && place(last) - place(first) === days.length - 1
    ? `${nameOf(first)}–${nameOf(last)}`
    : days.map(nameOf).join(", ");
}

export function storedRecurrenceOf(frequency: RecurrenceFrequency, interval: number): { pattern: RepeatingPattern; interval: number } {
  return {
    pattern: frequency === "quarterly" || frequency === "semiannually" ? "monthly" : frequency,
    interval: interval * multiplier(frequency),
  };
}

export function recurrenceFrequencyOf(pattern: RepeatingPattern, interval: number): { frequency: RecurrenceFrequency; interval: number } {
  if (pattern === "monthly" && interval === 3) return { frequency: "quarterly", interval: 1 };
  if (pattern === "monthly" && interval === 6) return { frequency: "semiannually", interval: 1 };
  return { frequency: pattern, interval };
}
