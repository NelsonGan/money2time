import { purchaseAccountMessage } from '~/features/cloudSync/lib/messages';
import { CloudSyncApiError, getSyncCredentials } from '~/features/cloudSync/services/cloudSyncApi';
import { I18n } from '~/lib/i18n';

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
  it.each(['not_pro', 'phone_limit'])('carries how it signs in, with %s', async (code) => {
    const error = await refusal({ error: code, purchaseAccounts: ['apple', 'google'] });
    expect(error).toBeInstanceOf(CloudSyncApiError);
    expect(error).toMatchObject({ code, purchaseAccounts: ['apple', 'google'] });
  });

  it('is a plain "not Pro" without a reason, or with one this app does not know', async () => {
    for (const body of [{ error: 'not_pro' }, { error: 'not_pro', purchaseAccounts: ['other'] }]) {
      const error = (await refusal(body)) as CloudSyncApiError;
      expect(error.code).toBe('not_pro');
      expect(error.purchaseAccounts).toBeUndefined();
    }
  });

  it('names a sign-in this phone offers', () => {
    const translate = jest.spyOn(I18n, 't');
    const both = { apple: true, google: true };
    purchaseAccountMessage(['apple', 'google'], both);
    expect(translate).toHaveBeenLastCalledWith(expect.any(String), { provider: 'Apple' });
    purchaseAccountMessage(['apple', 'google'], { apple: false, google: true });
    expect(translate).toHaveBeenLastCalledWith(expect.any(String), { provider: 'Google' });
    expect(purchaseAccountMessage(['email'], both)).toBe('cloud_sync.pro_elsewhere_body_email');
  });
});
