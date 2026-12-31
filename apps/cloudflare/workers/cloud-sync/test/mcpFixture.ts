import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import type { Env } from '../src/env.ts';
import worker from '../src/index.ts';
import { digest } from '../src/mcp/access.ts';
import { CLOUD_SCHEMA_SQL } from '../src/turso.ts';

export const origin = 'https://mcp.money2time.com';
export const phone = 'm2t_00000000-0000-4000-8000-000000000001';
export function fixture() {
  const auth = new DatabaseSync(':memory:');
  auth.exec(readFileSync(new URL('../../../d1/cloud-sync/schema.sql', import.meta.url), 'utf8'));
  const cloud = new DatabaseSync(':memory:');
  CLOUD_SCHEMA_SQL.forEach((sql) => cloud.exec(sql));
  const now = Date.now();
  for (const user of ['lee', 'sam', 'mia']) {
    auth
      .prepare('INSERT INTO user VALUES(?,?,?,1,NULL,?,?)')
      .run(user, user, user + '@example.com', now, now);
    auth
      .prepare('INSERT INTO session VALUES(?,?,?,?,?,NULL,NULL,?)')
      .run(user, new Date(now + 365 * 86400000).toISOString(), 'session-' + user, now, now, user);
  }
  auth.prepare("INSERT INTO account_phones VALUES('lee',?,?,?)").run(phone, now, now);
  auth.prepare("INSERT INTO pro_links VALUES('lee',?,1,?)").run(phone, now);
  auth.exec("INSERT INTO sync_databases VALUES('lee','personal','http://local',NULL,NULL)");
  function seed(table: string, id: string, data: object) {
    cloud
      .prepare("INSERT OR REPLACE INTO sync_rows VALUES(?,?,?,'old','phone',?)")
      .run(table, id, JSON.stringify({ id, ...data }), now);
  }
  seed('settings', 'primary', { currency_code: 'MYR', app_user_id: 'private' });
  seed('ledgers', 'default', {});
  seed('accounts', 'cash', { ledger_id: 'default', type: 'debit', currency: 'MYR', name: 'Cash' });
  seed('transactions', 'lunch', {
    ledger_id: 'default',
    type: 'expense',
    currency: 'MYR',
    account_id: 'cash',
    date: '2026-12-16',
    amount: 12,
    note: 'Lunch',
    recurrence_pattern: 'none',
    recurrence_interval: 1,
    newer_column: 'preserved',
  });
  /** The databases of shared albums, by their address (`share`). */
  const groups = new Map<string, DatabaseSync>();
  /** Runs before a transaction on a database is saved: another write landing first. */
  const before: { group?: () => void; personal?: () => void } = {};
  /** What the notifications Worker was asked to send. */
  const pushes: any[] = [];
  const notices: string[] = [];
  const media = new Map<string, { bytes: Uint8Array; contentType?: string }>();
  const env = {
    MEDIA: {
      async head(key: string) {
        const held = media.get(key);
        return held ? { key, size: held.bytes.byteLength } : null;
      },
      async list({ prefix }: { prefix: string }) {
        const objects = [...media]
          .filter(([key]) => key.startsWith(prefix))
          .map(([key, { bytes }]) => ({ key, size: bytes.byteLength }));
        return { objects, truncated: false };
      },
      async get(key: string) {
        const held = media.get(key);
        return held ? { key, arrayBuffer: async () => new Uint8Array(held.bytes).buffer } : null;
      },
      async put(key: string, value: ArrayBuffer | ReadableStream, options?: any) {
        const bytes = new Uint8Array(await new Response(value).arrayBuffer());
        media.set(key, { bytes, contentType: options?.httpMetadata?.contentType });
        return { key };
      },
      async delete(key: string) {
        media.delete(key);
      },
    },
    BETTER_AUTH_URL: 'https://sync.example',
    MCP_ORIGIN: origin,
    BETTER_AUTH_SECRET: 'fixture-secret-for-the-cloud-sync-worker',
    LOCAL_SYNC_URL: 'http://local',
    DEV_ASSUME_PRO: 'cached',
    NOTIFICATIONS: { send: async (requests: any[]) => void pushes.push(...requests) },
    AUTH_DB: {
      prepare(sql: string) {
        const stmt = auth.prepare(sql.replace(/\?(\d+)/g, ':p$1'));
        let values: any[] = [];
        return {
          bind(...params: any[]) {
            values = sql.includes('?1')
              ? [Object.fromEntries(params.map((v, i) => ['p' + (i + 1), v]))]
              : params;
            return this;
          },
          async first() {
            return stmt.get(...values) ?? null;
          },
          async all() {
            return { results: stmt.all(...values) };
          },
          async run() {
            return { results: [], meta: stmt.run(...values) };
          },
          /** As `batch` runs it: its rows, or for a plain write how many it changed. */
          batched() {
            return /^\s*select|\breturning\b/i.test(sql) ? this.all() : this.run();
          },
        };
      },
      batch: (stmts: any[]) => Promise.all(stmts.map((s) => s.batched())),
    },
    SYNC_HUB: {
      idFromName: (user: string) => user,
      get: (user: string) => ({
        fetch: async (_: string, init: RequestInit) => {
          notices.push(user + ':' + JSON.parse(String(init.body)).channel);
        },
      }),
    },
  } as unknown as Env;

  // The real Worker and its Hrana adapter run against the two SQLite
  // databases. Replace only the network hop to Turso.
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const host = String(url).replace(/\/v2\/pipeline$/, '');
    const database = host === 'http://local' ? cloud : groups.get(host)!;
    assert.ok(database, String(url));
    const requests = JSON.parse(String(init?.body)).requests;
    if (requests.some((r: any) => r.batch?.steps.some((step: any) => step.stmt.sql === 'COMMIT'))) {
      const which = database === cloud ? 'personal' : 'group';
      const meanwhile = before[which];
      delete before[which];
      meanwhile?.();
    }
    const execute = (stmt: any) => {
      const query = database.prepare(stmt.sql);
      const values = (stmt.args ?? []).map((a: any) =>
        a.type === 'integer' ? Number(a.value) : (a.value ?? null),
      );
      const rows = query.all(...values);
      return {
        cols: query.columns(),
        rows: rows.map((row) => Object.values(row).map((value) => ({ type: 'text', value }))),
      };
    };
    const results = requests.map((r: any) => {
      if (r.type === 'close') return { type: 'ok' };
      let result;
      if (r.stmt) result = execute(r.stmt);
      else {
        const step_results: any[] = [],
          step_errors: any[] = [];
        for (const { condition, stmt } of r.batch.steps) {
          const run =
            !condition ||
            (condition.type === 'ok'
              ? !!step_results[condition.step]
              : !step_results[condition.cond.step]);
          try {
            step_results.push(run ? execute(stmt) : null);
            step_errors.push(null);
          } catch (error) {
            step_results.push(null);
            step_errors.push({ message: String(error) });
          }
        }
        result = { step_results, step_errors };
      }
      return { type: 'ok', response: { result } };
    });
    return Response.json({ results });
  };
  /** Shares the album `id` from `owner` with `members`, in a database of its own. */
  async function share(id: string, name: string, owner = 'lee', members = ['sam']) {
    const url = 'http://group-' + id;
    const group = new DatabaseSync(':memory:');
    CLOUD_SCHEMA_SQL.forEach((sql) => group.exec(sql));
    groups.set(url, group);
    auth
      .prepare(
        'INSERT INTO shared_ledgers(id,ledger_id,owner_user_id,name,db_name,db_url,created_at) VALUES(?,?,?,?,?,?,?)',
      )
      .run('share-' + id, id, owner, name, 'group-' + id, url, now);
    auth.prepare('INSERT INTO shared_albums(ledger_id) VALUES(?)').run('share-' + id);
    for (const member of members)
      auth.prepare('INSERT INTO ledger_members VALUES(?,?,?)').run('share-' + id, member, now);
    for (const member of [owner, ...members]) {
      const joined = await send(`/v1/ledgers/share-${id}/album`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer session-' + member },
        body: JSON.stringify({ action: 'join', name: member[0].toUpperCase() + member.slice(1) }),
      });
      assert.equal(joined.status, 200);
    }
    return group;
  }
  const send = (path: string, init: RequestInit = {}) =>
    worker.fetch(
      new Request((path.startsWith('/v1/') ? env.BETTER_AUTH_URL : origin) + path, init),
      env,
    );
  const post = (path: string, body: unknown, token = 'session-lee') =>
    send(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
      body: JSON.stringify(body),
    });
  const link = () => post('/v1/account/status', { appUserId: phone });
  const decide = (
    id: string,
    action: string,
    kind = 'review',
    account = 'lee',
    token = 'session-' + account,
  ) => post('/v1/mcp', { kind, id, action, account }, token);
  return {
    auth,
    cloud,
    seed,
    env,
    send,
    post,
    decide,
    link,
    notices,
    pushes,
    before,
    share,
    media,
    close() {
      globalThis.fetch = original;
      for (const group of groups.values()) group.close();
      auth.close();
      cloud.close();
    },
  };
}

export type Fixture = ReturnType<typeof fixture>;
export const redirect_uri = 'https://assistant.example/callback';
export const resource = origin + '/mcp';
export const verifier = 'v'.repeat(64);
/** An assistant registered with `callback`, waiting for the user to allow it. */
export async function authorization(f: Fixture, callback = redirect_uri) {
  const { client_id } = await (
    await f.post('/oauth/register', { redirect_uris: [callback] })
  ).json();
  const params = new URLSearchParams({
    client_id,
    redirect_uri: callback,
    resource,
    response_type: 'code',
    state: 'test-state',
    code_challenge: await digest(verifier),
    code_challenge_method: 'S256',
  });
  const authorize = () => f.send('/oauth/authorize?' + params);
  const response = await authorize();
  assert.equal(response.status, 302);
  const location = response.headers.get('location')!;
  // The connection page is on the MCP host itself, not the groups website.
  assert.match(location, new RegExp('^' + origin + '/connect/[a-f0-9]{64}$'));
  const id = location.split('/').pop()!;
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
    return {
      code,
      code_verifier: verifier,
      redirect_uri: callback,
      grant_type: 'authorization_code',
    };
  }
  return { token, exchange, id, params, authorize };
}

/** An assistant connected in Confirm mode, with its tools ready to call. */
export async function connected(f: Fixture, callback = redirect_uri) {
  assert.equal((await f.link()).status, 200);
  const a = await authorization(f, callback);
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
