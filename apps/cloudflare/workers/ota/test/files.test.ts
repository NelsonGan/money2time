import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  CATALOG_CACHE_TAG,
  CATALOG_CDN_CACHE_CONTROL,
  catalogCacheHeaders,
  fileCacheControl,
  fileKeyFromPath,
  fileUrl,
  IMMUTABLE_CACHE_CONTROL,
  readBounded,
} from '../src/files.ts';

// The OTA Worker's artifact URLs, the keys it agrees to serve, and the cache
// headers that decide what the edge keeps.

const HASH = `ab${'0123456789abcdef'.repeat(3)}0123456789abcd`;
const KEY = `assets/sha256/ab/${HASH}.bundle`;
const BUNDLE = '01a28338-6986-74fa-8ce9-2cdf3cb81b5a';
const BASE_BUNDLE = '01a28333-9797-7000-8000-000000000000';
const BASE = 'https://ota.money2time.com';

test('artifact URLs point at the Worker, not at R2', () => {
  assert.equal(HASH.length, 64);
  assert.equal(fileUrl(BASE, 'money2time-ota', `r2://money2time-ota/${KEY}`), `${BASE}/files/${KEY}`);
  assert.equal(
    fileUrl(`${BASE}/`, 'money2time-ota', `r2://money2time-ota/bundles/${BUNDLE}/manifest.json`),
    `${BASE}/files/bundles/${BUNDLE}/manifest.json`,
  );
});

test('another bucket or a non-artifact key never gets a URL', () => {
  assert.throws(() => fileUrl(BASE, 'money2time-ota', `r2://other-bucket/${KEY}`));
  assert.throws(() => fileUrl(BASE, 'money2time-ota', `s3://money2time-ota/${KEY}`));
  assert.throws(() => fileUrl(BASE, 'money2time-ota', 'r2://money2time-ota/native-builds/ios/1/app.ipa'));
  assert.throws(() => fileUrl(BASE, 'money2time-ota', `r2://money2time-ota/sha256/ab/${HASH}.png`));
});

test('only OTA artifact files are served', () => {
  assert.equal(fileKeyFromPath(KEY), KEY);
  assert.equal(fileKeyFromPath(`assets/sha256/ab/${HASH}.tar.br`), null, 'one extension only');
  assert.equal(fileKeyFromPath(`assets/sha256/ab/${HASH}.br`), `assets/sha256/ab/${HASH}.br`);
  // The folder must be the hash's own first two characters.
  assert.equal(fileKeyFromPath(`assets/sha256/cd/${HASH}.bundle`), null);
  for (const key of [
    `bundles/${BUNDLE}/manifest.json`,
    `bundles/${BUNDLE}/bundle.tar.br`,
    `bundles/${BUNDLE}/patches/${BASE_BUNDLE}/${HASH}/index.ios.bundle.bsdiff`,
    `bundles/${BASE_BUNDLE}/01a28335-d345-797e-86d3-5be574d0efcf/manifest.json`,
  ]) {
    assert.equal(fileKeyFromPath(key), key, key);
  }
  assert.equal(fileKeyFromPath('native-builds/ios/0192/Money2Time.app.zip'), null);
  assert.equal(fileKeyFromPath(`bundles/${BUNDLE}/../../native-builds/ios/x.ipa`), null);
  assert.equal(fileKeyFromPath(`bundles/${BUNDLE}/%2E%2E/%2E%2E/native-builds/x`), null);
  assert.equal(fileKeyFromPath(`bundles/not-a-uuid/manifest.json`), null);
  assert.equal(fileKeyFromPath(`bundles/${BUNDLE}`), null, 'a bundle folder is not a file');
  assert.equal(fileKeyFromPath(`assets%2Fsha256%2Fab%2F${HASH}.bundle`), KEY, 'encoded slashes decode to the same key');
  assert.equal(fileKeyFromPath('%E0%A4%A'), null, 'malformed escapes are refused');
  assert.equal(fileKeyFromPath(''), null);
});

test('artifact files are cached for a year', () => {
  assert.equal(fileCacheControl(KEY), IMMUTABLE_CACHE_CONTROL);
  assert.match(IMMUTABLE_CACHE_CONTROL, /immutable/);
});

test('a catalog stays at the edge 30 seconds, then 30 stale', () => {
  const headers = catalogCacheHeaders(
    new Headers({
      'cache-control': 'public, max-age=0, s-maxage=5',
      'cdn-cache-control': 'public, max-age=5, stale-while-revalidate=5, stale-if-error=0',
      etag: '"sha256:abc"',
      vary: 'Accept-Encoding, x-api-key',
    }),
  );
  assert.ok(headers);
  assert.equal(headers.get('cdn-cache-control'), CATALOG_CDN_CACHE_CONTROL);
  assert.equal(headers.get('cache-control'), 'public, max-age=0, s-maxage=5', 'devices still revalidate');
  assert.equal(headers.get('cache-tag'), CATALOG_CACHE_TAG);
  assert.equal(headers.get('vary'), 'Accept-Encoding, x-api-key', 'the API key stays part of the cache key');
  assert.match(CATALOG_CDN_CACHE_CONTROL, /stale-if-error=0/);
});

test('errors and unauthorized answers are never cached', () => {
  assert.equal(catalogCacheHeaders(new Headers({ 'cache-control': 'private, no-store' })), null);
  assert.equal(
    catalogCacheHeaders(new Headers({ 'cache-control': 'private, no-store', 'cdn-cache-control': 'public, max-age=5' })),
    null,
  );
});

test('an Insights body is read only up to its limit', async () => {
  const stream = (sizes: number[]) => {
    let cancelled = false;
    let i = 0;
    const s = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (i < sizes.length) controller.enqueue(new Uint8Array(sizes[i++]));
        else controller.close();
      },
      cancel() {
        cancelled = true;
      },
    });
    return { s, wasCancelled: () => cancelled };
  };
  const small = stream([10, 20]);
  assert.equal((await readBounded(small.s, 100))?.byteLength, 30);
  const big = stream([60, 60, 60, 60]);
  assert.equal(await readBounded(big.s, 100), null);
  assert.ok(big.wasCancelled(), 'the rest of an oversized body is cancelled');
  assert.equal((await readBounded(null, 100))?.byteLength, 0);
});
