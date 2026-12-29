import { purchaseAccountMessage } from '~/features/cloudSync/lib/messages';
import { CloudSyncApiError, getSyncCredentials } from '~/features/cloudSync/services/cloudSyncApi';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: jest.fn(async () => null) },
}));
jest.mock('expo-file-system', () => ({ File: jest.fn() }));

// A phone whose purchase is linked to another account is told which sign-in
// leads back to it, instead of being sent to a paywall that says it is on Pro.
(globalThis as { __DEV__?: boolean }).__DEV__ = false;
const realFetch = global.fetch;
afterEach(() => {
  global.fetch = realFetch;
});

async function refusal(body: unknown): Promise<unknown> {
  global.fetch = jest.fn(async () => ({
    ok: false,
    status: 403,
    text: async () => JSON.stringify(body),
  })) as unknown as typeof fetch;
  return getSyncCredentials('token', 'm2t_id', true).catch((error: unknown) => error);
}

describe('a refusal for a purchase on another account', () => {
  it.each(['apple', 'google', 'email'])('carries that it signs in with %s', async (account) => {
    const error = await refusal({ error: 'not_pro', purchaseAccount: account });
    expect(error).toBeInstanceOf(CloudSyncApiError);
    expect(error).toMatchObject({ code: 'not_pro', purchaseAccount: account });
  });

  it('is a plain "not Pro" without a reason, or with one this app does not know', async () => {
    for (const body of [{ error: 'not_pro' }, { error: 'not_pro', purchaseAccount: 'other' }]) {
      const error = (await refusal(body)) as CloudSyncApiError;
      expect(error.code).toBe('not_pro');
      expect(error.purchaseAccount).toBeUndefined();
    }
  });

  it('has its own words for an account that signs in with an emailed code', () => {
    expect(purchaseAccountMessage('apple')).toBe('cloud_sync.pro_elsewhere_body');
    expect(purchaseAccountMessage('google')).toBe('cloud_sync.pro_elsewhere_body');
    expect(purchaseAccountMessage('email')).toBe('cloud_sync.pro_elsewhere_body_email');
  });
});
