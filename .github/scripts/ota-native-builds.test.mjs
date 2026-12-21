import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deleteBuild,
  listSql,
  markBuild,
  recheckSql,
  superseded,
  toMark,
} from './ota-native-builds.mjs';

const now = Date.now();
const old = now - 10 * 86400000;
const build = (i, change = {}) => ({
  id: '01a287f5-8f09-742e-8213-' + String(i).padStart(12, '0'),
  scope_key: 'v1:fingerprint:ios:production:hash',
  channel_id: 'channel:production',
  platform: 'ios',
  native_app_version: '1.0.0',
  artifact_storage_uri: `r2://bucket/native-builds/ios/${i}/app.ipa`,
  byte_size: 146_000_000,
  created_at_ms: old,
  is_sandbox: 0,
  is_store_build: 0,
  serving: 0,
  installs: 0,
  ...change,
});
const ids = (rows) => rows.map((r) => r.id);

test('keep only the newest build of a scope nobody installed', () => {
  const rows = [build(1), build(3), build(2)];
  assert.deepEqual(ids(superseded(rows, now)), ids([build(2), build(1)]));
  assert.deepEqual(superseded([build(1)], now), []);
  assert.deepEqual(superseded([], now), []);
});

test('keep the marked, most installed, recent and patch-serving builds', () => {
  const rows = [
    build(1),
    build(2, { is_store_build: 1 }),
    build(3, { installs: 298 }),
    build(4, { installs: 3 }),
    build(5, { created_at_ms: now - 3600000 }),
    build(6, { serving: 1 }),
    build(7),
    build(8),
  ];
  assert.deepEqual(ids(superseded(rows, now)), ids([build(7), build(4), build(1)]));
});

test('a tie in installs keeps the newer build', () => {
  const rows = [build(1, { installs: 3 }), build(2, { installs: 3 }), build(3)];
  assert.deepEqual(ids(superseded(rows, now)), ids([build(1)]));
});

test("each platform keeps its highest app version, even in an older fingerprint's scope", () => {
  const other = { scope_key: 'v1:fingerprint:ios:production:older' };
  const rows = [
    build(1, { ...other, native_app_version: '1.10.0' }),
    build(2, { ...other, native_app_version: '1.9.9' }),
    build(3, { native_app_version: '1.9.0' }),
    build(4, { ...other, native_app_version: '1.8.0' }),
  ];
  // build(4) is its scope's newest; build(1) holds the highest version.
  assert.deepEqual(ids(superseded(rows, now)), ids([build(2)]));
  // An unknown version ranks below every known one.
  const unknown = build(1, { native_app_version: null });
  assert.deepEqual(ids(superseded([unknown, build(2)], now)), ids([unknown]));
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
    { channel_id: null },
    { platform: 'web' },
    { native_app_version: '1.0-beta' },
    { artifact_storage_uri: null },
    { created_at_ms: null },
    { installs: -1 },
    { installs: null },
    { is_sandbox: 'yes' },
    { is_store_build: null },
    { serving: undefined },
  ]) {
    assert.throws(() => superseded([build(1, change)], now), /metadata/);
  }
  assert.throws(() => listSql('1; DROP TABLE native_builds'));
  assert.match(listSql(123), /received_at_ms >= 123\n/);
  assert.throws(() => recheckSql("x' OR '1'='1"));
  assert.match(recheckSql(build(1).id), new RegExp(`id = '${build(1).id}'`));
});

test('a deletion counts only when the build and its binary are both gone', () => {
  const b = build(1);
  const calls = [];
  deleteBuild(b, (...args) => {
    calls.push(args);
    return { id: b.id, deleted: true, artifactDeleted: true };
  });
  assert.deepEqual(calls, [['delete', b.id, '--yes']]);
  assert.throws(
    () => deleteBuild(b, () => ({ id: b.id, deleted: true, artifactDeleted: false })),
    new RegExp(`not its binary ${b.artifact_storage_uri}`),
  );
  for (const result of [{ id: b.id, deleted: false }, { id: 'other', deleted: true }, null]) {
    assert.throws(() => deleteBuild(b, () => result), /Could not verify/);
  }
});

test('mark the build most production installs run, once at least 10 do', () => {
  const store = build(2, { installs: 551 });
  assert.deepEqual(
    ids(toMark([build(1, { installs: 6 }), store, build(3, { installs: 3 })])),
    ids([store]),
  );
  // Testers and Play's test devices alone never move the mark.
  assert.deepEqual(toMark([build(1, { installs: 9 }), build(2)]), []);
  // Already marked: nothing to do. A tie marks the newer build.
  assert.deepEqual(toMark([build(1, { installs: 40, is_store_build: 1 }), build(2)]), []);
  assert.deepEqual(
    ids(toMark([build(1, { installs: 40, is_store_build: 1 }), build(2, { installs: 40 })])),
    ids([build(2)]),
  );
  // Each scope gets its own mark; sandbox builds never do.
  const other = { scope_key: 'v1:fingerprint:ios:production:older' };
  assert.deepEqual(
    ids(
      toMark([
        build(1, { installs: 20 }),
        build(2, { ...other, installs: 30 }),
        build(3, { is_sandbox: 1, installs: 99 }),
      ]),
    ),
    ids([build(1), build(2)]),
  );
  assert.throws(() => toMark([build(1, { installs: null })]), /metadata/);
});

test('a mark counts only when Hot Updater reports the build as the store build', () => {
  const b = build(1);
  const calls = [];
  markBuild(b, (...args) => {
    calls.push(args);
    return { nativeBuild: { id: b.id, is_store_build: true }, previous: null, missingPatch: null };
  });
  assert.deepEqual(calls, [['mark', b.id]]);
  for (const result of [
    { nativeBuild: { id: b.id, is_store_build: false } },
    { nativeBuild: { id: 'other', is_store_build: true } },
    { id: b.id, marked: false, reason: 'not_found' },
    null,
  ]) {
    assert.throws(() => markBuild(b, () => result), /Could not verify/);
  }
});
