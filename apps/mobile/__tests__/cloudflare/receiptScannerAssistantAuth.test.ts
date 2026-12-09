// The assistant asks only for a signed-in app: POST /assistant and
// /assistant/credits need the Cloud Sync session token, the cloud-sync Worker
// (CLOUD_SYNC_PRO) says whose it is, and credits are that account's.
import { createHmac, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

jest.mock('../../../cloudflare/workers/receipt-scanner/src/revenuecat', () => ({
  getEntitlement: jest.fn(async () => ({ isPro: false })),
}));

const worker = require('../../../cloudflare/workers/receipt-scanner/src/index').default;
const { getEntitlement } = require('../../../cloudflare/workers/receipt-scanner/src/revenuecat');

const SCHEMA = join(__dirname, '../../../cloudflare/d1/receipt-scanner/schema.sql');
const SECRET = 'assistant-test-secret';
const SESSIONS: Record<string, string> = { 'token-a': 'acct_a', 'token-b': 'acct_b' };

function d1(db: DatabaseSync) {
  return {
    prepare: (sql: string) => ({
      bind: (...args: (string | number | null)[]) => {
        const statement = () => db.prepare(sql.replace(/\?(\d+)/g, ':p$1'));
        const params = () => Object.fromEntries(args.map((value, i) => [`p${i + 1}`, value]));
        return {
          first: async () => statement().get(params()) ?? null,
          run: async () => ({ meta: { changes: Number(statement().run(params()).changes) } }),
        };
      },
    }),
  };
}

let db: DatabaseSync;
let env: Record<string, unknown>;
const ctx = { waitUntil: () => {} };

beforeAll(() => {
  if (!globalThis.crypto?.subtle) Object.defineProperty(globalThis, 'crypto', { value: webcrypto });
});

beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec(readFileSync(SCHEMA, 'utf8'));
  env = {
    MONEY2TIME_D1_RECEIPT_SCANNER: d1(db),
    MONEY2TIME_REQUEST_SIGNING_KEY: SECRET,
    ASSISTANT_FREE_CREDITS: '10',
    CLOUD_SYNC_PRO: {
      installHasPro: async () => false,
      accountForSession: jest.fn(async (token: string) => SESSIONS[token] ?? null),
    },
  };
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  (getEntitlement as jest.Mock).mockClear();
});

afterEach(() => {
  db.close();
  jest.restoreAllMocks();
});

function post(path: string, appUserId: string, token?: string, body: object = {}): Request {
  const timestamp = String(Date.now());
  const signature = createHmac('sha256', SECRET).update(`${timestamp}.${appUserId}`).digest('hex');
  return new Request(`https://scanner.test${path}`, {
    method: 'POST',
    headers: {
      'X-Signature': signature,
      'X-Timestamp': timestamp,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ appUserId, ...body }),
  });
}

it("exports only functions from the Worker's main module, as workerd requires", () => {
  // workerd reads every named export of the main module as an entrypoint and
  // will not start on a constant; shared values live in other modules.
  const main = require('../../../cloudflare/workers/receipt-scanner/src/index');
  const others = Object.entries(main).filter(
    ([name, value]) => name !== 'default' && name !== '__esModule' && typeof value !== 'function',
  );
  expect(others.map(([name]) => name)).toEqual([]);
});

const question = {
  conversationId: 'c1',
  questionId: 'question-1',
  messages: [{ role: 'user', content: [{ type: 'text', text: 'How much did I spend?' }] }],
};

it('asks a signed-out app to sign in, before any credit is taken', async () => {
  for (const path of ['/assistant', '/assistant/credits']) {
    const response = await worker.fetch(post(path, 'm2t_phone1', undefined, question), env, ctx);
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'sign_in' });
  }
  const expired = await worker.fetch(post('/assistant', 'm2t_phone1', 'gone', question), env, ctx);
  expect(expired.status).toBe(401);
  expect(await expired.json()).toEqual({ error: 'sign_in' });
  expect(db.prepare('SELECT COUNT(*) AS n FROM assistant_questions').get()).toEqual({ n: 0 });
  // A signed-out request never reaches RevenueCat.
  expect(getEntitlement).not.toHaveBeenCalled();
});

it('rate-limits the credits route like the steps', async () => {
  env.ASSISTANT_LIMITER = { limit: async () => ({ success: false }) };
  const response = await worker.fetch(
    post('/assistant/credits', 'm2t_phone1', 'token-a'),
    env,
    ctx,
  );
  expect(response.status).toBe(429);
  expect(await response.json()).toEqual({ error: 'rate_limited' });
  expect(getEntitlement).not.toHaveBeenCalled();
});

it("reads the account's credits, the same from every phone signed in to it", async () => {
  db.prepare(
    `INSERT INTO assistant_usage (account_id, interval_unit, window_start, count, expires_at)
     VALUES ('acct_a', 'month', ?, 4, ?)`,
  ).run(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1), Date.now() + 86400000);
  for (const phone of ['m2t_phone1', 'm2t_phone2']) {
    const response = await worker.fetch(post('/assistant/credits', phone, 'token-a'), env, ctx);
    expect(response.status).toBe(200);
    expect((await response.json()).credits).toMatchObject({ limit: 10, used: 4, remaining: 6 });
  }
  const other = await worker.fetch(post('/assistant/credits', 'm2t_phone1', 'token-b'), env, ctx);
  expect((await other.json()).credits).toMatchObject({ used: 0, remaining: 10 });
});

it('still checks the app signature first', async () => {
  const request = post('/assistant/credits', 'm2t_phone1', 'token-a');
  request.headers.set('X-Signature', 'forged');
  const response = await worker.fetch(request, env, ctx);
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({ error: 'unauthorized' });
  expect(
    (env.CLOUD_SYNC_PRO as { accountForSession: jest.Mock }).accountForSession,
  ).not.toHaveBeenCalled();
});

describe('what a failed step costs', () => {
  const answer = (content: string | null) =>
    new Response(
      JSON.stringify({
        choices: [{ finish_reason: 'stop', message: { content } }],
        usage: { prompt_tokens: 900, completion_tokens: 40 },
      }),
      { status: 200 },
    );
  const timeout = () =>
    Object.assign(new Error('The operation timed out.'), { name: 'TimeoutError' });
  const used = () =>
    (db.prepare('SELECT COALESCE(SUM(count), 0) AS n FROM assistant_usage').get() as { n: number })
      .n;
  const ask = () => worker.fetch(post('/assistant', 'm2t_phone1', 'token-a', question), env, ctx);

  it('costs nothing when no model answered (HTTP errors, no capacity)', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 503 }));
    expect((await ask()).status).toBe(502);
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 429 }));
    const capacity = await ask();
    expect(capacity.status).toBe(429);
    expect((await capacity.json()).error).toBe('capacity');
    expect(used()).toBe(0);
    expect(db.prepare('SELECT COUNT(*) AS n FROM assistant_questions').get()).toEqual({ n: 0 });
  });

  it('keeps the credit when a model ran out of time, and the retry under the id is free', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(timeout());
    const failed = await ask();
    expect(failed.status).toBe(502);
    expect((await failed.json()).credits).toMatchObject({ used: 1 });
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(answer('You spent **RM10**.'));
    const retry = await ask();
    expect(retry.status).toBe(200);
    expect(used()).toBe(1);
  });

  it('keeps the credit when the models answered with nothing usable', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(async () => answer(null));
    expect((await ask()).status).toBe(502);
    expect(used()).toBe(1);
  });

  it('sends steps to the dev bridge only on this machine', async () => {
    const fetch = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () =>
        Response.json({ content: [{ type: 'text', text: 'Hi' }], stop_reason: 'end_turn' }),
      );
    env.ASSISTANT_DEV_BRIDGE = 'https://bridge.example.com';
    await ask();
    expect(String(fetch.mock.calls[0][0])).toMatch(/^https:\/\/openrouter\.ai\//);
    fetch.mockClear();
    env.ASSISTANT_DEV_BRIDGE = 'http://127.0.0.1:8790/';
    expect((await ask()).status).toBe(200);
    expect(String(fetch.mock.calls[0][0])).toBe('http://127.0.0.1:8790/step');
  });
});
