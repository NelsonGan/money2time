// Hot Updater 1.2.5 looks for the built-in patch base on the release channel.
// We build on beta and copy the same files to production, where the store
// binaries are registered. Redirect only that lookup. Previous releases,
// the rollout and the release catalog must all stay on the requested channel.
import { createRequire, registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';

const mobile = createRequire(new URL('../../apps/mobile/package.json', import.meta.url));
const manifest = mobile.resolve('hot-updater/package.json');
const entry = new URL('./dist/index.mjs', pathToFileURL(manifest)).href;

function replaceOnce(source, original, replacement) {
  if (mobile(manifest).version !== '1.2.5' || source.split(original).length !== 2) {
    throw new Error('Hot Updater changed. Check store patch base selection before releasing.');
  }
  return source.replace(original, replacement);
}

registerHooks({
  load(url, context, nextLoad) {
    const result = nextLoad(url, context);
    if (url !== entry) return result;
    const source =
      typeof result.source === 'string' ? result.source : new TextDecoder().decode(result.source);
    // Android dex also contains unrelated 64-hex constants. The register job
    // already checked the binary against fingerprint.json. Limit the SDK's
    // candidates to that exact match, so a missing fingerprint still fails.
    if (process.argv[2] === 'native-build' && process.argv[3] === 'import') {
      const expected = process.env.HOT_UPDATER_IMPORT_FINGERPRINT;
      if (!expected || !/^[0-9a-f]{64}$/.test(expected))
        throw new Error('Invalid store fingerprint');
      const check = 'const check = checkNativeArtifact(info, {';
      return {
        ...result,
        source: replaceOnce(
          source,
          check,
          `const check = checkNativeArtifact(info.platform === "android" ? {
          ...info,
          fingerprintCandidates: info.fingerprintCandidates.filter(hash => hash === "${expected}")
        } : info, {`,
        ),
      };
    }
    const lookup = 'builtInBase = await getBuiltInBase({\n\t\t\tbundleId,\n\t\t\tchannel,';
    return {
      ...result,
      source: replaceOnce(
        source,
        lookup,
        lookup.replace('channel,', 'channel: channel === "beta" ? "production" : channel,'),
      ),
    };
  },
});
