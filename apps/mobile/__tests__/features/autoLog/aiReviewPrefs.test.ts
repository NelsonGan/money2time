import { parsePaymentAlertPrefs } from '~/features/autoLog/lib/prefs';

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
