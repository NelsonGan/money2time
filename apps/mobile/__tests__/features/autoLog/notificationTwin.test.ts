import { findLoggedNotificationTwin, type NotificationLogRef } from '~/features/autoLog/lib/dedupe';

const ref = (overrides: Partial<NotificationLogRef> = {}): NotificationLogRef => ({
  captureId: 'logged',
  sourceKey: 'com.maybank2u.life',
  sourceLabel: 'MAE',
  capturedAt: '2026-12-08T04:00:00.000Z',
  dedupeKey: 'same-text',
  nativeKey: '0|com.maybank2u.life|7|null|10123',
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

  it('finds the same notification posted again up to half an hour later', () => {
    const later = incoming({ capturedAt: '2026-12-08T04:28:00.000Z', note: 'TRC Frozen' });
    expect(findLoggedNotificationTwin(later, [ref()])?.captureId).toBe('logged');
    const tooLate = incoming({ capturedAt: '2026-12-08T04:45:00.000Z' });
    expect(findLoggedNotificationTwin(tooLate, [ref()])).toBeNull();
  });

  it('keeps a second purchase whose own alert reads the same, past a few minutes', () => {
    // A fare paid twice: identical text, but a new notification each time.
    const fare = { dedupeKey: 'fare-text', note: null, amount: 1.2 };
    const second = incoming({
      ...fare,
      nativeKey: '0|com.maybank2u.life|8|null|10123',
      capturedAt: '2026-12-08T04:20:00.000Z',
    });
    expect(findLoggedNotificationTwin(second, [ref(fare)])).toBeNull();
    // Within minutes it is still taken for a second alert of one payment.
    const soon = incoming({ ...fare, nativeKey: '0|com.maybank2u.life|8|null|10123' });
    expect(findLoggedNotificationTwin(soon, [ref(fare)])?.captureId).toBe('logged');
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
