/**
 * An OTA bundle's source maps reach PostHog before anything is published, and
 * CI (OTA_SOURCE_MAPS=required) refuses to publish a bundle whose maps could
 * not be sent (hot-updater.config.ts, README: OTA updates).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { withPostHogSourceMaps } from '../../hot-updater.config';

jest.mock('node:child_process', () => ({ execFileSync: jest.fn() }));
// The config's HotUpdater imports are ESM that jest cannot load, and none of
// them matters to the wrapper under test.
jest.mock('@hot-updater/cloudflare', () => ({ d1Database: jest.fn(), r2Storage: jest.fn() }));
jest.mock('@hot-updater/expo', () => ({ expo: jest.fn() }));
jest.mock('hot-updater', () => ({ defineConfig: (c: unknown) => c, secret: jest.fn() }));
jest.mock('hot-updater/plugins', () => ({
  apiKeys: jest.fn(),
  insights: jest.fn(),
  remoteConfig: jest.fn(),
}));

const run = execFileSync as unknown as jest.Mock;

function adapterBuilding(buildPath: string) {
  const build = jest.fn(async () => ({ buildPath, bundleId: 'b', stdout: null }));
  const factory = (() => ({ name: 'expo', build })) as unknown as Parameters<
    typeof withPostHogSourceMaps
  >[0];
  return { build, adapter: withPostHogSourceMaps(factory)({ cwd: '.' } as never) };
}

const folders: string[] = [];
function buildFolder() {
  const dir = mkdtempSync(join(tmpdir(), 'ota-build-'));
  folders.push(dir);
  writeFileSync(join(dir, 'index.ios.bundle.map'), '{}');
  writeFileSync(join(dir, 'index.ios.bundle.hbc.map'), '{}');
  return dir;
}

const env = { ...process.env };
afterEach(() => {
  process.env = { ...env };
  run.mockReset();
  for (const dir of folders.splice(0)) rmSync(dir, { recursive: true, force: true });
});

test('uploads the composed map after the build, before returning to the deploy', async () => {
  process.env.POSTHOG_CLI_API_KEY = 'phx_test';
  const dir = buildFolder();
  const { build, adapter } = adapterBuilding(dir);
  await adapter.build({ platform: 'ios' } as never);
  expect(build).toHaveBeenCalledTimes(1);
  expect(run.mock.calls.map(([cli, args]) => [cli, args[0], args[1]])).toEqual([
    ['posthog-cli', 'hermes', 'clone'],
    ['posthog-cli', 'hermes', 'upload'],
  ]);
  const clone: string[] = run.mock.calls[0][1];
  expect(clone[clone.indexOf('--minified-map-path') + 1]).toBe(join(dir, 'index.ios.bundle.map'));
  // The composed map goes to a folder of its own, never into the bundle.
  expect(clone[clone.indexOf('--composed-map-path') + 1].startsWith(dir)).toBe(false);
});

test('a failed upload fails the build, so nothing is published', async () => {
  process.env.POSTHOG_CLI_API_KEY = 'phx_test';
  run
    .mockImplementationOnce(() => undefined)
    .mockImplementationOnce(() => {
      throw new Error('upload failed');
    });
  const { adapter } = adapterBuilding(buildFolder());
  await expect(adapter.build({ platform: 'ios' } as never)).rejects.toThrow('upload failed');
  const upload = run.mock.calls[1][1];
  expect(upload[1]).toBe('upload');
  expect(existsSync(upload[upload.indexOf('--directory') + 1])).toBe(false);
});

test('CI refuses a build without the PostHog key', async () => {
  delete process.env.POSTHOG_CLI_API_KEY;
  process.env.OTA_SOURCE_MAPS = 'required';
  const { adapter } = adapterBuilding(buildFolder());
  await expect(adapter.build({ platform: 'ios' } as never)).rejects.toThrow(/POSTHOG_CLI_API_KEY/);
  expect(run).not.toHaveBeenCalled();
});

test('a local test deploy without the key uploads nothing', async () => {
  delete process.env.POSTHOG_CLI_API_KEY;
  delete process.env.OTA_SOURCE_MAPS;
  const { adapter } = adapterBuilding(buildFolder());
  await adapter.build({ platform: 'ios' } as never);
  expect(run).not.toHaveBeenCalled();
});
