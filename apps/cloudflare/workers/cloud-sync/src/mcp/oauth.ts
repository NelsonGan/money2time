import type { Env } from '../env';
import { json, readJson } from '../http';
import { digest, existingCloud, random } from './access';

const MINUTE = 60000;
const DAY = 1440 * MINUTE;
// How long an approved code waits for the token exchange. OpenAI's connector
// relay can take over a minute to redeem one, so a minute was too short; the
// OAuth spec allows up to ten.
export const CODE_LIFETIME = 5 * MINUTE;
export const READ = 'data:read';
export type Mode = 'read' | 'confirm' | 'full';
export const WRITE = 'data:write';
export const SCOPE = READ + ' ' + WRITE;
const methods = ['none', 'client_secret_post', 'client_secret_basic'];
const invalid = (error = 'invalid_request') => json({ error }, 400);
const noGrant = () => invalid('invalid_grant');

export function metadata(env: Env, path: string) {
  const issuer = env.MCP_ORIGIN;
  const scopes_supported = [READ, WRITE];
  if (
    path === '/.well-known/oauth-protected-resource/mcp' ||
    path === '/.well-known/oauth-protected-resource'
  ) {
    return json({
      resource_name: 'Money2Time',
      resource_documentation: 'https://money2time.com/assistants',
      resource: issuer + '/mcp',
      authorization_servers: [issuer],
      scopes_supported,
      bearer_methods_supported: ['header'],
    });
  }
  if (path === '/.well-known/oauth-authorization-server')
    return json({
      issuer,
      authorization_response_iss_parameter_supported: true,
      client_id_metadata_document_supported: true,
      protected_resources: [issuer + '/mcp'],
      authorization_endpoint: issuer + '/oauth/authorize',
      registration_endpoint: issuer + '/oauth/register',
      token_endpoint: issuer + '/oauth/token',
      revocation_endpoint: issuer + '/oauth/revoke',
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: methods,
      scopes_supported,
    });
  return null;
}

function validCallback(value: unknown) {
  if (
    typeof value !== 'string' ||
    value.length > 1024 ||
    !URL.canParse(value) ||
    /[\s\\]/.test(value) ||
    value.includes('#')
  )
    return false;
  const u = new URL(value);
  return (
    !u.username &&
    !u.password &&
    (u.protocol === 'https:' ||
      (u.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname)))
  );
}

// A native app listens on whichever loopback port is free, so a listed
// loopback callback matches on any port (RFC 8252 7.3). Claude Code lists
// http://localhost/callback and signs in through http://localhost:<port>/callback.
function listedCallback(uris: unknown[], redirect: string) {
  if (uris.includes(redirect)) return true;
  const u = new URL(redirect);
  // URL drops a default port, so http://localhost:80/x has no port to clear.
  if (u.protocol !== 'http:') return false;
  u.port = '';
  return uris.some((x) => typeof x === 'string' && URL.canParse(x) && new URL(x).href === u.href);
}

function validResource(env: Env, p: URLSearchParams) {
  return (
    p.getAll('resource').every((resource) => resource === env.MCP_ORIGIN + '/mcp') &&
    p
      .getAll('scope')
      .every(
        (scope) =>
          !scope ||
          scope.split(' ').every((s) => s === READ || s === WRITE || s === 'offline_access'),
      )
  );
}

// Only fetch client metadata from approved public providers. Never follow a
// redirect, send application credentials or fetch an arbitrary client URL.
// Other providers can register callbacks with /oauth/register.
const metadataHosts = new Set([
  'chatgpt.com',
  'claude.ai',
  'api.anthropic.com',
  'platform.claude.com',
  'claude.com',
  'code.claude.com',
  'www.claude.com',
  'cursor.com',
  'vscode.dev',
]);
async function clientDocument(env: Env, id: string, redirect: string) {
  if (!URL.canParse(id) || id.length > 1024) return false;
  const url = new URL(id);
  if (
    url.protocol !== 'https:' ||
    !metadataHosts.has(url.host) ||
    url.username ||
    url.password ||
    url.hash ||
    url.pathname === '/' ||
    url.href !== id
  )
    return false;
  try {
    // Workers throw on redirect: 'error' without a compatibility flag, so take
    // the redirect as a response and refuse it: a 3xx is not ok.
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      redirect: 'manual',
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) {
      await res.body?.cancel();
      return false;
    }
    const reader = res.body?.getReader();
    if (!reader) return false;
    const decoder = new TextDecoder();
    let text = '',
      size = 0;
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 32768) {
        await reader.cancel();
        return false;
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    const doc = JSON.parse(text + decoder.decode());
    const auth = doc.token_endpoint_auth_methods_supported ?? [
      doc.token_endpoint_auth_method ?? 'none',
    ];
    if (
      doc.client_id !== id ||
      typeof doc.client_name !== 'string' ||
      !doc.client_name.trim() ||
      !Array.isArray(auth) ||
      !auth.includes('none') ||
      !Array.isArray(doc.redirect_uris) ||
      !validCallback(redirect) ||
      !listedCallback(doc.redirect_uris, redirect)
    )
      return false;
    await env.AUTH_DB.prepare(
      "INSERT OR IGNORE INTO mcp_clients(id,redirects,method,expires_at) VALUES (?,?,'none',?)",
    )
      .bind(id, JSON.stringify(doc.redirect_uris), Date.now() + 365 * DAY)
      .run();
    return true;
  } catch {
    return false;
  }
}

export async function oauth(request: Request, url: URL, env: Env) {
  const db = env.AUTH_DB;
  const now = Date.now();
  if (url.pathname === '/oauth/register' && request.method === 'POST') {
    const body = await readJson<{ redirect_uris: unknown; token_endpoint_auth_method: unknown }>(
      request,
    );
    const uris = body?.redirect_uris;
    if (!Array.isArray(uris) || !uris.length || uris.length > 10 || !uris.every(validCallback))
      return invalid('invalid_redirect_uri');
    const method = body?.token_endpoint_auth_method ?? 'none';
    if (typeof method !== 'string' || !methods.includes(method))
      return invalid('invalid_client_metadata');
    const secret = method === 'none' ? null : random();
    const id = random();
    await db
      .prepare(
        'INSERT INTO mcp_clients(id,redirects,method,secret_hash,expires_at) VALUES (?,?,?,?,?)',
      )
      .bind(id, JSON.stringify(uris), method, secret ? await digest(secret) : null, now + DAY)
      .run();
    return json(
      {
        client_id: id,
        redirect_uris: uris,
        token_endpoint_auth_method: method,
        ...(secret ? { client_secret: secret, client_secret_expires_at: 0 } : {}),
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        scope: SCOPE,
      },
      201,
    );
  }
  if (url.pathname === '/oauth/authorize' && request.method === 'GET') {
    const p = url.searchParams;
    const client = p.get('client_id'),
      redirect = p.get('redirect_uri'),
      challenge = p.get('code_challenge');
    if (
      !client ||
      !redirect ||
      !challenge ||
      !/^[A-Za-z0-9_-]{43}$/.test(challenge) ||
      p.get('response_type') !== 'code' ||
      p.get('code_challenge_method') !== 'S256' ||
      !validResource(env, p) ||
      (p.get('state')?.length ?? 0) > 2048
    )
      return invalid();
    if (client.startsWith('https://')) {
      if (!(await clientDocument(env, client, redirect))) return invalid('invalid_client');
    } else {
      const registered = await db
        .prepare('SELECT redirects FROM mcp_clients WHERE id=? AND expires_at>?')
        .bind(client, now)
        .first<{ redirects: string }>();
      if (
        !registered ||
        !validCallback(redirect) ||
        !listedCallback(JSON.parse(registered.redirects), redirect)
      )
        return invalid();
    }
    const requested = (p.get('scope') || SCOPE).split(' ');
    if (!requested.includes(READ)) return invalid('invalid_scope');
    const id = random();
    await db
      .prepare(
        'INSERT INTO mcp_grants(id,client_id,redirect,challenge,state,mode,expires_at) VALUES (?,?,?,?,?,?,?)',
      )
      .bind(
        id,
        client,
        redirect,
        challenge,
        p.get('state'),
        requested.includes(WRITE) ? 'confirm' : 'read',
        now + 10 * MINUTE,
      )
      .run();
    return new Response(null, {
      status: 302,
      headers: {
        // The website's connection page, served on this host (src/index.ts).
        Location: env.MCP_ORIGIN + '/connect/' + id,
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
      },
    });
  }
  if (
    request.method !== 'POST' ||
    !request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded') ||
    Number(request.headers.get('content-length')) > 8192
  )
    return invalid();
  const text = await request.text();
  if (text.length > 8192) return invalid();
  const p = new URLSearchParams(text);
  if (url.pathname === '/oauth/revoke') {
    const hash = await digest(p.get('token') ?? '');
    await db.prepare('DELETE FROM mcp_grants WHERE access=? OR refresh=?').bind(hash, hash).run();
    return json({});
  }
  if (url.pathname !== '/oauth/token' || !validResource(env, p)) return invalid();
  const renew = p.get('grant_type') === 'refresh_token';
  if (!renew && p.get('grant_type') !== 'authorization_code')
    return invalid('unsupported_grant_type');
  const field = renew ? 'refresh' : 'code';
  const hash = await digest(p.get(renew ? 'refresh_token' : 'code') ?? '');
  let client = p.get('client_id');
  let secret = p.get('client_secret');
  let method = secret === null ? 'none' : 'client_secret_post';
  const header = request.headers.get('authorization');
  if (header) {
    if (!/^Basic /i.test(header) || secret !== null) return invalid('invalid_client');
    let pair;
    try {
      pair = atob(header.slice(6)).split(':');
    } catch {
      return invalid('invalid_client');
    }
    if (pair.length !== 2 || (client && client !== pair[0])) return invalid('invalid_client');
    [client, secret] = pair;
    method = 'client_secret_basic';
  }
  if (!client) return invalid('invalid_client');
  const grant = await db
    .prepare(
      `SELECT g.* FROM mcp_grants g JOIN mcp_clients c ON g.client_id=c.id
      WHERE g.client_id=? AND g.${field}=? AND g.expires_at>? AND c.method=? AND c.secret_hash IS ?`,
    )
    .bind(client, hash, now, method, secret ? await digest(secret) : null)
    .first<{
      id: string;
      user_id: string;
      redirect: string;
      challenge: string;
      mode: Mode;
    }>();
  if (!grant) return noGrant();
  const requested = p.get('scope')?.split(' ');
  if (
    requested &&
    (!requested.includes(READ) || (renew && grant.mode === 'read' && requested.includes(WRITE)))
  )
    return invalid('invalid_scope');
  const canWrite = grant.mode !== 'read' && (!requested || requested.includes(WRITE));
  const verifier = p.get('code_verifier') ?? '';
  if (
    !renew &&
    (p.get('redirect_uri') !== grant.redirect ||
      !/^[\w.~\-]{43,128}$/.test(verifier) ||
      (await digest(verifier)) !== grant.challenge)
  )
    return noGrant();
  if (!(await existingCloud(env, grant.user_id))) return noGrant();
  const access = random(),
    refresh = random();
  const changed = await db
    .prepare(
      `UPDATE mcp_grants SET code=NULL,mode=CASE WHEN ? THEN mode ELSE 'read' END,access=?,refresh=?,access_until=?,expires_at=?
     WHERE id=? AND ${field}=? AND expires_at>? AND mode=?`,
    )
    .bind(
      canWrite ? 1 : 0,
      await digest(access),
      await digest(refresh),
      now + 60 * MINUTE,
      now + 30 * DAY,
      grant.id,
      hash,
      Date.now(),
      grant.mode,
    )
    .run();
  if (!changed.meta.changes) return noGrant();
  await db
    .prepare('UPDATE mcp_clients SET expires_at=? WHERE id=?')
    .bind(now + 365 * DAY, client)
    .run();
  return json({
    access_token: access,
    refresh_token: refresh,
    token_type: 'Bearer',
    expires_in: 3600,
    scope: canWrite ? SCOPE : READ,
  });
}

// Only the signed-in Money2Time website can make these decisions. Show the
// actual registered destination, never a client-supplied display name.
export async function connect(env: Env, user: string, id: string, action: string, mode: Mode) {
  const grant = await env.AUTH_DB.prepare(
    'SELECT redirect,state,mode FROM mcp_grants WHERE id=? AND user_id IS NULL AND expires_at>?',
  )
    .bind(id, Date.now())
    .first<{ redirect: string; state: string | null; mode: Mode }>();
  if (!grant) return json({ error: 'expired' }, 404);
  const target = new URL(grant.redirect);
  if (action === 'view') return json({ destination: target.origin, mode: grant.mode });
  if (action !== 'approve' && action !== 'decline') return invalid();
  if (!['read', 'confirm', 'full'].includes(mode)) return invalid();
  const code = random();
  const ok = action === 'approve';
  if (ok && !(await existingCloud(env, user))) return json({ error: 'sync_required' }, 403);
  const result = await env.AUTH_DB.prepare(
    'UPDATE mcp_grants SET user_id=?,mode=?,code=?,state=NULL,expires_at=? WHERE id=? AND user_id IS NULL AND expires_at>?',
  )
    .bind(
      user,
      grant.mode === 'read' ? 'read' : mode,
      ok ? await digest(code) : null,
      Date.now() + CODE_LIFETIME,
      id,
      Date.now(),
    )
    .run();
  if (!result.meta.changes) return invalid();
  target.searchParams.set('iss', env.MCP_ORIGIN);
  target.searchParams.delete(ok ? 'error' : 'code');
  if (grant.state !== null) target.searchParams.set('state', grant.state);
  target.searchParams.set(ok ? 'code' : 'error', ok ? code : 'access_denied');
  return json({ redirect: target.href });
}
