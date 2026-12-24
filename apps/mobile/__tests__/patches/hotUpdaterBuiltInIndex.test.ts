import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * How long an over-the-air update takes to prepare on the phone.
 *
 * Before it downloads anything, HotUpdater copies every asset the update shares
 * with the store build (about 5,000 here) and notes where each one was found
 * in an index file. Through 1.2.10 it rewrote the whole index after every copy,
 * and on Android opened the APK twice per asset, so a 2 MB update took a median
 * 24 s on iOS and 130 s on Android. iOS stops an app about 30 s after the user
 * leaves it, which cancelled about one iOS update in five.
 *
 * patches/@hot-updater__react-native@1.2.5.patch writes the index once per
 * update and keeps the APK open while it copies. This reads the installed
 * package, so an upgrade that drops the patch before upstream has the fix
 * fails here.
 */

const ROOT = path.resolve(__dirname, '../../node_modules/@hot-updater/react-native');
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8');

const IOS = 'ios/HotUpdater/Internal/Core';
const ANDROID = 'android/core/src/main/java/com/hotupdater';

/** From `signature` to the next declaration at the same depth. */
const method = (source: string, signature: string, next: string) => {
  const start = source.indexOf(signature);
  expect(start).toBeGreaterThanOrEqual(0);
  const end = source.indexOf(next, start + signature.length);
  expect(end).toBeGreaterThan(start);
  return source.slice(start, end);
};

describe('HotUpdater built-in asset index', () => {
  it('is written once per update on iOS, not after every asset', () => {
    const resolver = read(`${IOS}/BuiltInAssetResolver.swift`);
    const copy = method(
      resolver.slice(resolver.indexOf('final class IOSBuiltInAssetResolver')),
      'func copyIfMatches(',
      '\n    func saveIndex()',
    );
    expect(copy).not.toContain('writeIndex(');
    expect(resolver.match(/ writeIndex\(cachedIndex\)/g)).toHaveLength(1);
    expect(read(`${IOS}/BundleFileStorageService.swift`)).toContain(
      'builtInAssetResolver.saveIndex()',
    );
  });

  it('is written once per update on Android, which also opens the APK once', () => {
    const resolver = read(`${ANDROID}/BuiltInAssetResolver.kt`);
    const implementation = resolver.slice(resolver.indexOf('class AndroidBuiltInAssetResolver'));
    for (const signature of ['override fun copyIfMatches(', 'override fun copyIfSourceMatches(']) {
      const copy = method(implementation, signature, '\n    override fun ');
      expect(copy).not.toContain('writeIndex(');
      expect(copy).toContain('if (openApks == null) openApks = mutableMapOf()');
    }
    // In the `finally`, so a failed update closes the APK too.
    expect(read(`${ANDROID}/BundleFileStorageService.kt`)).toMatch(
      /\} finally \{\s+builtInAssetResolver\.finishCopies\(\)/,
    );
  });
});
