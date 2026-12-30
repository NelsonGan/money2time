import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { d1Database, r2Storage } from '@hot-updater/cloudflare';
import { expo } from '@hot-updater/expo';
import { defineConfig, secret } from 'hot-updater';
import { apiKeys, insights, remoteConfig } from 'hot-updater/plugins';

import widgetImages from './plugins/widgets/images';

// The HotUpdater CLI's configuration (README: OTA updates): what `hot-updater
// deploy` bundles, where it uploads (the money2time-ota R2 bucket and D1
// database the OTA Worker in apps/cloudflare/workers/ota serves), and which
// native builds a bundle may reach.
//
// Credentials never live here. CI passes them as environment variables, and a
// laptop can keep them in the git-ignored apps/mobile/.env.hotupdater:
//   HOT_UPDATER_CLOUDFLARE_API_TOKEN          D1 edit (the CLI reads and writes D1 over the API)
//   HOT_UPDATER_CLOUDFLARE_R2_ACCESS_KEY_ID   R2 token, Object Read & Write on money2time-ota
//   HOT_UPDATER_CLOUDFLARE_R2_SECRET_ACCESS_KEY
//   HOT_UPDATER_BUNDLE_SIGNING_KEY            RSA private key, PEM (or the file `hot-updater
//                                             secrets` keeps in your home directory)
// A native build reads none of them: the build only needs the public key in
// keys/hot-updater-public-key.pem and fingerprint.json.
if (existsSync('.env.hotupdater')) {
  process.loadEnvFile('.env.hotupdater');
}

const ACCOUNT_ID = '1807480618facf8aedfbbe714a0707b7';

type BuildAdapterFactory = ReturnType<typeof expo>;

// PostHog reads a bundle's crash stacks only with its source map, and
// HotUpdater's source map plugins cover Sentry, Datadog and BugSnag. So after
// each platform's bundle is built, and before anything is uploaded to R2, this
// sends the map to PostHog the way the store build does: Metro's map and the
// one composed with Hermes's are in the build folder, and `hermes clone` copies
// the chunk id posthog-react-native/metro injected into the composed map, by
// which PostHog matches an exception to it. The maps go to a folder of their
// own, so they never reach R2.
//
// It runs where PostHog's credentials are: CI loads the checked production
// snapshot with POSTHOG_CLI_API_KEY and POSTHOG_CLI_PROJECT_ID, and
// sets OTA_SOURCE_MAPS=required, so a missing key or a failed upload stops the
// deploy before anything is published: a bundle whose crashes nobody can read
// is not one to ship. A local test deploy has neither and uploads nothing.
// RiceCal's hot-updater.config.ts does the same.
export function withPostHogSourceMaps(factory: BuildAdapterFactory): BuildAdapterFactory {
  return (context) => {
    const adapter = factory(context);
    return {
      ...adapter,
      async build(options) {
        const result = await adapter.build(options);
        const required = process.env.OTA_SOURCE_MAPS === 'required';
        if (!process.env.POSTHOG_CLI_API_KEY?.trim()) {
          if (required) {
            throw new Error('OTA_SOURCE_MAPS=required, but POSTHOG_CLI_API_KEY is not set.');
          }
          return result;
        }
        const bundle = join(result.buildPath, `index.${options.platform}.bundle`);
        const maps = mkdtempSync(join(tmpdir(), 'ota-maps-'));
        try {
          const composed = join(maps, `index.${options.platform}.bundle.map`);
          copyFileSync(`${bundle}.hbc.map`, composed);
          const run = (args: string[]) => execFileSync('posthog-cli', args, { stdio: 'inherit' });
          run([
            'hermes',
            'clone',
            '--minified-map-path',
            `${bundle}.map`,
            '--composed-map-path',
            composed,
          ]);
          run(['hermes', 'upload', '--directory', maps]);
        } finally {
          rmSync(maps, { recursive: true, force: true });
        }
        return result;
      },
    };
  };
}

// Hot Updater checks every content-addressed file before uploading it. One
// paginated R2 listing per deploy replaces thousands of HEAD requests on a
// warm bucket. Never persist the index across runs or use it during pruning.
type Storage = ReturnType<typeof r2Storage>;
export function withAssetIndex(storage: Storage): Storage {
  let index: Promise<Set<string> | null> | undefined;
  return {
    ...storage,
    async exists(input) {
      if (input.storageUri.includes('/assets/sha256/')) {
        index ??= storage
          .listObjects('assets/sha256')
          .then((objects) => new Set(objects.map((object) => object.storageUri)))
          .catch(() => {
            console.warn('R2 asset listing failed. Checking each object directly.');
            return null;
          });
        if ((await index)?.has(input.storageUri)) return { exists: true };
      }
      // This also sees assets uploaded by the first platform after the list.
      return storage.exists(input);
    },
  };
}

const storage = r2Storage({
  bucketName: 'money2time-ota',
  accountId: ACCOUNT_ID,
  credentials: {
    accessKeyId: secret('HOT_UPDATER_CLOUDFLARE_R2_ACCESS_KEY_ID'),
    secretAccessKey: secret('HOT_UPDATER_CLOUDFLARE_R2_SECRET_ACCESS_KEY'),
  },
});

export default defineConfig({
  // `expo export:embed`, as the store build bundles, with source maps for
  // PostHog (withPostHogSourceMaps above).
  build: withPostHogSourceMaps(
    expo({ sourcemap: true, resetCache: !process.env.EXPO_METRO_CACHE_OUTPUT_DIR }),
  ),
  storage: process.env.OTA_ASSET_INDEX === '1' ? withAssetIndex(storage) : storage,
  database: d1Database({
    databaseId: 'c3611d82-06dc-4cfb-a8ca-4b25fca940e3',
    accountId: ACCOUNT_ID,
    cloudflareApiToken: secret('HOT_UPDATER_CLOUDFLARE_API_TOKEN'),
  }),
  // The plugins the OTA Worker runs, so the CLI reads and writes the same
  // tables (API keys, Insights, Remote Config).
  plugins: [apiKeys(), insights(), remoteConfig()],
  // Every bundle is signed; builds embed the public key (the @hot-updater/expo
  // plugin's publicKeyPath in app.json) and refuse anything else.
  signing: secret('bundle-signing-key'),
  // A bundle reaches only builds with the same fingerprint. HotUpdater hashes
  // the native interface JavaScript can call: React Native, every native
  // package and its patches, and the local Expo modules in modules/. It does
  // not see config plugins or the app config, and this app writes a lot of
  // native code from them (the widgets, Auto Log, Share Scan and Payment
  // Capture are Swift and Kotlin in plugins/). So the fingerprint also
  // hashes every file that decides what prebuild or the native build reads, and
  // a change to any of them needs a store build rather than an OTA. The app
  // version is not one: it lives in version.json, outside the fingerprint, so
  // the weekly store build's version bump keeps updates reaching the versions
  // before it (app.config.ts). A lockfile-only bump of a package without
  // native code but with a config plugin is still invisible: bump
  // `nativeVersion` for that.
  updateStrategy: 'fingerprint',
  fingerprint: {
    extraSources: [
      // Build settings native code is compiled with, such as Reanimated's
      // static feature flags, and the versions of config-plugin-only packages
      // (expo-build-properties). Conservative: a JavaScript-only dependency
      // bump also needs a store build.
      'package.json',
      // The workspace's pnpm settings, which decide which of patches/ pnpm
      // applies (HotUpdater hashes the patch files whether or not they are
      // registered) and which install scripts run.
      '../../package.json',
      '../../pnpm-workspace.yaml',
      'app.json',
      'app.config.ts',
      'eas.json',
      'plugins/',
      'GoogleService-Info.plist',
      'google-services.json',
      // Read by plugins at prebuild: the payment apps Payment Capture listens
      // to, the pictures inside the widgets, and the app icons and splash the
      // native projects are drawn from.
      'features/autoLog/lib/paymentApps.ts',
      ...Object.values(widgetImages),
      'assets/app-icons/',
      'assets/ios/',
      'assets/splash.png',
      'assets/studio/splash.png',
    ],
  },
});
