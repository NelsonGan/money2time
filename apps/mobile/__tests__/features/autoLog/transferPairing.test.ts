import {
  findTransferCounterpart,
  NOTIFICATION_TRANSFER_WINDOW,
  type TransferSideRef,
  transferSourceOf,
} from '~/features/autoLog/lib/dedupe';

// Money leaves Maybank (MAE says "You've transferred RM250.00") and arrives in
// CIMB (CIMB OCTO says "You've received RM250.00") a minute later.
const sent = (overrides: Partial<TransferSideRef> = {}): TransferSideRef => ({
  captureId: 'sent',
  sourceKey: 'com.maybank2u.life',
  capturedAt: '2026-12-16T09:00:00.000Z',
  type: 'expense',
  amount: 250,
  currency: 'MYR',
  accountId: 'maybank',
  transactionId: 'tx-sent',
  ...overrides,
});
const received = (overrides: Partial<TransferSideRef> = {}): TransferSideRef => ({
  captureId: 'received',
  sourceKey: 'com.cimb.cimbocto',
  capturedAt: '2026-12-16T09:01:00.000Z',
  type: 'income',
  amount: 250,
  currency: 'MYR',
  accountId: 'cimb',
  transactionId: null,
  ...overrides,
});

describe('findTransferCounterpart', () => {
  it('pairs money out of one account with the same amount into another, from another app', () => {
    expect(findTransferCounterpart(received(), [sent()])?.captureId).toBe('sent');
    // Either order: the receiving bank is sometimes the faster one.
    expect(
      findTransferCounterpart(sent({ capturedAt: '2026-12-16T09:02:00.000Z' }), [received()])
        ?.captureId,
    ).toBe('received');
  });

  it('needs the opposite direction', () => {
    expect(findTransferCounterpart(received(), [sent({ type: 'income' })])).toBeNull();
  });

  it('needs the same amount and currency', () => {
    expect(findTransferCounterpart(received(), [sent({ amount: 250.5 })])).toBeNull();
    expect(findTransferCounterpart(received(), [sent({ currency: 'SGD' })])).toBeNull();
  });

  it('needs two different accounts', () => {
    expect(findTransferCounterpart(received(), [sent({ accountId: 'cimb' })])).toBeNull();
  });

  it('needs two different apps: one app announcing both is a payment and money back', () => {
    expect(
      findTransferCounterpart(received(), [sent({ sourceKey: 'com.cimb.cimbocto' })]),
    ).toBeNull();
  });

  it('pairs iPhone notifications, which never say which app posted, by their accounts', () => {
    const ios = { sourceKey: null };
    expect(findTransferCounterpart(received(ios), [sent(ios)])?.captureId).toBe('sent');
    expect(
      findTransferCounterpart(received(ios), [sent({ ...ios, accountId: 'cimb' })]),
    ).toBeNull();
  });

  it('knows an iPhone notification without a From as an unknown app', () => {
    const ios = { channel: 'ios_alert' as const, sourceKey: 'ios' };
    expect(transferSourceOf({ ...ios, sourceLabel: null })).toBeNull();
    expect(transferSourceOf({ ...ios, sourceLabel: ' ' })).toBeNull();
    // A From typed as "iOS" folds to the same key, but names a source.
    expect(transferSourceOf({ ...ios, sourceLabel: 'iOS' })).toBe('ios');
    expect(
      transferSourceOf({ channel: 'ios_alert', sourceKey: 'ryt bank', sourceLabel: 'Ryt Bank' }),
    ).toBe('ryt bank');
    expect(
      transferSourceOf({ channel: 'android_notification', sourceKey: 'ios', sourceLabel: null }),
    ).toBe('ios');
  });

  it('needs both within minutes of each other', () => {
    const at = Date.parse(sent().capturedAt);
    const edge = new Date(at + NOTIFICATION_TRANSFER_WINDOW).toISOString();
    const late = new Date(at + NOTIFICATION_TRANSFER_WINDOW + 1000).toISOString();
    expect(findTransferCounterpart(received({ capturedAt: edge }), [sent()])?.captureId).toBe(
      'sent',
    );
    expect(findTransferCounterpart(received({ capturedAt: late }), [sent()])).toBeNull();
  });

  it('picks the closest in time, and never the notification itself', () => {
    const far = sent({ captureId: 'far', capturedAt: '2026-12-16T08:55:00.000Z' });
    const near = sent({ captureId: 'near', capturedAt: '2026-12-16T09:00:30.000Z' });
    expect(findTransferCounterpart(received(), [far, near])?.captureId).toBe('near');
    expect(findTransferCounterpart(received(), [received({ type: 'expense' })])).toBeNull();
  });
});
