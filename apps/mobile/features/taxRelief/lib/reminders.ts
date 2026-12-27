import { taxCountryRules } from '../countries/core';
import type { TaxProfile } from '../types';
import { answersWithPay, parseIncome } from './estimate';
import { shiftDay, taxPeriod } from './period';

/**
 * The reminders a set of profiles asks for, as plain data: Tax Relief's
 * notifications are scheduled from this list (`services/taxReminders`).
 * For each return still to file:
 * - `year_end`: 30 days before the tax year's last day (1 December of a
 *   calendar year), to claim what still fits before it ends;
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
    if (!country) continue;
    // As the page reads them: pay typed in can mean another return, due another day.
    const answers = answersWithPay(country, profile.answers, parseIncome(profile.income));
    if (!country.rules(profile.year, answers)) continue;
    const filing = country.filing(profile.year, answers);
    const year = country.yearLabel(profile.year);
    const add = (kind: TaxReminderKind, key: string, day: string, params = {}) =>
      reminders.push({
        id: `${TAX_REMINDER_PREFIX}${profile.id}-${key}`,
        kind,
        profileId: profile.id,
        day,
        params: { year, name: profile.name, ...params },
      });
    const { end } = taxPeriod(country, profile.year);
    add('year_end', 'year-end', shiftDay(end, -30), { date: end });
    add('season', 'season', country.filingOpens(profile.year));
    for (const lead of [14, 3]) {
      add('due', `due-${lead}`, shiftDay(filing.dueDate, -lead), {
        form: filing.form,
        named: filing.formIsName ? 1 : 0,
        date: filing.dueDate,
      });
    }
    filing.schedule.forEach((deadline, index) =>
      add('deadline', `deadline-${index}`, shiftDay(deadline.date, -3), {
        date: deadline.date,
        copyKey: deadline.copy.key,
        pays: deadline.pays === false ? 0 : 1,
        ...deadline.copy.params,
      }),
    );
  }
  return reminders
    .filter((reminder) => reminder.day > today)
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.id < b.id ? -1 : 1))
    .slice(0, limit);
}
