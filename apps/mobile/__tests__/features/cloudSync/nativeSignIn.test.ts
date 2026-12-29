import { CloudSyncApiError } from '~/features/cloudSync/services/cloudSyncApi';
import {
  authenticateWithNativeProvider,
  isRejectedIdTokenError,
  type NativeSignInResult,
  reportSignInError,
  shouldReportSignInError,
} from '~/features/cloudSync/services/nativeSignIn';

jest.mock('react-native', () => ({
  Platform: { OS: 'android' },
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: jest.fn() },
}));
jest.mock('expo-file-system', () => ({ File: jest.fn() }));
jest.mock('expo-apple-authentication', () => ({}));
jest.mock('expo-constants', () => ({ expoConfig: {} }));
jest.mock('expo-crypto', () => ({}));
jest.mock('~/services/autoBackupProviders/googleDriveAuth', () => ({
  getGoogleIdToken: jest.fn(),
}));
const mockReportError = jest.fn();
jest.mock('~/services/errorReporting', () => ({
  reportError: (...args: unknown[]) => mockReportError(...args),
}));

const SIGNED_IN = {
  token: 'session-token',
  user: { id: 'u1', email: 'user@example.com', name: 'User' },
};

beforeEach(() => {
  mockReportError.mockReset();
});

describe('shouldReportSignInError', () => {
  it('skips offline and expected user/abuse errors', () => {
    expect(shouldReportSignInError(new CloudSyncApiError('network', 0))).toBe(false);
    expect(shouldReportSignInError(new CloudSyncApiError('invalid_code', 400))).toBe(false);
    expect(shouldReportSignInError(new CloudSyncApiError('rate_limited', 429))).toBe(false);
    expect(shouldReportSignInError(new CloudSyncApiError('captcha_failed', 403))).toBe(false);
  });

  it('reports server, unauthorized, and native errors', () => {
    expect(shouldReportSignInError(new CloudSyncApiError('server', 500, 'boom'))).toBe(true);
    expect(shouldReportSignInError(new CloudSyncApiError('unauthorized', 401, 'bad_token'))).toBe(
      true,
    );
    expect(shouldReportSignInError(new Error('DEVELOPER_ERROR'))).toBe(true);
  });
});

describe('isRejectedIdTokenError', () => {
  it('matches 400 and 401 CloudSyncApiError only', () => {
    expect(isRejectedIdTokenError(new CloudSyncApiError('server', 400, 'INVALID_TOKEN'))).toBe(
      true,
    );
    expect(isRejectedIdTokenError(new CloudSyncApiError('unauthorized', 401))).toBe(true);
    expect(isRejectedIdTokenError(new CloudSyncApiError('server', 500))).toBe(false);
    expect(isRejectedIdTokenError(new CloudSyncApiError('network', 0))).toBe(false);
    expect(isRejectedIdTokenError(new Error('other'))).toBe(false);
  });
});

describe('reportSignInError', () => {
  it('sends structured PII-free context to reportError', () => {
    const error = new CloudSyncApiError('unauthorized', 401, 'INVALID_TOKEN');
    reportSignInError(error, {
      stage: 'id_token_exchange',
      provider: 'google',
      tokenSource: 'interactive',
      hadGoogleAccount: true,
      retriedInteractive: true,
    });
    expect(mockReportError).toHaveBeenCalledWith(error, {
      scope: 'cloud_sync_sign_in',
      platform: 'android',
      stage: 'id_token_exchange',
      provider: 'google',
      tokenSource: 'interactive',
      hadGoogleAccount: true,
      retriedInteractive: true,
      errorCode: 'unauthorized',
      httpStatus: 401,
    });
  });

  it('ignores offline errors', () => {
    reportSignInError(new CloudSyncApiError('network', 0), {
      stage: 'id_token_exchange',
      provider: 'google',
    });
    expect(mockReportError).not.toHaveBeenCalled();
  });
});

describe('authenticateWithNativeProvider', () => {
  it('returns cancelled without reporting when the user cancels', async () => {
    const signIn = jest.fn(
      async (): Promise<NativeSignInResult> => ({
        ok: false,
        reason: 'cancelled',
      }),
    );
    const exchangeIdToken = jest.fn();

    await expect(
      authenticateWithNativeProvider('google', { signIn, exchangeIdToken }),
    ).resolves.toEqual({ ok: false, cancelled: true });
    expect(exchangeIdToken).not.toHaveBeenCalled();
    expect(mockReportError).not.toHaveBeenCalled();
  });

  it('reports native token failures with native code and Drive context', async () => {
    const signIn = jest.fn(
      async (): Promise<NativeSignInResult> => ({
        ok: false,
        reason: 'error',
        code: '10',
        message: 'DEVELOPER_ERROR',
        hadGoogleAccount: true,
        silentFailure: 'restore_failed',
      }),
    );
    const exchangeIdToken = jest.fn();

    await expect(
      authenticateWithNativeProvider('google', { signIn, exchangeIdToken }),
    ).rejects.toThrow('DEVELOPER_ERROR');
    expect(exchangeIdToken).not.toHaveBeenCalled();
    expect(mockReportError).toHaveBeenCalledWith(expect.any(Error), {
      scope: 'cloud_sync_sign_in',
      platform: 'android',
      stage: 'native_token',
      provider: 'google',
      reason: 'error',
      nativeCode: '10',
      hadGoogleAccount: true,
      silentFailure: 'restore_failed',
    });
  });

  it('retries once interactively when a silently restored Google token is rejected with 401', async () => {
    const signIn = jest
      .fn<Promise<NativeSignInResult>, [unknown, unknown]>()
      .mockResolvedValueOnce({
        ok: true,
        provider: 'google',
        idToken: 'stale-silent-token',
        tokenSource: 'silent',
        hadGoogleAccount: true,
      })
      .mockResolvedValueOnce({
        ok: true,
        provider: 'google',
        idToken: 'fresh-interactive-token',
        tokenSource: 'interactive',
        hadGoogleAccount: true,
      });
    const exchangeIdToken = jest
      .fn()
      .mockRejectedValueOnce(new CloudSyncApiError('unauthorized', 401, 'INVALID_TOKEN'))
      .mockResolvedValueOnce(SIGNED_IN);

    await expect(
      authenticateWithNativeProvider('google', { signIn, exchangeIdToken }),
    ).resolves.toEqual({
      ok: true,
      signedIn: SIGNED_IN,
      authorizationCode: null,
    });
    expect(signIn).toHaveBeenNthCalledWith(1, 'google');
    expect(signIn).toHaveBeenNthCalledWith(2, 'google', { interactive: true });
    expect(exchangeIdToken).toHaveBeenCalledTimes(2);
    expect(mockReportError).not.toHaveBeenCalled();
  });

  it('asks which Google account from the start when told to', async () => {
    const signIn = jest.fn(async () => ({ ok: false, reason: 'cancelled' }) as NativeSignInResult);
    await authenticateWithNativeProvider('google', { signIn }, { chooseAccount: true });
    expect(signIn).toHaveBeenCalledWith('google', { chooseAccount: true });
  });

  it('returns cancelled without reporting if the user cancels the interactive retry', async () => {
    const signIn = jest
      .fn<Promise<NativeSignInResult>, [unknown, unknown]>()
      .mockResolvedValueOnce({
        ok: true,
        provider: 'google',
        idToken: 'stale-silent-token',
        tokenSource: 'silent',
        hadGoogleAccount: true,
      })
      .mockResolvedValueOnce({ ok: false, reason: 'cancelled' });
    const exchangeIdToken = jest
      .fn()
      .mockRejectedValueOnce(new CloudSyncApiError('server', 400, 'INVALID_ID_TOKEN'));

    await expect(
      authenticateWithNativeProvider('google', { signIn, exchangeIdToken }),
    ).resolves.toEqual({ ok: false, cancelled: true });
    expect(mockReportError).not.toHaveBeenCalled();
  });

  it('reports when the interactive retry exchange is also rejected', async () => {
    const signIn = jest
      .fn<Promise<NativeSignInResult>, [unknown, unknown]>()
      .mockResolvedValueOnce({
        ok: true,
        provider: 'google',
        idToken: 'stale-silent-token',
        tokenSource: 'silent',
        hadGoogleAccount: true,
      })
      .mockResolvedValueOnce({
        ok: true,
        provider: 'google',
        idToken: 'fresh-interactive-token',
        tokenSource: 'interactive',
        hadGoogleAccount: true,
      });
    const secondError = new CloudSyncApiError('server', 400, 'account_not_linked');
    const exchangeIdToken = jest
      .fn()
      .mockRejectedValueOnce(new CloudSyncApiError('unauthorized', 401, 'INVALID_TOKEN'))
      .mockRejectedValueOnce(secondError);

    await expect(
      authenticateWithNativeProvider('google', { signIn, exchangeIdToken }),
    ).rejects.toBe(secondError);
    expect(mockReportError).toHaveBeenCalledWith(secondError, {
      scope: 'cloud_sync_sign_in',
      platform: 'android',
      stage: 'id_token_exchange',
      provider: 'google',
      tokenSource: 'interactive',
      hadGoogleAccount: true,
      retriedInteractive: true,
      errorCode: 'server',
      httpStatus: 400,
    });
  });

  it('does not retry interactively on 5xx errors and reports them once', async () => {
    const signIn = jest.fn(
      async (): Promise<NativeSignInResult> => ({
        ok: true,
        provider: 'google',
        idToken: 'silent-token',
        tokenSource: 'silent',
        hadGoogleAccount: true,
      }),
    );
    const serverError = new CloudSyncApiError('server', 502, 'bad_gateway');
    const exchangeIdToken = jest.fn().mockRejectedValueOnce(serverError);

    await expect(
      authenticateWithNativeProvider('google', { signIn, exchangeIdToken }),
    ).rejects.toBe(serverError);
    expect(signIn).toHaveBeenCalledTimes(1);
    expect(mockReportError).toHaveBeenCalledWith(serverError, {
      scope: 'cloud_sync_sign_in',
      platform: 'android',
      stage: 'id_token_exchange',
      provider: 'google',
      tokenSource: 'silent',
      hadGoogleAccount: true,
      retriedInteractive: false,
      errorCode: 'server',
      httpStatus: 502,
    });
  });

  it('does not report offline errors during token exchange', async () => {
    const signIn = jest.fn(
      async (): Promise<NativeSignInResult> => ({
        ok: true,
        provider: 'google',
        idToken: 'silent-token',
        tokenSource: 'silent',
        hadGoogleAccount: true,
      }),
    );
    const offline = new CloudSyncApiError('network', 0);
    const exchangeIdToken = jest.fn().mockRejectedValueOnce(offline);

    await expect(
      authenticateWithNativeProvider('google', { signIn, exchangeIdToken }),
    ).rejects.toBe(offline);
    expect(signIn).toHaveBeenCalledTimes(1);
    expect(mockReportError).not.toHaveBeenCalled();
  });

  it('reports native_token_retry when the interactive retry itself fails', async () => {
    const signIn = jest
      .fn<Promise<NativeSignInResult>, [unknown, unknown]>()
      .mockResolvedValueOnce({
        ok: true,
        provider: 'google',
        idToken: 'stale-silent-token',
        tokenSource: 'silent',
        hadGoogleAccount: true,
      })
      .mockResolvedValueOnce({
        ok: false,
        reason: 'error',
        code: '12500',
        message: 'SIGN_IN_FAILED',
        hadGoogleAccount: true,
      });
    const exchangeIdToken = jest
      .fn()
      .mockRejectedValueOnce(new CloudSyncApiError('unauthorized', 401, 'INVALID_TOKEN'));

    await expect(
      authenticateWithNativeProvider('google', { signIn, exchangeIdToken }),
    ).rejects.toThrow('SIGN_IN_FAILED');
    expect(mockReportError).toHaveBeenCalledWith(expect.any(Error), {
      scope: 'cloud_sync_sign_in',
      platform: 'android',
      stage: 'native_token_retry',
      provider: 'google',
      reason: 'error',
      nativeCode: '12500',
      hadGoogleAccount: true,
      silentFailure: undefined,
      retriedInteractive: true,
    });
  });

  it('does not retry Apple sign-in on 401 and reports it directly', async () => {
    const signIn = jest.fn(
      async (): Promise<NativeSignInResult> => ({
        ok: true,
        provider: 'apple',
        idToken: 'apple-id-token',
        nonce: 'n1',
      }),
    );
    const rejected = new CloudSyncApiError('unauthorized', 401, 'INVALID_TOKEN');
    const exchangeIdToken = jest.fn().mockRejectedValueOnce(rejected);

    await expect(authenticateWithNativeProvider('apple', { signIn, exchangeIdToken })).rejects.toBe(
      rejected,
    );
    expect(signIn).toHaveBeenCalledTimes(1);
    expect(mockReportError).toHaveBeenCalledWith(rejected, {
      scope: 'cloud_sync_sign_in',
      platform: 'android',
      stage: 'id_token_exchange',
      provider: 'apple',
      tokenSource: undefined,
      hadGoogleAccount: undefined,
      retriedInteractive: false,
      errorCode: 'unauthorized',
      httpStatus: 401,
    });
  });
});
