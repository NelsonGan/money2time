import { findLoggedNotificationTwin, type NotificationLogRef } from '~/features/autoLog/lib/dedupe';

const ref = (overrides: Partial<NotificationLogRef> = {}): NotificationLogRef => ({
  captureId: 'logged',
  sourceKey: 'com.maybank2u.life',
  sourceLabel: 'MAE',
  capturedAt: '2026-12-08T04:00:00.000Z',
  dedupeKey: 'same-text',
  type: 'expense',
  amount: 10,
  currency: 'MYR',
  accountId: 'mae',
  note: 'TRC FROZEN SDN BHD',
  ...overrides,
});
const incoming = (overrides: Partial<NotificationLogRef> = {}) =>
  ref({ captureId: 'incoming', capturedAt: '2026-12-08T04:05:00.000Z', ...overrides });

describe('findLoggedNotificationTwin', () => {
  it('finds the same alert posted again', () => {
    expect(findLoggedNotificationTwin(incoming(), [ref()])?.captureId).toBe('logged');
  });

  it('finds the same text from the same app up to an hour later', () => {
    const later = incoming({ capturedAt: '2026-12-08T04:55:00.000Z', note: 'TRC Frozen' });
    expect(findLoggedNotificationTwin(later, [ref()])?.captureId).toBe('logged');
    const nextDay = incoming({ capturedAt: '2026-12-09T04:00:00.000Z' });
    expect(findLoggedNotificationTwin(nextDay, [ref()])).toBeNull();
  });

  it('finds a second, differently worded alert for the same shop within minutes', () => {
    const second = incoming({ dedupeKey: 'other-text', note: 'Payment to TRC FROZEN SDN BHD' });
    // "trc frozen sdn bhd" sits inside "payment to trc frozen sdn bhd" as whole words.
    expect(findLoggedNotificationTwin(second, [ref()])?.captureId).toBe('logged');
    const late = incoming({
      dedupeKey: 'other-text',
      note: 'TRC FROZEN SDN BHD',
      capturedAt: '2026-12-08T04:20:00.000Z',
    });
    expect(findLoggedNotificationTwin(late, [ref()])).toBeNull();
  });

  it('matches on amount and time when an alert named no shop', () => {
    const unnamed = incoming({ dedupeKey: 'other-text', note: 'MAE' });
    expect(findLoggedNotificationTwin(unnamed, [ref()])?.captureId).toBe('logged');
  });

  it('keeps a different shop, amount, account or type', () => {
    const others = [
      incoming({ dedupeKey: 'other-text', note: 'Bilabila Retail S/B' }),
      incoming({ amount: 10.5 }),
      incoming({ currency: 'SGD' }),
      incoming({ accountId: 'tng' }),
      incoming({ type: 'income' }),
    ];
    for (const item of others) expect(findLoggedNotificationTwin(item, [ref()])).toBeNull();
  });

  it('picks the closest of several matches and never itself', () => {
    const far = ref({ captureId: 'far', capturedAt: '2026-12-08T03:30:00.000Z' });
    const near = ref({ captureId: 'near', capturedAt: '2026-12-08T04:04:00.000Z' });
    expect(findLoggedNotificationTwin(incoming(), [far, near])?.captureId).toBe('near');
    expect(findLoggedNotificationTwin(incoming(), [incoming()])).toBeNull();
  });
});
