import { I18n } from '~/lib/i18n';
import { dateFormat } from '~/utils/dateFormat';
import { recurrenceFrequencyOf, type RepeatingPattern } from '~/utils/recurringRules';

const EVERY_KEY_BY_PATTERN: Record<RepeatingPattern, string> = {
  daily: 'recurring.every_days',
  weekly: 'recurring.every_weeks',
  monthly: 'recurring.every_months',
  yearly: 'recurring.every_years',
};

/** A weekday's name (0 for Sunday) in the app's language. 4 January 2026 was a Sunday. */
export function weekdayName(day: number, width: 'narrow' | 'short' | 'long'): string {
  return dateFormat({ weekday: width }).format(new Date(2026, 0, 4 + day));
}

/** Weekdays from Monday, three or more in a row as a range: "Mon–Fri", "Mon, Wed, Fri". */
export function formatWeekdays(weekdays: readonly number[]): string {
  const fromMonday = [1, 2, 3, 4, 5, 6, 0].filter((day) => weekdays.includes(day));
  const place = (day: number) => (day + 6) % 7;
  const first = fromMonday[0]!;
  const last = fromMonday[fromMonday.length - 1]!;
  if (fromMonday.length >= 3 && place(last) - place(first) === fromMonday.length - 1) {
    return `${weekdayName(first, 'short')}–${weekdayName(last, 'short')}`;
  }
  return fromMonday.map((day) => weekdayName(day, 'short')).join(', ');
}

/** A schedule in words: "Monthly", "Quarterly", "Every 2 weeks", "Weekly · Mon–Fri". */
export function formatCadence(
  pattern: RepeatingPattern,
  interval: number,
  weekdays?: readonly number[] | null,
): string {
  // Every 3 or 6 months reads as "Quarterly" / "Semi-annually", including
  // schedules created through a different frequency and interval.
  const cadence = recurrenceFrequencyOf(pattern, interval);
  // interval 1 reads as a plain adjective ("Monthly"); >1 as "Every N months".
  const every = String(
    cadence.interval <= 1
      ? I18n.t(`transactions.editor.${cadence.frequency}`)
      : I18n.t(EVERY_KEY_BY_PATTERN[pattern], { count: interval }),
  );
  return pattern === 'weekly' && weekdays?.length
    ? `${every} · ${formatWeekdays(weekdays)}`
    : every;
}
