import { paymentAlertSourceKey } from '~/features/autoLog/lib/prefs';
import {
  failureMayResolveLate,
  failureNeedsReconnect,
  isColorOsManufacturer,
  missingTestFailure,
  testAlertDiagnostics,
  testAlertSource,
  testResultFailure,
} from '~/features/autoLog/lib/testAlert';
import type { PaymentAlertSource } from '~/types';

import { account, prefs, source } from './helpers';

function withSources(...list: PaymentAlertSource[]) {
  return prefs({
    sources: Object.fromEntries(
      list.map((item) => [paymentAlertSourceKey(item.channel, item.sourceKey), item]),
    ),
  });
}

describe('testAlertSource', () => {
  it('skips a first app whose account was archived or deleted since', () => {
    const accounts = [
      account({ id: 'uob', archivedAt: '2026-11-20T00:00:00.000Z' }),
      account({ id: 'gone', deletedAt: '2026-11-21T00:00:00.000Z' }),
      account({ id: 'hlb' }),
    ];
    const chosen = withSources(
      source({ sourceKey: 'my.com.grab', accountId: 'uob' }),
      source({ sourceKey: 'com.shopee', accountId: 'gone' }),
      source({ sourceKey: 'com.hlb', accountId: 'hlb' }),
    );
    expect(testAlertSource(chosen, accounts)?.sourceKey).toBe('com.hlb');
  });

  it('skips apps that are off, have no account, or pay from a loan or goal', () => {
    const accounts = [
      account({ id: 'loan', type: 'loan' }),
      account({ id: 'goal', type: 'goal' }),
      account({ id: 'main' }),
    ];
    const chosen = withSources(
      source({ sourceKey: 'off', accountId: 'main', enabled: false }),
      source({ sourceKey: 'none', accountId: null }),
      source({ sourceKey: 'loan', accountId: 'loan' }),
      source({ sourceKey: 'goal', accountId: 'goal' }),
      source({ sourceKey: 'ios', channel: 'ios_alert', accountId: 'main' }),
    );
    expect(testAlertSource(chosen, accounts)).toBeNull();
  });
});

describe('testResultFailure', () => {
  it('passes a read amount with an account', () => {
    expect(testResultFailure({ amount: 1, accountId: 'a1' })).toBeNull();
  });

  it('blames the account only when the amount was read', () => {
    expect(testResultFailure({ amount: 1, accountId: null })).toBe('no_account');
    expect(testResultFailure({ amount: null, accountId: null })).toBe('read_failed');
    expect(testResultFailure({ amount: 1, accountId: 'a1', scanFailed: true })).toBe('read_failed');
  });
});

describe('testAlertDiagnostics', () => {
  const posted = 'You spent MYR 1.00 at Test Cafe with card ending 0000.';

  it('recognises the posted text and its one amount', () => {
    expect(testAlertDiagnostics({ body: posted, extra: [] }, posted, 'MYR')).toEqual({
      textMatches: true,
      amountCount: 1,
      extraCount: 0,
    });
  });

  it('notices text the phone hid, and amounts it added beside the body', () => {
    expect(
      testAlertDiagnostics(
        { body: 'Sensitive notification content hidden', extra: [] },
        posted,
        'MYR',
      ),
    ).toEqual({ textMatches: false, amountCount: 0, extraCount: 0 });
    expect(
      testAlertDiagnostics({ body: posted, extra: ['2 new notifications'] }, posted, 'MYR'),
    ).toEqual({ textMatches: true, amountCount: 2, extraCount: 1 });
  });

  it('leaves the match out when no text was registered', () => {
    expect(testAlertDiagnostics({ body: posted, extra: [] }, null, 'MYR')).toEqual({
      amountCount: 1,
      extraCount: 0,
    });
  });

  it('calls an unreadable amount hidden text only when the text changed', () => {
    expect(testResultFailure({ amount: null, accountId: 'a1', textMatches: false })).toBe(
      'text_hidden',
    );
    expect(testResultFailure({ amount: null, accountId: 'a1', textMatches: true })).toBe(
      'read_failed',
    );
    expect(testResultFailure({ amount: 1, accountId: 'a1', textMatches: false })).toBeNull();
  });
});

describe('missingTestFailure', () => {
  const postedAt = 1_000_000;

  it('reports access turned off before anything else', () => {
    expect(missingTestFailure(postedAt, { granted: false, testSeenAt: postedAt + 5 })).toBe(
      'access_off',
    );
  });

  it('tells a test the phone never delivered from one the listener dropped', () => {
    expect(missingTestFailure(postedAt, { granted: true, testSeenAt: 0 })).toBe('not_received');
    expect(missingTestFailure(postedAt, { granted: true, testSeenAt: postedAt - 60_000 })).toBe(
      'not_received',
    );
    expect(missingTestFailure(postedAt, { granted: true, testSeenAt: postedAt + 40 })).toBe(
      'not_captured',
    );
  });

  it('reconnects the listener only for delivery failures', () => {
    expect(failureNeedsReconnect('not_received')).toBe(true);
    expect(failureNeedsReconnect('not_captured')).toBe(false);
    expect(failureNeedsReconnect('access_off')).toBe(false);
    expect(failureNeedsReconnect('notifications_blocked')).toBe(false);
    expect(failureNeedsReconnect('no_account')).toBe(false);
  });

  it('lets only a missing test still pass when it arrives late', () => {
    expect(failureMayResolveLate('not_received')).toBe(true);
    expect(failureMayResolveLate('not_captured')).toBe(true);
    expect(failureMayResolveLate('access_off')).toBe(false);
    expect(failureMayResolveLate('read_failed')).toBe(false);
  });
});

describe('isColorOsManufacturer', () => {
  it.each(['OPPO', 'oppo', 'realme', 'OnePlus', ' OPPO '])('matches %s', (name) => {
    expect(isColorOsManufacturer(name)).toBe(true);
  });

  it.each(['samsung', 'Xiaomi', 'HONOR', 'vivo', '', null, undefined])(
    'does not match %s',
    (name) => {
      expect(isColorOsManufacturer(name)).toBe(false);
    },
  );
});
