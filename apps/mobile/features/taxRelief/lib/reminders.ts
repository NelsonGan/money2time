import { taxCountryRules } from '../countries/core';
import type { TaxProfile } from '../types';

/**
 * The reminders a set of profiles asks for, as plain data: Tax Relief's
 * notifications are scheduled from this list (`services/taxReminders`).
 * For each return still to file:
 * - `year_end`: 1 December of the year, to claim what still fits before it
 *   ends (what is paid by 31 December counts);
 * - `season`: the day filing opens;
 * - `due`: two weeks and three days before the deadline;
 * - `deadline`: three days before each instalment or revision date.
 * Only days after `today` (each fires at 9am), soonest first, at most `limit`
 * of them (iOS keeps 64 scheduled notifications for the whole app).
 */
export type TaxReminderKind = 'year_end' | 'season' | 'due' | 'deadline';

export interface TaxReminder {
  /** Stable, so a reschedule replaces rather than duplicates. */
  id: string;
  kind: TaxReminderKind;
  profileId: string;
  /** The day it fires (`YYYY-MM-DD`), at 9am local. */
  day: string;
  /** Interpolations for its copy (year label, form, date, deadline copy key). */
  params: Record<string, string | number>;
}

export const TAX_REMINDER_PREFIX = 'm2t-tax-';
const MAX_REMINDERS = 12;

function shiftDay(day: string, days: number): string {
  const [year, month, date] = day.split('-').map(Number);
  const shifted = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, (date ?? 1) + days));
  return shifted.toISOString().slice(0, 10);
}

/** Pure. */
export function taxReminders(
  profiles: readonly TaxProfile[],
  today: string,
  limit = MAX_REMINDERS,
): TaxReminder[] {
  const reminders: TaxReminder[] = [];
  for (const profile of profiles) {
    if (profile.filedAt) continue;
    const country = taxCountryRules(profile.country);
    if (!country || !country.rules(profile.year, profile.answers)) continue;
    const filing = country.filing(profile.year, profile.answers);
    const year = country.yearLabel(profile.year);
    const add = (kind: TaxReminderKind, key: string, day: string, params = {}) =>
      reminders.push({
        id: `${TAX_REMINDER_PREFIX}${profile.id}-${key}`,
        kind,
        profileId: profile.id,
        day,
        params: { year, name: profile.name, ...params },
      });
    add('year_end', 'year-end', `${profile.year}-12-01`);
    add('season', 'season', country.filingOpens(profile.year));
    for (const lead of [14, 3]) {
      add('due', `due-${lead}`, shiftDay(filing.dueDate, -lead), {
        form: filing.form,
        date: filing.dueDate,
      });
    }
    filing.schedule.forEach((deadline, index) =>
      add('deadline', `deadline-${index}`, shiftDay(deadline.date, -3), {
        date: deadline.date,
        copyKey: deadline.copy.key,
        ...deadline.copy.params,
      }),
    );
  }
  return reminders
    .filter((reminder) => reminder.day > today)
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.id < b.id ? -1 : 1))
    .slice(0, limit);
}
