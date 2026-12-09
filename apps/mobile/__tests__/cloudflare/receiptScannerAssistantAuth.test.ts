// The assistant asks only for a signed-in app: POST /assistant,
// /assistant/credits and /assistant/cancel need the Cloud Sync session token,
// the cloud-sync Worker (CLOUD_SYNC_PRO) says whose it is and whether that
// account has Pro, and credits are that account's.
import { createHmac, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { fakeD1 } from '../helpers/d1';

const worker = require('../../../cloudflare/workers/receipt-scanner/src/index').default;

const SCHEMA = join(__dirname, '../../../cloudflare/d1/receipt-scanner/schema.sql');
const SECRET = 'assistant-test-secret';
// token-b's account has Pro (a purchase linked to it), whichever phone asks.
const SESSIONS: Record<string, { accountId: string; isPro: boolean }> = {
  'token-a': { accountId: 'acct_a', isPro: false },
  'token-b': { accountId: 'acct_b', isPro: true },
};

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
    MONEY2TIME_D1_RECEIPT_SCANNER: fakeD1(db),
    MONEY2TIME_REQUEST_SIGNING_KEY: SECRET,
    ASSISTANT_FREE_CREDITS: '10',
    ASSISTANT_PRO_CREDITS: '300',
    CLOUD_SYNC_PRO: {
      installHasPro: async () => false,
      sessionAccount: jest.fn(async (token: string) => SESSIONS[token] ?? null),
    },
  };
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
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
  for (const path of ['/assistant', '/assistant/credits', '/assistant/cancel']) {
    const response = await worker.fetch(post(path, 'm2t_phone1', undefined, question), env, ctx);
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'sign_in' });
  }
  const expired = await worker.fetch(post('/assistant', 'm2t_phone1', 'gone', question), env, ctx);
  expect(expired.status).toBe(401);
  expect(await expired.json()).toEqual({ error: 'sign_in' });
  expect(db.prepare('SELECT COUNT(*) AS n FROM assistant_question_charges').get()).toEqual({
    n: 0,
  });
});

it('rate-limits every route per address, before anything is read', async () => {
  env.ASSISTANT_LIMITER = { limit: async () => ({ success: false }) };
  for (const path of ['/assistant', '/assistant/credits', '/assistant/cancel']) {
    const response = await worker.fetch(post(path, 'm2t_phone1', 'token-a', question), env, ctx);
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: 'rate_limited' });
  }
  expect(
    (env.CLOUD_SYNC_PRO as { sessionAccount: jest.Mock }).sessionAccount,
  ).not.toHaveBeenCalled();
});

it('rate-limits each account, whatever address it asks from', async () => {
  const keys: string[] = [];
  env.ASSISTANT_ACCOUNT_LIMITER = {
    limit: async ({ key }: { key: string }) => {
      keys.push(key);
      return { success: key !== 'acct_a' };
    },
  };
  for (const path of ['/assistant', '/assistant/credits', '/assistant/cancel']) {
    const response = await worker.fetch(post(path, 'm2t_phone1', 'token-a', question), env, ctx);
    expect(response.status).toBe(429);
  }
  const other = await worker.fetch(post('/assistant/credits', 'm2t_phone1', 'token-b'), env, ctx);
  expect(other.status).toBe(200);
  expect(keys).toEqual(['acct_a', 'acct_a', 'acct_a', 'acct_b']);
});

it("gives the Pro allowance to an account with Pro, not to a Pro phone's other accounts", async () => {
  const read = async (token: string) =>
    (await (await worker.fetch(post('/assistant/credits', 'm2t_phone1', token), env, ctx)).json())
      .credits;
  // The same phone, signed in to each account in turn.
  expect(await read('token-a')).toMatchObject({ plan: 'free', limit: 10 });
  expect(await read('token-b')).toMatchObject({ plan: 'pro', limit: 300 });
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
  expect((await other.json()).credits).toMatchObject({ used: 0, remaining: 300 });
});

it('still checks the app signature first', async () => {
  const request = post('/assistant/credits', 'm2t_phone1', 'token-a');
  request.headers.set('X-Signature', 'forged');
  const response = await worker.fetch(request, env, ctx);
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({ error: 'unauthorized' });
  expect(
    (env.CLOUD_SYNC_PRO as { sessionAccount: jest.Mock }).sessionAccount,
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
    expect(db.prepare('SELECT COUNT(*) AS n FROM assistant_question_charges').get()).toEqual({
      n: 0,
    });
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

describe('dropping a question', () => {
  const used = () =>
    (db.prepare('SELECT COALESCE(SUM(count), 0) AS n FROM assistant_usage').get() as { n: number })
      .n;
  const reply = (content: object[], stop: string) => Response.json({ content, stop_reason: stop });
  const toolCall = [{ type: 'tool_use', id: 't1', name: 'summarize', input: {} }];
  const ask = () => worker.fetch(post('/assistant', 'm2t_phone1', 'token-a', question), env, ctx);
  const cancel = () =>
    worker.fetch(
      post('/assistant/cancel', 'm2t_phone1', 'token-a', { questionId: question.questionId }),
      env,
      ctx,
    );

  beforeEach(() => {
    env.ASSISTANT_DEV_BRIDGE = 'http://127.0.0.1:8790';
  });

  it('gives the credit back while the question has no answer yet', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(async () => reply(toolCall, 'tool_use'));
    expect((await ask()).status).toBe(200);
    expect(used()).toBe(1);
    const response = await cancel();
    expect(response.status).toBe(200);
    expect((await response.json()).credits).toMatchObject({ used: 0, remaining: 10 });
    expect(used()).toBe(0);
  });

  it('keeps the credit of an answered question', async () => {
    jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () => reply([{ type: 'text', text: 'RM10' }], 'end_turn'));
    expect((await ask()).status).toBe(200);
    await cancel();
    expect(used()).toBe(1);
  });

  it('gives no answer to a step that finishes after its question was dropped', async () => {
    jest.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      // The user drops the question while the model is still answering.
      await cancel();
      return reply([{ type: 'text', text: 'RM10' }], 'end_turn');
    });
    const response = await ask();
    expect(response.status).toBe(409);
    expect((await response.json()).error).toBe('cancelled');
    expect(used()).toBe(0);
  });

  it('refuses a question id that is not one', async () => {
    const response = await worker.fetch(
      post('/assistant/cancel', 'm2t_phone1', 'token-a', { questionId: 'x' }),
      env,
      ctx,
    );
    expect(response.status).toBe(400);
  });
});

describe('the step budget', () => {
  it('ends a question at ASSISTANT_MAX_STEPS steps, retries included', async () => {
    env.ASSISTANT_DEV_BRIDGE = 'http://127.0.0.1:8790';
    env.ASSISTANT_MAX_STEPS = '3';
    const bodies: { tools: unknown[] }[] = [];
    jest.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      bodies.push(JSON.parse(String((init as RequestInit).body)));
      return Response.json({
        content: [{ type: 'tool_use', id: 't1', name: 'summarize', input: {} }],
        stop_reason: 'tool_use',
      });
    });
    const ask = () => worker.fetch(post('/assistant', 'm2t_phone1', 'token-a', question), env, ctx);
    for (let step = 1; step <= 3; step++) expect((await ask()).status).toBe(200);
    // The last step was offered no tools, so it had to answer.
    expect(bodies.map((body) => body.tools.length > 0)).toEqual([true, true, false]);
    const over = await ask();
    expect(over.status).toBe(409);
    expect((await over.json()).error).toBe('too_many_steps');
  });
});

it('cuts a long file name by characters, never through an emoji', async () => {
  env.ASSISTANT_DEV_BRIDGE = 'http://127.0.0.1:8790';
  const fetch = jest
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () =>
      Response.json({ content: [{ type: 'text', text: 'Hi' }], stop_reason: 'end_turn' }),
    );
  const name = `${'n'.repeat(199)}🧾receipt.pdf`;
  const response = await worker.fetch(
    post('/assistant', 'm2t_phone1', 'token-a', {
      ...question,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'document',
              media_type: 'application/pdf',
              data: 'JVBERi0xLjcKJcfsj6IKMSAwIG9iago8PA==',
              name,
            },
            { type: 'text', text: 'What is this?' },
          ],
        },
      ],
    }),
    env,
    ctx,
  );
  expect(response.status).toBe(200);
  const sent = JSON.parse(String((fetch.mock.calls[0][1] as RequestInit).body));
  expect(sent.messages[0].content[0].name).toBe(`${'n'.repeat(199)}🧾`);
});
