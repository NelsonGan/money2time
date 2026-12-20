import { execFileSync } from 'node:child_process';

// Load the pinned CLI with both CI preloads, but replace argument parsing with
// exports for this process. No deploy, server, storage or credentials.
const fixture = `
  import assert from 'node:assert/strict'
  import { registerHooks } from 'node:module'
  const entry = import.meta.resolve('./node_modules/hot-updater/dist/index.mjs')
  registerHooks({
    load(url, context, nextLoad) {
      const result = nextLoad(url, context)
      if (url !== entry) return result
      const code = Buffer.from(result.source).toString()
      const end = code.indexOf('const program = new Command')
      assert.ok(end > 0)
      return { ...result, source: code.slice(0, end) + 'export { createAutoPatches, getBuiltInBase }' }
    },
  })
  const { createAutoPatches, getBuiltInBase } = await import(entry)
`;

test('only the native patch lookup crosses from beta to production', () => {
  execFileSync(process.execPath, [
    '--import',
    '../../.github/scripts/ota-store-base.mjs',
    '--import',
    '../../.github/scripts/ota-compression.mjs',
    '--input-type=module',
    '-e',
    fixture +
      `
      const fingerprintHash = 'a'.repeat(64)
      for (const platform of ['ios', 'android']) {
        for (const channel of ['beta','production','ota-test']) {
          const lookups = []
          let releases
          const summary = await createAutoPatches({
            platform, channel, bundleId: 'new', maxBaseBundles: 3,
            target: { fingerprintHash, appVersion: null },
            core: {
              findBaseBundleIds(key) { releases = key; return [] },
              findNativeBuild(scope) { lookups.push(scope); return null },
            },
          })
          assert.deepEqual(summary.failures, [])
          assert.ok(releases.includes(Buffer.from(channel).toString('base64url')))
          const scope = {platform, channel:channel === 'beta' ? 'production' : channel, fingerprintHash, appVersion:null}
          assert.deepEqual(lookups, [scope, scope])
          assert.equal(summary.candidateCount, 0)

          // A submitted build may be newer than the one live in the store.
          const store = { min_bundle_id: '001' }
          const newest = { min_bundle_id: '002' }
          const select = (marked, latest) => getBuiltInBase({
            platform, channel: scope.channel, bundleId: '003',
            target: { fingerprintHash, appVersion: null },
            core: {
              findNativeBuild(key, filter) {
                assert.deepEqual(key, scope)
                if (filter.storeBuild) return marked
                assert.equal(filter.builtInOlderThan, '003')
                return latest
              },
            },
          })
          assert.deepEqual(await select(store, newest), { build: store, marked: true })
          assert.deepEqual(await select(null, newest), { build: newest, marked: false })
          assert.equal(await select({ ...store, is_sandbox: true }, { min_bundle_id: '004' }), null)
        }
      }
    `,
  ]);
});

test('store import accepts only the verified fingerprint among Android dex constants', () => {
  execFileSync(process.execPath, [
    '--import',
    '../../.github/scripts/ota-store-base.mjs',
    '--input-type=module',
    '-e',
    `
      import assert from 'node:assert/strict'
      import { registerHooks } from 'node:module'
      const entry = import.meta.resolve('./node_modules/hot-updater/dist/index.mjs')
      process.argv = ['node', entry, 'native-build', 'import']
      process.env.HOT_UPDATER_IMPORT_FINGERPRINT = 'a'.repeat(64)
      registerHooks({
        load(url, context, nextLoad) {
          const result = nextLoad(url, context)
          if (url !== entry) return result
          const code = Buffer.from(result.source).toString()
          const start = code.indexOf('const check = checkNativeArtifact(')
          const end = code.indexOf('updateStrategy: config.updateStrategy', start)
          assert.ok(start > 0 && end > start)
          const call = code.slice(start, end)
          return {...result, source: code.slice(0,code.indexOf('const program = new Command')) +
            'export function validateStoreFixture(info){' + call + 'updateStrategy:"fingerprint"}); return check }'}
        },
      })
      const {validateStoreFixture} = await import(entry)
      const check = (fingerprintCandidates, platform='android') => validateStoreFixture({
        platform, kind:platform === 'android' ? 'aab' : 'ipa', channel:'production', appId:null,
        builtInBundle:{path:'bundle'}, minBundleIdCandidates:['0192aaaa-0000-7000-8000-000000000001'],
        fingerprintCandidates, sandbox:{code:false, declared:false},
      })
      const expected = 'a'.repeat(64)
      const other = 'b'.repeat(64)
      assert.equal(check([other,expected]).build.fingerprintHash,expected)
      assert.equal(check([other]).ok,false)
      assert.equal(check([]).ok,false)
      assert.equal(check([expected], 'ios').ok,true)
      assert.equal(check([other, expected], 'ios').problems[0].code, 'AMBIGUOUS_FINGERPRINT')
    `,
  ]);
});
