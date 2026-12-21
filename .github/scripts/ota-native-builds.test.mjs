import assert from 'node:assert/strict';
import test from 'node:test';
import { deleteBuild, listSql, superseded } from './ota-native-builds.mjs';

const now = Date.now();
const old = now - 10 * 86400000;
const build = (i, change = {}) => ({
  id: '01a287f5-8f09-742e-8213-' + String(i).padStart(12, '0'),
  scope_key: 'v1:fingerprint:ios:production:hash',
  platform: 'ios',
  byte_size: 146_000_000,
  created_at_ms: old,
  is_sandbox: 0,
  is_store_build: 0,
  installs: 0,
  ...change,
});
const ids = (rows) => rows.map((r) => r.id);

test('keep only the newest build of a scope nobody installed', () => {
  const rows = [build(1), build(3), build(2)];
  assert.deepEqual(ids(superseded(rows, now)), ids([build(2), build(1)]));
  assert.deepEqual(superseded([build(1)], now), []);
});

test('keep the marked build, the most installed one and the recent ones', () => {
  const rows = [
    build(1),
    build(2, { is_store_build: 1 }),
    build(3, { installs: 298 }),
    build(4, { installs: 3 }),
    build(5, { created_at_ms: now - 3600000 }),
    build(6),
  ];
  assert.deepEqual(ids(superseded(rows, now)), ids([build(4), build(1)]));
});

test('a tie in installs keeps the newer build', () => {
  const rows = [build(1, { installs: 3 }), build(2, { installs: 3 }), build(3)];
  assert.deepEqual(ids(superseded(rows, now)), ids([build(1)]));
});

test('each scope keeps its own builds, and sandbox builds are never deleted', () => {
  const other = { scope_key: 'v1:fingerprint:android:production:hash', platform: 'android' };
  const rows = [
    build(1),
    build(2),
    build(3, other),
    build(4, other),
    build(5, { is_sandbox: 1 }),
    build(6, { is_sandbox: 1 }),
  ];
  assert.deepEqual(ids(superseded(rows, now)), ids([build(1), build(3)]));
});

test('unexpected rows stop the run before anything is deleted', () => {
  assert.throws(() => superseded([build(1), build(1)], now));
  assert.throws(() => superseded([build(1, { id: 'not-a-uuid' })], now));
  for (const change of [
    { scope_key: '' },
    { platform: 'web' },
    { created_at_ms: null },
    { installs: -1 },
    { installs: null },
    { is_sandbox: 'yes' },
    { is_store_build: null },
  ]) {
    assert.throws(() => superseded([build(1, change)], now), /metadata/);
  }
  assert.throws(() => listSql('1; DROP TABLE native_builds'));
  assert.match(listSql(123), /bucket_start_ms >= 123\)/);
});

test('a deletion counts only when the build and its binary are both gone', () => {
  const b = build(1);
  const calls = [];
  deleteBuild(b, (...args) => {
    calls.push(args);
    return { id: b.id, deleted: true, artifactDeleted: true };
  });
  assert.deepEqual(calls, [['delete', b.id]]);
  for (const result of [
    { id: b.id, deleted: true, artifactDeleted: false },
    { id: b.id, deleted: false },
    { id: 'other', deleted: true, artifactDeleted: true },
    null,
  ]) {
    assert.throws(() => deleteBuild(b, () => result));
  }
});
