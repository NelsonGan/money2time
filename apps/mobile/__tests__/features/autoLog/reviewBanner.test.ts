import { sortedSummary } from '~/features/autoLog/lib/presentation';
import type { NotificationScanHistoryEntry } from '~/services/notificationScanHistory';

const entry = (id: string, more: Partial<NotificationScanHistoryEntry> = {}) =>
  ({ id, text: '', result: 'expense', ...more }) as NotificationScanHistoryEntry;
const half = (id: string, withId: string) =>
  entry(id, { transactionId: 't', transfer: { withId, pairedAt: '2026-12-28T00:00:00.000Z' } });

// Translations are stubbed: a label reads as its key.
const LOGGED = 'payment_alerts.ai_logged_count';
const IGNORED = 'payment_alerts.ai_ignored_count';

describe('sortedSummary', () => {
  it('says what was logged and ignored, and leaves out what did not happen', () => {
    expect(sortedSummary([entry('a'), entry('b', { result: 'income' })])).toBe(LOGGED);
    expect(sortedSummary([entry('a'), entry('b', { result: 'none' })])).toBe(
      `${LOGGED} · ${IGNORED}`,
    );
  });

  it('counts the two notifications of a transfer as one', () => {
    expect(sortedSummary([half('a', 'b'), half('b', 'a')])).toBe(
      'payment_alerts.ai_transfer_count_one',
    );
  });
});
