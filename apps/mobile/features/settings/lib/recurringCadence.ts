import { I18n } from '~/lib/i18n';
import { recurrenceFrequencyOf, type RepeatingPattern } from '~/utils/recurringRules';

const EVERY_KEY_BY_PATTERN: Record<RepeatingPattern, string> = {
  daily: 'recurring.every_days',
  weekly: 'recurring.every_weeks',
  monthly: 'recurring.every_months',
  yearly: 'recurring.every_years',
};

/** A schedule in words: "Monthly", "Quarterly", "Every 2 weeks". */
export function formatCadence(pattern: RepeatingPattern, interval: number): string {
  // Every 3 or 6 months reads as "Quarterly" / "Semi-annually", including
  // schedules created through a different frequency and interval.
  const cadence = recurrenceFrequencyOf(pattern, interval);
  // interval 1 reads as a plain adjective ("Monthly"); >1 as "Every N months".
  if (cadence.interval <= 1) return I18n.t(`transactions.editor.${cadence.frequency}`);
  return I18n.t(EVERY_KEY_BY_PATTERN[pattern], { count: interval });
}
