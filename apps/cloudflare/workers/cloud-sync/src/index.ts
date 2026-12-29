// Cloud Sync Worker. See README.md > Cloudflare > Cloud-sync Worker.
//
//   /mcp, /oauth/*, /.well-known/oauth-*  MCP and OAuth discovery (src/mcp)
//   GET|PUT /upload/<secret>[/<file>|files]  receipt files for upload_receipts
//   POST /v1/mcp               authorize, change access or disconnect a client
//   /api/auth/*                 Better Auth (Apple, Google, email code; sending a code needs Turnstile)
//   GET    /v1/account          who is signed in and whether the account is Pro
//   POST   /v1/account/status {appUserId} → {isPro, limited} for this phone (Pro reaches 5 phones)
//   DELETE /v1/account/install {appUserId} → sign-out: the install no longer counts for the account's Pro
//   POST   /v1/sync/credentials {appUserId} → the user's Turso database URL and a token for it
//   POST   /v1/media/exists     {paths} → which images are already stored
//   PUT    /v1/media/<path>     store one image
//   GET    /v1/media/<path>     read one image
//   GET    /v1/live?device=…    WebSocket: told when a channel changed (src/live.ts)
//   POST   /v1/sync/notify {channel, device, events?, unchanged?} → tell the user's (or ledger's) other phones;
//                               `events`: a shared album's new log entries, pushed to whom they concern;
//                               `unchanged`: only those entries again, nothing for the phones to fetch
//   PUT    /v1/push/device {token, platform, locale, topics, appUserId} → this phone's push token (src/push.ts)
//   DELETE /v1/push/device {token} → no more push notifications to this phone
//   POST   /v1/apple/authorization {code} → keep an Apple refresh token to revoke later
//   DELETE /v1/account          delete the cloud copy, images and sign-in for good (revokes Apple tokens)
//
// Shared ledgers (src/ledgers.ts):
//   GET    /v1/ledgers                       the user's shared ledgers, owned and joined
//   POST   /v1/ledgers {ledgerId,name,emoji} share one of the user's ledgers (Pro, at most 2)
//   DELETE /v1/ledgers/<id>                  stop sharing (owner): members out, cloud copy gone
//   POST   /v1/ledgers/<id>/leave            leave (member)
//   POST   /v1/ledgers/<id>/credentials      its Turso database URL and a token for it
//   GET    /v1/ledgers/<id>/members          owner and members (addresses for the owner only)
//   DELETE /v1/ledgers/<id>/members/<user>   remove a member (owner); the invite link rotates
//   POST   /v1/ledgers/<id>/invites          the ledger's invite link, reused for a day (owner)
//   POST   /v1/ledgers/<id>/album            join a shared album, or a change from the website, written with its log
//   POST|PUT|GET /v1/ledgers/<id>/media/…    its images, like /v1/media
//   GET    /v1/invites/<code>                what an invite opens (no sign-in needed)
//   POST   /v1/invites/<code>/accept         join (any signed-in user, no Pro needed; at most 5)
//   GET    /v1/ledgers/<id>/album?since=     a shared album's group, read for the website (group.money2time.com); unchanged since a stamp
//   GET    /join/<code>                      the page a shared ledger's invite link opens; hands it to the app
//
// RPC (service bindings only): the AccountPro entrypoint answers whether an
// install gets Pro through its account, for the receipt scanner.
//
// Everything else under /v1 needs a session token (`Authorization: Bearer …`).
// A daily cron clears expired sign-in codes, invite links and old rate-limit rows.

import { isAppleRevocationConfigured, revokeAppleTokens, storeAppleRefreshToken } from './apple';
import { activeSession } from './mcp/access';
import { metadata, oauth } from './mcp/oauth';
import { mcp } from './mcp/server';
import { decide } from './mcp/reviews';
import { sweepUploads, uploadRoute } from './mcp/uploads';
import { getAuth, mailed } from './auth';
import { clientIp } from './clientIp';
import { emailKey, endedDaysStatement, giveBackDailyUse, underDailyLimit } from './dailyLimit';
import { csv, type Env } from './env';
import { json, readJson } from './http';
import { CLAIM_TTL_MS, eventIdsOf } from './albumPush';
import {
  type AccessQueryRow,
  accessStatement,
  announceAlbumEvents,
  audienceIfAllowed,
  audienceStatements,
  deleteLedgerAccess,
  expiredInvitesStatement,
  invitePage,
  isLedgerActive,
  ledgerForMedia,
  type ListedLedgerRow,
  listedLedgerStatements,
  parseAccessRow,
  type PreloadedLedgerRoute,
  previewInvite,
  routeLedgers,
  type SessionUser,
  type SharedLedgerRow,
} from './ledgers';
import {
  decodeMediaPath,
  deleteAllMedia,
  existingMedia,
  getMedia,
  ledgerSpace,
  type MediaSpace,
  putMedia,
  userSpace,
} from './media';
import { recountSpaces } from './mediaUsage';
import { connectLive, isValidChannel, isValidDeviceId, notifyUsers } from './live';
import { pushDeviceRoute, quietly } from './push';
import {
  checkInPhoneDetailed,
  checkInStatements,
  isAccountPro,
  isValidAppUserId,
  preloadedCheckInFromBatch,
  type ProLinkRow,
  proLinksStatement,
  purchaseLinkedElsewhere,
  unlinkAppUserId,
} from './revenuecat';
import { authenticateBatch, SESSION_USER_SUBQUERY } from './session';
import {
  databaseNameFor,
  deleteDatabase,
  deleteSyncDatabase,
  getSyncDatabase,
  type SyncDatabaseRow,
} from './turso';
import { checkTurnstile, TURNSTILE_HEADER } from './turnstile';

export { SyncHub } from './live';
export { AccountPro } from './accountProEntrypoint';

const SEND_CODE_PATH = '/api/auth/email-otp/send-verification-otp';
const CODE_PATH = '/api/auth/sign-in/email-otp';
const PASSWORD_PATH = '/api/auth/sign-in/email';
/** Sign-in codes sent to one address in a day. */
const MAX_CODES_A_DAY = 10;
/** Wrong codes entered for one address in a day. */
const MAX_WRONG_CODES_A_DAY = 20;

/**
 * The only Better Auth routes the app uses. Everything else Better Auth
 * mounts (OAuth callbacks, password reset by email code, account and session
 * management, update-user, …) is unreachable, so it cannot be used to send
 * emails, change an account or probe it.
 */
const AUTH_ROUTES: Readonly<Record<string, 'GET' | 'POST'>> = {
  '/api/auth/sign-in/social': 'POST',
  [SEND_CODE_PATH]: 'POST',
  [CODE_PATH]: 'POST',
  // Directory reviewers' sample account only (authGate).
  [PASSWORD_PATH]: 'POST',
  '/api/auth/sign-out': 'POST',
  '/api/auth/ok': 'GET',
};
const RATE_LIMIT_ROW_TTL_MS = 24 * 60 * 60 * 1000;

const hostOf = (origin: string | undefined): string | null =>
  origin ? new URL(origin).host : null;

/**
 * The host shared ledgers' invite links are made on: INVITE_URL's, else the
 * API's. A shared album's links (ALBUM_INVITE_URL) open on the website.
 */
const inviteHost = (env: Env): string | null => hostOf(env.INVITE_URL || env.BETTER_AUTH_URL);

/** Whether the request came in on the invite host when that is not the API's host too. */
const isInviteOnlyHost = (env: Env, url: URL): boolean =>
  url.host !== hostOf(env.BETTER_AUTH_URL) && url.host === inviteHost(env);

export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    try {
      const join = /^\/join\/([^/]+)$/.exec(url.pathname);
      // The invite host only opens invite links: sign-in and the API answer
      // on BETTER_AUTH_URL alone.
      if (isInviteOnlyHost(env, url) && !(join && request.method === 'GET')) {
        return json({ error: 'not_found' }, 404);
      }
      if (url.host === hostOf(env.MCP_ORIGIN)) {
        // Never expose the phone API or Better Auth on the MCP host.
        if (url.origin !== env.MCP_ORIGIN) return json({ error: 'not_found' }, 404);
        if (
          request.method === 'GET' &&
          url.pathname === '/.well-known/openai-apps-challenge' &&
          env.OPENAI_APPS_CHALLENGE
        ) {
          // Exactly the token, as OpenAI's domain verification reads it.
          return new Response(env.OPENAI_APPS_CHALLENGE, {
            headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' },
          });
        }
        if (request.method === 'GET' && url.pathname.startsWith('/.well-known/')) {
          const info = metadata(env, url.pathname);
          if (info) return info;
        }
        if (url.pathname.startsWith('/upload/')) return await uploadRoute(request, url, env);
        if (url.pathname === '/mcp' || url.pathname.startsWith('/oauth/')) {
          const origin = request.headers.get('origin');
          if (
            url.pathname === '/mcp' &&
            origin &&
            origin !== url.origin &&
            origin !== 'https://claude.ai' &&
            origin !== 'https://chatgpt.com'
          )
            return json({ error: 'forbidden' }, 403);
          const key = 'mcp:' + clientIp(request);
          if (env.MCP_LIMITER && !(await env.MCP_LIMITER.limit({ key })).success)
            return json({ error: 'rate_limited' }, 429);
          return url.pathname === '/mcp' ? await mcp(request, env) : await oauth(request, url, env);
        }
        // Everything else on this host is the website's (apps/web): the
        // sign-in and approval page an authorization opens (/connect/<id>),
        // the connected assistants (/), and that page's /api and files.
        if (env.WEB) return await env.WEB.fetch(request);
        return json({ error: 'not_found' }, 404);
      }
      if (url.pathname.startsWith('/api/auth/')) {
        if (AUTH_ROUTES[url.pathname] !== request.method) return json({ error: 'not_found' }, 404);
        const refused = await authGate(request, url, env);
        if (refused) return refused;
        if (url.pathname === SEND_CODE_PATH) return await sendCode(request, env);
        if (url.pathname === CODE_PATH) return await signInWithCode(request, env);
        return await getAuth(env).handler(request);
      }
      // Invite links open on the invite host alone: links on any other host
      // (the API's, once) are gone.
      if (join && request.method === 'GET' && url.host === inviteHost(env)) {
        return invitePage(join[1]);
      }
      if (!url.pathname.startsWith('/v1/')) return json({ error: 'not_found' }, 404);

      const preview = /^\/v1\/invites\/([^/]+)$/.exec(url.pathname);
      if (preview && request.method === 'GET') {
        // Open to anyone holding a link, so rate limited like sign-in.
        if (env.AUTH_LIMITER && !(await env.AUTH_LIMITER.limit({ key: clientIp(request) })).success) {
          return json({ error: 'rate_limited' }, 429);
        }
        return await previewInvite(env, preview[1]);
      }

      return await routeAuthenticated(request, url, env, ctx);
    } catch (error) {
      // Internal text (D1, Turso, RevenueCat) stays in the logs.
      console.error(
        '[cloud-sync]',
        url.pathname,
        error instanceof Error ? error.message : 'unknown',
      );
      return json({ error: 'server_error' }, 500);
    }
  },

  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    await env.AUTH_DB.batch([
      env.AUTH_DB.prepare('DELETE FROM "verification" WHERE "expiresAt" < ?1').bind(
        new Date().toISOString(),
      ),
      env.AUTH_DB.prepare('DELETE FROM "rateLimit" WHERE "lastRequest" < ?1').bind(
        Date.now() - RATE_LIMIT_ROW_TTL_MS,
      ),
      expiredInvitesStatement(env),
      endedDaysStatement(env),
      ...['mcp_reviews', 'mcp_grants', 'mcp_clients'].map((table) =>
        env.AUTH_DB.prepare('DELETE FROM ' + table + ' WHERE expires_at < ?').bind(Date.now()),
      ),
      env.AUTH_DB.prepare('DELETE FROM album_push_events WHERE created_at < ?1').bind(
        Date.now() - CLAIM_TTL_MS,
      ),
    ]);
    // Upload rows outlive their grant (ON DELETE SET NULL) until swept here.
    await sweepUploads(env);
    await recountSpaces(env);
  },
} satisfies ExportedHandler<Env>;

/**
 * In front of Better Auth: rate limits (every POST per client address, code
 * requests also per recipient, by the minute and the day), code requests only
 * for signing in, and only with a Turnstile token that verifies
 * (src/turnstile.ts, which also covers the rollout).
 */
async function authGate(request: Request, url: URL, env: Env): Promise<Response | null> {
  if (request.method !== 'POST') return null;
  if (env.AUTH_LIMITER && !(await env.AUTH_LIMITER.limit({ key: clientIp(request) })).success) {
    return json({ error: 'rate_limited' }, 429);
  }
  if (url.pathname === PASSWORD_PATH) {
    const body = await readJson<{ email: unknown }>(request.clone());
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const allowed = csv(env.REVIEW_ACCOUNTS).map((address) => address.toLowerCase());
    return email && allowed.includes(email) ? null : json({ error: 'not_found' }, 404);
  }
  if (url.pathname !== SEND_CODE_PATH) return null;
  const body = await readJson<{ email: unknown; type: unknown }>(request.clone());
  if (body?.type !== 'sign-in') return json({ error: 'bad_request' }, 400);
  // Before the per-recipient limit, so requests without a valid token cannot
  // use up someone's three codes a minute.
  const captcha = await checkTurnstile({
    token: request.headers.get(TURNSTILE_HEADER),
    secret: env.TURNSTILE_SECRET_KEY,
    enforce: env.TURNSTILE_ENFORCE === 'true',
    remoteIp: request.headers.get('cf-connecting-ip'),
    hostnames: csv(env.TURNSTILE_HOSTNAMES).map((host) => host.toLowerCase()),
  });
  if (!captcha.ok) {
    console.warn('[cloud-sync] turnstile refused', captcha.reason, captcha.codes?.join(',') ?? '');
    return json({ error: 'captcha_failed' }, 403);
  }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) return json({ error: 'bad_request' }, 400);
  if (env.OTP_LIMITER && !(await env.OTP_LIMITER.limit({ key: email })).success) {
    return json({ error: 'rate_limited' }, 429);
  }
  return null;
}

/** Sending a code, after authGate. Only one handed to the mailer counts towards the day. */
async function sendCode(request: Request, env: Env): Promise<Response> {
  const body = await readJson<{ email: string }>(request.clone());
  const key = await emailKey(env, 'code-sent', (body?.email ?? '').trim().toLowerCase());
  if (!(await underDailyLimit(env, key, MAX_CODES_A_DAY))) {
    return json({ error: 'rate_limited' }, 429);
  }
  try {
    return await getAuth(env).handler(request);
  } finally {
    if (!mailed.has(request)) await giveBackDailyUse(env, key);
  }
}

/**
 * Whether an address has a sign-in code waiting. Better Auth answers a guess
 * with no code to compare it to just as it answers a wrong one, but after a
 * wrong one it puts the code back for the tries that are left.
 */
async function hasCodeWaiting(env: Env, email: string): Promise<boolean> {
  const row = await env.AUTH_DB.prepare(
    'SELECT 1 FROM "verification" WHERE "identifier" = ?1 LIMIT 1',
  )
    .bind(`sign-in-otp-${email}`)
    .first();
  return row !== null;
}

/** Whether Better Auth refused the code as wrong, rather than late, malformed or out of tries. */
async function wasWrongCode(response: Response): Promise<boolean> {
  if (response.status !== 400) return false;
  const body = (await response
    .clone()
    .json()
    .catch(() => null)) as { code?: unknown } | null;
  return body?.code === 'INVALID_OTP';
}

/**
 * Signing in with an emailed code, with a limit on wrong codes per address in
 * a day, over all the codes sent to it. The attempt is counted before Better
 * Auth checks the code, so attempts at once cannot pass the limit together, and
 * given back unless a code was waiting and this one was wrong: otherwise anyone
 * could use up an address's day, and lock its owner out, with no code ever sent.
 */
async function signInWithCode(request: Request, env: Env): Promise<Response> {
  const body = await readJson<{ email: unknown }>(request.clone());
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) return json({ error: 'bad_request' }, 400);
  const key = await emailKey(env, 'code-wrong', email);
  if (!(await underDailyLimit(env, key, MAX_WRONG_CODES_A_DAY))) {
    return json({ error: 'rate_limited' }, 429);
  }
  let wrong = false;
  try {
    const response = await getAuth(env).handler(request);
    wrong = (await wasWrongCode(response)) && (await hasCodeWaiting(env, email));
    return response;
  } finally {
    if (!wrong) await giveBackDailyUse(env, key);
  }
}

/**
 * Authenticates the request and batches each hot route's primary D1 read into
 * the same single `AUTH_DB.batch` round trip as the session lookup.
 */
async function routeAuthenticated(
  request: Request,
  url: URL,
  env: Env,
  ctx?: ExecutionContext,
): Promise<Response> {
  const { pathname } = url;
  const method = request.method;
  const waitUntil = ctx ? (promise: Promise<unknown>) => ctx.waitUntil(promise) : undefined;
  const runBackground = async (promise: Promise<unknown>) => {
    if (ctx) ctx.waitUntil(promise.catch(() => undefined));
    else await promise;
  };

  // Hot routes that read a small JSON body before batching with session auth.
  if (pathname === '/v1/account/status' && method === 'POST') {
    const body = await readJson<{ appUserId: unknown; storePro: unknown }>(request);
    const appUserId = isValidAppUserId(body?.appUserId) ? body.appUserId : null;
    const storePro = typeof body?.storePro === 'boolean' ? body.storePro : undefined;
    const auth = await authenticateBatch(request, env, ctx, (token) => {
      const statements = checkInStatements(env, SESSION_USER_SUBQUERY, token, appUserId);
      // Status carries an install id only after markLinked. A credentials
      // request alone may be followed by Cancel. Independently check session
      // validity in SQL because this runs in the session lookup batch.
      if (appUserId)
        statements.push(
          env.AUTH_DB.prepare(
            `INSERT OR IGNORE INTO sync_linked_phones(user_id, app_user_id, session_id)
         SELECT p.user_id, p.app_user_id, s.id FROM session s
         JOIN account_phones p ON p.user_id=s.userId
         WHERE s.token=?1 AND p.app_user_id=?2 AND ${activeSession}`,
          ).bind(token, appUserId),
        );
      return statements;
    });
    if (!auth) return json({ error: 'unauthorized' }, 401);
    const pro = await checkInPhoneDetailed(env, auth.user.id, appUserId, {
      storePro,
      preloaded: auth.extra ? preloadedCheckInFromBatch(auth.extra, appUserId !== null) : undefined,
      waitUntil,
    });
    if (pro.joinedAsAdditionalPhone) {
      await runBackground(notifyUsers(env, [auth.user.id], 'personal', null, 'data'));
    }
    return json({
      isPro: pro.isPro,
      limited: pro.limited,
      hasOtherPhones: pro.hasOtherPhones,
    });
  }

  if (pathname === '/v1/sync/credentials' && method === 'POST') {
    const body = await readJson<{ appUserId: unknown; storePro: unknown }>(request);
    const appUserId = isValidAppUserId(body?.appUserId) ? body.appUserId : null;
    const storePro = typeof body?.storePro === 'boolean' ? body.storePro : undefined;
    const auth = await authenticateBatch(request, env, ctx, (token) => [
      ...checkInStatements(env, SESSION_USER_SUBQUERY, token, appUserId),
      env.AUTH_DB.prepare(
        `SELECT db_name, db_url, token, token_expires_at FROM sync_databases
         WHERE user_id = ${SESSION_USER_SUBQUERY}`,
      ).bind(token),
    ]);
    if (!auth) return json({ error: 'unauthorized' }, 401);
    const preloadedCheckIn = auth.extra
      ? preloadedCheckInFromBatch(auth.extra, appUserId !== null)
      : undefined;
    const dbIndex = appUserId !== null ? 3 : 2;
    const preloadedDb = auth.extra
      ? (((auth.extra[dbIndex]?.results as SyncDatabaseRow[] | undefined)?.[0] ??
          null) as SyncDatabaseRow | null)
      : undefined;
    const pro = await checkInPhoneDetailed(env, auth.user.id, appUserId, {
      storePro,
      preloaded: preloadedCheckIn,
      waitUntil,
    });
    if (pro.joinedAsAdditionalPhone) {
      await runBackground(notifyUsers(env, [auth.user.id], 'personal', null, 'data'));
    }
    if (!pro.isPro) {
      // The error stays one every app version knows; newer ones read the reason.
      const purchaseAccounts =
        appUserId && storePro !== false
          ? await purchaseLinkedElsewhere(env, auth.user.id, appUserId).catch(() => null)
          : null;
      return json(
        {
          error: pro.limited ? 'phone_limit' : 'not_pro',
          ...(purchaseAccounts ? { purchaseAccounts } : {}),
        },
        403,
      );
    }
    // A concurrent DELETE /v1/account makes the database insert fail on the
    // user's foreign key, and getSyncDatabase removes what it made.
    const db = await getSyncDatabase(env, auth.user.id, preloadedDb);
    return json({
      url: db.url,
      authToken: db.token,
      expiresAt: db.expiresAt,
      hasOtherPhones: pro.hasOtherPhones,
    });
  }

  if (pathname === '/v1/sync/notify' && method === 'POST') {
    const body = await readJson<{
      channel: unknown;
      device: unknown;
      reason: unknown;
      events: unknown;
      unchanged: unknown;
    }>(request);
    const channel = body?.channel;
    const sharedChannel = isValidChannel(channel) && channel !== 'personal' ? channel : null;
    const auth = await authenticateBatch(request, env, ctx, (token) =>
      sharedChannel ? audienceStatements(env, sharedChannel, SESSION_USER_SUBQUERY, token) : [],
    );
    if (!auth) return json({ error: 'unauthorized' }, 401);
    if (env.NOTIFY_LIMITER && !(await env.NOTIFY_LIMITER.limit({ key: auth.user.id })).success) {
      return json({ error: 'rate_limited' }, 429);
    }
    if (!isValidChannel(channel)) return json({ error: 'bad_request' }, 400);
    const device = isValidDeviceId(body?.device) ? body.device : null;
    // `pro`: the sender's own Pro began, which only the user's own phones
    // (paused ones) act on. Anything else is a data change.
    const reason = channel === 'personal' && body?.reason === 'pro' ? 'pro' : 'data';
    let audience: string[] | null;
    let share: SharedLedgerRow | null = null;
    if (channel === 'personal') {
      audience = [auth.user.id];
    } else if (auth.extra && sharedChannel) {
      const accessRow = (auth.extra[0]?.results as AccessQueryRow[] | undefined)?.[0];
      const found = parseAccessRow(accessRow, auth.user.id);
      if (!found) {
        audience = null;
      } else {
        const members = ((auth.extra[1]?.results as { user_id: string }[] | undefined) ?? []).map(
          (row) => row.user_id,
        );
        audience = [found.ledger.owner_user_id, ...members];
        share = found.ledger;
      }
    } else {
      audience = await audienceIfAllowed(env, channel, auth.user.id);
    }
    if (!audience) return json({ error: 'not_found' }, 404);
    // A shared album's phone names the log entries it just pushed: its new
    // bills and payments go to the people they concern (src/albumPush.ts).
    // `unchanged`: it names ones the Worker did not take before (a failed
    // notify or claim) after a sync that sent nothing, so the others' phones
    // have nothing new to fetch.
    const events = sharedChannel ? eventIdsOf(body?.events) : [];
    if (!(events.length && body?.unchanged === true)) {
      await runBackground(notifyUsers(env, audience, channel, device, reason));
    }
    if (!events.length) return json({ ok: true });
    const retry = await announceAlbumEvents(
      env,
      share,
      auth.user.id,
      audience,
      events,
      runBackground,
      sharedChannel ?? undefined,
    );
    return json({ ok: true, retry });
  }

  // Hot GET / PUT / POST routes that batch their primary read with session auth.
  if (pathname === '/v1/account' && method === 'GET') {
    const auth = await authenticateBatch(request, env, ctx, (token) => [
      proLinksStatement(env, SESSION_USER_SUBQUERY, token),
    ]);
    if (!auth) return json({ error: 'unauthorized' }, 401);
    const preloaded = auth.extra ? (auth.extra[0]?.results as ProLinkRow[] | undefined) : undefined;
    return json({ user: auth.user, isPro: await isAccountPro(env, auth.user.id, preloaded) });
  }

  if (pathname === '/v1/ledgers' && method === 'GET') {
    const auth = await authenticateBatch(request, env, ctx, (token) =>
      listedLedgerStatements(env, SESSION_USER_SUBQUERY, token),
    );
    if (!auth) return json({ error: 'unauthorized' }, 401);
    const preloaded: PreloadedLedgerRoute | undefined = auth.extra
      ? {
          list: {
            owned: (auth.extra[0]?.results as ListedLedgerRow[] | undefined) ?? [],
            joined:
              (auth.extra[1]?.results as (ListedLedgerRow & { joined_at: number })[] | undefined) ??
              [],
          },
        }
      : undefined;
    return (
      (await routeLedgers(request, url, env, auth.user, preloaded)) ??
      json({ error: 'not_found' }, 404)
    );
  }

  if (pathname.startsWith('/v1/media/')) {
    const needsProCheck = method !== 'GET';
    const auth = await authenticateBatch(request, env, ctx, (token) =>
      needsProCheck ? [proLinksStatement(env, SESSION_USER_SUBQUERY, token)] : [],
    );
    if (!auth) return json({ error: 'unauthorized' }, 401);
    const preloadedPro =
      needsProCheck && auth.extra
        ? (auth.extra[0]?.results as ProLinkRow[] | undefined)
        : undefined;
    const canWrite = () => isAccountPro(env, auth.user.id, preloadedPro);
    return mediaRoute(
      request,
      env,
      auth.user.id,
      userSpace(auth.user.id),
      pathname.slice('/v1/media/'.length),
      canWrite,
    );
  }

  const ledgerMedia = /^\/v1\/ledgers\/([^/]+)\/media\/(.+)$/.exec(pathname);
  if (ledgerMedia) {
    const auth = await authenticateBatch(request, env, ctx, (token) => [
      accessStatement(env, ledgerMedia[1], SESSION_USER_SUBQUERY, token),
    ]);
    if (!auth) return json({ error: 'unauthorized' }, 401);
    const ledger = auth.extra
      ? (parseAccessRow((auth.extra[0]?.results as AccessQueryRow[] | undefined)?.[0], auth.user.id)
          ?.ledger ?? null)
      : await ledgerForMedia(env, ledgerMedia[1], auth.user.id);
    if (!ledger) return json({ error: 'not_found' }, 404);
    // A shared ledger's images: writing needs the ledger active (anyone in it Pro).
    const canWrite = () => isLedgerActive(env, ledger);
    return mediaRoute(
      request,
      env,
      auth.user.id,
      ledgerSpace(ledger.id, ledger.owner_user_id),
      ledgerMedia[2],
      canWrite,
    );
  }

  const ledgerRoute = /^\/v1\/ledgers\/([^/]+)(?:\/|$)/.exec(pathname);
  if (ledgerRoute) {
    const auth = await authenticateBatch(request, env, ctx, (token) => [
      accessStatement(env, ledgerRoute[1], SESSION_USER_SUBQUERY, token),
    ]);
    if (!auth) return json({ error: 'unauthorized' }, 401);
    const preloaded: PreloadedLedgerRoute | undefined = auth.extra
      ? {
          access: parseAccessRow(
            (auth.extra[0]?.results as AccessQueryRow[] | undefined)?.[0],
            auth.user.id,
          ),
        }
      : undefined;
    return (
      (await routeLedgers(request, url, env, auth.user, preloaded)) ??
      json({ error: 'not_found' }, 404)
    );
  }

  const auth = await authenticateBatch(request, env, ctx);
  if (!auth) return json({ error: 'unauthorized' }, 401);
  return route(request, url, env, auth.user);
}

async function route(request: Request, url: URL, env: Env, user: SessionUser): Promise<Response> {
  const { pathname } = url;
  const method = request.method;

  if (pathname === '/v1/mcp' && method === 'POST') {
    if (!request.headers.has('authorization')) return json({ error: 'unauthorized' }, 401);
    return decide(env, user.id, request);
  }

  if (pathname === '/v1/account/install' && method === 'DELETE') {
    // Signing out: this install no longer makes the account Pro, and its App
    // User ID is free for another account. So Pro reaches only the phones
    // that stay signed in.
    const body = await readJson<{ appUserId: unknown }>(request);
    if (isValidAppUserId(body?.appUserId)) {
      await Promise.all([
        unlinkAppUserId(env, user.id, body.appUserId),
        // Nor does it get the account's push notifications any more.
        quietly(env.NOTIFICATIONS?.unregisterInstall(user.id, body.appUserId), 'sign-out'),
      ]);
    }
    return json({ ok: true });
  }

  if (pathname === '/v1/push/device' && (method === 'PUT' || method === 'DELETE')) {
    if (env.NOTIFY_LIMITER && !(await env.NOTIFY_LIMITER.limit({ key: user.id })).success) {
      return json({ error: 'rate_limited' }, 429);
    }
    return pushDeviceRoute(request, env, user.id);
  }

  if (pathname === '/v1/live' && method === 'GET') {
    return connectLive(request, env, user.id, url);
  }

  if (pathname === '/v1/account' && method === 'DELETE') {
    // Apple asks for the user's Apple tokens to be revoked with the account.
    // Revocation reads apple_tokens, so it finishes before the rows go.
    await Promise.all([
      revokeAppleTokens(env, user.id),
      deleteSyncDatabase(env, user.id),
      deleteAllMedia(env, userSpace(user.id)),
      deleteLedgerAccess(env, user.id),
      quietly(env.NOTIFICATIONS?.forgetUser(user.id), 'account deletion'),
    ]);
    // Every other table of the user cascades from "user" (schema.sql). The
    // email code, if one is pending, is keyed by address.
    await env.AUTH_DB.batch([
      // Exact match: only sign-in codes exist (see authGate).
      env.AUTH_DB.prepare('DELETE FROM "verification" WHERE "identifier" = ?1').bind(
        `sign-in-otp-${user.email}`,
      ),
      env.AUTH_DB.prepare('DELETE FROM "user" WHERE "id" = ?1').bind(user.id),
    ]);
    // A first sync that made the user's database while this ran wrote a row
    // the cascade has just removed: its database (named from the user id) is
    // deleted again, so none is left behind. 404 when there is none.
    if (!env.LOCAL_SYNC_URL) {
      await deleteDatabase(env, await databaseNameFor(user.id)).catch(() => undefined);
    }
    // The user's other phones try to sync, find the session gone and sign out.
    await notifyUsers(env, [user.id], 'personal', null, 'access');
    return json({ ok: true });
  }

  if (pathname === '/v1/apple/authorization' && method === 'POST') {
    if (!isAppleRevocationConfigured(env)) return json({ ok: false, reason: 'not_configured' });
    const body = await readJson<{ code: unknown }>(request);
    if (typeof body?.code !== 'string' || !body.code) return json({ error: 'bad_code' }, 400);
    const result = await storeAppleRefreshToken(env, user.id, body.code);
    return json({ ok: result === 'stored', reason: result });
  }

  return (await routeLedgers(request, url, env, user)) ?? json({ error: 'not_found' }, 404);
}

/** `exists`, PUT and GET of one image space. */
async function mediaRoute(
  request: Request,
  env: Env,
  userId: string,
  space: MediaSpace,
  rest: string,
  canWrite: () => Promise<boolean>,
): Promise<Response> {
  if (rest === 'exists' && request.method === 'POST') {
    if (!(await canWrite())) return json({ error: 'not_pro' }, 403);
    const body = await readJson<{ paths: unknown }>(request);
    return existingMedia(env, space, body?.paths);
  }
  const path = decodeMediaPath(rest);
  if (path === null) return json({ error: 'bad_path' }, 400);
  if (request.method === 'GET') return getMedia(env, space, path);
  if (request.method === 'PUT') {
    // Per person, not per space: whoever sends, wherever to.
    if (env.MEDIA_LIMITER && !(await env.MEDIA_LIMITER.limit({ key: userId })).success) {
      return json({ error: 'rate_limited' }, 429);
    }
    if (!(await canWrite())) return json({ error: 'not_pro' }, 403);
    return putMedia(env, space, path, request);
  }
  return json({ error: 'not_found' }, 404);
}
