// The daily limits on emailed sign-in codes, through Better Auth itself on the
// real schema.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test, type TestContext } from 'node:test';

import { DAY_MS, giveBackDailyUse, underDailyLimit } from '../src/dailyLimit.ts';
import type { Env } from '../src/env.ts';
import worker from '../src/index.ts';

const EMAIL = 'mei@example.test';

function fixture(t: TestContext) {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../../../d1/cloud-sync/schema.sql', import.meta.url), 'utf8'));
  t.after(() => db.close());
  type Value = string | number | null;
  const prepare = (sql: string) => {
    const numbered = /\?\d/.test(sql);
    const statement = db.prepare(numbered ? sql.replace(/\?(\d+)/g, ':p$1') : sql);
    let values: Value[] = [];
    const named = () => Object.fromEntries(values.map((value, i) => [`p${i + 1}`, value]));
    const rows = () => (numbered ? statement.all(named()) : statement.all(...values));
    const answer = async () => {
      const results = rows();
      const { n } = db.prepare('SELECT changes() AS n').get() as { n: number };
      return { results, meta: { changes: n } };
    };
    return {
      bind(...args: Value[]) {
        values = args;
        return this;
      },
      all: answer,
      run: answer,
      first: async () => rows()[0] ?? null,
    };
  };
  const codes: string[] = [];
  let address = 0;
  const env = {
    BETTER_AUTH_URL: 'https://sync.example',
    BETTER_AUTH_SECRET: 'test-secret-for-sign-in-limits-0123456789',
    GOOGLE_CLIENT_IDS: 'google-client',
    APPLE_CLIENT_IDS: 'apple-client',
    APPLE_APP_BUNDLE_IDENTIFIER: 'com.example.app',
    EMAIL_FROM: 'hello@example.test',
    EMAIL: {
      send: async ({ text }: { text: string }) => {
        codes.push(/\b\d{6}\b/.exec(text)![0]);
      },
    },
    AUTH_DB: {
      prepare,
      batch: (statements: { all: () => Promise<unknown> }[]) =>
        Promise.all(statements.map((statement) => statement.all())),
      exec: async () => ({ count: 0, duration: 0 }),
    },
  } as unknown as Env;
  // Each request from its own address, so only the limits per email apply.
  const post = (path: string, body: unknown) =>
    worker.fetch(
      new Request(`https://sync.example/api/auth${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'cf-connecting-ip': `203.0.113.${(address += 1)}`,
        },
        body: JSON.stringify(body),
      }),
      env,
    );
  return {
    db,
    env,
    codes,
    post,
    send: (email = EMAIL) => post('/email-otp/send-verification-otp', { email, type: 'sign-in' }),
    enter: (otp: string, email = EMAIL) => post('/sign-in/email-otp', { email, otp }),
    /** Moves every running day back, as time passing would. */
    later: (ms: number) =>
      db.prepare('UPDATE daily_counts SET started_at = started_at - ?').run(ms),
  };
}

const wrong = (code: string) => (code === '000000' ? '000001' : '000000');

test('an address is sent ten codes in a day, however it is written', async (t) => {
  const { codes, send, later, db } = fixture(t);
  for (let i = 0; i < 10; i += 1) {
    assert.equal((await send(i % 2 ? EMAIL : EMAIL.toUpperCase())).status, 200);
  }
  const over = await send();
  assert.equal(over.status, 429);
  assert.deepEqual(await over.json(), { error: 'rate_limited' });
  assert.equal(codes.length, 10);
  assert.equal((await send('ann@example.test')).status, 200);
  // The address itself is not kept with its count.
  const keys = db.prepare('SELECT key FROM daily_counts').all() as { key: string }[];
  assert.ok(keys.every(({ key }) => /^code-sent:[0-9a-f]{32}$/.test(key)));
  later(DAY_MS);
  assert.equal((await send()).status, 200);
});

test('wrong codes for an address are limited over the day, across codes', async (t) => {
  const { codes, send, enter, later } = fixture(t);
  for (let code = 0; code < 4; code += 1) {
    assert.equal((await send()).status, 200);
    for (let i = 0; i < 5; i += 1) {
      assert.equal((await enter(wrong(codes.at(-1)!))).status, 400);
    }
  }
  assert.equal((await send()).status, 200);
  const over = await enter(codes.at(-1)!);
  assert.equal(over.status, 429);
  assert.deepEqual(await over.json(), { error: 'rate_limited' });
  later(DAY_MS);
  assert.equal((await enter(codes.at(-1)!)).status, 200);
});

test('attempts at once cannot pass the limit together', async (t) => {
  const { send, enter, codes, db } = fixture(t);
  await send();
  await enter(wrong(codes[0]!));
  // Two wrong codes left today, and four tries left on this code.
  db.prepare(`UPDATE daily_counts SET count = 18 WHERE key LIKE 'code-wrong:%'`).run();
  // In bursts: of the guesses in one, only the first finds the code to compare.
  for (let burst = 0; burst < 6; burst += 1) {
    await Promise.all(Array.from({ length: 5 }, () => enter(wrong(codes[0]!))));
  }
  // Better Auth keeps the tries used at the end of the code's row.
  const { value } = db.prepare('SELECT value FROM verification').get() as { value: string };
  assert.equal(value.split(':').at(-1), '3');
  assert.equal(counted(db, 'code-wrong'), 20);
});

test('uses counted at once cannot share the last one', async (t) => {
  const { env } = fixture(t);
  const allowed = await Promise.all(
    Array.from({ length: 30 }, () => underDailyLimit(env, 'k', 20)),
  );
  assert.equal(allowed.filter(Boolean).length, 20);
});

test('only the guess that was compared counts among several at once', async (t) => {
  const { send, enter, codes, db } = fixture(t);
  await send();
  await Promise.all(Array.from({ length: 15 }, () => enter(wrong(codes[0]!))));
  const { value } = db.prepare('SELECT value FROM verification').get() as { value: string };
  assert.equal(counted(db, 'code-wrong'), Number(value.split(':').at(-1)));
});

test('a code is stored the way Better Auth stores a hashed one', async (t) => {
  const { send, codes, db } = fixture(t);
  await send();
  const { value } = db.prepare('SELECT value FROM verification').get() as { value: string };
  const hash = createHash('sha256').update(codes[0]!).digest('base64url');
  assert.equal(value, `${hash}:0`);
});

test('signing in does not use up the allowance', async (t) => {
  const { send, enter, codes, db } = fixture(t);
  await send();
  const response = await enter(codes[0]!);
  assert.equal(response.status, 200);
  const row = db.prepare(`SELECT count FROM daily_counts WHERE key LIKE 'code-wrong:%'`).get();
  assert.equal(row!.count, 0);
});

test('a code sign-in without an address is refused', async (t) => {
  const { post } = fixture(t);
  assert.equal((await post('/sign-in/email-otp', { otp: '123456' })).status, 400);
  assert.equal((await post('/email-otp/send-verification-otp', { type: 'sign-in' })).status, 400);
});

test('the nightly cleanup and Better Auth’s own leave a running day alone', async (t) => {
  const { env, send, later, db } = fixture(t);
  const EVENT = 'album-share:u1';
  assert.equal(await underDailyLimit(env, EVENT, 1), true);
  later(DAY_MS - 60_000);
  // Better Auth clears its rate-limit rows when a window of its own ends.
  await send();
  db.prepare('UPDATE "rateLimit" SET "lastRequest" = "lastRequest" - 120000').run();
  await send('ann@example.test');
  await worker.scheduled!({} as ScheduledController, { ...env, MEDIA: {} } as Env).catch(() => {});
  assert.equal(await underDailyLimit(env, EVENT, 1), false);
  later(60_000);
  await worker.scheduled!({} as ScheduledController, { ...env, MEDIA: {} } as Env).catch(() => {});
  assert.equal(db.prepare('SELECT 1 FROM daily_counts WHERE key = ?').get(EVENT), undefined);
});

const counted = (db: DatabaseSync, what: string) =>
  (db.prepare(`SELECT count FROM daily_counts WHERE key LIKE ?`).get(`${what}:%`)?.count ??
    0) as number;

test('a code the mailer refused is not counted', async (t) => {
  const { env, send, db } = fixture(t);
  env.EMAIL = { send: async () => Promise.reject(new Error('down')) } as unknown as Env['EMAIL'];
  await send();
  assert.equal(counted(db, 'code-sent'), 0);
});

test('only a code that was compared and was wrong is counted', async (t) => {
  const { send, enter, codes, db } = fixture(t);
  await send();
  for (let i = 0; i < 5; i += 1) await enter(wrong(codes[0]!));
  assert.equal(counted(db, 'code-wrong'), 5);
  // The code has had its five tries, so this one is not looked at.
  assert.equal((await enter(codes[0]!)).status, 403);
  assert.equal(counted(db, 'code-wrong'), 5);
});

test('guesses with no code waiting do not lock the owner out', async (t) => {
  const { send, enter, codes, db } = fixture(t);
  // Nothing was ever sent to this address.
  for (let i = 0; i < 25; i += 1) assert.equal((await enter('000000')).status, 400);
  assert.equal(counted(db, 'code-wrong'), 0);
  await send();
  assert.equal((await enter(codes[0]!)).status, 200);
  // Used, so sending it again compares nothing.
  assert.equal((await enter(codes[0]!)).status, 400);
  assert.equal(counted(db, 'code-wrong'), 0);
  // Better Auth looks for a code under the address as written, spaces included.
  await send();
  for (let i = 0; i < 25; i += 1) await enter('000000', ` ${EMAIL}`);
  assert.equal(counted(db, 'code-wrong'), 0);
  // Out of tries, so gone: the next guess compares nothing either.
  await send();
  for (let i = 0; i < 5; i += 1) await enter(wrong(codes[2]!));
  assert.equal((await enter(codes[2]!)).status, 403);
  assert.equal((await enter(codes[2]!)).status, 400);
  assert.equal(counted(db, 'code-wrong'), 5);
});

test('a refused use is not counted, so giving one back frees one', async (t) => {
  const { env } = fixture(t);
  assert.equal(await underDailyLimit(env, 'k', 1), true);
  assert.equal(await underDailyLimit(env, 'k', 1), false);
  await giveBackDailyUse(env, 'k');
  assert.equal(await underDailyLimit(env, 'k', 1), true);
});

test('a sign-in that breaks off is not counted', async (t) => {
  const { env, send, enter, db } = fixture(t);
  const { prepare } = env.AUTH_DB;
  env.AUTH_DB.prepare = (sql: string) => {
    if (/"rateLimit"/i.test(sql)) throw new Error('down');
    return prepare(sql);
  };
  await send();
  await enter('000000');
  assert.equal(counted(db, 'code-sent'), 0);
  assert.equal(counted(db, 'code-wrong'), 0);
});
