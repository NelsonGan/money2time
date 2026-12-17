const ENV_KEYS = [
  'APP_VARIANT',
  'EAS_BUILD_PROFILE',
  'EAS_BUILD_PLATFORM',
  'HOT_UPDATER_CHANNEL',
  'EXPO_PUBLIC_HOT_UPDATER_API_KEY',
  'GOOGLE_MAPS_ANDROID_API_KEY',
] as const;
const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
  jest.resetModules();
});

function configure(env: Partial<Record<(typeof ENV_KEYS)[number], string>> = {}) {
  for (const key of ENV_KEYS) {
    if (env[key] === undefined) delete process.env[key];
    else process.env[key] = env[key];
  }
  jest.resetModules();
  return require('../../app.config').default({ config: {} });
}

function hotUpdaterPlugin(config: { plugins: unknown[] }) {
  const entry = config.plugins.find(
    (plugin) => Array.isArray(plugin) && plugin[0] === '@hot-updater/expo',
  ) as [string, { channel: string; publicKeyPath: string }] | undefined;
  return entry?.[1];
}

describe('over-the-air updates (HotUpdater)', () => {
  it('ships no expo-updates configuration', () => {
    const config = configure();
    expect(config.updates).toBeUndefined();
    expect(config.runtimeVersion).toBeUndefined();
    expect(require('../../package.json').dependencies['expo-updates']).toBeUndefined();
  });

  it('embeds the production channel and the signing public key', () => {
    const options = hotUpdaterPlugin(configure());
    expect(options).toEqual({
      channel: 'production',
      publicKeyPath: './keys/hot-updater-public-key.pem',
    });
    const key = require('node:fs').readFileSync(
      require('node:path').join(__dirname, '../..', options!.publicKeyPath),
      'utf8',
    );
    expect(key).toMatch(/^-----BEGIN PUBLIC KEY-----/);
  });

  it('builds a local test app on another channel', () => {
    expect(hotUpdaterPlugin(configure({ HOT_UPDATER_CHANNEL: 'ota-test' }))?.channel).toBe(
      'ota-test',
    );
  });

  it('refuses a store build on a test channel or without the client key', () => {
    const store = {
      EAS_BUILD_PROFILE: 'production',
      EAS_BUILD_PLATFORM: 'ios',
      EXPO_PUBLIC_HOT_UPDATER_API_KEY: 'key',
    };
    expect(() => configure({ ...store, HOT_UPDATER_CHANNEL: 'ota-test' })).toThrow(/production/);
    expect(() => configure({ ...store, EXPO_PUBLIC_HOT_UPDATER_API_KEY: undefined })).toThrow(
      /EXPO_PUBLIC_HOT_UPDATER_API_KEY/,
    );
    expect(hotUpdaterPlugin(configure(store))?.channel).toBe('production');
  });

  it('pins every HotUpdater package to one exact version', () => {
    const pkg = require('../../package.json');
    const versions = Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })
      .filter(([name]) => name === 'hot-updater' || name.startsWith('@hot-updater/'))
      .map(([, version]) => version);
    expect(versions.length).toBeGreaterThanOrEqual(4);
    expect(new Set(versions).size).toBe(1);
    expect(versions[0]).toMatch(/^\d+\.\d+\.\d+$/);
    const worker = require('../../../cloudflare/workers/ota/package.json');
    for (const version of Object.values<string>(worker.dependencies)) {
      expect(version).toBe(versions[0]);
    }
  });
});

describe('build variants', () => {
  it.each(['development', 'production', undefined])(
    '%s builds the store app, widgets included',
    (variant) => {
      const config = configure({ APP_VARIANT: variant });
      expect(config.ios.bundleIdentifier).toBe('com.nelsongan.money2time');
      expect(config.ios.googleServicesFile).toBe('./GoogleService-Info.plist');
      expect(config.name).toBe(require('../../app.json').expo.name);
      const pluginNames = config.plugins.map((plugin: unknown) =>
        Array.isArray(plugin) ? plugin[0] : plugin,
      );
      expect(
        pluginNames.some((name: unknown) => String(name).includes('withMoney2TimeWidgets')),
      ).toBe(true);
    },
  );
});
