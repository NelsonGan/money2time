import { execFileSync } from 'node:child_process';

test('the installed OTA CLI picks up both Brotli settings without deploying', () => {
  const output = execFileSync(
    process.execPath,
    [
      '--import',
      '../../.github/scripts/ota-compression.mjs',
      './node_modules/hot-updater/dist/index.mjs',
      '--version',
    ],
    { encoding: 'utf8' },
  );
  expect(output).toContain('OTA assets Brotli quality 7');
  expect(output).toContain('OTA archive Brotli quality 7');
});

test('Hot Updater hashes the final compressed archive and preserves its contents', () => {
  // Load the actual ESM compressor in its own Node process, as CI does.
  execFileSync(process.execPath, [
    '--import',
    '../../.github/scripts/ota-compression.mjs',
    '--input-type=module',
    '-e',
    `
      import assert from 'node:assert/strict'
      import { createHash } from 'node:crypto'
      import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
      import { createRequire } from 'node:module'
      import { tmpdir } from 'node:os'
      import { join } from 'node:path'
      import { pathToFileURL } from 'node:url'
      import { brotliDecompressSync } from 'node:zlib'
      const cli = createRequire(createRequire(import.meta.url).resolve('hot-updater/package.json'))
      const {createTarBrTargetFiles} = await import(pathToFileURL(cli.resolve('@hot-updater/cli-tools')))
      const dir = mkdtempSync(join(tmpdir(), 'ota-test-'))
      try {
        const name = 'index.ios.bundle'
        const path = join(dir, name)
        const outfile = join(dir, 'bundle.tar.br')
        const payload = Buffer.from('OTA test payload'.repeat(1024))
        writeFileSync(path, payload)
        const meta = await createTarBrTargetFiles({outfile, targetFiles: [{name, path}]})
        const archive = readFileSync(outfile)
        assert.equal(meta.downloadByteSize, archive.length)
        assert.equal(meta.downloadFileHash, createHash('sha256').update(archive).digest('hex'))
        const tar = brotliDecompressSync(archive)
        assert.equal(meta.tarByteSize, tar.length)
        assert.ok(tar.includes(payload))
      } finally {
        rmSync(dir, {recursive:true, force:true})
      }
    `,
  ]);
});
