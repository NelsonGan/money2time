import { I18n } from '~/lib/i18n';
import type { NotificationScanHistoryEntry } from '~/services/notificationScanHistory';

/** Locale catalogue plural convention. */
export function countKey(base: string, count: number): string {
  return count === 1 ? `${base}_one` : `${base}_other`;
}

/** What AI did with the notifications it sorted: "2 logged · 1 transfer · 1 ignored". */
export function sortedSummary(entries: readonly NotificationScanHistoryEntry[]): string {
  const paired = entries.filter((entry) => entry.result !== 'none' && entry.transfer);
  // Both halves of a transfer are one entry: count it once.
  const transfers = new Set(paired.map((entry) => entry.transactionId ?? entry.id)).size;
  const logged = entries.filter((entry) => entry.result !== 'none' && !entry.transfer).length;
  const ignored = entries.length - logged - paired.length;
  return [
    logged > 0 ? I18n.t('payment_alerts.ai_logged_count', { count: logged }) : null,
    transfers > 0
      ? I18n.t(countKey('payment_alerts.ai_transfer_count', transfers), { count: transfers })
      : null,
    ignored > 0 ? I18n.t('payment_alerts.ai_ignored_count', { count: ignored }) : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
