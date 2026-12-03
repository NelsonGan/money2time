import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkWebhookAuth } from '../src/auth.ts';

test('the exact header value passes', async () => {
  assert.equal(await checkWebhookAuth('Bearer s3cret', 'Bearer s3cret'), 'ok');
  assert.equal(await checkWebhookAuth('  Bearer s3cret ', 'Bearer s3cret\n'), 'ok');
});

test('a missing or different header is refused', async () => {
  assert.equal(await checkWebhookAuth(null, 'Bearer s3cret'), 'unauthorized');
  assert.equal(await checkWebhookAuth('', 'Bearer s3cret'), 'unauthorized');
  assert.equal(await checkWebhookAuth('Bearer s3cre', 'Bearer s3cret'), 'unauthorized');
  assert.equal(await checkWebhookAuth('bearer s3cret', 'Bearer s3cret'), 'unauthorized');
  assert.equal(await checkWebhookAuth('s3cret', 'Bearer s3cret'), 'unauthorized');
});

test('without the secret every request is refused', async () => {
  for (const secret of [undefined, '', '   ']) {
    assert.equal(await checkWebhookAuth('Bearer anything', secret), 'not_configured');
    assert.equal(await checkWebhookAuth(null, secret), 'not_configured');
  }
});
