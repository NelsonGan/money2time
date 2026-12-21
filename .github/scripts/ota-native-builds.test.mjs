import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import {
  binariesToDelete,
  deleteBinary,
  listSql,
  markBuild,
  toMark,
} from './ota-native-builds.mjs';

const now = Date.now();
const old = new Date(now - 10 * 86400000);
const id = (i) => '01a287f5-8f09-742e-8213-' + String(i).padStart(12, '0');
const build = (i, change = {}) => ({
  id: id(i),
  scope_key: 'v1:fingerprint:ios:production:hash',
  platform: 'ios',
  artifact_storage_uri: `r2://bucket/native-builds/ios/${id(i)}/app.ipa`,
  is_sandbox: 0,
  is_store_build: 0,
  installs: 0,
  ...change,
});
const object = (i, change = {}) => ({
  key: `native-builds/ios/${id(i)}/app.ipa`,
  storageUri: `r2://bucket/native-builds/ios/${id(i)}/app.ipa`,
  lastModifiedAt: old,
  size: 146_000_000,
  ...change,
});
const ids = (rows) => rows.map((r) => r.id);

test('mark the build most production installs run, once at least 10 do', () => {
  const store = build(2, { installs: 551 });
  assert.deepEqual(
    ids(toMark([build(1, { installs: 6 }), store, build(3, { installs: 3 })])),
    ids([store]),
  );
  // Testers and Play's test devices alone never move the mark.
  assert.deepEqual(toMark([build(1, { installs: 9 }), build(2)]), []);
  assert.deepEqual(toMark([]), []);
});

test('leave a mark that is already right, and break a tie towards the newer build', () => {
  assert.deepEqual(toMark([build(1, { installs: 40, is_store_build: 1 }), build(2)]), []);
  assert.deepEqual(
    ids(toMark([build(2, { installs: 40 }), build(1, { installs: 40, is_store_build: 1 })])),
    ids([build(2)]),
  );
});

test('each fingerprint gets its own mark, and a sandbox build never does', () => {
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
});

test('delete every binary but a sandbox build’s, and keep the builds', () => {
  const rows = [build(1, { is_store_build: 1 }), build(2), build(3, { is_sandbox: 1 })];
  const plan = binariesToDelete([object(1), object(2), object(3)], rows, now);
  assert.deepEqual(
    plan.map((o) => [o.key, o.build, o.platform]),
    [
      [object(1).key, id(1), 'ios'],
      [object(2).key, id(2), 'ios'],
    ],
  );
});

test('a binary no build points at goes once it is a day old', () => {
  const fresh = object(5, { lastModifiedAt: new Date(now - 3600000) });
  const plan = binariesToDelete([object(4), fresh], [], now);
  assert.deepEqual(
    plan.map((o) => [o.key, o.build]),
    [[object(4).key, null]],
  );
});

test('unexpected rows or objects stop the run before anything changes', () => {
  assert.throws(() => toMark([build(1), build(1)]));
  assert.throws(() => toMark([build(1, { id: 'not-a-uuid' })]));
  for (const change of [
    { scope_key: '' },
    { platform: 'web' },
    { artifact_storage_uri: null },
    { installs: -1 },
    { installs: null },
    { is_sandbox: 'yes' },
    { is_store_build: null },
  ]) {
    assert.throws(() => toMark([build(1, change)]), /metadata/);
    assert.throws(() => binariesToDelete([], [build(1, change)], now), /metadata/);
  }
  for (const change of [
    { key: 'bundles/x/manifest.json' },
    { key: 'native-builds/ios/x' },
    { lastModifiedAt: undefined },
    { size: undefined },
  ]) {
    assert.throws(
      () => binariesToDelete([object(1, change)], [build(1)], now),
      /Unexpected object/,
    );
  }
  assert.throws(() => listSql('1; DROP TABLE native_builds'));
  assert.match(listSql(123), /received_at_ms >= 123\n/);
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

test('a deletion counts only when the binary is gone from R2', async () => {
  const o = object(1);
  const calls = [];
  const storage = (stillThere) => ({
    async delete(input) {
      calls.push(['delete', input.storageUri]);
      return { deleted: true };
    },
    async exists(input) {
      calls.push(['exists', input.storageUri]);
      return { exists: stillThere };
    },
  });
  await deleteBinary(o, storage(false));
  assert.deepEqual(calls, [
    ['delete', o.storageUri],
    ['exists', o.storageUri],
  ]);
  await assert.rejects(() => deleteBinary(o, storage(true)), /still in R2/);
});

// The query against Hot Updater's real schema, from this repo's D1 migrations.
test('count each install once by its latest report, per channel and platform, from the window start', () => {
  const db = new DatabaseSync(':memory:');
  const migrations = new URL('../../apps/cloudflare/d1/ota/migrations/', import.meta.url);
  for (const file of readdirSync(migrations)
    .filter((f) => f.endsWith('.sql'))
    .sort()) {
    db.exec(readFileSync(new URL(file, migrations), 'utf8'));
  }
  const production = 'channel:cHJvZHVjdGlvbg';
  db.exec(
    `INSERT INTO channels (id, name) VALUES ('${production}', 'production'), ('channel:YmV0YQ', 'beta')`,
  );
  const addBuild =
    db.prepare(`INSERT INTO native_builds (id, scope_key, platform, channel_id, min_bundle_id,
    artifact_kind, artifact_storage_uri, byte_size, created_at_ms, is_store_build, is_sandbox, store_build_scope_key)
    VALUES (?, ?, ?, ?, ?, 'ipa', ?, 1, 1, 0, 0, ?)`);
  const shipped = '01a2935e-3916-7000-8000-000000000000';
  const androidShipped = '01a2935c-826c-7000-8000-000000000000';
  addBuild.run(
    id(1),
    'ios-scope',
    'ios',
    production,
    shipped,
    'r2://b/native-builds/ios/1/a.ipa',
    null,
  );
  addBuild.run(
    id(2),
    'ios-scope',
    'ios',
    production,
    '01a29757-7a8a-7000-8000-000000000000',
    'r2://b/native-builds/ios/2/a.ipa',
    'ios-scope',
  );
  addBuild.run(
    id(3),
    'android-scope',
    'android',
    production,
    androidShipped,
    'r2://b/native-builds/android/3/a.aab',
    null,
  );
  const since = 1_000_000;
  const addHead =
    db.prepare(`INSERT INTO bundle_event_heads (install_id, id, type, to_bundle_id, platform,
    app_version, channel, metadata, received_at_ms) VALUES (?, ?, 'UNCHANGED', ?, ?, '1.0.0', ?, ?, ?)`);
  const head = (install, platform, channel, minBundleId, at, toBundle = shipped) =>
    addHead.run(
      install,
      install,
      toBundle,
      platform,
      channel,
      JSON.stringify(minBundleId === null ? {} : { min_bundle_id: minBundleId }),
      at,
    );
  head('still-on-the-store-bundle', 'ios', 'production', shipped, since + 5);
  head(
    'already-took-an-ota',
    'ios',
    'production',
    shipped,
    since + 5,
    '01a2970c-0cdf-7aba-99cf-8adca0ce0d0b',
  );
  head('at-the-window-start', 'ios', 'production', shipped, since);
  head('before-the-window', 'ios', 'production', shipped, since - 1);
  head('a-testflight-phone', 'ios', 'beta', shipped, since + 5);
  head('an-android-phone', 'android', 'production', androidShipped, since + 5, androidShipped);
  // An iOS phone never counts towards an Android build.
  head('an-ios-phone-on-that-id', 'ios', 'production', androidShipped, since + 5);
  head('a-report-without-it', 'ios', 'production', null, since + 5);

  const rows = db
    .prepare(listSql(since))
    .all()
    .map((r) => ({ ...r }));
  const byId = Object.fromEntries(rows.map((r) => [r.id, [r.installs, r.is_store_build]]));
  assert.deepEqual(byId, { [id(1)]: [3, 0], [id(2)]: [0, 1], [id(3)]: [1, 0] });
  assert.deepEqual(toMark(rows), []);
});
