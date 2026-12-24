import { PRO_LIMITS } from '~/constants/proLimits';
import { resolveAlertCategory } from '~/features/autoLog/lib/categorize';
import {
  autoLogAllowance,
  autoLogBlockedByAccounts,
  decideCapture,
  type DecisionInput,
} from '~/features/autoLog/lib/decide';
import { alertDedupeKey } from '~/features/autoLog/lib/dedupe';

import { account, alertParse, category, source } from './helpers';

const spend = alertParse({ counterparty: 'STARBUCKS KLCC' });

function decision(overrides: Partial<DecisionInput> = {}) {
  return decideCapture({
    parse: spend,
    certainty: 'certain',
    duplicate: { kind: 'none', supersedesCaptureId: null },
    source: source(),
    captureEnabled: true,
    ignoredByPhrase: false,
    autoLogsRemaining: null,
    ...overrides,
  });
}

describe('decideCapture', () => {
  it('logs a confident spend from an auto source with a certain account', () => {
    expect(decision()).toEqual({ action: 'log', reason: 'auto' });
  });

  it('ignores alerts without a selected account', () => {
    expect(decision({ certainty: 'likely' })).toEqual({
      action: 'ignore',
      reason: 'account_uncertain',
    });
  });

  it('ignores an unconfigured source', () => {
    expect(decision({ source: null }).action).toBe('ignore');
  });
  it('stops automatically logging once the free allowance is used', () => {
    expect(decision({ autoLogsRemaining: 0 })).toEqual({
      action: 'ignore',
      reason: 'limit_reached',
    });
    expect(decision({ autoLogsRemaining: 3 }).action).toBe('log');
  });

  it('counts down the free allowance, and has none over the free account limit', () => {
    const accounts = (count: number) =>
      Array.from({ length: count }, (_, index) => account({ id: `a${index}` }));
    expect(autoLogAllowance({ isPro: true, accounts: accounts(20), usedAutoLogs: 999 })).toBeNull();
    expect(
      autoLogAllowance({
        isPro: false,
        accounts: accounts(PRO_LIMITS.FREE_MAX_ACCOUNTS),
        usedAutoLogs: 2,
      }),
    ).toBe(PRO_LIMITS.FREE_MAX_AUTO_LOGS - 2);
    expect(
      autoLogAllowance({
        isPro: false,
        accounts: accounts(PRO_LIMITS.FREE_MAX_ACCOUNTS),
        usedAutoLogs: PRO_LIMITS.FREE_MAX_AUTO_LOGS + 5,
      }),
    ).toBe(0);
    expect(
      autoLogAllowance({
        isPro: false,
        accounts: accounts(PRO_LIMITS.FREE_MAX_ACCOUNTS + 1),
        usedAutoLogs: 0,
      }),
    ).toBe(0);
    // An active shared ledger is not held to the account limit, only to the allowance.
    expect(
      autoLogAllowance({
        isPro: false,
        accounts: accounts(PRO_LIMITS.FREE_MAX_ACCOUNTS + 1),
        usedAutoLogs: 4,
        inSharedLedger: true,
      }),
    ).toBe(PRO_LIMITS.FREE_MAX_AUTO_LOGS - 4);
    // Savings goals have their own limit and take no account slot.
    expect(
      autoLogAllowance({
        isPro: false,
        accounts: [
          ...accounts(PRO_LIMITS.FREE_MAX_ACCOUNTS),
          account({ id: 'goal', type: 'goal' }),
        ],
        usedAutoLogs: 0,
      }),
    ).toBe(PRO_LIMITS.FREE_MAX_AUTO_LOGS);
  });

  it('says when the account limit, not the used count, is what blocks', () => {
    const accounts = (count: number) =>
      Array.from({ length: count }, (_, index) => account({ id: `a${index}` }));
    expect(autoLogBlockedByAccounts({ accounts: accounts(PRO_LIMITS.FREE_MAX_ACCOUNTS) })).toBe(
      false,
    );
    expect(autoLogBlockedByAccounts({ accounts: accounts(PRO_LIMITS.FREE_MAX_ACCOUNTS + 1) })).toBe(
      true,
    );
    // A shared ledger's accounts do not count against the limit.
    expect(
      autoLogBlockedByAccounts({
        accounts: accounts(PRO_LIMITS.FREE_MAX_ACCOUNTS + 1),
        inSharedLedger: true,
      }),
    ).toBe(false);
  });

  it('ignores scanner discards and legacy non-transaction kinds', () => {
    for (const kind of [
      'otp',
      'promo',
      'declined',
      'balance',
      'unknown',
      'transfer',
      'refund',
    ] as const) {
      expect(decision({ parse: alertParse({ kind }) }).action).toBe('ignore');
    }
  });
  it('logs a confident income and refuses uncertain classification', () => {
    expect(decision({ parse: alertParse({ kind: 'income' }) }).action).toBe('log');
    expect(decision({ parse: alertParse({ confidence: 'medium' }) }).reason).toBe('low_confidence');
  });

  it('skips both certain and possible duplicates', () => {
    expect(
      decision({ duplicate: { kind: 'certain', ofCaptureId: 'x', ofTransactionId: null } }).action,
    ).toBe('duplicate');
    expect(
      decision({ duplicate: { kind: 'possible', ofCaptureId: null, ofTransactionId: 't' } }),
    ).toEqual({ action: 'duplicate', reason: 'duplicate' });
  });

  it('ignores a disabled source and an ignore phrase', () => {
    expect(decision({ source: source({ enabled: false }) }).reason).toBe('source_disabled');
    expect(decision({ ignoredByPhrase: true }).reason).toBe('ignore_phrase');
  });
});

describe('alertDedupeKey', () => {
  it('builds a stable key from the channel, source and text', () => {
    expect(alertDedupeKey('ios_alert', 'maybank', 'x')).toBe(
      alertDedupeKey('ios_alert', 'maybank', 'x'),
    );
    expect(alertDedupeKey('ios_alert', 'maybank', 'x')).not.toBe(
      alertDedupeKey('ios_alert', 'cimb', 'x'),
    );
  });
});

describe('resolveAlertCategory', () => {
  const categories = [
    category({ id: 'food' }),
    category({ id: 'other', name: 'Other' }),
    category({ id: 'income', name: 'Salary', type: 'income' }),
  ];
  const input = {
    kind: 'spend' as const,
    scannedCategory: 'Food',
    presetCategoryId: null,
    categories,
    defaultExpenseCategoryId: null,
    defaultIncomeCategoryId: null,
  };
  it('honors an explicit category before the scanner', () => {
    expect(resolveAlertCategory({ ...input, presetCategoryId: 'other' })).toEqual({
      categoryId: 'other',
      origin: 'preset',
    });
  });
  it('uses the scanner category name without a keyword lookup', () => {
    expect(resolveAlertCategory(input)).toEqual({ categoryId: 'food', origin: 'scanner' });
  });
  it('falls back to a category of the correct type', () => {
    expect(resolveAlertCategory({ ...input, scannedCategory: null })).toEqual({
      categoryId: 'other',
      origin: 'fallback',
    });
    expect(resolveAlertCategory({ ...input, kind: 'income', scannedCategory: 'Salary' })).toEqual({
      categoryId: 'income',
      origin: 'scanner',
    });
  });
  it('rejects deleted and opposite-type categories', () => {
    expect(resolveAlertCategory({ ...input, scannedCategory: 'Salary' }).categoryId).toBe('other');
    expect(
      resolveAlertCategory({
        ...input,
        categories: [category({ id: 'deleted', deletedAt: '2026-01-01' }), categories[1]!],
      }).categoryId,
    ).toBe('other');
  });
});
