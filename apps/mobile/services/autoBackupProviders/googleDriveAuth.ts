import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const SCOPES = [DRIVE_SCOPE];
// Full Drive access covers `drive.file`, so an account granted it can back up.
const DRIVE_SCOPES_THAT_COVER_BACKUP = [DRIVE_SCOPE, 'https://www.googleapis.com/auth/drive'];

// IMPORTANT: configure in eas.json / .env and inject as EXPO_PUBLIC_*.
// Without a webClientId, GoogleSignin.signIn() will fail at runtime.
const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_OAUTH_WEB_CLIENT_ID ?? '';
const IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_OAUTH_IOS_CLIENT_ID ?? '';

/** The scopes the SDK is configured with now, or null before the first call. */
let configuredFor: 'drive' | 'sign_in' | null = null;

/**
 * Configures the Google SDK, with the Drive scope by default. Cloud Sync
 * sign-in asks for `sign_in` (no Drive scope, so no Drive consent screen).
 */
function configureOnce(purpose: 'drive' | 'sign_in' = 'drive') {
  if (configuredFor === purpose) return;
  GoogleSignin.configure({
    ...(purpose === 'drive' ? { scopes: SCOPES } : {}),
    webClientId: WEB_CLIENT_ID || undefined,
    iosClientId: IOS_CLIENT_ID || undefined,
    offlineAccess: false,
  });
  configuredFor = purpose;
}

export function isGoogleDriveConfigured(): boolean {
  return Boolean(WEB_CLIENT_ID);
}

// Deliberately not exported: `hasPreviousSignIn()` and `getCurrentUser()` are
// tempting as a "is Drive connected?" check but neither answers it. The first
// stays true for a remembered account with no usable session, the second is
// empty until the session is restored. Use `ensureGoogleSession()` /
// `getGoogleAccountEmail()` below instead.

// The native SDK holds the signed-in account in memory only
// (`GIDSignIn.sharedInstance.currentUser` on iOS). `hasPreviousSignIn()` reads
// the persisted keychain/account record, so it keeps returning true across app
// launches, but `getTokens()` rejects with "getTokens requires a user to be
// signed in" until the in-memory session is rebuilt. `signInSilently()` is what
// rebuilds it (it calls `restorePreviousSignIn` natively).
//
// Without this restore, every backup after the first app restart saw a null
// access token, reported the Drive provider as unavailable, and silently fell
// back to a local backup.
let restorePromise: Promise<{ restored: boolean; idToken: string | null }> | null = null;

/**
 * Whether the account let this app reach Drive. Google's consent screen lets
 * people untick the Drive box; the sign-in still succeeds, but every Drive
 * call then fails with 403 `insufficientPermissions`, so the backup was
 * neither on Drive nor anywhere else. Such a session counts as not connected:
 * the backup falls back to the phone and the screen offers to reconnect,
 * which asks for Drive again. A session the SDK reports no scopes for is
 * trusted as before.
 */
function hasDriveAccess(user: { scopes?: string[] } | null): boolean {
  const scopes = user?.scopes;
  if (!Array.isArray(scopes) || scopes.length === 0) return true;
  return DRIVE_SCOPES_THAT_COVER_BACKUP.some((scope) => scopes.includes(scope));
}

/**
 * Why Drive cannot take a backup right now, for analytics: no Google account
 * at all, a remembered account whose session could not be restored (offline,
 * revoked, expired), or an account that never granted Drive access. The first
 * and last are states only the person can change (they need to reconnect);
 * the middle one usually passes on its own.
 */
export type GoogleDriveUnavailableReason = 'signed_out' | 'session_unavailable' | 'no_drive_access';

/** Whether the Google session can reach Drive, and if not, why. */
export async function getGoogleDriveSessionState(opts?: {
  force?: boolean;
}): Promise<'connected' | GoogleDriveUnavailableReason> {
  const restored = await restoreGoogleSession(opts);
  if (restored === 'signed_out') return 'signed_out';
  if (restored === 'failed') return 'session_unavailable';
  return hasDriveAccess(GoogleSignin.getCurrentUser()) ? 'connected' : 'no_drive_access';
}

/** A usable Google session for Drive: restored, and allowed to reach Drive. */
export async function ensureGoogleSession(opts?: { force?: boolean }): Promise<boolean> {
  return (await getGoogleDriveSessionState(opts)) === 'connected';
}

type RestoreSessionResult =
  | { status: 'restored'; idToken: string | null }
  | { status: 'signed_out' | 'failed'; idToken: null };

async function restoreGoogleSessionDetailed(opts?: {
  force?: boolean;
  purpose?: 'drive' | 'sign_in';
}): Promise<RestoreSessionResult> {
  configureOnce(opts?.purpose);
  if (!opts?.force) {
    const current = GoogleSignin.getCurrentUser();
    if (current) return { status: 'restored', idToken: current.idToken ?? null };
  }
  if (!GoogleSignin.hasPreviousSignIn()) return { status: 'signed_out', idToken: null };

  // Dedupe concurrent restores — the settings screen, `listAllBackups` and a
  // backup run can all ask at the same time, and each `signInSilently()` is a
  // native round-trip.
  if (!restorePromise) {
    const promise = (async () => {
      try {
        const result = await GoogleSignin.signInSilently();
        if (result.type === 'success') {
          return { restored: true, idToken: result.data.idToken ?? null };
        }
        return { restored: false, idToken: null };
      } catch {
        // Revoked access, expired refresh token, offline. The caller falls
        // back; an interactive sign-in is needed to recover.
        return { restored: false, idToken: null };
      }
    })();
    restorePromise = promise;
    void promise.finally(() => {
      if (restorePromise === promise) restorePromise = null;
    });
  }
  const outcome = await restorePromise;
  return outcome.restored
    ? { status: 'restored', idToken: outcome.idToken }
    : { status: 'failed', idToken: null };
}

/**
 * Rebuilds the remembered Google session, whatever it may reach. Cloud Sync's
 * sign-in only needs its ID token, so it must not depend on Drive access.
 */
async function restoreGoogleSession(opts?: {
  force?: boolean;
  purpose?: 'drive' | 'sign_in';
}): Promise<'restored' | 'signed_out' | 'failed'> {
  return (await restoreGoogleSessionDetailed(opts)).status;
}

export async function getGoogleAccountEmail(): Promise<string | null> {
  if (!(await ensureGoogleSession())) return null;
  return GoogleSignin.getCurrentUser()?.user.email ?? null;
}

/** Android's rejection when the person refuses the extra Drive scope. */
const ADD_SCOPES_REFUSED = 'Failed to add scopes.';

export async function signInWithGoogle(): Promise<
  | { ok: true; email: string | null }
  | { ok: false; reason: 'cancelled' | 'unavailable' | 'error'; message?: string }
> {
  configureOnce();
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const result = await GoogleSignin.signIn();
    if (result.type !== 'success') return { ok: false, reason: 'cancelled' };
    if (hasDriveAccess(result.data)) return { ok: true, email: result.data.user.email ?? null };
    // Drive was unticked on the consent screen: ask for just that once more.
    // Refusing again is a choice, so it ends like a cancel. Android rejects a
    // refusal with this message where iOS resolves `cancelled`; any other
    // rejection (no activity, a sign-in already running) is a real error.
    const added = await GoogleSignin.addScopes({ scopes: SCOPES }).catch((e: unknown) => {
      if ((e as { message?: unknown } | null)?.message === ADD_SCOPES_REFUSED) return null;
      throw e;
    });
    // Android reads the account back with a silent sign-in after the grant;
    // if that comes back empty, the remembered account still has the answer.
    const user = added?.type === 'success' ? added.data : GoogleSignin.getCurrentUser();
    if (user?.scopes?.length && hasDriveAccess(user)) {
      return { ok: true, email: user.user.email ?? null };
    }
    return { ok: false, reason: 'cancelled' };
  } catch (e) {
    const code = (e as { code?: string })?.code;
    if (code === statusCodes.SIGN_IN_CANCELLED) {
      return { ok: false, reason: 'cancelled' };
    }
    if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      return { ok: false, reason: 'unavailable', message: 'Google Play Services unavailable' };
    }
    return {
      ok: false,
      reason: 'error',
      message: e instanceof Error ? e.message : String(e),
    };
  }
}

export async function signOutFromGoogle(): Promise<void> {
  configureOnce();
  restorePromise = null;
  // A token read of the old session must not reach the next one's first caller.
  sharedTokenRead = null;
  try {
    await GoogleSignin.signOut();
  } catch {
    // ignore
  }
}

/**
 * Drops a token the native SDK is still handing out after Drive has rejected
 * it. `getTokens()` caches aggressively, so without this every retry re-sends
 * the same dead token and the backup fails with "Request had invalid
 * authentication credentials".
 */
export async function clearGoogleTokenCache(token: string): Promise<void> {
  // A read queued before this clear may still return the token cleared here;
  // reads after it wait for the clear and start their own.
  sharedTokenRead = null;
  try {
    await queueTokenCall(() => GoogleSignin.clearCachedAccessToken(token));
  } catch {
    // Nothing to clear, or the session is already gone.
  }
}

type GoogleTokens = Awaited<ReturnType<typeof GoogleSignin.getTokens>>;

// Android's SDK keeps one pending promise for `getTokens()` and one for
// `clearCachedAccessToken()`: a call made while the last of its kind is still
// running rejects that one with ASYNC_OP_IN_PROGRESS. A backup stores up to
// three photos on Drive at once and every Drive request asks for the token, so
// the requests rejected each other and the run reported "not signed in".
// Native token calls therefore run one at a time, and reads that overlap share
// one. Clears share the line with reads (their promises do not clash) so that
// a read still running cannot hand out the token a clear has just dropped.
let tokenCalls: Promise<unknown> = Promise.resolve();
let sharedTokenRead: Promise<GoogleTokens> | null = null;
/**
 * How long one native token call may hold the line. The SDK can park a read
 * behind a consent screen that is never answered; past this the call counts as
 * failed (its caller restores the session and reads again) and the next runs.
 */
const TOKEN_CALL_WAIT_MS = 30_000;

function withinTokenCallWait<T>(call: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Google token call did not finish')),
      TOKEN_CALL_WAIT_MS,
    );
    call.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function queueTokenCall<T>(call: () => Promise<T>): Promise<T> {
  const run = tokenCalls.then(() => withinTokenCallWait(call()));
  tokenCalls = run.catch(() => undefined);
  return run;
}

function readGoogleTokens(): Promise<GoogleTokens> {
  if (sharedTokenRead) return sharedTokenRead;
  const read = queueTokenCall(() => GoogleSignin.getTokens());
  sharedTokenRead = read;
  const forget = () => {
    if (sharedTokenRead === read) sharedTokenRead = null;
  };
  read.then(forget, forget);
  return read;
}

export async function getGoogleAccessToken(): Promise<string | null> {
  if (!(await ensureGoogleSession())) return null;
  try {
    const tokens = await readGoogleTokens();
    return tokens.accessToken ?? null;
  } catch {
    // The restored session was rejected while refreshing (token revoked on the
    // Google side, password change). Force one more restore before giving up.
    if (!(await ensureGoogleSession({ force: true }))) return null;
    try {
      // Its own read: one another request started during the restore may have
      // run against the old session.
      const tokens = await queueTokenCall(() => GoogleSignin.getTokens());
      return tokens.accessToken ?? null;
    } catch {
      return null;
    }
  }
}

export type GoogleIdTokenSource = 'silent' | 'interactive';

export type GoogleSilentFailure =
  | 'restore_failed'
  | 'token_read_failed'
  | 'token_missing'
  | 'token_expired';

export type GoogleIdTokenResult =
  | {
      ok: true;
      idToken: string;
      source: GoogleIdTokenSource;
      hadGoogleAccount: boolean;
    }
  | {
      ok: false;
      reason: 'cancelled' | 'unavailable' | 'error';
      message?: string;
      code?: string;
      hadGoogleAccount?: boolean;
      silentFailure?: GoogleSilentFailure;
    };

/**
 * Margin before a JWT's `exp` inside which we treat a cached ID token as
 * already expired so the Worker does not reject it on arrival.
 */
const ID_TOKEN_EXPIRY_MARGIN_MS = 30_000;

/**
 * True when `token` decodes as a JWT whose `exp` is already past (or within
 * `ID_TOKEN_EXPIRY_MARGIN_MS`). Android's Google SDK can hand back a cached
 * ID token from an earlier sign-in; Better Auth refuses an expired one, so we
 * fall through to an interactive sign-in instead of posting a dead token.
 * Non-JWT strings return false.
 */
function isJwtExpired(token: string, now = Date.now()): boolean {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    return (
      typeof payload.exp === 'number' &&
      Number.isFinite(payload.exp) &&
      payload.exp * 1000 <= now + ID_TOKEN_EXPIRY_MARGIN_MS
    );
  } catch {
    return false;
  }
}

/**
 * A fresh Google ID token for Cloud Sync sign-in. The Google SDK holds one
 * signed-in account, shared with Drive backup:
 * - A Google account is remembered (Drive backup signed it in, whether or not
 *   Drive access was granted): try restoring that session silently first and
 *   take its fresh ID token (preferring the token returned by `signInSilently`
 *   before falling back to `getTokens`). If silent restore fails or only hands
 *   back an expired/missing token, fall back to an interactive sign-in using
 *   the same scope and keep the session signed in so Drive backups stay intact.
 * - Otherwise: sign in interactively without the Drive scope (no Drive consent
 *   screen), take the token, and sign out again so Drive backup still asks for
 *   its own access when the user turns it on.
 *
 * `chooseAccount` asks which account, even with one remembered. Whenever the
 * account signed in to is not the remembered one, Google is signed out again:
 * Drive backups must never move to another person's or another account's Drive
 * by themselves, so they stay on the phone until the user reconnects Drive.
 */
export async function getGoogleIdToken(opts?: {
  interactive?: boolean;
  chooseAccount?: boolean;
}): Promise<GoogleIdTokenResult> {
  if (!WEB_CLIENT_ID) {
    return { ok: false, reason: 'unavailable', code: 'NOT_CONFIGURED', message: 'not configured' };
  }
  configureOnce();
  const hadGoogleAccount = GoogleSignin.hasPreviousSignIn();
  // Android's silent sign-in fails with SIGN_IN_REQUIRED when the SDK asks for
  // a scope the account never granted, so an account without Drive access is
  // restored with the sign-in scopes only. Android reads the remembered
  // account's scopes before the restore; on iOS `getCurrentUser()` is empty
  // until then, and its restore does not depend on the configured scopes.
  const purpose = hasDriveAccess(GoogleSignin.getCurrentUser()) ? 'drive' : 'sign_in';
  let silentFailure: GoogleSilentFailure | undefined;

  if (hadGoogleAccount && !opts?.interactive && !opts?.chooseAccount) {
    const restored = await restoreGoogleSessionDetailed({ force: true, purpose });
    if (restored.status === 'restored') {
      if (restored.idToken && !isJwtExpired(restored.idToken)) {
        return { ok: true, idToken: restored.idToken, source: 'silent', hadGoogleAccount };
      }
      if (restored.idToken) {
        silentFailure = 'token_expired';
      }
      try {
        // Its own read, after the restore above, but never beside a backup's.
        const tokens = await queueTokenCall(() => GoogleSignin.getTokens());
        if (tokens.idToken && !isJwtExpired(tokens.idToken)) {
          return { ok: true, idToken: tokens.idToken, source: 'silent', hadGoogleAccount };
        }
        silentFailure = tokens.idToken ? 'token_expired' : (silentFailure ?? 'token_missing');
      } catch {
        silentFailure = silentFailure ?? 'token_read_failed';
      }
    } else if (restored.status === 'failed') {
      silentFailure = 'restore_failed';
    }
  }

  // Who is remembered, read before the sign-in below replaces it.
  if (hadGoogleAccount && opts?.chooseAccount && !GoogleSignin.getCurrentUser()) {
    await restoreGoogleSessionDetailed({ purpose });
  }
  const remembered = GoogleSignin.getCurrentUser()?.user.email ?? null;
  let otherAccount = false;

  // Keep Drive scope when a remembered account already has it so interactive
  // re-auth does not strip Drive access from Auto Backup. Re-check after
  // silent restore in case cold-start restore populated the account's scopes.
  const interactivePurpose =
    hadGoogleAccount && hasDriveAccess(GoogleSignin.getCurrentUser()) ? 'drive' : 'sign_in';
  configureOnce(interactivePurpose);
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // Android signs in to the remembered account without asking until it is
    // signed out; iOS always asks.
    if (hadGoogleAccount && opts?.chooseAccount && Platform.OS === 'android') {
      await GoogleSignin.signOut();
    }
    const result = await GoogleSignin.signIn();
    if (result.type !== 'success') return { ok: false, reason: 'cancelled' };
    otherAccount = remembered
      ? result.data.user.email !== remembered
      : opts?.chooseAccount === true;
    let idToken = result.data.idToken ?? null;
    if (!idToken) {
      try {
        idToken = (await queueTokenCall(() => GoogleSignin.getTokens())).idToken ?? null;
      } catch {
        idToken = null;
      }
    }
    if (!idToken) {
      return {
        ok: false,
        reason: 'error',
        code: 'NO_ID_TOKEN',
        message: 'no id token',
        hadGoogleAccount,
        silentFailure,
      };
    }
    return { ok: true, idToken, source: 'interactive', hadGoogleAccount };
  } catch (e) {
    const code = (e as { code?: unknown })?.code;
    const codeStr = typeof code === 'string' || typeof code === 'number' ? String(code) : undefined;
    if (code === statusCodes.SIGN_IN_CANCELLED) return { ok: false, reason: 'cancelled' };
    if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      return {
        ok: false,
        reason: 'unavailable',
        code: codeStr,
        message: 'Google Play Services unavailable',
        hadGoogleAccount,
        silentFailure,
      };
    }
    return {
      ok: false,
      reason: 'error',
      code: codeStr,
      message: e instanceof Error ? e.message : String(e),
      hadGoogleAccount,
      silentFailure,
    };
  } finally {
    sharedTokenRead = null;
    if (!hadGoogleAccount || otherAccount) {
      await GoogleSignin.signOut().catch(() => undefined);
    }
    restorePromise = null;
  }
}
