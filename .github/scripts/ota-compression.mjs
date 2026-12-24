// Preload only for the OTA CLI. Hot Updater 1.2.5 hardcodes maximum Brotli
// quality twice. Adjust those calls in memory before it hashes and signs the
// downloads. Leave the pnpm store, native fingerprint and Node's zlib alone.
import { createRequire, registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';

const mobile = createRequire(new URL('../../apps/mobile/package.json', import.meta.url));
const manifest = mobile.resolve('hot-updater/package.json');
const cli = createRequire(manifest);

// Check the CLI version before looking up its private dependencies. An
// upgrade can change the package layout as well as the compressor.
if (
  mobile(manifest).version === '1.2.5' &&
  cli('@hot-updater/cli-tools/package.json').version === '1.2.5'
) {
  const targets = new Map([
    [new URL('./dist/index.mjs', pathToFileURL(manifest)).href, 'assets'],
    [pathToFileURL(cli.resolve('@hot-updater/cli-tools')).href, 'archive'],
  ]);
  registerHooks({
    load(url, context, nextLoad) {
      const result = nextLoad(url, context);
      const target = targets.get(url);
      if (!target) return result;
      const source =
        typeof result.source === 'string' ? result.source : new TextDecoder().decode(result.source);
      const call =
        /createBrotliCompress\(\{ params: \{ \[constants\$\d+\.BROTLI_PARAM_QUALITY\]: 11 \} \}\)/g;
      const matches = source.match(call);
      if (matches?.length !== 1) {
        console.warn(`::warning::Unexpected Hot Updater ${target} compressor. Using its default.`);
        return result;
      }
      console.log(`OTA ${target} Brotli quality 7`);
      return { ...result, source: source.replace(matches[0], matches[0].replace(': 11', ': 7')) };
    },
  });
} else {
  console.warn(
    '::warning::Hot Updater changed. Check its compression settings. Using its defaults.',
  );
}
