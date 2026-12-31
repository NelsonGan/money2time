import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/index.ts';
import { digest } from '../src/mcp/access.ts';
import { apply as applyChanges } from '../src/mcp/data.ts';
import { followedAsset, position, readHoldings } from '../src/mcp/investments.ts';
import { CODE_LIFETIME } from '../src/mcp/oauth.ts';
import {
  authorization,
  connected,
  fixture,
  origin,
  redirect_uri,
  resource,
  verifier,
} from './mcpFixture.ts';
import { generate, withPhone } from './mcpSchema.mjs';
import { generate as generateProduct, generateIcons } from './mcpProduct.mjs';

test(
  'personal schema matches the migrated phone database',
  { skip: !existsSync(new URL('../../../../mobile/lib/db/migrations', import.meta.url)) },
  async () => {
    assert.equal(
      await generate(),
      readFileSync(new URL('../src/mcp/schema.generated.ts', import.meta.url), 'utf8'),
    );
  },
);

test(
  "app_help's tutorials and plan limits match the app",
  { skip: !existsSync(new URL('../../../../mobile/features/tutorials', import.meta.url)) },
  async () => {
    assert.equal(
      await generateProduct(),
      readFileSync(new URL('../src/mcp/product.generated.ts', import.meta.url), 'utf8'),
    );
    assert.equal(
      await generateIcons(),
      readFileSync(new URL('../src/mcp/icons.generated.ts', import.meta.url), 'utf8'),
    );
  },
);

test('discovery, exact callbacks, S256, one-use codes, rotating refresh and disconnect', async (t) => {
  const f = fixture();
  t.after(f.close);
  const unauthorized = await f.send('/mcp');
  assert.equal(unauthorized.status, 401);
  assert.match(unauthorized.headers.get('www-authenticate')!, /oauth-protected-resource\/mcp/);
  assert.equal(
    (await (await f.send('/.well-known/oauth-protected-resource/mcp')).json()).resource,
    resource,
  );
  assert.equal(
    (await f.post('/oauth/register', { redirect_uris: ['http://example.org'] })).status,
    400,
  );
  const a = await authorization(f);
  a.params.set('redirect_uri', 'https://other.example/callback');
  assert.equal((await a.authorize()).status, 400);
  assert.equal((await f.decide(a.id, 'approve', 'connect', 'sam')).status, 403);
  assert.equal(f.auth.prepare('SELECT count(*) AS n FROM sync_databases').get()?.n, 1);
  assert.equal((await f.decide(a.id, 'approve', 'connect')).status, 403);
  await f.link();
  const code = await a.exchange();
  assert.equal((await a.token({ ...code, code_verifier: 'w'.repeat(64) })).status, 400);
  assert.equal((await a.token({ ...code, resource: 'https://other.example/mcp' })).status, 400);
  const tokens = await (await a.token(code)).json();
  assert.equal((await a.token(code)).status, 400);
  const refresh = { grant_type: 'refresh_token', refresh_token: tokens.refresh_token };
  const rotated = await (await a.token(refresh)).json();
  assert.equal((await a.token(refresh)).status, 400);
  const ping = (token: string) => f.post('/mcp', { jsonrpc: '2.0', id: 1, method: 'ping' }, token);
  assert.equal((await ping(tokens.access_token)).status, 401);
  assert.equal((await ping(rotated.access_token)).status, 200);
  await f.decide(a.id, 'disconnect', 'connections');
  assert.equal((await ping(rotated.access_token)).status, 401);
});

test('MCP bearer cannot change permissions, switch account, access other tables or bypass sync and Pro checks', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { rpc, call, tokens } = await connected(f);
  assert.equal((await rpc('initialize', {}, 'session-lee')).status, 401);
  assert.equal((await (await rpc('initialize')).json()).result.protocolVersion, '2025-11-25');
  assert.equal((await (await rpc('tools/list')).json()).result.tools.length, 18);
  assert.equal((await call('describe_data')).tables.length, 29);
  assert.equal(
    (await call('read_rows', { table: 'settings' })).rows[0].data.app_user_id,
    undefined,
  );
  for (const args of [
    { table: 'album_members' },
    { table: 'session' },
    { table: '__proto__' },
    { table: 'accounts', where: { app_user_id: 'x' } },
  ]) {
    assert.equal(
      (await (await rpc('tools/call', { name: 'read_rows', arguments: args })).json()).result
        .isError,
      true,
    );
  }
  const { id } = await call('write_changes', { changes: [edit] });
  assert.equal(
    (await f.decide(id, 'set_mode', 'connections', 'lee', tokens.access_token)).status,
    401,
  );
  const other = await connected(f);
  await assert.rejects(other.call('confirm_changes', { id, decision: 'approve' }), /unavailable/);
  const confirm = () =>
    rpc('tools/call', { name: 'confirm_changes', arguments: { id, decision: 'approve' } });
  f.auth.exec('UPDATE pro_links SET is_pro=0');
  assert.equal((await rpc('ping')).status, 403);
  assert.equal((await confirm()).status, 403);
  f.auth.exec('UPDATE pro_links SET is_pro=1; DELETE FROM account_phones');
  assert.equal((await rpc('ping')).status, 403);
  assert.equal((await confirm()).status, 403);
  assert.deepEqual(f.notices, []);
});

const edit = {
  op: 'update',
  table: 'transactions',
  id: 'lunch',
  rev: 'old',
  values: { amount: 14, note: 'Lunch with Sam' },
};
test('review holds the exact change, decline and expiry leave data alone, approval applies once and wakes the phone', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const propose = () => call('write_changes', { changes: [edit] });
  const first = await propose();
  assert.equal((await call('change_status', { id: first.id })).status, 'pending');
  assert.equal(
    (await call('confirm_changes', { id: first.id, decision: 'decline' })).status,
    'declined',
  );
  assert.equal(
    (await call('confirm_changes', { id: first.id, decision: 'approve' })).status,
    'declined',
  );
  const second = await propose();
  f.auth.prepare('UPDATE mcp_reviews SET expires_at=0 WHERE id=?').run(second.id);
  await assert.rejects(call('confirm_changes', { id: second.id, decision: 'approve' }), /expired/);
  const view = await propose();
  const { id } = view;
  const read = async () =>
    (
      await call('read_rows', {
        table: 'transactions',
        where: { account_id: 'cash' },
        fromDate: '2026-12-16',
      })
    ).rows[0];
  assert.equal((await read()).data.amount, 12);
  assert.ok(
    !String(f.auth.prepare('SELECT payload FROM mcp_reviews WHERE id=?').get(id)?.payload).includes(
      'Lunch',
    ),
  );
  assert.equal(view.changes[0].after.amount, 14);
  assert.equal(view.changes[0].before.amount, 12);
  const confirm = () => call('confirm_changes', { id, decision: 'approve' });
  assert.equal((await confirm()).status, 'applied');
  assert.equal((await confirm()).status, 'applied');
  const row = await read();
  assert.equal(row.data.amount, 14);
  assert.notEqual(row.rev, 'old');
  assert.equal((await call('change_status', { id })).status, 'applied');
  const stored = f.cloud.prepare("SELECT * FROM sync_rows WHERE row_id='lunch'").get()!;
  assert.equal(JSON.parse(String(stored.data)).newer_column, 'preserved');
  assert.equal(stored.origin, 'mcp');
  assert.deepEqual(f.notices, ['lee:personal']);
});

test('stale batches and orphan rows roll back, creates, pagination, tombstones and restore work', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call, rpc } = await connected(f);
  const create = {
    op: 'create',
    id: 'dinner',
    table: 'transactions',
    values: {
      account_id: 'cash',
      amount: 22,
      currency: 'MYR',
      type: 'expense',
      date: '2026-12-16',
    },
  };
  const apply = async (...changes: object[]) => {
    const { id } = await call('write_changes', { changes });
    return (await call('confirm_changes', { id: id, decision: 'approve' })).status;
  };
  const { id } = await call('write_changes', { changes: [create, edit] });
  f.cloud.exec("UPDATE sync_rows SET rev='phone-edit' WHERE row_id='lunch'");
  assert.equal((await call('confirm_changes', { id: id, decision: 'approve' })).status, 'conflict');
  await assert.rejects(
    apply({ ...create, values: { ...create.values, account_id: 'missing' } }),
    /Missing accounts/,
  );
  assert.equal(
    await apply({ ...create, values: { ...create.values, category_id: 'missing' } }),
    'conflict',
  );
  for (const change of [
    { ...create, values: {} },
    { ...create, values: { ...create.values, amount: '22' } },
    { ...edit, rev: 'phone-edit', values: { id: 'other' } },
  ]) {
    assert.equal(
      (
        await (
          await rpc('tools/call', { name: 'write_changes', arguments: { changes: [change] } })
        ).json()
      ).result.isError,
      true,
    );
  }
  assert.deepEqual(f.notices, []);
  assert.equal(await apply(create), 'applied');
  const read = (args = {}) => call('read_rows', { table: 'transactions', limit: 1, ...args });
  const page = await read();
  assert.equal(page.next, 'dinner');
  assert.equal((await read({ after: page.next })).rows[0].data.id, 'lunch');
  const target = { table: 'transactions', id: 'dinner' };
  assert.equal(await apply({ ...target, op: 'delete', rev: page.rows[0].rev }), 'applied');
  assert.equal((await read()).rows[0].data.id, 'lunch');
  const deleted = (await read({ includeDeleted: true })).rows[0];
  assert.ok(deleted.data.deleted_at);
  assert.equal(await apply({ ...target, op: 'restore', rev: deleted.rev }), 'applied');
  assert.equal((await read()).rows[0].data.id, 'dinner');
});

test('registered client secrets must match the declared token authentication method', async (t) => {
  const f = fixture();
  t.after(f.close);
  await f.link();
  for (const method of ['client_secret_post', 'client_secret_basic']) {
    const { client_id, client_secret } = await (
      await f.post('/oauth/register', {
        redirect_uris: [redirect_uri],
        token_endpoint_auth_method: method,
      })
    ).json();
    const p = new URLSearchParams({
      client_id,
      redirect_uri,
      response_type: 'code',
      code_challenge_method: 'S256',
      code_challenge: await digest(verifier),
    });
    const response = await f.send('/oauth/authorize?' + p);
    const id = response.headers.get('location')!.split('/').pop()!;
    const answer = await (await f.decide(id, 'approve', 'connect')).json();
    const code = new URL(answer.redirect).searchParams.get('code')!;
    const body = new URLSearchParams({
      client_id,
      code,
      redirect_uri,
      code_verifier: verifier,
      grant_type: 'authorization_code',
    });
    assert.equal((await f.send('/oauth/token', { method: 'POST', body })).status, 400);
    const headers = new Headers();
    if (method === 'client_secret_post') body.set('client_secret', client_secret);
    else {
      body.delete('client_id');
      headers.set('Authorization', 'Basic ' + btoa(client_id + ':' + client_secret));
    }
    assert.equal((await f.send('/oauth/token', { method: 'POST', headers, body })).status, 200);
  }
});

test('an approved code survives a slow token exchange, then expires', async (t) => {
  const f = fixture();
  t.after(f.close);
  assert.equal((await f.link()).status, 200);
  const a = await authorization(f);
  const late = await authorization(f);
  const body = await a.exchange();
  const lateBody = await late.exchange();
  const start = Date.now();
  t.mock.timers.enable({ apis: ['Date'], now: start + 2 * 60000 });
  // OpenAI's connector relay redeemed a code about 70 seconds after approval.
  assert.equal((await a.token(body)).status, 200);
  t.mock.timers.setTime(start + CODE_LIFETIME + 1000);
  assert.equal((await late.token(lateBody)).status, 400);
});

test(
  'the mobile row decoder and write SQL apply approved creates, edits and deletes to a migrated phone',
  { skip: !existsSync(new URL('../../../../mobile/lib/db/migrations', import.meta.url)) },
  async (t) => {
    const f = fixture();
    t.after(f.close);
    const { call } = await connected(f);
    await withPhone(async ({ db, codec }) => {
      const table = 'transactions',
        id = 'test-row';
      const columns = new Set(
        db
          .prepare('PRAGMA table_info(transactions)')
          .all()
          .map((c) => c.name),
      );
      let rev;
      for (const [op, values, expected] of [
        [
          'create',
          { type: 'expense', currency: 'MYR', account_id: 'cash', date: '2026-12-16', amount: 12 },
          12,
        ],
        ['update', { amount: 14 }, 14],
        ['delete', {}, 0],
        ['restore', {}, 14],
      ]) {
        const request = await call('write_changes', {
          changes: [{ op, values, table, id, rev }],
        });
        assert.equal(
          (await call('confirm_changes', { id: request.id, decision: 'approve' })).status,
          'applied',
        );
        const stored = f.cloud
          .prepare('SELECT data,rev FROM sync_rows WHERE table_name=? AND row_id=?')
          .get(table, id)!;
        assert.notEqual(stored.rev, rev);
        const row = codec.decodeRow(table, stored.data, columns);
        const [sql, args] = codec.buildWrite(table, row, !!rev);
        db.prepare(sql).run(...args);
        const result = db
          .prepare(
            'SELECT coalesce(sum(amount),0) amount FROM transactions WHERE deleted_at IS NULL',
          )
          .get();
        assert.equal(result.amount, expected);
        rev = stored.rev;
      }
    });
  },
);

test('the MCP origin isolates discovery and transport from sign-in, session and approval routes', async (t) => {
  const f = fixture();
  t.after(f.close);
  // Without the website's binding, its pages are simply not found here.
  for (const path of [
    '/',
    '/connect/' + 'a'.repeat(64),
    '/api/auth/ok',
    '/v1/account',
    '/v1/mcp',
    '/v1/sync/credentials',
  ]) {
    assert.equal((await worker.fetch(new Request(origin + path), f.env)).status, 404);
  }
  // With it, every path that is not MCP or OAuth goes to the website as it
  // came (whose /api is its own relay, not this Worker's sign-in or API).
  const seen: string[] = [];
  const web = {
    fetch: async (request: Request) => {
      seen.push(new URL(request.url).href);
      return new Response('page');
    },
  } as unknown as Fetcher;
  const withWeb = { ...f.env, WEB: web };
  for (const path of ['/', '/connect/' + 'a'.repeat(64), '/api/session', '/v1/account']) {
    const response = await worker.fetch(new Request(origin + path), withWeb);
    assert.equal(await response.text(), 'page');
  }
  assert.deepEqual(seen, [
    origin + '/',
    origin + '/connect/' + 'a'.repeat(64),
    origin + '/api/session',
    origin + '/v1/account',
  ]);
  const discovery = await worker.fetch(
    new Request(origin + '/.well-known/oauth-authorization-server'),
    withWeb,
  );
  assert.equal((await discovery.json()).issuer, origin);
  assert.equal(seen.length, 4);
  for (const path of ['/mcp', '/oauth/register', '/.well-known/oauth-authorization-server']) {
    assert.equal(
      (await worker.fetch(new Request(f.env.BETTER_AUTH_URL + path), f.env)).status,
      404,
    );
  }
  const metadata = await (await f.send('/.well-known/oauth-authorization-server')).json();
  assert.equal(metadata.issuer, origin);
  assert.equal(metadata.token_endpoint, origin + '/oauth/token');
});

test('user-selected read-only access limits discovery, calls and refresh', async (t) => {
  const f = fixture();
  t.after(f.close);
  await f.link();
  const a = await authorization(f);
  const exchange = await a.exchange(true);
  const tokens = await (await a.token({ ...exchange, scope: 'data:read data:write' })).json();
  assert.equal(tokens.scope, 'data:read');
  const refresh = { grant_type: 'refresh_token', refresh_token: tokens.refresh_token };
  assert.equal((await a.token({ ...refresh, scope: 'data:read data:write' })).status, 400);
  const rotated = await (await a.token(refresh)).json();
  assert.equal(rotated.scope, 'data:read');
  const rpc = (method: string, params = {}) =>
    f.post('/mcp', { jsonrpc: '2.0', id: 1, method, params }, rotated.access_token);
  const { result } = await (await rpc('tools/list')).json();
  assert.equal(result.tools.length, 14);
  assert.ok(result.tools.every((tool: any) => tool.annotations.readOnlyHint));
  // A read-only connection can still ask how the app works.
  const help = await (
    await rpc('tools/call', { name: 'app_help', arguments: { question: 'set a budget' } })
  ).json();
  assert.equal(help.result.isError, false);
  assert.equal(help.result.structuredContent.results[0].id, 'budgets');
  const denied = await rpc('tools/call', {
    name: 'write_changes',
    arguments: { changes: [edit] },
  });
  assert.equal(denied.status, 403);
  assert.match(denied.headers.get('www-authenticate')!, /insufficient_scope/);
  assert.equal(f.auth.prepare('SELECT count(*) AS n FROM mcp_reviews').get()?.n, 0);
  const b = await authorization(f);
  b.params.set('scope', 'data:read');
  const id = (await b.authorize()).headers.get('location')!.split('/').pop()!;
  assert.equal((await (await f.decide(id, 'view', 'connect')).json()).mode, 'read');
  const decline = new URL((await (await f.decide(id, 'decline', 'connect')).json()).redirect);
  assert.equal(decline.searchParams.get('iss'), origin);
  assert.equal(decline.searchParams.get('error'), 'access_denied');
  assert.equal(decline.searchParams.get('state'), 'test-state');
});

test('client metadata requires an allowed issuer, matching identity and exact callback', async (t) => {
  const f = fixture();
  t.after(f.close);
  const a = await authorization(f);
  const id = 'https://chatgpt.com/oauth/client.json';
  const doc = {
    client_id: id,
    client_name: 'ChatGPT',
    redirect_uris: [redirect_uri],
    token_endpoint_auth_methods_supported: ['none'],
  };
  let calls = 0;
  let moved = false;
  globalThis.fetch = async (url, init) => {
    calls++;
    assert.equal(String(url), id);
    // Workers reject redirect: 'error' unless a compatibility flag is set.
    assert.equal(init?.redirect, 'manual');
    if (moved) return new Response(null, { status: 302, headers: { Location: id } });
    return Response.json(doc);
  };
  a.params.set('client_id', 'https://other.example/client.json');
  assert.equal((await a.authorize()).status, 400);
  assert.equal(calls, 0);
  a.params.set('client_id', id);
  assert.equal((await a.authorize()).status, 302);
  moved = true;
  assert.equal((await a.authorize()).status, 400);
  moved = false;
  doc.client_id = 'https://chatgpt.com/other';
  assert.equal((await a.authorize()).status, 400);
  doc.client_id = id;
  a.params.set('redirect_uri', redirect_uri + '/other');
  assert.equal((await a.authorize()).status, 400);
  assert.equal(calls, 4);
});

test('a client listing a portless loopback callback signs in on any port, like Claude Code', async (t) => {
  const f = fixture();
  t.after(f.close);
  assert.equal((await f.link()).status, 200);
  const a = await authorization(f);
  const id = 'https://claude.ai/oauth/claude-code-client-metadata';
  const cloud = globalThis.fetch;
  globalThis.fetch = async () =>
    Response.json({
      client_id: id,
      client_name: 'Claude Code',
      redirect_uris: ['http://localhost/callback', 'http://127.0.0.1'],
      token_endpoint_auth_method: 'none',
    });
  a.params.set('client_id', id);
  const authorize = async (callback: string) => {
    a.params.set('redirect_uri', callback);
    return a.authorize();
  };
  for (const ok of [
    'http://localhost:54123/callback',
    'http://127.0.0.1:8080/',
    'http://localhost:80/callback',
  ])
    assert.equal((await authorize(ok)).status, 302, ok);
  for (const bad of [
    'http://localhost:54123/other',
    'https://localhost:54123/callback',
    'http://[::1]:54123/callback',
    'http://localhost.evil.example:54123/callback',
  ])
    assert.equal((await authorize(bad)).status, 400, bad);

  // The code goes to the exact port asked for, and only that port redeems it.
  const callback = 'http://localhost:54123/callback';
  const grant = (await authorize(callback)).headers.get('location')!.split('/').pop()!;
  globalThis.fetch = cloud;
  const approved = await f.post('/v1/mcp', {
    id: grant,
    action: 'approve',
    kind: 'connect',
    account: 'lee',
    mode: 'read',
  });
  const sent = new URL((await approved.json()).redirect);
  assert.equal(sent.origin + sent.pathname, callback);
  const token = (redirect_uri: string) =>
    f.send('/oauth/token', {
      method: 'POST',
      body: new URLSearchParams({
        client_id: id,
        resource,
        grant_type: 'authorization_code',
        code: sent.searchParams.get('code')!,
        code_verifier: verifier,
        redirect_uri,
      }),
    });
  assert.equal((await token('http://localhost:60000/callback')).status, 400);
  assert.equal((await token(callback)).status, 200);

  // Clients registered through /oauth/register get the same loopback rule.
  const { client_id } = await (
    await f.post('/oauth/register', { redirect_uris: ['http://127.0.0.1/callback'] })
  ).json();
  a.params.set('client_id', client_id);
  assert.equal((await authorize('http://127.0.0.1:4000/callback')).status, 302);
  assert.equal((await authorize('http://localhost:4000/callback')).status, 400);
});

test('2026 discovery, header checks and form confirmation binds the exact arguments to a single use', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { tokens, call } = await connected(f);
  const version = '2026-07-28';
  const send = (method: string, params: Record<string, unknown> = {}, headers = {}) =>
    f.send('/mcp', {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + tokens.access_token,
        'Content-Type': 'application/json',
        'Mcp-Method': method,
        'Mcp-Protocol-Version': version,
        'Mcp-Name': String(params.name ?? ''),
        ...headers,
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 'req',
        method,
        params: {
          _meta: {
            'io.modelcontextprotocol/protocolVersion': version,
            'io.modelcontextprotocol/clientCapabilities': { elicitation: { form: {} } },
          },
          ...params,
        },
      }),
    });
  const discover = (await (await send('server/discover')).json()).result;
  assert.equal(discover.resultType, 'complete');
  assert.ok(discover.supportedVersions.includes(version));
  assert.equal(discover.cacheScope, 'private');
  assert.equal(discover.ttlMs, 0);
  const list = (await (await send('tools/list')).json()).result;
  assert.equal(list.tools[0]._meta['openai/profile'], true);
  assert.equal(list.tools[0].outputSchema.type, 'object');
  const profile = await send('tools/call', { name: 'get_profile' });
  assert.deepEqual((await profile.json()).result.structuredContent, { id: 'lee', name: 'lee' });
  const mismatch = await send('tools/call', { name: 'get_profile' }, { 'Mcp-Name': 'read_rows' });
  assert.equal(mismatch.status, 400);
  assert.equal((await mismatch.json()).error.code, -32020);
  const unsupported = await send('server/discover', {}, { 'Mcp-Protocol-Version': '2099-01-01' });
  assert.equal((await unsupported.json()).error.code, -32022);
  assert.equal((await send('prompts/list')).status, 404);
  // The upload box (MCP Apps) is the one resource, read with its URI in Mcp-Name.
  const uri = 'ui://money2time/receipt-upload.html';
  const resources = (await (await send('resources/list')).json()).result.resources;
  assert.deepEqual(
    resources.map((r: any) => [r.uri, r.mimeType]),
    [[uri, 'text/html;profile=mcp-app']],
  );
  const box = await send('resources/read', { uri }, { 'Mcp-Name': uri });
  const [contents] = (await box.json()).result.contents;
  assert.match(contents.text, /^<!doctype html>/);
  assert.deepEqual(contents._meta.ui.csp.connectDomains, [origin]);
  const wrong = await send('resources/read', { uri }, { 'Mcp-Name': 'ui://other' });
  assert.equal((await wrong.json()).error.code, -32020);
  const params = { name: 'write_changes', arguments: { changes: [edit] } };
  const pending = (await (await send('tools/call', params)).json()).result;
  assert.equal(pending.resultType, 'input_required');
  const review = pending.inputRequests.review.params;
  assert.equal(review.mode, 'form');
  assert.match(review.message, /Lunch with Sam/);
  assert.equal(review.requestedSchema.properties.approve.default, false);
  await assert.rejects(
    call('confirm_changes', { id: pending.requestState, decision: 'approve' }),
    /unavailable/,
  );
  const retry = async (extra = {}) =>
    (
      await (
        await send('tools/call', {
          ...params,
          requestState: pending.requestState,
          inputResponses: { review: { action: 'accept', content: { approve: true } } },
          ...extra,
        })
      ).json()
    ).result;
  const denied = (await (await send('tools/call', params)).json()).result;
  assert.equal(
    (
      await retry({
        requestState: denied.requestState,
        inputResponses: { review: { action: 'decline' } },
      })
    ).structuredContent.status,
    'declined',
  );
  assert.equal(
    (await retry({ requestState: denied.requestState })).structuredContent.status,
    'declined',
  );
  assert.equal((await retry({ requestState: 'invalid' })).isError, true);
  assert.equal((await retry({ arguments: { changes: [] } })).isError, true);
  assert.equal((await call('read_rows', { table: 'transactions' })).rows[0].data.amount, 12);
  const reordered = {
    values: { note: edit.values.note, amount: 14 },
    rev: edit.rev,
    id: edit.id,
    op: edit.op,
    table: edit.table,
  };
  assert.equal(
    (await retry({ arguments: { changes: [reordered] } })).structuredContent.status,
    'applied',
  );
  assert.equal((await retry()).structuredContent.status, 'applied');
  assert.equal((await call('read_rows', { table: 'transactions' })).rows[0].data.amount, 14);
  assert.deepEqual(f.notices, ['lee:personal']);
});

test(
  'approved personal rows fit every synced phone table',
  { skip: !existsSync(new URL('../../../../mobile/lib/db/migrations', import.meta.url)) },
  async (t) => {
    const f = fixture();
    t.after(f.close);
    const { call } = await connected(f);
    const values: Record<string, object> = {
      settings: { theme_mode: 'dark' },
      ledgers: { name: 'Trips' },
      account_groups: { name: 'Group' },
      // Of the one type that can hold investments, so every table has a parent.
      accounts: { name: 'Wallet', currency: 'MYR', type: 'investment' },
      categories: { name: 'Meals', type: 'expense', icon: 'meal' },
      monthly_wage_settings: {
        month: '2026-12',
        wage_type: 'hourly',
        wage_amount: 10,
        hours_worked_per_week: 40,
        workdays_per_week: 5,
        commute_minutes_per_workday: 0,
        base_hourly_rate: 10,
        true_hourly_rate: 10,
      },
      exchange_rates: {
        base_currency: 'USD',
        quote_currency: 'MYR',
        rate: 4,
        as_of_date: '2026-12-01',
      },
      recurring_rules: {
        name: 'Lunch',
        category_id: 'categories',
        type: 'expense',
        amount: 4,
        currency: 'MYR',
        account_id: 'accounts',
        recurrence_pattern: 'weekly',
        next_run_date: '2026-12-18',
      },
      transactions: {
        amount: 4,
        currency: 'MYR',
        date: '2026-12-16',
        account_id: 'accounts',
        category_id: 'categories',
        type: 'expense',
      },
      transaction_splits: { transaction_id: 'transactions', amount: 4, is_self: 1 },
      albums: { name: 'Trip' },
      album_transactions: { transaction_id: 'transactions', album_id: 'albums' },
      items: { name: 'Bag', icon_id: 'camera-bag', purchase_date: '2026-12-16', currency: 'MYR' },
      budget_templates: { name: 'Plan' },
      budget_template_categories: { template_id: 'budget_templates', category_id: 'categories' },
      monthly_budgets: { month: '2026-12', template_id: 'budget_templates' },
      monthly_budget_categories: { budget_id: 'monthly_budgets', category_id: 'categories' },
      receipt_splits: { transaction_id: 'transactions', currency: 'MYR' },
      receipt_split_items: { receipt_split_id: 'receipt_splits', name: 'Coffee', line_total: 4 },
      receipt_split_item_shares: {
        receipt_split_id: 'receipt_splits',
        item_id: 'receipt_split_items',
        person_name: 'Lee',
        is_self: 1,
      },
      ledger_profiles: { user_id: 'lee', ledger_id: 'ledgers', name: 'Lee' },
      tax_profiles: { ledger_id: 'default', country: 'MY', year: 2026, name: 'My taxes' },
      tax_claims: {
        profile_id: 'tax_profiles',
        transaction_id: 'transactions',
        relief_key: 'example',
        amount: 4,
      },
      investment_holdings: {
        ledger_id: 'default',
        account_id: 'accounts',
        kind: 'stock',
        name: 'Apple',
        unit: 'share',
        currency: 'USD',
      },
      investment_entries: {
        holding_id: 'investment_holdings',
        type: 'buy',
        date: '2026-12-16',
        quantity: 2,
        price: 100,
        cash_amount: -800,
      },
    };
    // The group_ tables are kept in the groups, not in the user's own copy.
    const tables = (await call('describe_data')).tables.filter(
      (table: string) => !table.startsWith('group_'),
    );
    assert.deepEqual(Object.keys(values), tables);
    const changes = tables.map((table: string) => ({
      table,
      values: values[table],
      ...(table === 'settings'
        ? { op: 'update', id: 'primary', rev: 'old' }
        : { op: 'create', id: table }),
    }));
    for (const batch of [changes.slice(0, 12), changes.slice(12)]) {
      const { id } = await call('write_changes', { changes: batch });
      assert.equal(
        (await call('confirm_changes', { id: id, decision: 'approve' })).status,
        'applied',
      );
    }
    await withPhone(async ({ db, codec }) => {
      for (const { table, id } of changes) {
        const { rows } = await call('read_rows', { table, where: { id } });
        assert.equal(rows.length, 1, table);
        const columns = new Set(
          db
            .prepare('PRAGMA table_info(' + table + ')')
            .all()
            .map((c) => c.name),
        );
        const row = codec.decodeRow(table, JSON.stringify(rows[0].data), columns);
        if (table === 'settings')
          db.exec(
            "INSERT OR IGNORE INTO settings(id,created_at,updated_at) VALUES ('primary','now','now')",
          );
        const [sql, args] = codec.buildWrite(table, row, table === 'settings');
        db.prepare(sql).run(...args);
        const stored = db.prepare('SELECT * FROM ' + table + ' WHERE id=?').get(id);
        for (const [key, value] of Object.entries(values[table]))
          assert.equal(stored[key], value, table + '.' + key);
      }
    });
    // Exercise every advertised mutation with the revision from a fresh
    // read. Remove dependants first and restore parents first, as an agent
    // would have to do across the 20-row boundary.
    const edits: Record<string, object> = {
      settings: { theme_mode: 'light' },
      ledgers: { name: 'Summer' },
      account_groups: { name: 'Cards' },
      accounts: { starting_balance: 25 },
      categories: { name: 'Food' },
      monthly_wage_settings: { commute_minutes_per_workday: 30 },
      exchange_rates: { rate: 4.2 },
      recurring_rules: { is_active: 0 },
      transactions: { note: 'Lunch meeting' },
      transaction_splits: { sort_order: 1 },
      albums: { is_active: 1 },
      album_transactions: { sort_order: 2 },
      items: { purchase_price: 80 },
      budget_templates: { total_amount: 500 },
      budget_template_categories: { amount: 200 },
      monthly_budgets: { total_amount: 450 },
      monthly_budget_categories: { amount: 150 },
      receipt_splits: { merchant: 'Cafe' },
      receipt_split_items: { name: 'Latte' },
      receipt_split_item_shares: { weight: 2 },
      ledger_profiles: { name: 'Me' },
      tax_profiles: { name: 'Tax return' },
      tax_claims: { note: 'Lunch receipt' },
      investment_holdings: { symbol: 'AAPL' },
      investment_entries: { price: 110 },
    };
    for (const op of ['update', 'delete', 'restore']) {
      const requests = [];
      for (const { table, id } of changes) {
        const { operations } = await call('describe_data', { table });
        if (!operations.includes(op)) continue;
        const { rows } = await call('read_rows', { table, where: { id }, includeDeleted: true });
        assert.equal(rows.length, 1, table);
        requests.push({
          table,
          id,
          op,
          rev: rows[0].rev,
          values: op === 'update' ? edits[table] : undefined,
        });
      }
      assert.equal(requests.length, op === 'update' ? 25 : op === 'delete' ? 24 : 23);
      if (op === 'delete') requests.reverse();
      for (const batch of [requests.slice(0, 20), requests.slice(20)]) {
        const { id } = await call('write_changes', { changes: batch });
        assert.equal(
          (await call('confirm_changes', { id, decision: 'approve' })).status,
          'applied',
          op,
        );
        for (const { table, id, rev } of batch) {
          const { rows } = await call('read_rows', { table, where: { id } });
          if (op === 'delete') assert.equal(rows.length, 0, table);
          else {
            assert.notEqual(rows[0].rev, rev);
            for (const [key, expected] of Object.entries(edits[table]))
              assert.equal(rows[0].data[key], expected, table + '.' + key);
          }
        }
      }
    }
  },
);

test('only the account owner can opt into Full allow and read-only is a permanent ceiling', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call, id, rpc, tokens, token } = await connected(f);
  const setMode = (mode: string, account = 'lee', bearer = 'session-' + account) =>
    f.post('/v1/mcp', { kind: 'connections', action: 'set_mode', account, id, mode }, bearer);
  const proposal = await call('write_changes', { changes: [edit] });
  assert.equal((await setMode('full', 'lee', tokens.access_token)).status, 401);
  assert.equal((await setMode('full', 'sam')).status, 403);
  assert.equal((await setMode('other')).status, 400);
  assert.equal((await setMode('full')).status, 200);
  assert.equal((await call('change_status', { id: proposal.id })).status, 'expired_or_unknown');
  assert.equal((await (await rpc('tools/list')).json()).result.tools.length, 17);
  assert.deepEqual(f.notices, []);
  await assert.rejects(
    call('write_changes', {
      changes: [{ table: 'albums', op: 'create', values: { name: 'Beach' } }],
    }),
    /stable unique id/,
  );
  assert.equal((await call('write_changes', { changes: [edit] })).status, 'applied');
  await assert.rejects(call('write_changes', { changes: [edit] }), /Stale/);
  assert.deepEqual(f.notices, ['lee:personal']);
  assert.equal((await setMode('confirm')).status, 200);
  const row = (await call('read_rows', { table: 'transactions' })).rows[0];
  const next = await call('write_changes', {
    changes: [{ ...edit, rev: row.rev, values: { amount: 11 } }],
  });
  assert.equal(next.status, 'pending');
  assert.equal((await setMode('read')).status, 200);
  assert.equal((await setMode('full')).status, 409);
  const confirm = await rpc('tools/call', {
    name: 'confirm_changes',
    arguments: { id: next.id, decision: 'approve' },
  });
  assert.equal(confirm.status, 403);
  const rotated = await (
    await token({ grant_type: 'refresh_token', refresh_token: tokens.refresh_token })
  ).json();
  assert.equal(rotated.scope, 'data:read');
  assert.deepEqual(f.notices, ['lee:personal']);
});

test('a recurring expense needs a schedule and a category that can actually post', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const propose = (values: object) =>
    call('write_changes', { changes: [{ table: 'recurring_rules', op: 'create', values }] });
  const rule = {
    name: 'Rent',
    amount: 1200,
    currency: 'MYR',
    type: 'expense',
    account_id: 'cash',
    recurrence_pattern: 'monthly',
    next_run_date: '2027-01-01',
  };
  await assert.rejects(propose(rule), /category_id/);
  await assert.rejects(propose({ ...rule, recurrence_pattern: 'none' }), /recurrence_pattern/);
  await assert.rejects(propose({ ...rule, is_active: 2 }), /is_active/);
  await assert.rejects(
    propose({ ...rule, category_id: 'rent', end_date: '2026-12-01' }),
    /end_date/,
  );
  // 1 January 2027 is a Friday.
  const weekly = { ...rule, category_id: 'rent', recurrence_pattern: 'weekly' };
  await assert.rejects(propose({ ...weekly, recurrence_weekdays: '1,2' }), /recurrence_weekdays/);
  await assert.rejects(propose({ ...weekly, recurrence_weekdays: '5' }), /recurrence_weekdays/);
  await assert.rejects(
    propose({ ...rule, category_id: 'rent', recurrence_weekdays: '1,5' }),
    /recurrence_weekdays/,
  );
  assert.deepEqual(f.notices, []);
});

test('budget keys and inclusive date ranges must represent real days and periods', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  for (const where of [
    { fromDate: '2026-02-29' },
    { fromDate: '2026-12-02', toDate: '2026-12-01' },
  ])
    await assert.rejects(call('read_rows', { table: 'transactions', ...where }), /date/i);
  for (const [period, month] of [
    ['week', '2026-12'],
    ['month', '2026-13'],
    ['year', '2026-01'],
    ['week', '2026-02-30'],
  ]) {
    await assert.rejects(
      call('write_changes', {
        changes: [{ table: 'monthly_budgets', op: 'create', values: { month, period } }],
      }),
      /period/,
    );
  }
});

test('converted spending and transfers preserve balances, including a currency change during approval', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  f.seed('accounts', 'usd', { ledger_id: 'default', name: 'USD', type: 'debit', currency: 'USD' });
  const propose = (values: object) =>
    call('write_changes', {
      changes: [
        {
          table: 'transactions',
          id: 'fx',
          op: 'create',
          values: { date: '2026-12-16', amount: 10, ...values },
        },
      ],
    });
  const accept = (id: string) => call('confirm_changes', { id, decision: 'approve' });
  const foreign = { type: 'expense', currency: 'USD', account_id: 'cash' };
  await assert.rejects(propose(foreign), /account_amount|reporting_amount/);
  await assert.rejects(propose({ ...foreign, account_id: 'usd' }), /reporting_amount/);
  const transfer = {
    type: 'transfer',
    from_account_id: 'cash',
    to_account_id: 'usd',
    currency: 'MYR',
  };
  await assert.rejects(propose(transfer), /to_amount/);
  await assert.rejects(propose({ ...transfer, currency: 'USD' }), /from_account_id/);
  const pending = await propose({ ...transfer, to_amount: 2.25 });
  f.cloud.exec(
    "UPDATE sync_rows SET data=json_set(data,'$.currency','EUR'), rev='new' WHERE row_id='usd'",
  );
  assert.equal((await accept(pending.id)).status, 'conflict');
  assert.deepEqual(f.notices, []);
  const purchase = await propose({ ...foreign, account_amount: 43.25 });
  assert.equal(purchase.changes[0].after.reporting_currency, 'MYR');
  assert.equal(purchase.changes[0].after.reporting_amount, 43.25);
  assert.equal((await accept(purchase.id)).status, 'applied');
  const [row] = (await call('read_rows', { table: 'transactions', where: { id: 'fx' } })).rows;
  const update = (values: object) =>
    call('write_changes', {
      changes: [{ table: 'transactions', op: 'update', id: 'fx', rev: row.rev, values }],
    });
  await assert.rejects(update({ currency: 'EUR' }), /account_amount|reporting_amount/);
  const correction = await update({ amount: 12 });
  assert.equal(correction.changes[0].after.account_amount, 51.9);
  assert.equal(correction.changes[0].after.reporting_amount, 51.9);
  assert.equal((await accept(correction.id)).status, 'applied');
  assert.deepEqual(f.notices, ['lee:personal', 'lee:personal']);
});

test('a valid linked session works with both date formats and expires immediately', async (t) => {
  const f = fixture();
  t.after(f.close);
  f.auth
    .prepare("UPDATE session SET expiresAt=? WHERE userId='lee'")
    .run(Date.now() + 365 * 86400000);
  const { rpc } = await connected(f);
  assert.equal((await rpc('tools/list')).status, 200);
  f.auth.prepare("UPDATE session SET expiresAt=? WHERE userId='lee'").run(Date.now() - 1);
  assert.equal((await rpc('tools/list')).status, 403);
  f.auth
    .prepare("UPDATE session SET expiresAt=? WHERE userId='lee'")
    .run(new Date(Date.now() + 60000).toISOString());
  assert.equal((await rpc('tools/list')).status, 200);
  f.cloud.exec(
    "UPDATE sync_rows SET data=json_set(data,'$.deleted_at','2026-01-01') WHERE table_name='settings'",
  );
  assert.equal((await rpc('tools/list')).status, 403);
});

test('a proposal cannot mix records from different ledgers via join tables or use another receipt’s item', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  f.seed('ledgers', 'trip', { name: 'Holiday' });
  f.seed('albums', 'tour', { ledger_id: 'trip' });
  f.seed('categories', 'taxi', { ledger_id: 'trip', type: 'expense' });
  f.seed('monthly_budgets', 'budget', { ledger_id: 'default' });
  f.seed('receipt_splits', 'one', { transaction_id: 'lunch' });
  f.seed('receipt_splits', 'two', { transaction_id: 'another' });
  f.seed('receipt_split_items', 'food', { receipt_split_id: 'two' });
  for (const [table, values] of [
    ['album_transactions', { album_id: 'tour', transaction_id: 'lunch' }],
    ['monthly_budget_categories', { budget_id: 'budget', category_id: 'taxi', amount: 50 }],
    ['receipt_split_item_shares', { receipt_split_id: 'one', item_id: 'food', person_name: 'Kim' }],
  ]) {
    const { id } = await call('write_changes', {
      changes: [{ table, op: 'create', values }, edit],
    });
    assert.equal((await call('confirm_changes', { id, decision: 'approve' })).status, 'conflict');
    assert.equal((await call('read_rows', { table: 'transactions' })).rows[0].data.amount, 12);
  }
  assert.deepEqual(f.notices, []);
});

test('account currency changes and group renames cannot leave existing balances or labels behind', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const apply = async (...changes: object[]) => {
    const { id } = await call('write_changes', { changes });
    return (await call('confirm_changes', { id, decision: 'approve' })).status;
  };
  const account = {
    table: 'accounts',
    op: 'update',
    id: 'cash',
    rev: 'old',
    values: { currency: 'USD' },
  };
  assert.equal(await apply(account), 'conflict');
  assert.equal(await apply(account, { ...edit, values: { account_amount: 3 } }), 'applied');
  f.seed('account_groups', 'cards', { name: 'Cards', ledger_id: 'default' });
  f.seed('accounts', 'card', {
    name: 'Debit card',
    account_group: 'Cards',
    ledger_id: 'default',
    type: 'debit',
    currency: 'MYR',
  });
  const rename = {
    table: 'account_groups',
    id: 'cards',
    rev: 'old',
    op: 'update',
    values: { name: 'Wallet' },
  };
  assert.equal(await apply(rename), 'conflict');
  assert.equal(
    await apply(rename, { ...account, id: 'card', values: { account_group: 'Wallet' } }),
    'applied',
  );
  assert.deepEqual(f.notices, ['lee:personal', 'lee:personal']);
});

test('changing the exchange rate and correcting the amount use the saved rate before rounding', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const values = { currency: 'USD', fx_rate: 4.0129, amount: 10 };
  const { id } = await call('write_changes', { changes: [{ ...edit, values }] });
  assert.equal((await call('confirm_changes', { id, decision: 'approve' })).status, 'applied');
  const {
    rows: [row],
  } = await call('read_rows', { table: 'transactions' });
  assert.equal(row.data.account_amount, 40.13);
  const corrected = await call('write_changes', {
    changes: [{ ...edit, rev: row.rev, values: { amount: 100 } }],
  });
  assert.equal(corrected.changes[0].after.account_amount, 401.29);
  assert.equal(corrected.changes[0].after.reporting_amount, 401.29);
});

test('question tools answer from the whole history in one call, as the app counts it', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call, rpc } = await connected(f);
  const listed = (await (await rpc('tools/list')).json()).result.tools.map(
    (tool: { name: string }) => tool.name,
  );
  // Every tool carries its title in the annotations, as the directories check.
  const all = (await (await rpc('tools/list')).json()).result.tools;
  for (const tool of all) {
    assert.equal(typeof tool.annotations.title, 'string', tool.name);
    assert.equal(tool.annotations.title, tool.title);
    for (const hint of ['readOnlyHint', 'destructiveHint', 'openWorldHint'])
      assert.equal(typeof tool.annotations[hint], 'boolean', tool.name + ' ' + hint);
  }
  for (const name of [
    'account_balances',
    'balance_history',
    'summarize_transactions',
    'find_transactions',
    'split_balances',
    'budget_status',
    'list_recurring',
  ])
    assert.ok(listed.includes(name), name);
  const account = (id: string, data: object) =>
    f.seed('accounts', id, { ledger_id: 'default', currency: 'MYR', ...data });
  account('card', { type: 'credit', name: 'Card', credit_due_day: 10 });
  account('usd', { type: 'debit', currency: 'USD', name: 'USD', starting_balance: 100 });
  account('epf', { type: 'debit', name: 'EPF', include_in_totals: 0, starting_balance: 50 });
  account('gone', { type: 'debit', name: 'Gone', deleted_at: '2026-01-01' });
  f.seed('categories', 'food', { ledger_id: 'default', name: 'Food', type: 'expense' });
  f.seed('categories', 'coffee', {
    ledger_id: 'default',
    name: 'Coffee',
    type: 'expense',
    parent_id: 'food',
  });
  const tx = (id: string, data: object) =>
    f.seed('transactions', id, { ledger_id: 'default', currency: 'MYR', ...data });
  tx('salary', { type: 'income', account_id: 'cash', amount: 1000, date: '2026-10-01' });
  tx('shoes', { type: 'expense', account_id: 'card', amount: 200, date: '2026-10-15T13:30' });
  tx('pay-card', {
    type: 'transfer',
    from_account_id: 'cash',
    to_account_id: 'card',
    amount: 150,
    date: '2026-11-03',
  });
  tx('to-usd', {
    type: 'transfer',
    from_account_id: 'cash',
    to_account_id: 'usd',
    amount: 45,
    to_amount: 10,
    date: '2026-11-04',
  });
  tx('usd-snack', {
    type: 'expense',
    account_id: 'usd',
    category_id: 'coffee',
    note: 'Snack',
    amount: 9,
    account_amount: 2,
    date: '2026-12-01',
  });
  tx('recount', { type: 'balance_adjustment', account_id: 'cash', amount: -5, date: '2026-12-02' });
  // A transfer marked as spending, like a loan repayment that counts.
  tx('repay', {
    type: 'transfer',
    from_account_id: 'cash',
    to_account_id: 'card',
    amount: 30,
    counts_as_expense: 1,
    date: '2026-12-05',
  });
  tx('legacy', { type: 'transfer', account_id: 'cash', amount: 999, date: '2026-12-03' });
  tx('removed', {
    type: 'expense',
    account_id: 'cash',
    amount: 500,
    date: '2026-11-20',
    deleted_at: '2026-11-21',
  });
  tx('orphan', { type: 'expense', account_id: 'gone', amount: 70, date: '2026-11-20' });
  tx('later', { type: 'income', account_id: 'cash', amount: 1, date: '2027-01-02' });

  // Month ends, with net worth converted at the latest rate the entries imply
  // (45 MYR for 10 USD, 9 MYR for 2 USD) when there is no manual or live one.
  const history = await call('balance_history', { toMonth: '2026-12' });
  assert.deepEqual(history.months, ['2026-10', '2026-11', '2026-12']);
  assert.deepEqual(history.month_ends, ['2026-10-31', '2026-11-30', '2026-12-31']);
  const balances = Object.fromEntries(
    history.accounts.map((a: { id: string; balances: number[] }) => [a.id, a.balances]),
  );
  // Cash: +1000, then -150 -45, then the fixture's lunch -12, the -5 recount and -30.
  assert.deepEqual(balances, {
    cash: [1000, 805, 758],
    card: [200, 50, 20],
    usd: [100, 110, 108],
    epf: [50, 50, 50],
  });
  assert.deepEqual(history.net_worth, [1250, 1250, 1224]);
  assert.deepEqual(history.liabilities, [200, 50, 20]);
  assert.equal(history.rates.USD.source, 'transactions');
  assert.equal(history.rates.USD.rate, 4.5);
  const december = await call('balance_history', { fromMonth: '2026-12', toMonth: '2026-12' });
  assert.deepEqual(december.accounts.find((a: { id: string }) => a.id === 'cash').balances, [758]);

  const now = await call('account_balances');
  assert.equal(now.net_worth, 759 + 486 - 20);
  assert.deepEqual(
    now.accounts.map((a: { id: string; balance: number }) => [a.id, a.balance]),
    [
      ['card', 20],
      ['cash', 759],
      ['epf', 50],
      ['usd', 108],
    ],
  );
  assert.equal(now.accounts[0].due_day, 10);
  assert.equal(now.accounts[3].balance_MYR, 486);

  // Spending: expenses (also one whose account was deleted) and the transfer
  // marked as spending; transfers, adjustments and deleted rows stay out.
  const spent = await call('summarize_transactions', {
    fromDate: '2026-10-01',
    toDate: '2026-12-31',
    groupBy: 'month',
    top: 1,
  });
  assert.equal(spent.total, 200 + 70 + 9 + 12 + 30);
  assert.deepEqual(
    spent.groups.map((g: { month: string; total: number }) => [g.month, g.total]),
    [
      ['2026-10', 200],
      ['2026-11', 70],
      ['2026-12', 51],
    ],
  );
  assert.equal(spent.largest[0].id, 'shoes');
  const food = await call('summarize_transactions', { category: 'food', groupBy: 'subcategory' });
  assert.deepEqual(food.groups, [{ subcategory: 'Coffee', total: 9, count: 1 }]);
  assert.equal((await call('summarize_transactions', { kind: 'income' })).total, 1001);

  const found = await call('find_transactions', { search: 'LUNCH|snack', sort: 'largest' });
  assert.deepEqual(
    found.transactions.map((t: { id: string }) => t.id),
    ['lunch', 'usd-snack'],
  );
  assert.equal(found.transactions[1].category, 'Coffee');
  assert.equal(found.transactions[1].account, 'USD');
  const onCard = await call('find_transactions', { account: 'Card', limit: 2 });
  assert.equal(onCard.matched, 3);
  assert.equal(onCard.next_offset, 2);
  for (const [name, args, message] of [
    ['find_transactions', { category: 'Groceries' }, /Unknown category "Groceries". Known: /],
    ['summarize_transactions', { fromDate: '2026-12-32' }, /YYYY-MM-DD/],
    ['summarize_transactions', { groupBy: ['month', 'category', 'day'] }, /groupBy/],
    ['balance_history', { fromMonth: '2026-13' }, /YYYY-MM/],
    ['balance_history', { fromMonth: '1990-01', toMonth: '2026-12' }, /360 months/],
    ['read_rows', { table: 'transactions', fields: ['secret'] }, /Fields of transactions: id, /],
  ] as const) {
    const res = await (await rpc('tools/call', { name, arguments: args })).json();
    assert.equal(res.result.isError, true, name);
    assert.match(res.result.content[0].text, message);
  }

  // Split bills: Sam owes their share of the shoes; Kim paid lunch.
  f.seed('transaction_splits', 's1', { transaction_id: 'shoes', person_name: 'Sam', amount: 80 });
  f.seed('transaction_splits', 's2', { transaction_id: 'shoes', is_self: 1, amount: 120 });
  f.seed('transaction_splits', 's3', {
    transaction_id: 'lunch',
    person_name: 'Kim',
    is_payer: 1,
    // As the app writes a bill a friend paid: their share, not a debt.
    amount: 0,
    share_amount: 6,
  });
  f.seed('transaction_splits', 's4', { transaction_id: 'lunch', is_self: 1, amount: 6 });
  const splits = await call('split_balances');
  assert.equal(splits.people[0].owes_you_items[0].split_id, 's1');
  assert.equal(splits.owed_to_you, 80);
  assert.equal(splits.you_owe, 6);
  assert.deepEqual(
    splits.people.map((p: { person: string; net: number }) => [p.person, p.net]),
    [
      ['Sam', 80],
      ['Kim', -6],
    ],
  );

  // A budget line on a parent category counts its subcategories; spending
  // with no line stays out of the total when the budget says so.
  f.seed('monthly_budgets', 'dec', {
    ledger_id: 'default',
    month: '2026-12',
    period: 'month',
    total_amount: 100,
    count_unbudgeted: 0,
  });
  f.seed('monthly_budget_categories', 'dec-food', {
    budget_id: 'dec',
    category_id: 'food',
    amount: 60,
  });
  const budget = await call('budget_status', { month: '2026-12' });
  assert.equal(budget.spent, 9);
  assert.equal(budget.unbudgeted, 12 + 30);
  assert.deepEqual(budget.lines, [
    { category: 'Food', budget: 60, spent: 9, remaining: 51, percent_used: 15 },
  ]);
  assert.equal((await call('budget_status', { month: '2026-11' })).budget, null);

  const rule = (id: string, data: object) =>
    f.seed('recurring_rules', id, {
      ledger_id: 'default',
      type: 'expense',
      currency: 'MYR',
      account_id: 'cash',
      category_id: 'coffee',
      recurrence_interval: 1,
      is_active: 1,
      ...data,
    });
  rule('beans', {
    name: 'Beans',
    amount: 120,
    recurrence_pattern: 'yearly',
    next_run_date: '2027-01-01',
  });
  rule('old', {
    name: 'Old',
    amount: 5,
    recurrence_pattern: 'weekly',
    next_run_date: '2025-01-01',
    is_active: 0,
  });
  const recurring = await call('list_recurring');
  assert.equal(recurring.monthly_spending, 10);
  assert.deepEqual(
    recurring.rules.map((r: { name: string; every: string; category: string }) => [
      r.name,
      r.every,
      r.category,
    ]),
    [['Beans', 'year', 'Coffee']],
  );
  assert.equal((await call('list_recurring', { includeInactive: true })).rules.length, 2);
  // Daily and weekly rules use the app's average month of 365.2425 / 12 days.
  f.seed('recurring_rules', 'parking', {
    ledger_id: 'default',
    type: 'expense',
    name: 'Parking',
    amount: 100,
    currency: 'MYR',
    account_id: 'cash',
    recurrence_pattern: 'daily',
    recurrence_interval: 1,
    is_active: 1,
  });
  const parking = (await call('list_recurring')).rules.find(
    (r: { id: string }) => r.id === 'parking',
  );
  assert.equal(parking.per_month, 3043.69);
  // Monday to Friday is five runs a week.
  f.seed('recurring_rules', 'workdays', {
    ledger_id: 'default',
    type: 'expense',
    name: 'Office parking',
    amount: 100,
    currency: 'MYR',
    account_id: 'cash',
    recurrence_pattern: 'weekly',
    recurrence_interval: 1,
    recurrence_weekdays: '1,2,3,4,5',
    is_active: 1,
  });
  const workdays = (await call('list_recurring')).rules.find(
    (r: { id: string }) => r.id === 'workdays',
  );
  assert.equal(workdays.per_month, 2174.06);
  assert.deepEqual(workdays.on, ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);

  // A found entry carries its revision, ready for an edit.
  const [snack] = (await call('find_transactions', { search: 'snack' })).transactions;
  assert.equal(snack.rev, 'old');

  // The directory names what filters and writes refer to.
  const { directory } = await call('describe_data');
  assert.deepEqual(directory.categories.at(-1), {
    id: 'food',
    name: 'Food',
    type: 'expense',
    subcategories: [{ id: 'coffee', name: 'Coffee' }],
  });
  assert.ok(directory.accounts.some((a: { id: string }) => a.id === 'card'));

  // read_rows can return only the columns needed, always with the id.
  const slim = await call('read_rows', {
    table: 'transactions',
    fields: ['date', 'amount'],
    limit: 1,
  });
  assert.deepEqual(Object.keys(slim.rows[0].data).sort(), ['amount', 'date', 'id']);

  // A field named as the read tools show it points to the stored one, and
  // an edit's preview shows what changes and enough to recognise the row.
  const edit = (values: object) => ({
    changes: [{ table: 'transactions', op: 'update', id: 'lunch', rev: 'old', values }],
  });
  const hint = await (
    await rpc('tools/call', { name: 'write_changes', arguments: edit({ category: 'coffee' }) })
  ).json();
  assert.match(hint.result.content[0].text, /Unknown field: category\. Did you mean category_id\?/);
  const staged = await call('write_changes', edit({ category_id: 'coffee' }));
  assert.deepEqual(Object.keys(staged.changes[0].after).sort(), [
    'amount',
    'category_id',
    'currency',
    'date',
    'note',
    'type',
  ]);
  assert.equal(staged.changes[0].before.category_id, undefined);

  // A claim paid back in part says how much came back and what is still owed.
  tx('hotel', {
    type: 'expense',
    account_id: 'card',
    note: 'Hotel claim',
    amount: 400,
    reimbursable: 1,
    date: '2026-12-20',
  });
  for (const [id, amount] of [
    ['part-1', 100],
    ['part-2', 140],
  ] as const) {
    tx(id, {
      type: 'income',
      account_id: 'cash',
      amount,
      reimbursement_of_id: 'hotel',
      date: '2026-12-24',
    });
  }
  const [claim] = (await call('find_transactions', { search: 'hotel claim' })).transactions;
  assert.equal(claim.reimbursed, false);
  assert.equal(claim.paid_back, 240);
  assert.equal(claim.still_owed, 160);
  // Covered by parts from two phones, before either stamped it paid back.
  tx('part-3', {
    type: 'income',
    account_id: 'cash',
    amount: 160,
    reimbursement_of_id: 'hotel',
    date: '2026-12-25',
  });
  const [covered] = (await call('find_transactions', { search: 'hotel claim' })).transactions;
  assert.equal(covered.reimbursed, true);
  assert.equal(covered.still_owed, undefined);
});

test('balances in another currency use a manual rate, else the day’s live rate', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  f.seed('accounts', 'usd', {
    ledger_id: 'default',
    type: 'debit',
    currency: 'USD',
    name: 'USD',
    starting_balance: 100,
  });
  // The feed quotes per USD, as the app reads it.
  const fixtureFetch = globalThis.fetch;
  const asked: string[] = [];
  globalThis.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
    if (!String(url).startsWith('https://api.frankfurter.dev/')) return fixtureFetch(url, init);
    asked.push(String(url));
    return Response.json([{ date: '2026-12-15', base: 'USD', quote: 'MYR', rate: 4.2 }]);
  }) as typeof fetch;
  t.after(() => (globalThis.fetch = fixtureFetch));
  const live = await call('account_balances');
  assert.deepEqual(asked, ['https://api.frankfurter.dev/v2/rates?base=USD&quotes=MYR']);
  assert.deepEqual(live.rates.USD, { rate: 4.2, source: 'live', asOf: '2026-12-15' });
  assert.equal(live.net_worth, 420 - 12);

  // A manual rate wins, and needs no request.
  f.seed('exchange_rates', 'fx', {
    base_currency: 'MYR',
    quote_currency: 'USD',
    rate: 0.25,
    source: 'manual',
    as_of_date: '2026-12-01',
  });
  const manual = await call('account_balances');
  assert.equal(asked.length, 1);
  assert.equal(manual.rates.USD.source, 'manual');
  assert.equal(manual.net_worth, 400 - 12);

  // A flat-rate loan counts its balance, as the app's totals do, and shows
  // what is left of the total repayable on its own.
  f.seed('accounts', 'car', {
    ledger_id: 'default',
    type: 'loan',
    currency: 'MYR',
    name: 'Car',
    starting_balance: 1000,
    loan_original_principal: 1000,
    loan_total_repayable: 1200,
    loan_interest_model: 'flat',
    loan_monthly_payment: 100,
    loan_term_months: 12,
  });
  f.seed('transactions', 'instalment', {
    ledger_id: 'default',
    type: 'transfer',
    currency: 'MYR',
    from_account_id: 'cash',
    to_account_id: 'car',
    amount: 100,
    date: '2026-12-05',
  });
  const loan = await call('account_balances');
  const car = loan.accounts.find((a: { id: string }) => a.id === 'car');
  assert.equal(car.balance, 900);
  assert.equal(car.loan.left_to_pay, 1100);
  assert.equal(car.loan.payments_left, 11);
  assert.equal(loan.net_worth, 400 - 12 - 100 - 900);
});

test('a transfer counted as income is income of the receiving account, as the app reports it', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  f.seed('accounts', 'savings', {
    ledger_id: 'default',
    currency: 'MYR',
    type: 'debit',
    name: 'Savings',
  });
  f.seed('categories', 'salary', { ledger_id: 'default', name: 'Salary', type: 'income' });
  const tx = (id: string, data: object) =>
    f.seed('transactions', id, {
      ledger_id: 'default',
      currency: 'MYR',
      type: 'transfer',
      ...data,
    });
  tx('in', {
    from_account_id: 'cash',
    to_account_id: 'savings',
    amount: 250,
    counts_as_income: 1,
    category_id: 'salary',
    date: '2026-12-10',
  });
  // Written by a phone from before migration 112: no counts_as_income at all.
  tx('old', {
    from_account_id: 'savings',
    to_account_id: 'cash',
    amount: 3,
    counts_as_expense: 0,
    date: '2026-12-11',
  });
  tx('pay', { type: 'income', account_id: 'cash', amount: 1000, date: '2026-12-01' });
  const range = { fromDate: '2026-12-01', toDate: '2026-12-31' };
  const income = await call('summarize_transactions', {
    ...range,
    kind: 'income',
    groupBy: 'account',
    top: 2,
  });
  assert.equal(income.total, 1250);
  assert.deepEqual(
    income.groups.map((g: { account: string; total: number }) => [g.account, g.total]),
    [
      ['Cash', 1000],
      ['Savings', 250],
    ],
  );
  assert.equal(income.largest[1].counts_as_income, true);
  assert.match(income.notes, /transfers marked as income/);
  const spending = await call('summarize_transactions', { ...range, kind: 'spending' });
  assert.equal(spending.total, 12);
});

test('question tools follow the app on runs, shared trips, deleted categories, fees, interest and ledger months', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call, rpc } = await connected(f);
  const seed = (table: string, id: string, data: object) =>
    f.seed(table, id, { ledger_id: 'default', ...data });
  const tx = (id: string, data: object) =>
    seed('transactions', id, { currency: 'MYR', account_id: 'cash', type: 'expense', ...data });
  seed('accounts', 'card', { type: 'credit', currency: 'MYR', name: 'Card' });
  // Food was deleted, so Coffee stands on its own, and a line on Food is dropped.
  seed('categories', 'food', { name: 'Food', type: 'expense', deleted_at: '2026-01-01' });
  seed('categories', 'coffee', { name: 'Coffee', type: 'expense', parent_id: 'food' });
  // A run an ordinary rule made is named rr:<rule>:...; a plan's payment is not one.
  tx('rr:gym:2026-12-01', { amount: 50, category_id: 'coffee', date: '2026-12-01' });
  tx('plain', { amount: 20, category_id: 'coffee', date: '2026-12-02' });
  seed('recurring_rules', 'plan', {
    name: 'Plan',
    type: 'expense',
    amount: 30,
    instalment_count: 3,
    is_active: 0,
  });
  tx('rr:plan:2026-12-03', { amount: 30, date: '2026-12-03', instalment_rule_id: 'plan' });

  const runs = await call('find_transactions', { recurring: true });
  assert.deepEqual(
    runs.transactions.map((r: { id: string }) => r.id),
    ['rr:gym:2026-12-01'],
  );
  const dec = await call('summarize_transactions', {
    fromDate: '2026-12-01',
    toDate: '2026-12-31',
    groupBy: ['month', 'category'],
  });
  assert.deepEqual(
    dec.groups.map((g: { category: string; total: number }) => [g.category, g.total]),
    [
      ['Coffee', 70],
      ['Uncategorized', 42],
    ],
  );
  seed('monthly_budgets', 'b', { month: '2026-12', period: 'month', total_amount: 200 });
  seed('monthly_budget_categories', 'b-food', { budget_id: 'b', category_id: 'food', amount: 100 });
  seed('monthly_budget_categories', 'b-coffee', {
    budget_id: 'b',
    category_id: 'coffee',
    amount: 60,
  });
  const budget = await call('budget_status', { month: '2026-12' });
  assert.deepEqual(
    budget.lines.map((l: { category: string; spent: number }) => [l.category, l.spent]),
    [['Coffee', 70]],
  );

  // A shared trip group's bill settles in its album; a foreign bill's share
  // converts at the bill's own rate.
  tx('trip-bill', { amount: 40, date: '2026-12-04', album_group_id: 'g1' });
  seed('transaction_splits', 's-trip', {
    transaction_id: 'trip-bill',
    person_name: 'Sam',
    amount: 20,
  });
  tx('usd-bill', {
    amount: 10,
    currency: 'USD',
    account_amount: 40,
    reporting_currency: 'MYR',
    reporting_amount: 40,
    fx_rate: 4,
    date: '2026-12-05',
  });
  seed('transaction_splits', 's-usd', {
    transaction_id: 'usd-bill',
    person_name: 'Lee',
    amount: 10,
  });
  const splits = await call('split_balances');
  assert.deepEqual(
    splits.people.map((p: { person: string; owes_you: number }) => [p.person, p.owes_you]),
    [['Lee', 40]],
  );

  // A repeating transfer's fee is spending on every run.
  seed('recurring_rules', 'move', {
    name: 'Move',
    type: 'transfer',
    from_account_id: 'cash',
    to_account_id: 'card',
    amount: 100,
    currency: 'MYR',
    recurrence_pattern: 'monthly',
    recurrence_interval: 0,
    next_run_date: '2027-01-01',
    is_active: 1,
    fee_amount: 2,
    fee_currency: 'MYR',
  });
  const recurring = await call('list_recurring');
  assert.equal(recurring.monthly_spending, 2);

  // A reducing loan is walked with its monthly interest, as the app does.
  const anchor = new Date(Date.now() - 40 * 86400000).toISOString().slice(0, 10);
  seed('accounts', 'mortgage', {
    type: 'loan',
    currency: 'MYR',
    name: 'Mortgage',
    include_in_totals: 0,
    starting_balance: 1000,
    loan_interest_model: 'reducing',
    loan_interest_rate: 12,
    loan_ledger_anchor_date: anchor,
  });
  // An archived loan repaid in full before interest was added still owes
  // that interest, so it stays listed; nothing here needs a rate request.
  seed('accounts', 'old-loan', {
    type: 'loan',
    currency: 'MYR',
    name: 'Old loan',
    include_in_totals: 0,
    archived_at: '2026-12-01',
    starting_balance: 1000,
    loan_interest_model: 'reducing',
    loan_interest_rate: 12,
    loan_ledger_anchor_date: anchor,
  });
  tx('repay-old', {
    type: 'transfer',
    account_id: null,
    from_account_id: 'cash',
    to_account_id: 'old-loan',
    amount: 1000,
    date: new Date().toISOString().slice(0, 10),
  });
  const fixtureFetch = globalThis.fetch;
  const rateRequests: string[] = [];
  globalThis.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
    if (String(url).includes('frankfurter')) rateRequests.push(String(url));
    return fixtureFetch(url, init);
  }) as typeof fetch;
  t.after(() => (globalThis.fetch = fixtureFetch));
  const now = await call('account_balances');
  const balanceOf = (id: string) => now.accounts.find((a: { id: string }) => a.id === id)?.balance;
  assert.equal(balanceOf('mortgage'), 1010);
  assert.equal(balanceOf('old-loan'), 10);
  await call('budget_status', { month: '2026-12' });
  await call('list_recurring');
  assert.deepEqual(rateRequests, []);

  // Another ledger with its own month start.
  f.seed('ledgers', 'side', {
    name: 'Side',
    currency_code: 'MYR',
    prefs_json: '{"firstDayOfMonth":15}',
  });
  f.seed('accounts', 'side-cash', {
    ledger_id: 'side',
    type: 'debit',
    currency: 'MYR',
    name: 'Wallet',
  });
  f.seed('transactions', 'side-tx', {
    ledger_id: 'side',
    type: 'expense',
    currency: 'MYR',
    account_id: 'side-cash',
    amount: 5,
    date: '2026-12-10',
  });
  const side = await call('summarize_transactions', { ledgerId: 'side', groupBy: 'month' });
  assert.deepEqual(side.groups, [{ month: '2026-11', total: 5, count: 1 }]);

  for (const args of [{ fromDate: '2026-02-31' }, { category: ' ' }]) {
    const res = await (
      await rpc('tools/call', { name: 'summarize_transactions', arguments: args })
    ).json();
    assert.equal(res.result.isError, true, JSON.stringify(args));
  }
});

test('upload_receipts stores PDFs and photos the user or agent uploads, and write_changes attaches them only once they arrive', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call, rpc } = await connected(f);
  const listed = (await (await rpc('tools/list')).json()).result.tools;
  const tool = listed.find((x: any) => x.name === 'upload_receipts');
  assert.equal(tool.annotations.destructiveHint, false);
  // Chat apps with MCP Apps show the upload box under the call.
  const uri = 'ui://money2time/receipt-upload.html';
  assert.equal(tool._meta.ui.resourceUri, uri);
  const read = await (await rpc('resources/read', { uri })).json();
  const [box] = read.result.contents;
  assert.equal(box.mimeType, 'text/html;profile=mcp-app');
  assert.match(box.text, /ui\/initialize/);
  assert.deepEqual(box._meta.ui.csp.connectDomains, [origin]);
  assert.equal(
    (await (await rpc('resources/read', { uri: 'ui://money2time/other' })).json()).error.code,
    -32602,
  );
  assert.match(
    (
      await (
        await rpc('tools/call', { name: 'upload_receipts', arguments: { files: ['notes.docx'] } })
      ).json()
    ).result.content[0].text,
    /Unsupported file/,
  );
  const reserved = await call('upload_receipts', {
    files: ['invoice-51378.pdf', 'gym <card>.JPEG'],
  });
  assert.equal(reserved.status, 'waiting');
  const [pdf, photo] = reserved.files;
  assert.match(pdf.path, /^receipts\/[0-9a-f-]{36}\.pdf$/);
  assert.match(photo.path, /^receipts\/[0-9a-f-]{36}\.jpg$/);
  assert.ok(reserved.link.startsWith(origin + '/upload/'));
  assert.equal(pdf.uploadUrl, reserved.link + '/' + pdf.path.slice('receipts/'.length));

  // The page lists each file, escaped, with a picker that uploads to its slot.
  const page = await f.send(new URL(reserved.link).pathname);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /invoice-51378\.pdf/);
  assert.match(html, /gym &lt;card&gt;\.JPEG/);
  assert.match(page.headers.get('content-security-policy')!, /connect-src 'self'/);

  // A write naming a reserved file that has not arrived is refused.
  const attach = {
    op: 'update',
    table: 'transactions',
    id: 'lunch',
    rev: 'old',
    values: { receipt_uri: pdf.path, extra_receipt_uris: JSON.stringify([photo.path]) },
  };
  const early = await (
    await rpc('tools/call', { name: 'write_changes', arguments: { changes: [attach] } })
  ).json();
  assert.ok(early.result.isError);
  assert.match(early.result.content[0].text, /Not uploaded: receipts\//);

  // curl and browsers declare the length; Node's Request does not.
  const put = (url: string, body: Uint8Array, headers: Record<string, string> = {}) =>
    f.send(new URL(url).pathname, {
      method: 'PUT',
      body,
      headers: { 'content-length': String(body.byteLength), ...headers },
    });
  const pdfBytes = new TextEncoder().encode('%PDF-1.7\n1 0 obj\n%%EOF\n');
  const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
  // Bytes that are not what the name says, and a slot that was never
  // reserved, are refused, with CORS headers so the upload box can say why.
  const wrongType = await put(pdf.uploadUrl, jpegBytes, {
    origin: 'https://abc.claudemcpcontent.com',
  });
  assert.equal(wrongType.status, 415);
  assert.equal(wrongType.headers.get('access-control-allow-origin'), '*');
  assert.equal(
    (await put(reserved.link + '/00000000-0000-4000-8000-000000000000.pdf', pdfBytes)).status,
    404,
  );
  assert.equal(f.media.size, 0);

  // The upload box's frame asks first: the link's secret is the credential,
  // so any origin may send.
  const preflight = await f.send(new URL(pdf.uploadUrl).pathname, {
    method: 'OPTIONS',
    headers: { origin: 'https://abc.claudemcpcontent.com', 'access-control-request-method': 'PUT' },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), '*');
  assert.match(preflight.headers.get('access-control-allow-methods')!, /PUT/);
  const files = async () => {
    const res = await f.send(new URL(reserved.link).pathname + '/files');
    assert.equal(res.headers.get('access-control-allow-origin'), '*');
    return res.status === 200 ? (await res.json()).files.map((x: any) => x.state) : res.status;
  };
  assert.deepEqual(await files(), ['waiting', 'waiting']);

  // curl -T (no Origin), the page (same origin) and the box all store the file.
  assert.equal((await put(pdf.uploadUrl, pdfBytes)).status, 200);
  assert.equal((await put(photo.uploadUrl, jpegBytes, { origin })).status, 200);
  assert.deepEqual(await files(), ['uploaded', 'uploaded']);
  const stored = f.media.get('u/lee/' + pdf.path)!;
  assert.equal(stored.contentType, 'application/pdf');
  assert.deepEqual(stored.bytes, pdfBytes);
  assert.equal(f.media.get('u/lee/' + photo.path)!.contentType, 'image/jpeg');
  assert.match(await (await f.send(new URL(reserved.link).pathname)).text(), /Uploaded/);

  const proposal = await call('write_changes', { changes: [attach] });
  assert.equal(
    (await call('confirm_changes', { id: proposal.id, decision: 'approve' })).status,
    'applied',
  );
  const row = JSON.parse(
    String(f.cloud.prepare("SELECT data FROM sync_rows WHERE row_id='lunch'").get()!.data),
  );
  assert.equal(row.receipt_uri, pdf.path);
  assert.deepEqual(JSON.parse(row.extra_receipt_uris), [photo.path]);

  // Once a write named a file, the link can no longer swap it.
  assert.equal((await put(pdf.uploadUrl, pdfBytes)).status, 409);
  const after = await (await f.send(new URL(reserved.link).pathname)).text();
  assert.match(after, /Attached/);
  assert.doesNotMatch(after, /type="file"/);
  assert.deepEqual(await files(), ['attached', 'attached']);

  // The link ends with its hour, or when the user disconnects the assistant.
  f.auth.prepare('UPDATE mcp_uploads SET expires_at=0').run();
  assert.equal((await f.send(new URL(reserved.link).pathname)).status, 404);
  assert.equal((await put(pdf.uploadUrl, pdfBytes)).status, 404);
  assert.equal(await files(), 404);

  // A refusal from the rate limit carries CORS too, so the box can say so.
  (f.env as any).MCP_LIMITER = { limit: async () => ({ success: false }) };
  const limited = await put(pdf.uploadUrl, pdfBytes);
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('access-control-allow-origin'), '*');
});

test('a read-only connection cannot reserve uploads and a disconnected one cannot receive them', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const { files } = await call('upload_receipts', { files: ['receipt.png'] });
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  f.auth.prepare("UPDATE mcp_grants SET mode='read'").run();
  const send = () =>
    f.send(new URL(files[0].uploadUrl).pathname, {
      method: 'PUT',
      body: png,
      headers: { 'content-length': String(png.byteLength) },
    });
  assert.equal((await send()).status, 404);
  f.auth.prepare("UPDATE mcp_grants SET mode='confirm'").run();
  assert.equal((await send()).status, 200);
  const grant = f.auth.prepare('SELECT id FROM mcp_grants').get()!.id;
  assert.equal((await f.decide(String(grant), 'disconnect', 'connections')).status, 200);
  assert.equal((await send()).status, 404);
});

test('a file two proposals name stays locked for whichever of them saves', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const put = (url: string, body: Uint8Array) =>
    f.send(new URL(url).pathname, {
      method: 'PUT',
      body,
      headers: { 'content-length': String(body.byteLength) },
    });
  const update = (values: object) => ({
    op: 'update',
    table: 'transactions',
    id: 'lunch',
    rev: String(f.cloud.prepare("SELECT rev FROM sync_rows WHERE row_id='lunch'").get()!.rev),
    values,
  });
  const pdf = new TextEncoder().encode('%PDF-1.4\n%%EOF\n');
  const { files } = await call('upload_receipts', { files: ['a.pdf', 'b.pdf'] });
  const [a, b] = files;
  for (const file of files) assert.equal((await put(file.uploadUrl, pdf)).status, 200);
  const propose = async (path: string) =>
    (await call('write_changes', { changes: [update({ receipt_uri: path })] })).id;
  const decide = async (id: string, decision: string) =>
    (await call('confirm_changes', { id, decision })).status;

  // Declining the proposal that locked the file passes the lock to the other.
  const [first, second] = [await propose(a.path), await propose(a.path)];
  assert.equal(await decide(first, 'decline'), 'declined');
  assert.equal((await put(a.uploadUrl, pdf)).status, 409);
  assert.equal(await decide(second, 'approve'), 'applied');
  assert.equal((await put(a.uploadUrl, pdf)).status, 409);

  // Declining the other after one saved leaves the saved file locked.
  const [third, fourth] = [await propose(b.path), await propose(b.path)];
  assert.equal(await decide(fourth, 'approve'), 'applied');
  assert.equal(await decide(third, 'decline'), 'declined');
  assert.equal((await put(b.uploadUrl, pdf)).status, 409);

  // Nothing pending or saved names a file once the last one is declined.
  const { files: more } = await call('upload_receipts', { files: ['c.pdf'] });
  assert.equal((await put(more[0].uploadUrl, pdf)).status, 200);
  const [fifth, sixth] = [await propose(more[0].path), await propose(more[0].path)];
  assert.equal(await decide(fifth, 'decline'), 'declined');
  assert.equal(await decide(sixth, 'decline'), 'declined');
  assert.equal((await put(more[0].uploadUrl, pdf)).status, 200);
});

test('uploads stay honest after the link: sweeps, locks, caps, big files and file checks', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call, rpc } = await connected(f);
  const fail = async (name: string, args: object) => {
    const { result } = await (await rpc('tools/call', { name, arguments: args })).json();
    assert.ok(result.isError);
    return result.content[0].text as string;
  };
  const put = (url: string, body: Uint8Array) =>
    f.send(new URL(url).pathname, {
      method: 'PUT',
      body,
      headers: { 'content-length': String(body.byteLength) },
    });
  const usage = () =>
    f.auth.prepare("SELECT objects FROM media_usage WHERE user_id='lee'").get()?.objects;
  const update = (values: object) => ({
    op: 'update',
    table: 'transactions',
    id: 'lunch',
    rev: String(f.cloud.prepare("SELECT rev FROM sync_rows WHERE row_id='lunch'").get()!.rev),
    values,
  });

  // Extensions are checked as own keys, and HEIC must be a photo, not a video.
  assert.match(await fail('upload_receipts', { files: ['scan.constructor'] }), /Unsupported/);
  const { files } = await call('upload_receipts', {
    files: ['kept.pdf', 'abandoned.pdf', 'clip.heic', 'big.pdf'],
  });
  const [kept, abandoned, heic, big] = files;
  const mp4 = new Uint8Array([0, 0, 0, 24, ...new TextEncoder().encode('ftypisom'), 0, 0, 0, 0]);
  assert.equal((await put(heic.uploadUrl, mp4)).status, 415);
  const photo = new Uint8Array([0, 0, 0, 24, ...new TextEncoder().encode('ftypheic'), 0, 0, 0, 0]);
  assert.equal((await put(heic.uploadUrl, photo)).status, 200);

  // A scanned invoice larger than the streaming threshold stores whole.
  const large = new Uint8Array(6 * 1024 * 1024);
  large.set(new TextEncoder().encode('%PDF-1.7\n'));
  assert.equal((await put(big.uploadUrl, large)).status, 200);
  assert.equal(f.media.get('u/lee/' + big.path)!.bytes.byteLength, large.byteLength);

  const pdf = new TextEncoder().encode('%PDF-1.4\n%%EOF\n');
  assert.equal((await put(kept.uploadUrl, pdf)).status, 200);
  assert.equal((await put(abandoned.uploadUrl, pdf)).status, 200);
  assert.equal(usage(), 4);

  // Proposing locks the file even before approval. Declining names it no
  // more: the link can replace it and the page does not call it attached.
  const declined = await call('write_changes', {
    changes: [update({ receipt_uri: abandoned.path })],
  });
  assert.equal((await put(abandoned.uploadUrl, pdf)).status, 409);
  await call('confirm_changes', { id: declined.id, decision: 'decline' });
  assert.equal((await put(abandoned.uploadUrl, pdf)).status, 200);
  const link = new URL(abandoned.uploadUrl).pathname.split('/').slice(0, 3).join('/');
  assert.doesNotMatch(await (await f.send(link)).text(), /<span class="state">Attached/);
  // A conflict saves nothing either; an applied write keeps its file locked.
  const conflicted = await call('write_changes', {
    changes: [update({ receipt_uri: abandoned.path })],
  });
  f.cloud.prepare("UPDATE sync_rows SET rev='phone-edit' WHERE row_id='lunch'").run();
  assert.equal(
    (await call('confirm_changes', { id: conflicted.id, decision: 'approve' })).status,
    'conflict',
  );
  assert.equal((await put(abandoned.uploadUrl, pdf)).status, 200);
  const proposal = await call('write_changes', { changes: [update({ receipt_uri: kept.path })] });
  assert.equal((await put(kept.uploadUrl, pdf)).status, 409);
  assert.equal(
    (await call('confirm_changes', { id: proposal.id, decision: 'approve' })).status,
    'applied',
  );
  assert.equal((await put(kept.uploadUrl, pdf)).status, 409);

  // After the link expires and the assistant is disconnected, the daily sweep
  // deletes what no write named and gives its quota back.
  f.auth.prepare('UPDATE mcp_uploads SET expires_at=1').run();
  const grant = String(f.auth.prepare('SELECT id FROM mcp_grants').get()!.id);
  assert.equal((await f.decide(grant, 'disconnect', 'connections')).status, 200);
  assert.equal(f.auth.prepare('SELECT count(*) AS n FROM mcp_uploads').get()?.n, 4);
  await worker.scheduled({} as ScheduledController, f.env);
  assert.equal(f.auth.prepare('SELECT count(*) AS n FROM mcp_uploads').get()?.n, 0);
  assert.ok(f.media.has('u/lee/' + kept.path));
  assert.ok(!f.media.has('u/lee/' + abandoned.path));
  assert.ok(!f.media.has('u/lee/' + heic.path));
  assert.ok(!f.media.has('u/lee/' + big.path));
  assert.equal(usage(), 1);

  // A path the bucket does not hold is refused however long ago it was
  // reserved; one the row already holds passes, with no cap on how many.
  const again = await connected(f);
  const refused = async (values: object) => {
    const { result } = await (
      await again.rpc('tools/call', {
        name: 'write_changes',
        arguments: { changes: [update(values)] },
      })
    ).json();
    return result.isError ? (result.content[0].text as string) : null;
  };
  assert.match((await refused({ receipt_uri: abandoned.path }))!, /Not uploaded: receipts\//);
  assert.match((await refused({ receipt_uri: 'receipts/made-up.pdf' }))!, /Not uploaded/);
  const many = Array.from({ length: 150 }, (_, i) => `receipts/phone-${i}.jpg`);
  for (const p of many) f.media.set('u/lee/' + p, { bytes: new Uint8Array(1) });
  assert.equal(await refused({ extra_receipt_uris: JSON.stringify(many) }), null);
  f.cloud
    .prepare(
      "UPDATE sync_rows SET data=json_set(data,'$.receipt_uri','receipts/not-synced-yet.jpg') WHERE row_id='lunch'",
    )
    .run();
  assert.equal(await refused({ note: 'Lunch', receipt_uri: 'receipts/not-synced-yet.jpg' }), null);

  // A looping agent cannot reserve without end.
  for (let i = 0; i < 5; i++)
    await again.call('upload_receipts', { files: Array(20).fill('x.pdf') });
  assert.match(
    (
      await (
        await again.rpc('tools/call', { name: 'upload_receipts', arguments: { files: ['y.pdf'] } })
      ).json()
    ).result.content[0].text,
    /Too many open uploads/,
  );
});

test('an investment with an automatic price is worth what the market says', async (t) => {
  const f = fixture();
  t.after(f.close);
  const asked: unknown[] = [];
  let down = false;
  const gold = { assetId: 'metal/gold', currency: 'USD' };
  Object.assign(f.env, {
    MARKET: {
      daily: async (...args: unknown[]) => {
        asked.push(args);
        if (down) throw new Error('unreachable');
        return [
          { ...gold, day: '2026-09-30', price: 1 },
          { ...gold, day: '2026-11-30', price: 3110.34768 },
          { ...gold, day: '2026-12-01', price: 6220.69536 },
        ];
      },
    },
  });
  const { call } = await connected(f);
  f.seed('exchange_rates', 'fx', {
    base_currency: 'MYR',
    quote_currency: 'USD',
    rate: 0.25,
    source: 'manual',
    as_of_date: '2026-12-01',
  });
  f.seed('accounts', 'bars', {
    ledger_id: 'default',
    type: 'investment',
    currency: 'MYR',
    name: 'Gold',
  });
  const holding = {
    ledger_id: 'default',
    account_id: 'bars',
    kind: 'metal',
    name: 'Gold',
    unit: 'gram',
    currency: 'MYR',
    solo: 1,
    asset_id: 'metal/gold',
  };
  f.seed('investment_holdings', 'gold', { ...holding, price_source: 'auto' });
  const entry = { holding_id: 'gold', quantity: 0, fee: 0 };
  f.seed('investment_entries', 'b', {
    ...entry,
    type: 'buy',
    date: '2026-10-05',
    quantity: 10,
    price: 300,
  });
  // Typed on a day the market has too: the market's counts.
  f.seed('investment_entries', 'p', { ...entry, type: 'price', date: '2026-12-01', price: 9 });

  const owned = async () =>
    (await call('account_balances')).accounts.find((a: { id: string }) => a.id === 'bars')
      .investment;
  assert.deepEqual((await owned()).holdings[0], {
    id: 'gold',
    name: 'Gold',
    symbol: null,
    kind: 'metal',
    currency: 'MYR',
    units: 10,
    unit: 'gram',
    // Dollars an ounce, in ringgit a gram.
    last_price: 800,
    automatic_price: true,
    price_date: '2026-12-01',
    value: 8000,
    invested: 3000,
    income: 0,
    gain: 5000,
    gain_from_sales: 0,
  });
  assert.deepEqual(asked[0], [['metal/gold'], '2026-10-04', '9999-12-31']);
  const history = await call('balance_history', { fromMonth: '2026-10', toMonth: '2026-12' });
  assert.deepEqual(
    history.accounts.find((a: { id: string }) => a.id === 'bars').balances,
    [3000, 4000, 8000],
  );
  // Without the market it is worth what was typed last.
  down = true;
  const typed = await owned();
  assert.equal(typed.holdings_value, 90);
  // And the assistant is told that the price is an old one.
  assert.equal(typed.holdings[0].automatic_price, false);
  // So is one whose price is typed, or that is another thing than its asset by now.
  assert.equal(followedAsset({ ...holding, price_source: 'manual' }), null);
  assert.equal(followedAsset({ ...holding, price_source: 'auto', kind: 'stock' }), null);
  assert.equal(followedAsset({ ...holding, price_source: 'auto', unit: 'value' }), null);
});

test('an investment account counts its cash and its holdings at the last recorded price', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  f.seed('exchange_rates', 'fx', {
    base_currency: 'MYR',
    quote_currency: 'USD',
    rate: 0.25,
    source: 'manual',
    as_of_date: '2026-12-01',
  });
  f.seed('accounts', 'broker', {
    ledger_id: 'default',
    type: 'investment',
    currency: 'MYR',
    name: 'Broker',
  });
  // 1,000 comes in, 800 of it buys two Apple shares.
  f.seed('transactions', 'fund', {
    ledger_id: 'default',
    type: 'transfer',
    currency: 'MYR',
    amount: 1000,
    from_account_id: 'cash',
    to_account_id: 'broker',
    date: '2026-10-05',
  });
  f.seed('investment_holdings', 'apple', {
    ledger_id: 'default',
    account_id: 'broker',
    kind: 'stock',
    name: 'Apple',
    symbol: 'AAPL',
    unit: 'share',
    currency: 'USD',
  });
  const entry = (id: string, data: object) =>
    f.seed('investment_entries', id, { holding_id: 'apple', quantity: 0, fee: 0, ...data });
  entry('buy', { type: 'buy', date: '2026-10-05', quantity: 2, price: 100, cash_amount: -800 });
  entry('nov', { type: 'price', date: '2026-11-20', price: 150 });
  entry('gone', { type: 'price', date: '2026-11-25', price: 9, deleted_at: '2026-11-26' });

  // Gold kept as an account of its own, renamed since it was added.
  f.seed('accounts', 'bars', {
    ledger_id: 'default',
    type: 'investment',
    currency: 'MYR',
    name: 'Home gold',
    include_in_totals: 0,
  });
  f.seed('investment_holdings', 'gold', {
    ledger_id: 'default',
    account_id: 'bars',
    kind: 'metal',
    name: 'Gold',
    unit: 'gram',
    currency: 'MYR',
    solo: 1,
  });
  f.seed('investment_entries', 'bought', {
    holding_id: 'gold',
    type: 'buy',
    date: '2026-10-05',
    quantity: 10,
    price: 500,
  });

  const now = await call('account_balances');
  const bars = now.accounts.find((a: { id: string }) => a.id === 'bars');
  assert.equal(bars.investment.holdings[0].name, 'Home gold');
  const broker = now.accounts.find((a: { id: string }) => a.id === 'broker');
  // 200 left in cash, and two shares at 150 USD, four ringgit to the dollar.
  assert.equal(broker.balance, 1400);
  assert.deepEqual(broker.investment, {
    cash: 200,
    holdings_value: 1200,
    // The 1,000 that came in, not the 800 of it the shares cost.
    invested: 1000,
    income: 0,
    gain: 400,
    gain_from_sales: 0,
    holdings: [
      {
        id: 'apple',
        name: 'Apple',
        symbol: 'AAPL',
        kind: 'stock',
        currency: 'USD',
        units: 2,
        unit: 'share',
        last_price: 150,
        price_date: '2026-11-20',
        value: 300,
        invested: 200,
        income: 0,
        gain: 100,
        gain_from_sales: 0,
      },
    ],
  });
  const history = await call('balance_history', { toMonth: '2026-12' });
  assert.deepEqual(
    history.accounts.find((a: { id: string }) => a.id === 'broker').balances,
    [1000, 1400, 1400],
  );
  // An app from before the setting counted investments; with it off they are left out.
  assert.equal(broker.include_in_totals, 1);
  f.seed('settings', 'primary', { currency_code: 'MYR', include_investments_in_totals: 0 });
  const without = await call('account_balances');
  assert.equal(without.net_worth, now.net_worth - 1400);
  assert.match(without.notes, /Include in Net Assets is off/);
  const past = await call('balance_history', { toMonth: '2026-12' });
  assert.equal(past.net_worth.at(-1), history.net_worth.at(-1) - 1400);
  f.seed('settings', 'primary', { currency_code: 'MYR', include_investments_in_totals: 1 });
  assert.equal((await call('account_balances')).net_worth, now.net_worth);
  // Bought before anything else was recorded, it starts the history.
  entry('early', { type: 'buy', date: '2026-08-10', quantity: 1, price: 100 });
  assert.equal((await call('balance_history', { toMonth: '2026-12' })).months[0], '2026-08');
  // A price only says what something is worth: it cannot move the account's cash.
  await assert.rejects(
    call('write_changes', {
      changes: [
        {
          table: 'investment_entries',
          op: 'create',
          values: {
            holding_id: 'apple',
            type: 'price',
            date: '2026-12-01',
            quantity: 0,
            price: 160,
            cash_amount: -100,
          },
        },
      ],
    }),
    /Only a buy or sell has a fee or cash_amount/,
  );
});

test('a currency change converts what trades did to the cash of the account too', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  f.seed('accounts', 'broker', {
    ledger_id: 'default',
    type: 'investment',
    currency: 'MYR',
    name: 'Broker',
  });
  f.seed('investment_holdings', 'gold', {
    ledger_id: 'default',
    account_id: 'broker',
    kind: 'metal',
    name: 'Gold',
    unit: 'gram',
    currency: 'MYR',
  });
  f.seed('investment_entries', 'bought', {
    holding_id: 'gold',
    type: 'buy',
    date: '2026-10-05',
    quantity: 2,
    price: 400,
    cash_amount: -800,
  });
  const revOf = async (table: string, id: string) =>
    (await call('read_rows', { table, where: { id } })).rows[0].rev;
  const account = {
    table: 'accounts',
    op: 'update',
    id: 'broker',
    rev: await revOf('accounts', 'broker'),
    values: { currency: 'USD' },
  };
  const alone = await call('write_changes', { changes: [account] });
  assert.equal(
    (await call('confirm_changes', { id: alone.id, decision: 'approve' })).status,
    'conflict',
  );
  const cash = {
    table: 'investment_entries',
    op: 'update',
    id: 'bought',
    rev: await revOf('investment_entries', 'bought'),
    values: { cash_amount: -200 },
  };
  const both = await call('write_changes', { changes: [account, cash] });
  assert.equal(
    (await call('confirm_changes', { id: both.id, decision: 'approve' })).status,
    'applied',
  );
});

test('a deposit an assistant adds earns interest by itself, as in the app', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call, rpc } = await connected(f);
  f.seed('accounts', 'savings', {
    ledger_id: 'default',
    type: 'investment',
    currency: 'MYR',
    name: 'Savings',
  });
  const apply = async (...changes: object[]) => {
    const { id } = await call('write_changes', { changes });
    return (await call('confirm_changes', { id, decision: 'approve' })).status;
  };
  const refused = async (change: object) => {
    const res = await rpc('tools/call', {
      name: 'write_changes',
      arguments: { changes: [change] },
    });
    return (await res.json()).result.isError;
  };
  const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
  const holding = (id: string, interest: object) => ({
    table: 'investment_holdings',
    op: 'create',
    id,
    values: {
      ledger_id: 'default',
      account_id: 'savings',
      currency: 'MYR',
      kind: 'savings',
      name: id,
      unit: 'value',
      ...interest,
    },
  });
  const line = (id: string, holding_id: string, values: object) => ({
    table: 'investment_entries',
    op: 'create',
    id,
    values: { holding_id, date: ago(10), quantity: 0, ...values },
  });
  assert.equal(
    await apply(
      holding('pocket', { interest_every: 'daily' }),
      line('in', 'pocket', { type: 'buy', quantity: 10_000, price: 1 }),
      line('rate', 'pocket', { type: 'rate', price: 3.65 }),
    ),
    'applied',
  );
  const { accounts } = await call('account_balances', {});
  const { investment } = accounts.find(({ id }: { id: string }) => id === 'savings');
  assert.equal(investment.holdings_value, 10_010);
  assert.deepEqual(investment.holdings[0].interest, {
    yearly_rate_percent: 3.65,
    rate_is_yield: false,
    paid: 'daily',
    earned_not_paid_yet: 0,
  });

  assert.equal(
    await refused(holding('flag', { interest_every: 'daily', interest_paid_out: 7 })),
    true,
  );
  assert.equal(
    await refused(holding('no-term', { interest_every: 'daily', interest_renews: 1 })),
    true,
  );
  // A term needs both its days, a payment at its end needs a term, and only money earns.
  assert.equal(await refused(holding('half', { interest_every: 'maturity' })), true);
  assert.equal(
    await refused(
      holding('back', {
        interest_every: 'maturity',
        interest_start_date: ago(0),
        interest_matures_on: ago(30),
      }),
    ),
    true,
  );
  assert.equal(await refused(holding('units', { interest_every: 'daily', unit: 'unit' })), true);
  assert.equal(await refused(line('slip', 'pocket', { type: 'rate', price: 355 })), true);

  // One rate a day, and only where it earns.
  assert.equal(await apply(line('twice', 'pocket', { type: 'rate', price: 5 })), 'conflict');
  assert.equal(await apply(holding('plain', {})), 'applied');
  assert.equal(await apply(line('idle', 'plain', { type: 'rate', price: 5 })), 'conflict');
  // What it earned can be taken out, and no more than that.
  const out = (id: string, quantity: number) =>
    line(id, 'pocket', { type: 'sell', date: ago(0), quantity, price: 1 });
  assert.equal(await apply(out('all', 10_010)), 'applied');
  assert.equal(await refused(out('more', 50)), true);
  // With half of it withheld, that money would not have been there. Not another
  // schedule: a yearly one pays on 31 December, so it depends on today's date.
  const { rows } = await call('read_rows', {
    table: 'investment_holdings',
    where: { id: 'pocket' },
  });
  const taxed = (interest_tax: number) => ({
    table: 'investment_holdings',
    op: 'update',
    id: 'pocket',
    rev: rows[0].rev,
    values: { interest_tax },
  });
  assert.equal(await refused(taxed(50)), true);
  assert.equal(await refused(taxed(0)), false);
});

test('a payout kept in needs something tracked by its worth, and a contribution all its fields', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call, rpc } = await connected(f);
  f.seed('accounts', 'savings', {
    ledger_id: 'default',
    type: 'investment',
    currency: 'MYR',
    name: 'Savings',
  });
  const holding = { ledger_id: 'default', account_id: 'savings', currency: 'MYR' };
  f.seed('investment_holdings', 'epf', {
    ...holding,
    kind: 'retirement',
    name: 'EPF',
    unit: 'value',
  });
  f.seed('investment_holdings', 'fund', { ...holding, kind: 'fund', name: 'Fund', unit: 'unit' });
  const apply = async (...changes: object[]) => {
    const { id } = await call('write_changes', { changes });
    return (await call('confirm_changes', { id, decision: 'approve' })).status;
  };
  const refused = async (change: object) => {
    const res = await rpc('tools/call', {
      name: 'write_changes',
      arguments: { changes: [change] },
    });
    return (await res.json()).result.isError;
  };
  const paid = (id: string, holding_id: string, quantity: number) => ({
    table: 'investment_entries',
    op: 'create',
    id,
    values: { holding_id, type: 'dividend', date: '2026-03-01', price: 500, quantity },
  });
  assert.equal(await apply(paid('kept', 'epf', 500)), 'applied');
  assert.equal(await apply(paid('units', 'fund', 500)), 'conflict');
  assert.equal(await apply(paid('out', 'fund', 0)), 'applied');
  assert.equal(await refused(paid('part', 'epf', 200)), true);

  const repeat = async (id: string, values: object) => ({
    table: 'investment_holdings',
    op: 'update',
    id,
    rev: (await call('read_rows', { table: 'investment_holdings', where: { id } })).rows[0].rev,
    values,
  });
  const monthly = {
    repeat_amount: 1200,
    repeat_pattern: 'monthly',
    repeat_interval: 1,
    repeat_start_date: '2027-01-25',
  };
  assert.equal(await refused(await repeat('epf', { repeat_amount: 1200 })), true);
  assert.equal(await refused(await repeat('fund', monthly)), true);
  assert.equal(
    await apply(await repeat('epf', { ...monthly, repeat_account_id: 'nobody' })),
    'conflict',
  );
  f.seed('accounts', 'closed', {
    ledger_id: 'default',
    type: 'debit',
    currency: 'MYR',
    name: 'Closed',
    archived_at: '2026-01-01T00:00:00.000Z',
  });
  assert.equal(
    await apply(await repeat('epf', { ...monthly, repeat_account_id: 'closed' })),
    'conflict',
  );
  assert.equal(await apply(await repeat('epf', monthly)), 'applied');
  // One that moved away left its id here: the new one has its own.
  const idOf = async () =>
    (await call('read_rows', { table: 'investment_holdings', where: { id: 'epf' } })).rows[0].data
      .repeat_id;
  const first = await idOf();
  const none = Object.fromEntries(
    ['amount', 'account_id', 'pattern', 'interval', 'anchor_day', 'start_date'].map((field) => [
      `repeat_${field}`,
      null,
    ]),
  );
  assert.equal(await apply(await repeat('epf', none)), 'applied');
  assert.equal(await apply(await repeat('epf', monthly)), 'applied');
  assert.ok(first && (await idOf()) !== first);
  // From the old start, weekly ones would be added for days long past.
  assert.equal(await refused(await repeat('epf', { repeat_pattern: 'weekly' })), true);
  assert.equal(
    await apply(await repeat('epf', { repeat_pattern: 'weekly', repeat_start_date: '2027-02-01' })),
    'applied',
  );
});

test('units got for nothing keep the last price of a holding', () => {
  const buy = (date: string, quantity: number, price: number) => ({
    holding_id: 'gold',
    type: 'buy',
    date,
    quantity,
    price,
  });
  const [holding] = readHoldings(
    [{ id: 'gold', account_id: 'bars', name: 'Gold', unit: 'gram' }],
    [buy('2026-01-01', 10, 100), buy('2026-03-01', 1, 0)],
    new Map(),
  );
  assert.equal(position(holding).value, 1100);
});

test('units bring what they had paid out along, and amounts round as the app does', () => {
  const at = (unit: string, ...entries: object[]) =>
    position(
      readHoldings(
        [{ id: 'h', account_id: 'a', name: 'Fund', unit }],
        entries.map((entry) => ({ holding_id: 'h', date: '2026-01-01', ...entry })),
        new Map(),
      )[0],
    );
  const arrived = at('unit', { type: 'move', quantity: 4, price: 100, move_income: 20 });
  assert.deepEqual([arrived.income, arrived.incomeHeld, arrived.gain], [0, 20, 20]);
  assert.equal(at('unit', { type: 'buy', quantity: 1, price: 1.005 }).value, 1);
  // Saved in the same instant, units arrive before they leave again.
  const through = [
    { type: 'move', quantity: -4, price: 100 },
    { type: 'move', quantity: 4, price: 100 },
  ];
  assert.equal(at('unit', ...through).quantity, 0);
});

test('an investment on its own goes by its account until anything else is in there', () => {
  const row = (id: string, solo: number) => ({ id, account_id: 'bars', name: 'Gold', solo });
  const names = new Map([['bars', 'Home gold']]);
  assert.deepEqual(
    readHoldings([row('gold', 1)], [], names).map(({ name }) => name),
    ['Home gold'],
  );
  assert.deepEqual(
    readHoldings([row('gold', 1), row('more', 0)], [], names).map(({ name }) => name),
    ['Gold', 'Gold'],
  );
});

test('dividends, splits and moves are worked out as the app does, and checked before they are written', async (t) => {
  const line = (type: string, date: string, quantity: number, price: number) => ({
    holding_id: 'h',
    type,
    date,
    quantity,
    price,
  });
  const [holding] = readHoldings(
    [{ id: 'h', account_id: 'a', name: 'Apple', unit: 'share' }],
    [
      line('buy', '2026-01-01', 10, 100),
      line('dividend', '2026-02-01', 0, 50),
      line('split', '2026-03-01', 10, 1),
      line('move', '2026-04-01', -90, 10),
      line('merger', '2026-05-01', 3, 7),
    ],
    new Map(),
  );
  const { quantity, price, invested, income, gain } = position(holding);
  assert.deepEqual(
    { quantity, price, invested, income, gain },
    {
      quantity: 10,
      price: 10,
      invested: 100,
      income: 50,
      gain: 5,
    },
  );

  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  f.seed('investment_holdings', 'apple', {
    ledger_id: 'default',
    account_id: 'cash',
    kind: 'stock',
    name: 'Apple',
    unit: 'share',
    currency: 'MYR',
  });
  f.seed('investment_entries', 'owned', {
    holding_id: 'apple',
    type: 'buy',
    date: '2026-11-01',
    quantity: 5,
    price: 1,
    fee: 0,
  });
  const write = (values: object) =>
    call('write_changes', {
      changes: [
        {
          table: 'investment_entries',
          op: 'create',
          values: { holding_id: 'apple', date: '2026-12-01', quantity: 0, price: 1, ...values },
        },
      ],
    });
  await assert.rejects(write({ type: 'dividend', quantity: 2 }), /quantity of 0/);
  await assert.rejects(write({ type: 'dividend', price: 0 }), /amount paid out as price/);
  await assert.rejects(write({ type: 'split', quantity: 0 }), /quantity above zero/);
  await assert.rejects(write({ type: 'move', quantity: 0, move_id: 'm' }), /not zero/);
  await assert.rejects(write({ type: 'move', quantity: 1, transaction_id: 'x' }), /transaction_id/);
  await assert.rejects(write({ type: 'move', quantity: 1 }), /same move_id/);
  await assert.rejects(write({ type: 'move', quantity: 1, move_id: ' ' }), /same move_id/);
  await assert.rejects(write({ type: 'dividend', move_income: 5 }), /move_income/);
  await assert.rejects(write({ type: 'buy', quantity: 1, cash_amount: 5 }), /below zero/);
  await assert.rejects(write({ type: 'buy', quantity: 1, transaction_id: 'x' }), /its cash_amount/);
  assert.equal((await write({ type: 'dividend', price: 12.5 })).status, 'pending');
  assert.equal((await write({ type: 'move', quantity: -3, move_id: 'm' })).status, 'pending');
});

test('an investment and the money it moved are changed together or not at all', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const own = { ledger_id: 'default', currency: 'MYR' };
  f.seed('accounts', 'broker', { ...own, type: 'investment', name: 'Broker' });
  f.seed('accounts', 'bars', { ...own, type: 'investment', name: 'Bars' });
  for (const [id, account_id] of [
    ['apple', 'broker'],
    ['more', 'bars'],
  ])
    f.seed('investment_holdings', id, {
      ...own,
      account_id,
      kind: 'stock',
      name: 'Apple',
      unit: 'share',
    });
  const transfer = {
    ...own,
    type: 'transfer',
    amount: 100,
    date: '2026-12-01',
    recurrence_interval: 1,
  };
  f.seed('transactions', 'in', {
    ...transfer,
    from_account_id: 'cash',
    to_account_id: 'broker',
  });
  f.seed('transactions', 'out', {
    ...transfer,
    from_account_id: 'broker',
    to_account_id: 'cash',
  });
  const line = (id: string, values: object, holding_id = 'apple') => ({
    table: 'investment_entries',
    op: 'create',
    id,
    values: { holding_id, date: '2026-12-01', quantity: 1, price: 100, ...values },
  });
  const change = async (table: string, id: string, op: string, values?: object) => ({
    table,
    id,
    op,
    rev: (await call('read_rows', { table, where: { id }, includeDeleted: true })).rows[0].rev,
    ...(values && { values }),
  });
  const outcome = async (...changes: object[]) => {
    const { id } = await call('write_changes', { changes });
    return (await call('confirm_changes', { id, decision: 'approve' })).status;
  };
  const bought = { type: 'buy', cash_amount: -100 };
  // Money that leaves the broker paid for no purchase there.
  assert.equal(await outcome(line('buy', { ...bought, transaction_id: 'out' })), 'conflict');
  assert.equal(await outcome(line('buy', { ...bought, transaction_id: 'in' })), 'applied');
  assert.equal(await outcome(line('twice', { ...bought, transaction_id: 'in' })), 'conflict');
  // Undone alone, the bank would stay paid for nothing.
  assert.equal(await outcome(await change('investment_entries', 'buy', 'delete')), 'conflict');
  const untracked = { cash_amount: null, transaction_id: null };
  assert.equal(
    await outcome(await change('investment_entries', 'buy', 'update', untracked)),
    'conflict',
  );
  assert.equal(
    await outcome(line('paid', { type: 'dividend', quantity: 0, transaction_id: 'out' })),
    'conflict',
  );
  // The transfer can be annotated, not sent elsewhere under the purchase.
  assert.equal(
    await outcome(await change('transactions', 'in', 'update', { note: 'x' })),
    'applied',
  );
  assert.equal(
    await outcome(await change('transactions', 'in', 'update', { to_account_id: 'bars' })),
    'conflict',
  );

  // Nor can it come back pointing elsewhere, or be leaned on while deleted.
  const gone = { deleted_at: '2026-12-02T00:00:00.000Z' };
  f.seed('transactions', 'old', {
    ...transfer,
    ...gone,
    from_account_id: 'broker',
    to_account_id: 'cash',
  });
  f.seed('investment_entries', 'orphan', {
    holding_id: 'apple',
    type: 'buy',
    date: '2026-12-01',
    quantity: 1,
    price: 100,
    fee: 0,
    cash_amount: -100,
    transaction_id: 'old',
  });
  assert.equal(await outcome(await change('transactions', 'old', 'restore')), 'conflict');
  assert.equal(
    await outcome(await change('investment_entries', 'orphan', 'update', { cash_amount: -90 })),
    'conflict',
  );
  // Money paid out is income under a category.
  f.seed('transactions', 'plain', {
    ...own,
    type: 'income',
    amount: 9,
    date: '2026-12-01',
    account_id: 'cash',
    recurrence_interval: 1,
  });
  assert.equal(
    await outcome(
      line('paid', { type: 'dividend', quantity: 0, price: 9, transaction_id: 'plain' }),
    ),
    'conflict',
  );

  const moved = { type: 'move', move_id: 'm', move_income: 5 };
  const left = line('left', { ...moved, quantity: -1 });
  const arrived = line('arrived', { ...moved, quantity: 1 }, 'more');
  assert.equal(await outcome(left), 'conflict');
  assert.equal(
    await outcome(left, { ...arrived, values: { ...arrived.values, price: 90 } }),
    'conflict',
  );
  const worth = { type: 'price', quantity: 0, price: 200, move_id: 'm' };
  // The price that came along is for the units that arrived, not any others.
  assert.equal(await outcome(left, arrived, line('worth', worth)), 'conflict');
  assert.equal(await outcome(left, arrived, line('worth', worth, 'more')), 'applied');
  assert.equal(await outcome(await change('investment_entries', 'left', 'delete')), 'conflict');
  const both = [
    await change('investment_entries', 'left', 'delete'),
    await change('investment_entries', 'arrived', 'delete'),
  ];
  assert.equal(await outcome(...both), 'conflict');
  assert.equal(
    await outcome(...both, await change('investment_entries', 'worth', 'delete')),
    'applied',
  );
  const holdingRejects = async (values: object, reason: RegExp) =>
    assert.rejects(
      call('write_changes', {
        changes: [await change('investment_holdings', 'apple', 'update', values)],
      }),
      reason,
    );
  await holdingRejects({ account_id: 'bars' }, /Record a move/);
  await holdingRejects({ currency: 'USD' }, /keeps its unit and currency/);
  await holdingRejects({ unit: 'gram' }, /keeps its unit and currency/);

  // Ten ringgit of cost are not ten dollars of it.
  const abroad = { ...own, currency: 'USD', kind: 'stock', name: 'Apple', unit: 'share' };
  f.seed('investment_holdings', 'dollars', { ...abroad, account_id: 'bars' });
  assert.equal(
    await outcome(
      line('left2', { ...moved, quantity: -1, move_id: 'm2' }),
      line('arrived2', { ...moved, quantity: 1, move_id: 'm2' }, 'dollars'),
    ),
    'conflict',
  );
  assert.equal(
    await outcome(
      await change('investment_entries', 'buy', 'delete'),
      await change('transactions', 'in', 'delete'),
    ),
    'applied',
  );
  // What an account holds is only counted in an investment account.
  assert.equal(
    await outcome(await change('accounts', 'broker', 'update', { type: 'debit' })),
    'conflict',
  );
  const holding = { table: 'investment_holdings', op: 'create', id: 'stray' };
  assert.equal(
    await outcome({ ...holding, values: { ...abroad, account_id: 'cash' } }),
    'conflict',
  );
  assert.equal(await outcome({ ...holding, values: { ...abroad, account_id: 'bars' } }), 'applied');
});

test('entries of one batch count in the order they were checked in', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const own = { ledger_id: 'default', currency: 'MYR' };
  f.seed('accounts', 'broker', { ...own, type: 'investment', name: 'Broker' });
  f.seed('investment_holdings', 'apple', {
    ...own,
    account_id: 'broker',
    kind: 'stock',
    name: 'Apple',
    unit: 'share',
  });
  const line = (id: string, type: string, quantity: number, price: number, more = {}) => ({
    table: 'investment_entries',
    op: 'create',
    id,
    values: { holding_id: 'apple', date: '2026-12-01', type, quantity, price, ...more },
  });
  // Named so that reading them back by id would split before buying.
  const { id } = await call('write_changes', {
    changes: [
      line('worth', 'price', 0, 12),
      line('z_buy', 'buy', 1, 100),
      line('a_split', 'split', 10, 1),
      line('x_sell', 'sell', 10, 10, { cash_amount: 100 }),
    ],
  });
  assert.equal((await call('confirm_changes', { id, decision: 'approve' })).status, 'applied');
  const { rows } = await call('read_rows', { table: 'investment_entries' });
  const [apple] = readHoldings(
    [{ id: 'apple', account_id: 'broker', unit: 'share' }],
    rows.map(({ data }: { data: object }) => data),
    new Map(),
  );
  const { quantity, realised, short, price } = position(apple);
  assert.deepEqual([quantity, realised, short.size, price], [0, 0, 0, 12]);

  // A sale brings its money in, unless the fee was more than it made.
  const sell = (cash_amount: number, fee = 0) =>
    call('write_changes', {
      changes: [line('more', 'buy', 1, 100), line('sale', 'sell', 1, 100, { cash_amount, fee })],
    });
  await assert.rejects(sell(-100), /brings cash in/);
  await assert.rejects(sell(20, 120), /brings cash in/);
  await assert.rejects(sell(-5000, 100), /brings cash in/);
  assert.equal((await sell(-20, 120)).status, 'pending');
});

test('nothing sells or moves more of an investment than there is by then', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const own = { ledger_id: 'default', currency: 'MYR' };
  f.seed('accounts', 'broker', { ...own, type: 'investment', name: 'Broker' });
  for (const [id, unit] of [
    ['apple', 'share'],
    ['robo', 'value'],
  ])
    f.seed('investment_holdings', id, {
      ...own,
      account_id: 'broker',
      kind: 'other',
      name: id,
      unit,
    });
  const seed = (id: string, holding_id: string, type: string, date: string, quantity: number) =>
    f.seed('investment_entries', id, {
      holding_id,
      type,
      date,
      quantity,
      price: 1,
      fee: 0,
      created_at: date,
    });
  seed('bought', 'apple', 'buy', '2026-10-01', 10);
  seed('sold', 'apple', 'sell', '2026-10-10', 6);
  seed('deposit', 'robo', 'buy', '2026-10-01', 100);
  const line = (values: object) => ({
    table: 'investment_entries',
    op: 'create',
    values: { holding_id: 'apple', type: 'sell', date: '2026-12-01', price: 1, ...values },
  });
  const change = async (id: string, op: string, values?: object) => ({
    table: 'investment_entries',
    id,
    op,
    rev: (await call('read_rows', { table: 'investment_entries', where: { id } })).rows[0].rev,
    ...(values && { values }),
  });
  const propose = (...changes: object[]) => call('write_changes', { changes });
  const refused = (...changes: object[]) =>
    assert.rejects(propose(...changes), /taking out more than is held on its day/);

  await refused(line({ quantity: 50 }));
  await refused(line({ quantity: 5 }));
  // Four are left today, but not before they were bought.
  await refused(line({ quantity: 4, date: '2026-09-01' }));
  // Nor two at once that are each few enough.
  await refused(line({ quantity: 3 }), line({ quantity: 2 }));
  await refused(line({ type: 'move', quantity: -5, move_id: 'm' }));
  await refused(line({ holding_id: 'robo', quantity: 100.01 }));
  assert.equal((await propose(line({ holding_id: 'robo', quantity: 100 }))).status, 'pending');
  // What a sale took has to stay bought.
  await refused(await change('bought', 'delete'));
  await refused(await change('bought', 'update', { quantity: 5 }));
  await refused(await change('bought', 'update', { date: '2026-10-11' }));
  await refused(await change('bought', 'update', { holding_id: 'robo' }));
  const both = [await change('bought', 'delete'), await change('sold', 'delete')];
  assert.equal((await propose(...both)).status, 'pending');
  // Bought and sold together is fine, and so is a new investment with its history.
  const more = [line({ type: 'buy', quantity: 1 }), line({ quantity: 5 })];
  assert.equal((await propose(...more)).status, 'pending');

  // The phone sells the rest while the assistant waits for an answer.
  const { id } = await propose(line({ quantity: 4 }));
  seed('phone', 'apple', 'sell', '2026-11-01', 4);
  assert.equal((await call('confirm_changes', { id, decision: 'approve' })).status, 'conflict');

  // One that was short already (its purchase has yet to sync) can be corrected.
  seed('early', 'apple', 'sell', '2026-08-01', 1);
  assert.equal((await propose(await change('early', 'update', { price: 2 }))).status, 'pending');
  // Not made worse.
  await refused(await change('early', 'update', { quantity: 1000 }));
});

test('a sale the phone sends while an approved one is being saved is not sold twice', async () => {
  const cloud = new DatabaseSync(':memory:');
  cloud.exec(
    'CREATE TABLE sync_rows (table_name TEXT, row_id TEXT, data TEXT, rev TEXT, origin TEXT, updated_at INTEGER, PRIMARY KEY (table_name, row_id))',
  );
  const put = (table: string, id: string, data: object) =>
    cloud
      .prepare('INSERT INTO sync_rows VALUES (?,?,?,?,?,0)')
      .run(table, id, JSON.stringify({ id, ...data }), 'rev-' + id, 'phone');
  const line = (type: string, date: string) => ({
    holding_id: 'apple',
    type,
    date,
    quantity: 4,
    price: 1,
    fee: 0,
  });
  put('investment_holdings', 'apple', { name: 'Apple', unit: 'share', ledger_id: 'default' });
  put('investment_entries', 'bought', line('buy', '2026-10-01'));
  let meanwhile = () => {};
  const db = {
    queryAll: async (list: { sql: string; args: any[] }[]) => {
      const rows = list.map(({ sql, args }) => cloud.prepare(sql).all(...args));
      meanwhile();
      return rows;
    },
    transaction: async (list: { sql: string; args: any[] }[]) => {
      cloud.exec('BEGIN');
      try {
        for (const { sql, args } of list) cloud.prepare(sql).all(...args);
        cloud.exec('COMMIT');
        return true;
      } catch {
        cloud.exec('ROLLBACK');
        return false;
      }
    },
  } as unknown as Parameters<typeof applyChanges>[0];
  const sell = (id: string) => ({
    changes: [
      {
        table: 'investment_entries' as const,
        id,
        op: 'create',
        rev: null,
        before: null,
        after: { id, ...line('sell', '2026-12-01') },
      },
    ],
    dependencies: [],
  });
  meanwhile = () => {
    meanwhile = () => {};
    put('investment_entries', 'phone', line('sell', '2026-11-01'));
  };
  assert.equal(await applyChanges(db, sell('assistant')), false);
  cloud.exec("DELETE FROM sync_rows WHERE row_id='phone'");
  assert.equal(await applyChanges(db, sell('assistant')), true);
  cloud.close();
});

test('a calendar design the app no longer has reads as the one it shows instead', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const table = 'settings';
  const { recurring_calendar_design: design } = (await call('describe_data', { table })).fields;
  assert.equal(design.default, 'poster');
  assert.ok(!design.choices.includes('spiral'));

  const read = async (input: object) =>
    (await call('read_rows', { table, ...input })).rows.map(
      (row: { data: Record<string, unknown> }) => row.data.recurring_calendar_design,
    );
  const fields = ['recurring_calendar_design'];
  const where = (value: string) => ({ fields, where: { recurring_calendar_design: value } });
  // Never set, still the removed one, and one the app has.
  for (const [stored, shown] of [
    [{}, 'poster'],
    [{ recurring_calendar_design: 'spiral' }, 'poster'],
    [{ recurring_calendar_design: 'kuda' }, 'kuda'],
  ] as const) {
    f.seed(table, 'primary', { currency_code: 'MYR', ...stored });
    assert.deepEqual(await read({ fields }), [shown]);
    assert.deepEqual(await read(where(shown)), [shown]);
    assert.deepEqual(await read(where(shown === 'kuda' ? 'poster' : 'kuda')), []);
    if ('recurring_calendar_design' in stored) assert.deepEqual(await read({}), [shown]);
  }
});

test('the order of the Items page can be read and changed', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const table = 'settings';
  const field = (await call('describe_data', { table })).fields.items_sort;
  assert.deepEqual(field.choices, ['date', 'custom']);

  const change = async (values: object) => {
    const { rev } = (await call('read_rows', { table, fields: ['items_sort'] })).rows[0];
    return call('write_changes', {
      changes: [{ table, op: 'update', id: 'primary', rev, values }],
    });
  };
  const { id } = await change({ items_sort: 'date' });
  await call('confirm_changes', { id, decision: 'approve' });
  assert.equal((await call('read_rows', { table })).rows[0].data.items_sort, 'date');
  await assert.rejects(change({ items_sort: 'price' }), /Choose date, custom/);
  await assert.rejects(change({ stay_on_money_page: 2 }), /Choose 0, 1/);
});

test('a new item goes on top, and does not read as dragged there', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const add = async (...added: object[]) => {
    const changes = added.map((values) => ({
      table: 'items',
      op: 'create',
      values: {
        name: 'Kettle',
        purchase_price: 50,
        currency: 'MYR',
        purchase_date: '2026-12-01',
        ...values,
      },
    }));
    const { id } = await call('write_changes', { changes });
    assert.equal((await call('confirm_changes', { id, decision: 'approve' })).status, 'applied');
  };
  const orders = (ledger: string) =>
    f.cloud
      .prepare(
        `SELECT json_extract(data,'$.sort_order') AS n FROM sync_rows WHERE table_name='items'
         AND json_extract(data,'$.ledger_id')=? ORDER BY n`,
      )
      .all(ledger)
      .map((row) => row.n);

  // Two in one batch, then below what the phone has, and not counting a deleted one.
  await add({}, {});
  assert.deepEqual(orders('default'), [-2, -1]);
  f.seed('items', 'phone', { ledger_id: 'default', name: 'Phone', sort_order: -7 });
  f.seed('items', 'sold', { ledger_id: 'default', sort_order: -20, deleted_at: '2026-12-01' });
  await add({});
  assert.deepEqual(orders('default'), [-20, -8, -7, -2, -1]);
  // Another ledger has its own order, and a place that was asked for is kept.
  f.seed('ledgers', 'trip', {});
  await add({ ledger_id: 'trip' }, { ledger_id: 'trip', sort_order: 4 });
  assert.deepEqual(orders('trip'), [-1, 4]);
  // Below a place asked for in the same batch, and below a row with no ledger, which is the default one.
  await add({ ledger_id: 'trip', sort_order: -5 }, { ledger_id: 'trip' });
  assert.deepEqual(orders('trip'), [-6, -5, -1, 4]);
  f.seed('items', 'old', { name: 'Old', sort_order: -30 });
  await add({});
  assert.equal(orders('default')[0], -31);
});

test('an automatic price is only for what has one, and a wrong name is told the right one', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  f.seed('accounts', 'broker', {
    ledger_id: 'default',
    type: 'investment',
    currency: 'USD',
    name: 'Broker',
  });
  const holding = {
    ledger_id: 'default',
    account_id: 'broker',
    kind: 'stock',
    name: 'Mine',
    unit: 'share',
    currency: 'USD',
    price_source: 'auto',
  };
  const create = (values: object) =>
    call('write_changes', {
      changes: [{ table: 'investment_holdings', op: 'create', values: { ...holding, ...values } }],
    });
  await assert.rejects(create({ asset_id: 'stock/aapl' }), /Did you mean stock\/apple\?/);
  await assert.rejects(create({ asset_id: 'stock/google' }), /stock\/alphabet/);
  await assert.rejects(create({ asset_id: 'stock/x9', symbol: 'NVDA' }), /stock\/nvidia/);
  await assert.rejects(
    create({ asset_id: 'stock/zzzzzz' }),
    /No market price for stock\/zzzzzz\. Choose from market_assets/,
  );
  assert.equal((await create({ asset_id: 'stock/apple' })).status, 'pending');
  assert.equal(
    (await create({ asset_id: 'stock/zzzzzz', price_source: 'manual' })).status,
    'pending',
  );
  const { market_assets } = await call('describe_data', { table: 'investment_holdings' });
  assert.ok(market_assets.includes('stock/apple (AAPL)'));
  assert.equal((await call('describe_data', { table: 'accounts' })).market_assets, undefined);

  // One the list has lost since can still be renamed.
  f.seed('investment_holdings', 'gone', { ...holding, asset_id: 'stock/delisted' });
  const { rev } = (await call('read_rows', { table: 'investment_holdings', where: { id: 'gone' } }))
    .rows[0];
  const rename = { table: 'investment_holdings', op: 'update', id: 'gone', rev };
  assert.equal(
    (await call('write_changes', { changes: [{ ...rename, values: { name: 'Old' } }] })).status,
    'pending',
  );
});

test('what was made by selling is told, also for what was sold entirely', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  f.seed('exchange_rates', 'fx', {
    base_currency: 'MYR',
    quote_currency: 'USD',
    rate: 0.25,
    source: 'manual',
    as_of_date: '2026-12-01',
  });
  const own = { ledger_id: 'default', currency: 'MYR' };
  f.seed('accounts', 'broker', { ...own, type: 'investment', name: 'Broker' });
  const trade = (holding_id: string, type: string, quantity: number, price: number, fee = 0) =>
    f.seed('investment_entries', holding_id + type, {
      holding_id,
      type,
      quantity,
      price,
      fee,
      date: type === 'buy' ? '2026-10-01' : '2026-11-01',
    });
  for (const [id, currency] of [
    ['apple', 'USD'],
    ['tesla', 'MYR'],
    ['gold', 'MYR'],
  ])
    f.seed('investment_holdings', id, {
      ...own,
      currency,
      account_id: 'broker',
      kind: 'stock',
      name: id,
      unit: 'share',
    });
  // Four of ten sold: 200 less 5 in fees, for what cost 100.
  trade('apple', 'buy', 10, 25);
  trade('apple', 'sell', 4, 50, 5);
  trade('tesla', 'buy', 2, 100);
  trade('tesla', 'sell', 2, 80);
  // Sold for what it cost, it was still owned.
  trade('gold', 'buy', 1, 100);
  trade('gold', 'sell', 1, 100);
  const { accounts, notes } = await call('account_balances');
  const { investment } = accounts.find((a: { id: string }) => a.id === 'broker');
  assert.equal(investment.holdings.length, 1);
  assert.equal(investment.holdings[0].gain_from_sales, 95);
  assert.deepEqual(
    investment.sold.map((item: { id: string }) => item.id),
    ['gold', 'tesla'],
  );
  assert.deepEqual(investment.sold.slice(1), [
    {
      id: 'tesla',
      name: 'tesla',
      symbol: null,
      kind: 'stock',
      currency: 'MYR',
      income: 0,
      gain_from_sales: -40,
    },
  ]);
  // 95 USD at four ringgit, less the 40 lost.
  assert.equal(investment.gain_from_sales, 340);
  assert.match(notes, /gain_from_sales is what selling made/);
});

test('logos and icons can be found, and only ones the app has are written', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const first = async (kind: string, query: string) =>
    (await call('find_icons', { kind, query })).icons[0]?.id;
  assert.equal(await first('account_logo', 'maybank malaysia'), 'malaysia/maybank');
  assert.equal(await first('account_logo', 'bitcoin'), 'crypto/bitcoin');
  assert.equal(await first('investment_logo', 'AAPL'), 'stock/apple');
  assert.equal(await first('investment_logo', 'hermes'), 'stock/hermes');
  assert.equal(await first('subscription_logo', 'netflix'), 'global/netflix');
  assert.equal(await first('category_icon', 'meal'), 'meal');
  assert.equal(await first('item_icon', 'acoustic guitar'), 'acoustic-guitar');
  assert.equal(await first('card_design', 'bauhaus'), 'abstract/bauhaus');
  assert.equal(await first('card_design', 'maybank tiger'), 'issuer/malaysia-maybank-tiger');
  assert.equal(await first('category_icon', 'zzzz'), undefined);
  // Told once, not in every style.
  const { icons } = await call('find_icons', { kind: 'category_icon', query: 'meal' });
  assert.ok(icons[0].other_styles.includes('bold/meal'));
  assert.ok(!icons.some((icon: { id: string }) => icon.id === 'bold/meal'));
  const { fields } = await call('describe_data', { table: 'recurring_rules' });
  assert.equal(fields.logo_id.icon_kind, 'subscription_logo');

  const own = { ledger_id: 'default', currency: 'MYR' };
  const rows: Record<string, object> = {
    accounts: { ...own, name: 'Bank', type: 'debit' },
    categories: { ledger_id: 'default', name: 'Food', type: 'expense', icon: 'meal' },
    albums: { ledger_id: 'default', name: 'Bali' },
    items: { currency: 'MYR', name: 'Guitar', purchase_date: '2026-12-01' },
    ledgers: { name: 'Shop', currency_code: 'MYR' },
  };
  const saved = async (table: string, field: string, value: string) => {
    const { changes } = await call('write_changes', {
      changes: [{ table, op: 'create', values: { ...rows[table], [field]: value } }],
    });
    return changes[0].after[field];
  };
  for (const [table, field, value] of [
    ['accounts', 'logo_id', 'malaysia/maybank'],
    ['accounts', 'logo_id', 'stock/apple'],
    ['accounts', 'card_design', 'abstract/bauhaus'],
    ['accounts', 'card_design', 'issuer/malaysia-maybank-tiger'],
    ['categories', 'icon', 'emoji:ℹ️'],
    ['accounts', 'goal_emoji', 'bold/meal'],
    ['categories', 'icon', 'emoji:🇲🇾'],
    ['albums', 'icon', 'meal'],
    ['items', 'icon_id', 'acoustic-guitar'],
    ['ledgers', 'emoji', 'emoji:💼'],
  ])
    assert.equal(await saved(table, field, value), value);
  // As the app stores an emoji.
  assert.equal(await saved('categories', 'icon', '🍜'), 'emoji:🍜');
  for (const [table, field, value, reason] of [
    ['accounts', 'logo_id', 'maybank', /Did you mean .*malaysia\/maybank/],
    ['accounts', 'logo_id', 'https://example.com/logo.png', /no account logo/],
    ['accounts', 'logo_id', 'emoji:🏦', /no account logo/],
    ['accounts', 'card_design', 'gold', /find_icons \(kind card_design\)/],
    ['categories', 'icon', 'emoji:food', /no category icon/],
    ['categories', 'icon', 'custom:account-logos/a.png', /no category icon/],
    ['categories', 'icon', 'custom:category-icons/../a.png', /no category icon/],
    ['items', 'icon_id', 'meal', /no item icon/],
    // Others see a ledger's icon: never a picture of the user's own.
    ['ledgers', 'emoji', 'custom:category-icons/a.png', /no category icon/],
    // A picture the cloud copy does not hold.
    ['accounts', 'logo_id', 'custom:account-logos/a.png', /Not uploaded: account-logos\/a\.png/],
  ] as const)
    await assert.rejects(saved(table, field, value), reason, `${table}.${field} ${value}`);

  // A trip's category is drawn in the app's own style, whoever looks at it.
  const { rev: lunch } = (
    await call('read_rows', { table: 'transactions', where: { id: 'lunch' } })
  ).rows[0];
  const tripIcon = (icon: string) =>
    call('write_changes', {
      changes: [
        {
          table: 'transactions',
          op: 'update',
          id: 'lunch',
          rev: lunch,
          values: { album_category_icon: icon },
        },
      ],
    });
  await assert.rejects(tripIcon('bold/meal'), /Did you mean meal[,?]/);
  assert.equal((await tripIcon('meal')).status, 'pending');

  // A logo the app has since dropped does not stop other edits.
  f.seed('accounts', 'old', { ...rows.accounts, logo_id: 'malaysia/gone' });
  const { rev } = (await call('read_rows', { table: 'accounts', where: { id: 'old' } })).rows[0];
  const edit = { table: 'accounts', op: 'update', id: 'old', rev };
  assert.equal(
    (await call('write_changes', { changes: [{ ...edit, values: { name: 'New' } }] })).status,
    'pending',
  );

  // A listed investment comes with its logo, unless another is chosen.
  f.seed('accounts', 'broker', { ...own, type: 'investment', name: 'Broker' });
  const holding = async (values: object) => {
    const base = { ...own, account_id: 'broker', kind: 'stock', name: 'X', unit: 'share' };
    const { changes } = await call('write_changes', {
      changes: [{ table: 'investment_holdings', op: 'create', values: { ...base, ...values } }],
    });
    return changes[0].after.logo_id;
  };
  assert.equal(await holding({ asset_id: 'stock/apple' }), 'stock/apple');
  assert.equal(await holding({ asset_id: 'stock/apple', logo_id: 'stock/tesla' }), 'stock/tesla');
  assert.equal(await holding({ asset_id: 'stock/apple', logo_id: null }), null);
  assert.equal(await holding({}), null);
});

test('upload_images adds the user’s own picture as a logo, icon or cover, and it can be used again', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call, rpc } = await connected(f);
  const fail = async (args: object) =>
    (await (await rpc('tools/call', { name: 'upload_images', arguments: args })).json()).result
      .content[0].text;
  assert.match(
    await fail({ files: ['logo.pdf'], use: 'account_logo' }),
    /Use jpg, jpeg, png or webp/,
  );
  assert.match(await fail({ files: ['logo.heic'], use: 'account_logo' }), /Unsupported file/);
  assert.match(await fail({ files: ['logo.png'], use: 'payment_qr' }), /use is one of/);
  assert.match(await fail({ files: ['logo.png'], use: 'constructor' }), /use is one of/);
  assert.match(await fail({ files: ['logo.png'] }), /Say what the pictures are for/);

  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const upload = async (use: string) => {
    const { link, files } = await call('upload_images', { files: ['mine.png'], use });
    const [{ path, uploadUrl }] = files;
    const states = async () =>
      (await (await f.send(new URL(link).pathname + '/files')).json()).files;
    assert.deepEqual(await states(), [{ name: 'mine.png', path, state: 'waiting' }]);
    const put = () =>
      f.send(new URL(uploadUrl).pathname, {
        method: 'PUT',
        body: png,
        headers: { 'content-length': String(png.byteLength) },
      });
    return { path, put };
  };
  const apply = async (table: string, id: string, values: object) => {
    const { rev } = (await call('read_rows', { table, where: { id } })).rows[0];
    const proposal = await call('write_changes', {
      changes: [{ table, op: 'update', id, rev, values }],
    });
    return (await call('confirm_changes', { id: proposal.id, decision: 'approve' })).status;
  };
  f.seed('albums', 'bali', { ledger_id: 'default', name: 'Bali' });

  const logo = await upload('account_logo');
  assert.match(logo.path, /^custom:account-logos\/[0-9a-f-]{36}\.png$/);
  await assert.rejects(apply('accounts', 'cash', { logo_id: logo.path }), /Not uploaded/);
  assert.equal((await logo.put()).status, 200);
  const stored = logo.path.slice('custom:'.length);
  assert.equal(f.media.get('u/lee/' + stored)!.contentType, 'image/png');
  assert.equal(await apply('accounts', 'cash', { logo_id: logo.path }), 'applied');
  // What was approved cannot be swapped, and the daily sweep keeps it.
  assert.equal((await logo.put()).status, 409);

  const cover = await upload('trip_cover');
  assert.match(cover.path, /^album-covers\//);
  await cover.put();
  assert.equal(await apply('albums', 'bali', { cover_photo_uri: cover.path }), 'applied');
  const icon = await upload('category_icon');
  await icon.put();
  assert.equal(await apply('albums', 'bali', { icon: icon.path }), 'applied');

  // It is offered again, for an investment too: the two share their pictures.
  const again = await call('find_icons', { kind: 'investment_logo' });
  assert.deepEqual(again.uploaded, [{ id: logo.path, used_by: ['Cash'] }]);
  assert.deepEqual((await call('find_icons', { kind: 'category_icon' })).uploaded, [
    { id: icon.path, used_by: ['Bali'] },
  ]);
  assert.deepEqual((await call('find_icons', { kind: 'item_icon' })).uploaded, []);
});

test('the gain of a portfolio is what it is worth over the money put in, as in the app', async (t) => {
  const shared = JSON.parse(readFileSync(new URL('./moneyPutIn.json', import.meta.url), 'utf8'));
  for (const { ringgitPerDollar, accounts } of shared.expected) {
    const f = fixture();
    t.after(f.close);
    const { call } = await connected(f);
    f.seed('exchange_rates', 'fx', {
      base_currency: 'MYR',
      quote_currency: 'USD',
      rate: 1 / ringgitPerDollar,
      source: 'manual',
      as_of_date: '2026-12-01',
    });
    const { market_prices: quotes, ...tables } = shared.tables;
    Object.assign(f.env, {
      MARKET: {
        daily: async () =>
          quotes.map(({ asset_id: assetId, ...quote }: any) => ({ assetId, ...quote })),
      },
    });
    for (const [table, rows] of Object.entries(tables))
      for (const { id, ...row } of rows as { id: string }[]) f.seed(table, id, row);
    const found = (await call('account_balances')).accounts.filter(
      (account: { type: string }) => account.type === 'investment',
    );
    assert.deepEqual(
      Object.fromEntries(
        found.map(({ id, balance, investment }: any) => [
          id,
          { balance, invested: investment.invested, gain: investment.gain },
        ]),
      ),
      accounts,
    );
  }
});

test('a chat without upload_images can set a logo, icon or cover from an upload_receipts picture', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const put = (url: string, body: Uint8Array) =>
    f.send(new URL(url).pathname, {
      method: 'PUT',
      body,
      headers: { 'content-length': String(body.byteLength) },
    });
  const png = (last: number) =>
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, last]);
  const own = { ledger_id: 'default', currency: 'MYR' };
  f.seed('accounts', 'broker', { ...own, type: 'investment', name: 'Broker' });
  f.seed('investment_holdings', 'pendle', {
    ...own,
    account_id: 'broker',
    kind: 'crypto',
    name: 'Pendle',
    unit: 'coin',
  });
  f.seed('albums', 'bali', { ledger_id: 'default', name: 'Bali' });
  const propose = async (table: string, id: string, values: object) => {
    const { rev } = (await call('read_rows', { table, where: { id } })).rows[0];
    return call('write_changes', { changes: [{ table, op: 'update', id, rev, values }] });
  };
  const decide = async (id: string, decision = 'approve') =>
    (await call('confirm_changes', { id, decision })).status;
  const setLogo = (logo_id: string) => propose('investment_holdings', 'pendle', { logo_id });

  const { files, link, instructions } = await call('upload_receipts', {
    files: ['pendle.png', 'scan.pdf'],
  });
  assert.match(instructions, /logo, icon or cover/);
  const [logo, pdf] = files;
  await assert.rejects(setLogo(logo.path), /Not uploaded: receipts\//);
  await assert.rejects(setLogo(pdf.path), /scan\.pdf cannot be drawn there/);
  await assert.rejects(setLogo('receipts/made-up.png'), /upload_receipts takes a jpg/);
  assert.equal((await put(logo.uploadUrl, png(1))).status, 200);

  // Proposed twice it is copied once, to where the phone looks for a logo.
  const first = await setLogo(logo.path);
  const path = first.changes[0].after.logo_id;
  assert.match(path, /^custom:account-logos\/[0-9a-f-]{36}\.png$/);
  const second = await setLogo('custom:' + logo.path);
  assert.equal(second.changes[0].after.logo_id, path);
  const stored = 'u/lee/' + path.slice('custom:'.length);
  assert.equal(f.media.get(stored)!.contentType, 'image/png');
  // The link still lists only the files it was made for.
  const listed = await (await f.send(new URL(link).pathname + '/files')).json();
  assert.equal(listed.files.length, 2);

  // While a write holds the copy, replacing the picture would change nothing.
  assert.equal((await put(logo.uploadUrl, png(2))).status, 409);
  assert.equal(listed.files[0].state, 'attached');
  assert.equal(await decide(first.id, 'decline'), 'declined');
  assert.equal(await decide(second.id, 'decline'), 'declined');
  await new Promise((resolve) => setTimeout(resolve, 2));
  assert.equal((await put(logo.uploadUrl, png(2))).status, 200);

  // A refused write stores nothing.
  const before = f.media.size;
  await assert.rejects(
    call('write_changes', {
      changes: [
        {
          table: 'investment_holdings',
          op: 'update',
          id: 'pendle',
          rev: 'stale',
          values: { logo_id: logo.path },
        },
      ],
    }),
    /Stale revision/,
  );
  assert.equal(f.media.size, before);

  // The replacement gets a copy of its own.
  const third = await setLogo(logo.path);
  const saved = 'u/lee/' + third.changes[0].after.logo_id.slice('custom:'.length);
  assert.notEqual(saved, stored);
  assert.equal(f.media.get(saved)!.bytes.at(-1), 2);
  assert.equal(await decide(third.id), 'applied');

  const trip = await propose('albums', 'bali', { icon: logo.path, cover_photo_uri: logo.path });
  assert.match(trip.changes[0].after.icon, /^custom:category-icons\//);
  assert.match(trip.changes[0].after.cover_photo_uri, /^album-covers\//);
  assert.equal(await decide(trip.id), 'applied');

  // The sweep keeps what was saved and drops the receipt and the declined copy.
  f.auth.prepare('UPDATE mcp_uploads SET expires_at=1').run();
  await worker.scheduled({} as ScheduledController, f.env);
  assert.ok(f.media.has(saved));
  assert.ok(f.media.has('u/lee/' + trip.changes[0].after.cover_photo_uri));
  assert.ok(!f.media.has(stored));
  assert.ok(!f.media.has('u/lee/' + logo.path));

  // A receipt kept from before, which no link knows, is copied too.
  f.media.set('u/lee/receipts/old.jpg', { bytes: png(3) });
  const old = await propose('albums', 'bali', { cover_photo_uri: 'receipts/old.jpg' });
  assert.match(old.changes[0].after.cover_photo_uri, /^album-covers\//);

  // Copies count towards the open uploads of a connection.
  await decide(old.id, 'decline');
  for (let i = 0; i < 4; i++) await call('upload_receipts', { files: Array(20).fill('x.png') });
  await call('upload_receipts', { files: Array(19).fill('x.png') });
  const full = f.media.size;
  await assert.rejects(
    propose('albums', 'bali', { icon: 'receipts/old.jpg' }),
    /Too many open uploads/,
  );
  assert.equal(f.media.size, full);
  assert.match(
    (await call('describe_data', { table: 'albums' })).guidance,
    /if you do not have that tool, upload_receipts/,
  );
});

test('an edit the app would undo from a shared trip is refused, and what is the user’s own is saved', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const own = { ledger_id: 'default', currency: 'MYR', recurrence_interval: 1 };
  f.seed('accounts', 'bank', {
    ledger_id: 'default',
    type: 'debit',
    currency: 'MYR',
    name: 'Bank',
  });
  f.seed('albums', 'bali', { ledger_id: 'default', name: 'Bali trip' });
  const bill = { ...own, type: 'expense', amount: 60, date: '2026-12-09', album_group_id: 'bali' };
  f.seed('transactions', 'dinner', { ...bill, account_id: 'cash' });
  f.seed('transactions', 'theirs', { ...bill, account_id: null });
  f.seed('transaction_splits', 'payer', { transaction_id: 'theirs', is_payer: 1, amount: 0 });
  const payback = {
    ...own,
    type: 'transfer',
    from_account_id: 'cash',
    to_account_id: 'bank',
    amount: 30,
    date: '2026-12-19',
  };
  f.seed('transactions', 'dinner:t:s1', payback);
  f.seed('transaction_splits', 'share', {
    transaction_id: 'dinner',
    paid_transaction_id: 'dinner:t:s1',
    settlement_id: 's1',
    amount: 30,
  });
  // The same outside a shared trip is an ordinary split bill.
  f.seed('transactions', 'lunch-paid', payback);
  f.seed('transaction_splits', 'lunch-share', {
    transaction_id: 'lunch',
    paid_transaction_id: 'lunch-paid',
    amount: 30,
  });
  const propose = (table: string, id: string, values?: object, op = 'update') =>
    call('write_changes', {
      changes: [{ table, op, id, rev: 'old', ...(values ? { values } : {}) }],
    });
  await assert.rejects(
    propose('transactions', 'dinner:t:s1', { date: '2026-12-09' }),
    /transactions dinner:t:s1: Kept by the shared trip "Bali trip".*\(date\).*deleted and recorded again/,
  );
  await assert.rejects(propose('transactions', 'dinner', { amount: 50 }), /this bill again/);
  await assert.rejects(propose('transactions', 'theirs', { account_id: 'cash' }), /account_id/);
  await assert.rejects(propose('transactions', 'dinner:t:s1', undefined, 'delete'), /delete/);
  await assert.rejects(propose('transaction_splits', 'share', { amount: 20 }), /splits share/);
  // A part the user paid is an expense the app keeps in the trip.
  f.seed('transactions', 'theirs:x:s2', { ...bill, album_group_id: null, account_id: 'cash' });
  f.seed('transaction_splits', 'part', {
    transaction_id: 'theirs',
    paid_transaction_id: 'theirs:x:s2',
    settlement_id: 's2',
    amount: 0,
  });
  f.seed('transaction_splits', 'me', { transaction_id: 'dinner', is_self: 1, amount: 30 });
  f.seed('transaction_splits', 'unpaid', { transaction_id: 'dinner', amount: 30 });
  for (const [id, transaction_id] of [
    ['in-trip', 'theirs:x:s2'],
    ['not-in-trip', 'dinner:t:s1'],
  ])
    f.seed('album_transactions', id, { album_id: 'bali', transaction_id });
  await assert.rejects(propose('album_transactions', 'in-trip', undefined, 'delete'), /delete/);
  // Undone in the trip: its share no longer names it.
  f.seed('transactions', 'dinner:t:undone', { ...payback, deleted_at: '2026-12-20' });
  await assert.rejects(
    propose('transactions', 'dinner:t:undone', undefined, 'restore'),
    /Kept by the shared trip/,
  );
  await assert.rejects(
    propose('transactions', 'dinner', { album_category_icon: 'emoji:🍜' }),
    /album_category_icon/,
  );
  // The app only keeps an account where the user's money goes.
  // Moving a share onto a bill of the trip is for the trip too.
  await assert.rejects(
    propose('transaction_splits', 'lunch-share', { transaction_id: 'dinner' }),
    /transaction_id/,
  );
  for (const [id, payback_account_id] of [
    ['me', 'bank'],
    ['payer', 'bank'],
  ])
    await assert.rejects(propose('transaction_splits', id, { payback_account_id }), /payback/);
  for (const [table, id, values] of [
    ['transaction_splits', 'unpaid', { payback_account_id: 'bank' }],
    ['transaction_splits', 'me', { person_name: 'Myself' }],
    ['album_transactions', 'in-trip', { sort_order: 2 }],
    ['transactions', 'theirs', { details: 'Their treat' }],
    ['transaction_splits', 'part', { payback_account_id: 'bank' }],
    ['transactions', 'dinner', { account_id: 'bank' }],
    ['transactions', 'dinner:t:s1', { details: 'By transfer' }],
    ['transaction_splits', 'share', { payback_account_id: 'bank' }],
    ['transactions', 'lunch-paid', { date: '2026-12-09' }],
  ] as const)
    assert.equal((await propose(table, id, values)).status, 'pending', id);

  // It joins the trip while the change waits for the user.
  const { id } = await propose('transactions', 'lunch-paid', { date: '2026-12-09' });
  f.cloud.exec(
    "UPDATE sync_rows SET data=json_set(data,'$.album_group_id','bali') WHERE row_id='lunch'",
  );
  assert.equal((await call('confirm_changes', { id, decision: 'approve' })).status, 'conflict');
});

test('a negative amount the phone holds can be corrected, and an error names its record', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  f.seed('transactions', 'refunded', {
    ledger_id: 'default',
    type: 'income',
    currency: 'MYR',
    account_id: 'cash',
    date: '2026-12-10',
    amount: -40,
    reporting_currency: 'MYR',
    reporting_amount: -40,
    fx_rate: 1,
    recurrence_interval: 1,
  });
  const change = (id: string, values: object) => ({
    table: 'transactions',
    op: 'update',
    id,
    rev: 'old',
    values,
  });
  const propose = (...changes: object[]) => call('write_changes', { changes });
  // A bill paid back in full holds 0: it can move account, not turn negative.
  f.seed('accounts', 'usd', { ledger_id: 'default', type: 'debit', currency: 'USD', name: 'USD' });
  f.seed('transactions', 'settled', {
    ledger_id: 'default',
    type: 'expense',
    currency: 'MYR',
    account_id: 'cash',
    date: '2026-12-10',
    amount: 0,
    recurrence_interval: 1,
  });
  await propose(change('settled', { account_id: 'usd', account_amount: 0 }));
  await assert.rejects(propose(change('settled', { amount: -50 })), /Invalid amount -50/);
  const { changes } = await propose(change('refunded', { amount: -65 }));
  assert.equal(changes[0].after.amount, -65);
  assert.equal(changes[0].after.reporting_amount, -65);
  assert.equal(
    (await propose(change('refunded', { note: 'Taken back' }))).changes[0].after.note,
    'Taken back',
  );
  await assert.rejects(
    propose(change('refunded', { amount: -1 }), change('lunch', { amount: -5 })),
    /transactions lunch: Invalid amount -5: use one above zero/,
  );
  await assert.rejects(
    propose(change('refunded', { amount: -1 }), { ...change('lunch', { amount: 5 }), rev: '' }),
    /Change 2 \(transactions lunch\): Read the row/,
  );
});

test('a field that was never set is told as such when asked for', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const { rows } = await call('read_rows', {
    table: 'accounts',
    fields: ['name', 'credit_due_days_after_statement', 'include_in_totals'],
  });
  assert.deepEqual(rows[0], {
    rev: 'old',
    data: {
      id: 'cash',
      name: 'Cash',
      credit_due_days_after_statement: null,
      include_in_totals: 1,
    },
  });
  // A filter finds it by what it reads as.
  const found = async (where: object) =>
    (await call('read_rows', { table: 'accounts', where })).rows.length;
  assert.equal(await found({ include_in_totals: 1 }), 1);
  assert.equal(await found({ include_in_totals: 0 }), 0);
  assert.equal(await found({ credit_due_day: null }), 1);
});

test('a card is billed for the day it is where the user is', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-18T17:00:00Z') });
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const own = { ledger_id: 'default', currency: 'MYR' };
  f.seed('accounts', 'card', { ...own, type: 'credit', name: 'Card', credit_statement_day: 19 });
  const spent = { ...own, type: 'expense', account_id: 'card', amount: 60, date: '2026-12-09' };
  f.seed('transactions', 'dinner', spent);
  const card = async (args = {}) => {
    const { accounts } = await call('account_balances', args);
    return accounts.find(({ id }: { id: string }) => id === 'card');
  };
  // 1 AM on December 19 in Kuala Lumpur, still the 18th in UTC.
  const there = await card({ today: '2026-12-19' });
  assert.deepEqual([there.last_statement_date, there.payable], ['2026-12-19', 60]);
  const utc = await card();
  assert.deepEqual([utc.last_statement_date, utc.payable], ['2026-11-19', 0]);
  await assert.rejects(card({ today: '2026-12-25' }), /2026-12-18 in UTC/);
});

test('write_changes only names the confirmation its connection has', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { id, rpc } = await connected(f);
  const listed = async () => {
    const { tools } = (await (await rpc('tools/list')).json()).result;
    const { description } = tools.find((tool: { name: string }) => tool.name === 'write_changes');
    return {
      named: description.includes('confirm_changes'),
      there: tools.some((tool: { name: string }) => tool.name === 'confirm_changes'),
      description,
    };
  };
  const confirm = await listed();
  assert.deepEqual([confirm.named, confirm.there], [true, true]);
  await f.post(
    '/v1/mcp',
    { kind: 'connections', action: 'set_mode', account: 'lee', id, mode: 'full' },
    'session-lee',
  );
  const full = await listed();
  assert.deepEqual([full.named, full.there], [false, false]);
  assert.match(full.description, /save immediately/);
});

test('something tracked by its worth is bought and sold in money, not units', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const own = { ledger_id: 'default', currency: 'MYR' };
  f.seed('accounts', 'savings', { ...own, type: 'investment', name: 'Savings' });
  for (const [id, unit] of [
    ['epf', 'value'],
    ['fund', 'unit'],
  ])
    f.seed('investment_holdings', id, {
      ...own,
      account_id: 'savings',
      kind: 'retirement',
      name: id,
      unit,
    });
  const line = (id: string, values: object, holding_id = 'epf') => ({
    table: 'investment_entries',
    op: 'create',
    id,
    values: { holding_id, type: 'buy', date: '2026-01-05', quantity: 5000, price: 1, ...values },
  });
  const save = async (change: object) => {
    const { id } = await call('write_changes', { changes: [change] });
    return (await call('confirm_changes', { id, decision: 'approve' })).status;
  };
  const refused = (change: object) => assert.rejects(save(change), /"epf" has unit value/);
  // One EPF at 5,000 would be worth 1, at a loss of 4,999.
  await refused(line('one', { quantity: 1, price: 5000 }));
  assert.equal(await save(line('in', {})), 'applied');
  assert.equal(await save(line('gift', { quantity: 10, price: 0 })), 'applied');
  // Money that was paid is not a gift.
  await refused(line('paid', { price: 0, cash_amount: -5000 }));
  await refused(line('out', { type: 'sell', quantity: 1, price: 100 }));
  await refused(line('split', { type: 'split', quantity: 10, price: 1 }));
  const { rev } = (await call('read_rows', { table: 'investment_entries', where: { id: 'in' } }))
    .rows[0];
  const edit = { table: 'investment_entries', op: 'update', id: 'in', rev };
  await refused({ ...edit, values: { price: 3 } });
  assert.equal(await save({ ...edit, values: { quantity: 6000 } }), 'applied');
  assert.equal(await save(line('units', { quantity: 1, price: 5000 }, 'fund')), 'applied');
});

test('tags are written as the app reads them, and anything it would not show is refused', async (t) => {
  const f = fixture();
  t.after(f.close);
  const { call } = await connected(f);
  const tag = async (tags: string | null) => {
    const { rev } = (await call('read_rows', { table: 'transactions', where: { id: 'lunch' } }))
      .rows[0];
    const { id } = await call('write_changes', {
      changes: [{ table: 'transactions', op: 'update', id: 'lunch', rev, values: { tags } }],
    });
    assert.equal((await call('confirm_changes', { id, decision: 'approve' })).status, 'applied');
    return (await call('read_rows', { table: 'transactions', where: { id: 'lunch' } })).rows[0].data
      .tags;
  };
  assert.equal(await tag('#Work  #work #客户 #काम'), '#work #客户 #काम');
  for (const wrong of ['work trip', '#a,#b', '#work trip', '#'])
    await assert.rejects(tag(wrong), /hashtags separated by spaces/);
  assert.equal(await tag(''), null);
  assert.equal(await tag(null), null);
});

test('a momentary database failure is asked again by a tool, and costs a refresh nothing', async (t) => {
  const f = fixture();
  t.after(() => f.close());
  t.mock.method(console, 'warn', () => undefined);
  t.mock.method(console, 'error', () => undefined);
  const { call, token, tokens } = await connected(f);
  const inner = globalThis.fetch;
  let failures = 0;
  globalThis.fetch = async (url, init) =>
    failures-- > 0 ? new Response('', { status: 522 }) : inner(url, init);
  failures = 1;
  assert.equal((await call('read_rows', { table: 'settings' })).rows.length, 1);
  // A refresh fails at once, and the token the client holds still works.
  const refresh = { grant_type: 'refresh_token', refresh_token: tokens.refresh_token };
  failures = 1;
  assert.equal((await token(refresh)).status, 500);
  assert.equal((await token(refresh)).status, 200);
});
