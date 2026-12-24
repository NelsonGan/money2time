import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import type { Env } from '../src/env.ts';
import worker from '../src/index.ts';
import { CLOUD_SCHEMA_SQL } from '../src/turso.ts';

export const origin = 'https://mcp.money2time.com';
export const phone = 'm2t_00000000-0000-4000-8000-000000000001';
export function fixture() {
  const auth = new DatabaseSync(':memory:');
  auth.exec(readFileSync(new URL('../../../d1/cloud-sync/schema.sql', import.meta.url), 'utf8'));
  const cloud = new DatabaseSync(':memory:');
  CLOUD_SCHEMA_SQL.forEach((sql) => cloud.exec(sql));
  const now = Date.now();
  for (const user of ['lee', 'sam']) {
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
  const notices: string[] = [];
  const media = new Map<string, { bytes: Uint8Array; contentType?: string }>();
  const env = {
    MEDIA: {
      async head(key: string) {
        return media.has(key) ? { key } : null;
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
            return { meta: stmt.run(...values) };
          },
        };
      },
      batch: (stmts: any[]) => Promise.all(stmts.map((s) => s.all())),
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
    assert.equal(String(url), 'http://local/v2/pipeline');
    const execute = (stmt: any) => {
      const query = cloud.prepare(stmt.sql);
      const values = (stmt.args ?? []).map((a: any) =>
        a.type === 'integer' ? Number(a.value) : (a.value ?? null),
      );
      const rows = query.all(...values);
      return {
        cols: query.columns(),
        rows: rows.map((row) => Object.values(row).map((value) => ({ type: 'text', value }))),
      };
    };
    const results = JSON.parse(String(init?.body)).requests.map((r: any) => {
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
    media,
    close() {
      globalThis.fetch = original;
      auth.close();
      cloud.close();
    },
  };
}
