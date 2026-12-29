import assert from 'node:assert/strict';
import test, { type TestContext } from 'node:test';
import { hranaDb } from '../src/albumGroups.ts';

const READ = [{ sql: 'SELECT data FROM sync_rows', args: [] }];
const answer = JSON.stringify({
  results: [
    {
      type: 'ok',
      response: { result: { cols: [{ name: 'data' }], rows: [[{ type: 'text', value: 'row' }]] } },
    },
  ],
});
const good = () => new Response(answer);
const cutOff = () => new Response(answer.slice(0, -20));
const failed = (status: number) => () => new Response('', { status });
/** Turso takes the request and never answers. */
const stalled = (signal?: AbortSignal | null) =>
  new Promise<Response>((_, reject) =>
    signal?.addEventListener('abort', () => reject(signal.reason)),
  );

/** Answers each request with the next reply; time limits run out at once. */
function turso(t: TestContext, ...replies: ((signal?: AbortSignal | null) => unknown)[]) {
  const limits: number[] = [];
  const logged: string[] = [];
  let asked = 0;
  t.mock.method(AbortSignal, 'timeout', (ms: number) => {
    limits.push(ms);
    const limit = new AbortController();
    setTimeout(() => limit.abort(new DOMException('timed out', 'TimeoutError')), 5);
    return limit.signal;
  });
  t.mock.method(console, 'warn', (...said: unknown[]) => logged.push(said.join(' ')));
  t.mock.method(globalThis, 'fetch', async (_: string, init: RequestInit) =>
    replies[asked++]!(init.signal),
  );
  const db = hranaDb('libsql://album.example', 'token', { retryReads: true });
  return { db, asked: () => asked, limits, logged };
}

for (const [what, first] of [
  ['never answers', stalled],
  ['cannot be reached', failed(522)],
  ['cuts its answer off', cutOff],
  ['drops the connection', () => Promise.reject(new TypeError('Network connection lost.'))],
] as const)
  test(`a read is tried once more when Turso ${what}`, { timeout: 2000 }, async (t) => {
    const { db, asked, limits } = turso(t, first, good);
    assert.deepEqual(await db.queryAll(READ), [[{ data: 'row' }]]);
    assert.equal(asked(), 2);
    // The second try may take longer, for a read that is only slow.
    assert.equal(limits[0], 20_000);
    assert.ok(limits[1]! > 50_000 && limits[1]! <= 60_000);
  });

test('a read that fails twice fails, without quoting the answer', async (t) => {
  const { db, asked, logged } = turso(t, cutOff, cutOff);
  await assert.rejects(db.queryAll(READ), { message: 'turso_answer_incomplete' });
  assert.equal(asked(), 2);
  assert.deepEqual(logged, ['[cloud-sync] asking Turso again: turso_answer_incomplete']);
});

test('second tries stop a minute after the call began, and first tries do not', async (t) => {
  let now = 0;
  t.mock.method(Date, 'now', () => now);
  const { db, asked, limits } = turso(t, failed(522), good, failed(522), good);
  now = 45_000;
  await db.queryAll(READ);
  assert.deepEqual(limits, [20_000, 15_000]);
  now = 60_000;
  await assert.rejects(db.queryAll(READ), { message: 'turso_pipeline_failed_522' });
  assert.equal(asked(), 3);
  await db.queryAll(READ);
});

test('a refused read is not tried again', async (t) => {
  const { db, asked } = turso(t, failed(401), good);
  await assert.rejects(db.queryAll(READ), { message: 'turso_pipeline_failed_401' });
  assert.equal(asked(), 1);
});

test("a query's failure names Turso's code", async (t) => {
  const error = { message: 'about a row', code: 'SQLITE_BUSY' };
  const { db } = turso(t, () => Response.json({ results: [{ type: 'error', error }] }));
  await assert.rejects(db.queryAll(READ), { message: 'turso_query_failed: SQLITE_BUSY' });
});

test('a write has no time limit and is never sent twice: it may have been saved', async (t) => {
  const { db, asked, limits } = turso(t, failed(522), good);
  await assert.rejects(db.transaction(READ), { message: 'turso_pipeline_failed_522' });
  assert.equal(asked(), 1);
  assert.deepEqual(limits, []);
});

test('a refused answer is let go of, so it holds no connection', async (t) => {
  let released = false;
  const body = new ReadableStream({ cancel: () => void (released = true) });
  const { db } = turso(t, () => new Response(body, { status: 522 }), good);
  await db.queryAll(READ);
  assert.ok(released);
});

test('a read for a phone is asked once, with no time limit of its own', async (t) => {
  const { asked, limits } = turso(t, failed(522), good);
  const db = hranaDb('libsql://album.example', 'token');
  await assert.rejects(db.queryAll(READ), { message: 'turso_pipeline_failed_522' });
  assert.equal(asked(), 1);
  assert.deepEqual(limits, []);
});
