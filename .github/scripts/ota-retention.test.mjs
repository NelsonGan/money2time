import assert from 'node:assert/strict';
import test from 'node:test';
import { candidates, list, retireRelease } from './ota-retention.mjs';

const now = Date.now();
const old = now - 31 * 86400000;
const release = (i) => ({
  id: '01a287f5-8f09-742e-8213-' + String(i).padStart(12, '0'),
  platform: 'ios',
  channel_id: 'beta',
  fingerprint_hash: 'hash',
  revision: 3,
  kind: 'BUNDLE',
  strategy: 'FINGERPRINT',
  created_at_ms: old,
  updated_at_ms: old,
  enabled: true,
  rollout_cohort_count: 1000,
  target_cohorts: [],
});
const rows = Array.from({ length: 6 }, (_, i) => release(i));

test('keep five full releases in every audience, including disabled rollback markers above them', () => {
  assert.deepEqual(candidates(rows, now), [rows[0]]);
  for (const change of [
    { enabled: false },
    { rollout_cohort_count: 500 },
    { target_cohorts: ['test'] },
    { platform: 'android' },
    { channel_id: 'production' },
    { fingerprint_hash: 'other' },
    { native_compatibility_key: 'other' },
  ]) {
    assert.deepEqual(candidates([...rows.slice(0, 5), { ...rows[5], ...change }], now), []);
  }
  assert.deepEqual(candidates([{ ...rows[0], updated_at_ms: now }, ...rows.slice(1)], now), []);
  assert.throws(() => candidates([...rows, rows[0]], now));
  assert.throws(() => candidates([...rows, { ...release(7), revision: null }], now));
});

test('delete only the disabled revision, stop on concurrent changes', () => {
  const r = rows[0];
  const calls = [];
  const run = (...args) => {
    calls.push(args);
    if (args[0] === 'delete') return { release: null, deletedArtifactId: null };
    return { release: { ...r, enabled: false, revision: 4 } };
  };
  retireRelease(r, run);
  assert.deepEqual(calls, [
    ['disable', r.id, '--expected-revision', '3', '--yes'],
    ['delete', r.id, '--expected-revision', '4', '--yes'],
  ]);
  calls.length = 0;
  retireRelease({ ...r, enabled: false }, run);
  assert.deepEqual(calls, [['delete', r.id, '--expected-revision', '3', '--yes']]);
  assert.throws(() => retireRelease(r, () => ({ release: r })));
});

test('reject an unconfirmed deletion even for an already disabled release', () => {
  assert.throws(() => retireRelease({ ...rows[0], enabled: false }, () => ({ deleted: false })));
});

test('scan every page and abort if the cursor stalls or a lookup fails', () => {
  const page = Array.from({ length: 1000 }, (_, i) => release(1000 - i));
  const all = list('beta', (...args) => (args.includes('--cursor') ? [release(0)] : page));
  assert.equal(all.length, 1001);
  assert.equal(candidates(all, now).length, 996);
  assert.throws(() => list('beta', () => page), /cursor/);
  assert.throws(
    () =>
      list('beta', () => {
        throw new Error('unavailable');
      }),
    /unavailable/,
  );
  assert.deepEqual(
    list('beta', () => {
      throw Object.assign(new Error(), { stderr: 'No channel named beta.' });
    }),
    [],
  );
});
