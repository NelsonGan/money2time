import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../src/index.ts';
import { fixture, origin } from './mcpFixture.ts';

// Better Auth itself cannot run on the fixture's D1 stand-in, so these check
// the gate in front of it: only a listed account reaches the password route.
test('only a listed review account reaches password sign-in, and nobody signs up', async (t) => {
  const f = fixture();
  t.after(f.close);
  const quiet = console.error;
  console.error = () => undefined;
  t.after(() => (console.error = quiet));
  const post = (path: string, body: object) =>
    worker.fetch(
      new Request(f.env.BETTER_AUTH_URL + path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
      f.env,
    );
  const password = 'correct horse battery staple';
  const reached = async (body: object) =>
    (await post('/api/auth/sign-in/email', body)).status !== 404;
  f.env.REVIEW_ACCOUNTS = 'Sample@Example.com, other@example.com';
  assert.equal(await reached({ email: ' sample@example.com ', password }), true);
  assert.equal(await reached({ email: 'lee@example.com', password }), false);
  assert.equal(await reached({ password }), false);
  assert.equal(await reached({ email: ['sample@example.com'], password }), false);
  f.env.REVIEW_ACCOUNTS = undefined;
  assert.equal(await reached({ email: 'sample@example.com', password }), false);
  for (const path of ['/api/auth/sign-up/email', '/api/auth/request-password-reset'])
    assert.equal((await post(path, { email: 'sample@example.com', password })).status, 404);
});

test('the MCP host serves OpenAI’s domain token only when one is set', async (t) => {
  const f = fixture();
  t.after(f.close);
  const path = '/.well-known/openai-apps-challenge';
  assert.equal(new URL(origin).host, 'mcp.money2time.com');
  assert.equal((await f.send(path)).status, 404);
  f.env.OPENAI_APPS_CHALLENGE = 'token-123';
  const res = await f.send(path);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'text/plain');
  assert.equal(await res.text(), 'token-123');
});
