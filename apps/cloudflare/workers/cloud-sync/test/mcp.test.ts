import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import worker from '../src/index.ts';
import { digest } from '../src/mcp/access.ts';
import { fixture, origin } from './mcpFixture.ts';
import { generate, withPhone } from './mcpSchema.mjs';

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

type Fixture = ReturnType<typeof fixture>;
const redirect_uri = 'https://assistant.example/callback';
const resource = origin + '/mcp';
const verifier = 'v'.repeat(64);
async function authorization(f: Fixture) {
  const { client_id } = await (
    await f.post('/oauth/register', { redirect_uris: [redirect_uri] })
  ).json();
  const params = new URLSearchParams({
    client_id,
    redirect_uri,
    resource,
    response_type: 'code',
    state: 'test-state',
    code_challenge: await digest(verifier),
    code_challenge_method: 'S256',
  });
  const authorize = () => f.send('/oauth/authorize?' + params);
  const response = await authorize();
  assert.equal(response.status, 302);
  const id = response.headers.get('location')!.split('/').pop()!;
  async function token(body: Record<string, string>) {
    return f.send('/oauth/token', {
      method: 'POST',
      body: new URLSearchParams({ client_id, resource, ...body }),
    });
  }
  async function exchange(readOnly = false) {
    const answer = await f.post('/v1/mcp', {
      id,
      action: 'approve',
      kind: 'connect',
      account: 'lee',
      mode: readOnly ? 'read' : 'confirm',
    });
    assert.equal(answer.status, 200);
    const url = new URL((await answer.json()).redirect);
    assert.equal(url.searchParams.get('state'), 'test-state');
    assert.equal(url.searchParams.get('iss'), origin);
    const code = url.searchParams.get('code')!;
    return { code, code_verifier: verifier, redirect_uri, grant_type: 'authorization_code' };
  }
  return { token, exchange, id, params, authorize };
}

async function connected(f: Fixture) {
  assert.equal((await f.link()).status, 200);
  const a = await authorization(f);
  const tokens = await (await a.token(await a.exchange())).json();
  const rpc = (method: string, params = {}, token = tokens.access_token) =>
    f.post('/mcp', { jsonrpc: '2.0', id: 1, method, params }, token);
  const call = async (name: string, args = {}) => {
    const res = await rpc('tools/call', { name, arguments: args });
    assert.equal(res.status, 200);
    const { result } = await res.json();
    assert.ok(!result.isError, result.content[0].text);
    return JSON.parse(result.content[0].text);
  };
  return { rpc, call, tokens, ...a };
}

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
  assert.equal((await (await rpc('tools/list')).json()).result.tools.length, 6);
  assert.equal((await call('describe_data')).tables.length, 23);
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
  assert.equal(
    await apply({ ...create, values: { ...create.values, account_id: 'missing' } }),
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
  const root = await f.send('/');
  assert.equal(root.headers.get('Location'), 'https://group.money2time.com/mcp');
  for (const path of ['/api/auth/ok', '/v1/account', '/v1/mcp', '/v1/sync/credentials']) {
    assert.equal((await worker.fetch(new Request(origin + path), f.env)).status, 404);
  }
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
  assert.equal(result.tools.length, 4);
  assert.ok(result.tools.every((tool: any) => tool.annotations.readOnlyHint));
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
  globalThis.fetch = async (url, init) => {
    calls++;
    assert.equal(String(url), id);
    assert.equal(init?.redirect, 'error');
    return Response.json(doc);
  };
  a.params.set('client_id', 'https://other.example/client.json');
  assert.equal((await a.authorize()).status, 400);
  assert.equal(calls, 0);
  a.params.set('client_id', id);
  assert.equal((await a.authorize()).status, 302);
  doc.client_id = 'https://chatgpt.com/other';
  assert.equal((await a.authorize()).status, 400);
  doc.client_id = id;
  a.params.set('redirect_uri', redirect_uri + '/other');
  assert.equal((await a.authorize()).status, 400);
  assert.equal(calls, 3);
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
  assert.equal((await send('resources/list')).status, 404);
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
  assert.equal((await retry()).structuredContent.status, 'applied');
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
      accounts: { name: 'Wallet', currency: 'MYR', type: 'debit' },
      categories: { name: 'Meals', type: 'expense', icon: 'food' },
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
      items: { name: 'Bag', icon_id: 'bag', purchase_date: '2026-12-16', currency: 'MYR' },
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
    };
    const tables = (await call('describe_data')).tables;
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
  assert.equal((await (await rpc('tools/list')).json()).result.tools.length, 5);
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
