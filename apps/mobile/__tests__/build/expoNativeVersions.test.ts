import path from 'node:path';

/**
 * Every native package the app depends on must be the version the installed
 * Expo SDK was built against (what `expo install --check` reports, read from
 * the same bundledNativeModules.json, offline).
 *
 * A mismatch still builds: expo-modules-core is a dynamic framework, so a
 * class it uses but React Native lacks is only looked up, and missed, when the
 * app launches. The
 * pnpm migration (#853) re-resolved `expo` to 58.0.26, whose expo-modules-core
 * 58.1.0 uses RCTStatusBarAppearance, while react-native stayed at 0.88.0,
 * which does not have it. Every iOS build from 671 to 674 was killed by dyld
 * at launch ("Symbol not found: _OBJC_CLASS_$_RCTStatusBarAppearance") before
 * any JavaScript ran, and Android, which never calls that class, kept working.
 */

const expoDir = path.dirname(require.resolve('expo/package.json'));
const cliDir = path.dirname(require.resolve('@expo/cli/package.json', { paths: [expoDir] }));
// semver is not a direct dependency, so take the copy Expo's CLI checks with.
const semver: { satisfies(version: string, range: string): boolean } = require(
  require.resolve('semver', { paths: [cliDir] }),
);

const expected: Record<string, string> = require('expo/bundledNativeModules.json');
const manifest = require('../../package.json');
const declared = { ...manifest.dependencies, ...manifest.devDependencies } as Record<
  string,
  string
>;

const pinned = Object.keys(declared)
  .filter((name) => name in expected)
  .map((name) => {
    const installed: string = require(require.resolve(`${name}/package.json`)).version;
    return [name, installed, expected[name]] as const;
  });

it('checks the native packages Expo pins', () => {
  expect(pinned.map(([name]) => name)).toEqual(
    expect.arrayContaining(['react-native', 'react-native-reanimated', 'expo-camera']),
  );
});

it.each(pinned)('%s %s is the version this Expo SDK expects (%s)', (_name, installed, range) => {
  expect(semver.satisfies(installed, range)).toBe(true);
});
