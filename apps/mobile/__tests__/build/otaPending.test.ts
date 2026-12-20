import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

// .github/scripts/ota-pending.sh against a scratch git repository and a fake
// HotUpdater CLI that lists releases from a JSON file. No server, no
// credentials, and the app's own repository is never touched.
const script = resolve(__dirname, '../../../../.github/scripts/ota-pending.sh');

let dir: string;
let commits: Record<'base' | 'a' | 'native' | 'x', string>;

function git(...args: string[]): string {
  return execFileSync('git', args, { cwd: join(dir, 'repo'), encoding: 'utf8' }).trim();
}

function commit(name: string, fingerprint: string): string {
  const mobile = join(dir, 'repo/apps/mobile');
  writeFileSync(
    join(mobile, 'fingerprint.json'),
    JSON.stringify({ ios: { hash: fingerprint }, android: { hash: fingerprint } }),
  );
  writeFileSync(join(mobile, 'App.tsx'), name);
  git('add', '-A');
  git('commit', '-qm', name);
  return git('rev-parse', 'HEAD');
}

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'ota-pending-'));
  mkdirSync(join(dir, 'repo/apps/mobile'), { recursive: true });
  mkdirSync(join(dir, 'bin'));
  writeFileSync(
    join(dir, 'bin/pnpm'),
    `#!/usr/bin/env node
const a = process.argv.slice(2), opt = (f) => a[a.indexOf(f) + 1];
const rows = JSON.parse(require('fs').readFileSync(process.env.FAKE_STATE, 'utf8'))[opt('-c')];
if (!rows) { console.log('No channel named ' + opt('-c') + '.'); process.exit(1); }
console.log(JSON.stringify(rows.filter((r) => r.platform === opt('-p')).sort((x, y) => (x.id < y.id ? 1 : -1))));
`,
  );
  chmodSync(join(dir, 'bin/pnpm'), 0o755);
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'qa@example.invalid');
  git('config', 'user.name', 'QA');
  commits = {
    base: commit('base', 'f1'),
    a: commit('a', 'f1'),
    native: commit('native', 'f2'),
    x: commit('x', 'f2'),
  };
});

afterAll(() => rmSync(dir, { recursive: true, force: true }));

function release(n: number, sha: string, fingerprint: string | null) {
  return {
    id: `01a29000-0000-7000-8000-${String(n).padStart(12, '0')}`,
    platform: 'ios',
    enabled: true,
    rollout_cohort_count: 1000,
    fingerprint_hash: fingerprint,
    message: `Change (${sha.slice(0, 7)})`,
  };
}

function pending(sha: string, production: unknown[], onNewer?: string) {
  writeFileSync(join(dir, 'state.json'), JSON.stringify({ production }));
  return spawnSync('bash', [script, 'ios'], {
    cwd: join(dir, 'repo/apps/mobile'),
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${join(dir, 'bin')}:${process.env.PATH}`,
      FAKE_STATE: join(dir, 'state.json'),
      GITHUB_SHA: sha,
      CHANNEL: 'production',
      ROLLOUT: '100',
      ...(onNewer ? { ON_NEWER: onNewer } : {}),
    },
  });
}

it('sends an update to its own fingerprint when a newer native change already has one', () => {
  // The JavaScript change `a` waited (a re-run, or a newer merge was promoted
  // by hand) while `x`, after a native change, reached production: store
  // builds on f1 never get `x`, so they still need `a`.
  const production = [release(1, commits.base, 'f1'), release(2, commits.x, 'f2')];
  for (const onNewer of ['skip', undefined]) {
    const run = pending(commits.a, production, onNewer);
    expect(run.stderr).not.toContain('::error::');
    expect(run.stdout.trim()).toBe('ios');
  }
});

it('still steps aside for a newer update on the same fingerprint', () => {
  const run = pending(commits.base, [release(1, commits.a, 'f1')], 'skip');
  expect(run.status).toBe(0);
  expect(run.stdout.trim()).toBe('');
  expect(run.stderr).toContain('already includes this commit');
  expect(pending(commits.base, [release(1, commits.a, 'f1')]).status).toBe(1);
});

it('refuses to guess when a release names no fingerprint', () => {
  const run = pending(commits.a, [release(1, commits.base, null)]);
  expect(run.status).toBe(1);
});
