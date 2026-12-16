import {
  notificationAiLogKinds,
  notificationAiScopeKey,
  parsePaymentAlertPrefs,
  withNotificationAiLogKind,
} from '~/features/autoLog/lib/prefs';

describe('AI auto-review prefs', () => {
  it('is off and logs expenses only for prefs saved before the feature', () => {
    expect(parsePaymentAlertPrefs('{"version":1,"alertsEnabled":true}').aiReview).toEqual({
      enabled: false,
      logTypes: 'expense',
      skipDuplicates: true,
      pairTransfers: true,
    });
  });

  it('keeps a saved Both choice', () => {
    expect(
      parsePaymentAlertPrefs(JSON.stringify({ aiReview: { enabled: true, logTypes: 'both' } }))
        .aiReview,
    ).toEqual({ enabled: true, logTypes: 'both', skipDuplicates: true, pairTransfers: true });
  });

  it('keeps valid settings and repairs invalid ones field by field', () => {
    expect(
      parsePaymentAlertPrefs(JSON.stringify({ aiReview: { enabled: true, logTypes: 'income' } }))
        .aiReview,
    ).toEqual({ enabled: true, logTypes: 'income', skipDuplicates: true, pairTransfers: true });
    expect(
      parsePaymentAlertPrefs(JSON.stringify({ aiReview: { enabled: 'yes', logTypes: 'all' } }))
        .aiReview,
    ).toEqual({ enabled: false, logTypes: 'expense', skipDuplicates: true, pairTransfers: true });
  });

  it('drops an account filter saved by an earlier build: every linked account is covered', () => {
    expect(
      parsePaymentAlertPrefs(
        JSON.stringify({ aiReview: { enabled: true, logTypes: 'both', accountIds: ['a1'] } }),
      ).aiReview,
    ).toEqual({ enabled: true, logTypes: 'both', skipDuplicates: true, pairTransfers: true });
  });

  it('skips duplicates unless the user turned it off', () => {
    expect(
      parsePaymentAlertPrefs(JSON.stringify({ aiReview: { enabled: true, skipDuplicates: false } }))
        .aiReview.skipDuplicates,
    ).toBe(false);
    expect(
      parsePaymentAlertPrefs(JSON.stringify({ aiReview: { enabled: true, skipDuplicates: 'no' } }))
        .aiReview.skipDuplicates,
    ).toBe(true);
  });

  it('pairs transfers unless the user turned it off', () => {
    expect(
      parsePaymentAlertPrefs(JSON.stringify({ aiReview: { enabled: true, pairTransfers: false } }))
        .aiReview.pairTransfers,
    ).toBe(false);
    expect(
      parsePaymentAlertPrefs(JSON.stringify({ aiReview: { enabled: true, pairTransfers: 0 } }))
        .aiReview.pairTransfers,
    ).toBe(true);
  });
});

describe('what auto-review logs, as the settings choices', () => {
  const base = parsePaymentAlertPrefs('{}').aiReview;

  it('reads the saved setting as its choices', () => {
    expect(notificationAiLogKinds(base)).toEqual(['expense', 'transfer']);
    expect(notificationAiLogKinds({ ...base, logTypes: 'both', pairTransfers: false })).toEqual([
      'expense',
      'income',
    ]);
    expect(notificationAiLogKinds({ ...base, logTypes: 'none' })).toEqual(['transfer']);
  });

  it('turns each choice on or off in any mix', () => {
    const withIncome = withNotificationAiLogKind(base, 'income', true);
    expect(withIncome).toMatchObject({ logTypes: 'both', pairTransfers: true });
    const transfersOnly = withNotificationAiLogKind(
      withNotificationAiLogKind(withIncome, 'expense', false),
      'income',
      false,
    );
    expect(transfersOnly).toMatchObject({ logTypes: 'none', pairTransfers: true });
    expect(withNotificationAiLogKind(transfersOnly, 'income', true)).toMatchObject({
      logTypes: 'income',
      pairTransfers: true,
    });
  });

  it('keeps the last choice on', () => {
    const transfersOnly = { ...base, logTypes: 'none' as const };
    expect(withNotificationAiLogKind(transfersOnly, 'transfer', false)).toBe(transfersOnly);
  });

  it('names the mix on the card', () => {
    expect(notificationAiScopeKey(base)).toBe('payment_alerts.ai_scope_expense_transfers');
    expect(notificationAiScopeKey({ ...base, logTypes: 'none' })).toBe(
      'payment_alerts.ai_scope_none_transfers',
    );
    expect(notificationAiScopeKey({ ...base, logTypes: 'both', pairTransfers: false })).toBe(
      'payment_alerts.ai_scope_both',
    );
  });

  it('keeps transfers only, but never a setting that logs nothing', () => {
    expect(
      parsePaymentAlertPrefs(JSON.stringify({ aiReview: { logTypes: 'none' } })).aiReview.logTypes,
    ).toBe('none');
    expect(
      parsePaymentAlertPrefs(
        JSON.stringify({ aiReview: { logTypes: 'none', pairTransfers: false } }),
      ).aiReview.logTypes,
    ).toBe('expense');
  });
});
