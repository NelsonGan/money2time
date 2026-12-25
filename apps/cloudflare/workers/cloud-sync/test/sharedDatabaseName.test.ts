import assert from 'node:assert/strict';
import { test } from 'node:test';

import { sharedDatabaseName } from '../src/ledgers.ts';

const id = '0123456789abcdef01234567';

test('a shared album gets its own database prefix', () => {
  assert.equal(sharedDatabaseName('album', id), `m2t-album-${id}`);
});

test('a shared ledger keeps the ledger prefix', () => {
  assert.equal(sharedDatabaseName('ledger', id), `m2t-ledger-${id}`);
});
