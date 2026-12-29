// Native Apple and Google sign-in, returning ID tokens for the Worker.

import * as AppleAuthentication from 'expo-apple-authentication';
import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

import {
  getGoogleIdToken,
  type GoogleIdTokenSource,
  type GoogleSilentFailure,
} from '~/services/autoBackupProviders/googleDriveAuth';
import { reportError } from '~/services/errorReporting';

import { CloudSyncApiError, type CloudUser, signInWithIdToken } from './cloudSyncApi';

export type NativeProvider = 'apple' | 'google';

export interface NativeSignInOptions {
  /** Skip silent restore and open the interactive sign-in flow (Google only). */
  interactive?: boolean;
  /** Ask which account, even with one remembered (Google only). */
  chooseAccount?: boolean;
}

export type NativeSignInResult =
  | {
      ok: true;
      provider: NativeProvider;
      idToken: string;
      nonce?: string;
      /** Apple only: one-time code the Worker trades for a token to revoke on deletion. */
      authorizationCode?: string | null;
      firstName?: string | null;
      lastName?: string | null;
      tokenSource?: GoogleIdTokenSource;
      hadGoogleAccount?: boolean;
    }
  | {
      ok: false;
      reason: 'cancelled' | 'unavailable' | 'error';
      message?: string;
      code?: string;
      hadGoogleAccount?: boolean;
      silentFailure?: GoogleSilentFailure;
    };

/** Apple sign-in needs iOS and a build with the Sign in with Apple entitlement. */
export async function isAppleSignInAvailable(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  if (Constants.expoConfig?.ios?.usesAppleSignIn !== true) return false;
  try {
    return await AppleAuthentication.isAvailableAsync();
  } catch {
    return false;
  }
}

async function signInWithApple(): Promise<NativeSignInResult> {
  // Apple puts the SHA-256 of the nonce in the token; the Worker gets the raw
  // nonce and checks the hash, so a token cannot be replayed into another sign-in.
  try {
    const nonce = Crypto.randomUUID();
    const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
      nonce: hashedNonce,
    });
    if (!credential.identityToken) {
      return { ok: false, reason: 'error', code: 'NO_ID_TOKEN', message: 'no token' };
    }
    return {
      ok: true,
      provider: 'apple',
      idToken: credential.identityToken,
      nonce,
      authorizationCode: credential.authorizationCode,
      firstName: credential.fullName?.givenName ?? null,
      lastName: credential.fullName?.familyName ?? null,
    };
  } catch (e) {
    const code = (e as { code?: unknown })?.code;
    const codeStr = typeof code === 'string' || typeof code === 'number' ? String(code) : undefined;
    if (code === 'ERR_REQUEST_CANCELED' || code === 'ERR_CANCELED') {
      return { ok: false, reason: 'cancelled' };
    }
    return {
      ok: false,
      reason: 'error',
      code: codeStr,
      message: e instanceof Error ? e.message : String(e),
    };
  }
}

async function signInWithGoogle(opts?: NativeSignInOptions): Promise<NativeSignInResult> {
  const result = await getGoogleIdToken(opts);
  if (!result.ok) return result;
  return {
    ok: true,
    provider: 'google',
    idToken: result.idToken,
    tokenSource: result.source,
    hadGoogleAccount: result.hadGoogleAccount,
  };
}

export function isGoogleSignInAvailable(): boolean {
  return Boolean(process.env.EXPO_PUBLIC_GOOGLE_OAUTH_WEB_CLIENT_ID);
}

/** Every native provider: whether this phone offers it, and how it signs in. */
export const NATIVE_PROVIDERS: Record<
  NativeProvider,
  {
    isAvailable: () => Promise<boolean>;
    signIn: (opts?: NativeSignInOptions) => Promise<NativeSignInResult>;
  }
> = {
  apple: { isAvailable: isAppleSignInAvailable, signIn: signInWithApple },
  google: { isAvailable: async () => isGoogleSignInAvailable(), signIn: signInWithGoogle },
};

export interface SignInErrorContext {
  stage:
    | 'native_token'
    | 'native_token_retry'
    | 'id_token_exchange'
    | 'send_email_code'
    | 'verify_email_code'
    | 'complete_sign_in';
  provider: NativeProvider | 'email';
  reason?: string;
  nativeCode?: string;
  hadGoogleAccount?: boolean;
  silentFailure?: GoogleSilentFailure;
  tokenSource?: GoogleIdTokenSource;
  retriedInteractive?: boolean;
}

/**
 * True when `/api/auth/sign-in/social` rejected the ID token (400/401) rather
 * than failing due to network, rate-limit, or a 5xx outage. For a silently
 * restored Google session, retrying once interactively can recover from a
 * stale or revoked token.
 */
export function isRejectedIdTokenError(error: unknown): boolean {
  return error instanceof CloudSyncApiError && (error.status === 400 || error.status === 401);
}

/**
 * Expected user/network outcomes (offline, wrong OTP, rate limit, captcha)
 * should not flood error tracking; everything else is actionable.
 */
export function shouldReportSignInError(error: unknown): boolean {
  if (error instanceof CloudSyncApiError) {
    return (
      error.code !== 'network' &&
      error.code !== 'invalid_code' &&
      error.code !== 'rate_limited' &&
      error.code !== 'captcha_failed'
    );
  }
  return true;
}

/** Report a non-expected Cloud Sync sign-in failure with PII-free context. */
export function reportSignInError(error: unknown, context: SignInErrorContext): void {
  if (!shouldReportSignInError(error)) return;
  reportError(error, {
    scope: 'cloud_sync_sign_in',
    platform: Platform.OS,
    ...context,
    ...(error instanceof CloudSyncApiError
      ? { errorCode: error.code, httpStatus: error.status }
      : {}),
  });
}

export type NativeAuthOutcome =
  | {
      ok: true;
      signedIn: { token: string; user: CloudUser };
      authorizationCode: string | null;
    }
  | { ok: false; cancelled: true };

export interface NativeAuthDeps {
  signIn?: (provider: NativeProvider, opts?: NativeSignInOptions) => Promise<NativeSignInResult>;
  exchangeIdToken?: typeof signInWithIdToken;
  report?: typeof reportSignInError;
}

/**
 * Runs native sign-in and exchanges the ID token with the Worker.
 * If a silently restored Google token is rejected (400/401), falls back once
 * to an interactive Google sign-in before surfacing and reporting an error.
 * `chooseAccount` asks which Google account from the start.
 */
export async function authenticateWithNativeProvider(
  provider: NativeProvider,
  deps: NativeAuthDeps = {},
  { chooseAccount }: Pick<NativeSignInOptions, 'chooseAccount'> = {},
): Promise<NativeAuthOutcome> {
  const signIn = deps.signIn ?? ((p, opts) => NATIVE_PROVIDERS[p].signIn(opts));
  const exchangeIdToken = deps.exchangeIdToken ?? signInWithIdToken;
  const report = deps.report ?? reportSignInError;

  const reportNativeFailure = (
    failed: Extract<NativeSignInResult, { ok: false }>,
    stage: 'native_token' | 'native_token_retry',
    retriedInteractive?: boolean,
  ): Error => {
    const error = new Error(failed.message ?? failed.reason);
    report(error, {
      stage,
      provider,
      reason: failed.reason,
      nativeCode: failed.code,
      hadGoogleAccount: failed.hadGoogleAccount,
      silentFailure: failed.silentFailure,
      ...(retriedInteractive ? { retriedInteractive } : {}),
    });
    return error;
  };

  const result = await (chooseAccount ? signIn(provider, { chooseAccount }) : signIn(provider));
  if (!result.ok) {
    if (result.reason === 'cancelled') return { ok: false, cancelled: true };
    throw reportNativeFailure(result, 'native_token');
  }

  try {
    const signedIn = await exchangeIdToken(result);
    return { ok: true, signedIn, authorizationCode: result.authorizationCode ?? null };
  } catch (error) {
    if (provider === 'google' && result.tokenSource === 'silent' && isRejectedIdTokenError(error)) {
      const retried = await signIn('google', { interactive: true });
      if (!retried.ok) {
        if (retried.reason === 'cancelled') return { ok: false, cancelled: true };
        throw reportNativeFailure(retried, 'native_token_retry', true);
      }
      try {
        const signedIn = await exchangeIdToken(retried);
        return { ok: true, signedIn, authorizationCode: retried.authorizationCode ?? null };
      } catch (retryExchangeError) {
        report(retryExchangeError, {
          stage: 'id_token_exchange',
          provider,
          tokenSource: retried.tokenSource,
          hadGoogleAccount: retried.hadGoogleAccount,
          retriedInteractive: true,
        });
        throw retryExchangeError;
      }
    }

    report(error, {
      stage: 'id_token_exchange',
      provider,
      tokenSource: result.tokenSource,
      hadGoogleAccount: result.hadGoogleAccount,
      retriedInteractive: false,
    });
    throw error;
  }
}
