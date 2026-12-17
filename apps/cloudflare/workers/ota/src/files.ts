// The pure parts of the OTA Worker: artifact URLs, which keys it serves, and
// the cache headers. Kept apart from index.ts, which imports the Workers
// runtime, so the tests run in plain Node.

/**
 * How long the edge keeps a Release Catalog (and a scope's lack of one):
 * 30 seconds fresh, then up to 30 more served stale while one request
 * revalidates it. Workers Cache reads `CDN-Cache-Control` (RFC 9213) and then
 * ignores `Cache-Control`, which stays as HotUpdater sets it for devices
 * (`max-age=0`: the app never answers a check from its own HTTP cache).
 * `stale-if-error=0` keeps an origin error visible instead of serving the old
 * catalog indefinitely. With HotUpdater's own 5-second memo in the Worker, a
 * deploy or a disable reaches every device's next check within about 65
 * seconds.
 */
export const CATALOG_CDN_CACHE_CONTROL =
  'public, max-age=30, stale-while-revalidate=30, stale-if-error=0';

/** Purges every cached catalog at once (Cloudflare purge by tag). */
export const CATALOG_CACHE_TAG = 'ota-catalog';

/** OTA artifact files never change under their name (see ASSET_KEY). */
export const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';

/**
 * The two layouts HotUpdater 1.2 uploads OTA files in, both write-once:
 * - `assets/sha256/<first two hex>/<64 hex>[.<extension>]`: every bundle file,
 *   named by its own hash;
 * - `bundles/<bundle id>/…`: a bundle's manifest, archive (`bundle.tar.br`)
 *   and binary patches (`patches/<base bundle id>/<hash>/<file>.bsdiff`).
 *   Bundle ids are UUIDv7s made fresh for each build, so nothing under one is
 *   ever rewritten.
 */
const ASSET_KEY = /^assets\/sha256\/([0-9a-f]{2})\/\1[0-9a-f]{62}(\.[A-Za-z0-9]{1,16})?$/;
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const BUNDLE_KEY = new RegExp(`^bundles/${UUID}(/[A-Za-z0-9_-][A-Za-z0-9._-]{0,127}){1,4}$`);

/**
 * The bucket key a `/files/<path>` request names, or null when it is not one
 * this Worker serves. Only OTA artifact files are public: the bucket also
 * holds the store builds `hot-updater native-build import` registers
 * (`native-builds/…`), which must never be downloadable here.
 */
export function fileKeyFromPath(path: string): string | null {
  let key: string;
  try {
    key = path
      .split('/')
      .map((segment) => decodeURIComponent(segment))
      .join('/');
  } catch {
    return null;
  }
  if (key.split('/').some((segment) => segment === '.' || segment === '..')) return null;
  return ASSET_KEY.test(key) || BUNDLE_KEY.test(key) ? key : null;
}

/** Cache-Control for a key `fileKeyFromPath` accepted. */
export function fileCacheControl(_key: string): string {
  return IMMUTABLE_CACHE_CONTROL;
}

/**
 * The download URL for an `r2://<bucket>/<key>` storage URI: the same key
 * under this Worker's `/files/`. Throws for another bucket or a key the Worker
 * would refuse, so a layout change in HotUpdater fails the artifact request
 * (the app keeps its bundle and retries later) instead of handing out URLs
 * that 404.
 */
export function fileUrl(publicBaseUrl: string, bucketName: string, storageUri: string): string {
  const uri = new URL(storageUri);
  if (uri.protocol !== 'r2:' || uri.host !== bucketName) {
    throw new Error(`Not an object of the ${bucketName} bucket: ${storageUri}`);
  }
  const key = decodeURIComponent(uri.pathname.replace(/^\/+/, ''));
  if (fileKeyFromPath(key) === null) {
    throw new Error(`Not an OTA artifact key: ${key}`);
  }
  const path = key.split('/').map(encodeURIComponent).join('/');
  return `${publicBaseUrl.replace(/\/+$/, '')}/files/${path}`;
}

/**
 * The headers for a Release Catalog response with the longer edge lifetime,
 * or null when HotUpdater did not mark it cacheable (errors, 401s and bad
 * requests stay `private, no-store`).
 */
export function catalogCacheHeaders(original: Headers): Headers | null {
  if (!original.has('cdn-cache-control')) return null;
  const cacheControl = original.get('cache-control') ?? '';
  if (/private|no-store/.test(cacheControl)) return null;
  const headers = new Headers(original);
  headers.set('cdn-cache-control', CATALOG_CDN_CACHE_CONTROL);
  headers.set('cache-tag', CATALOG_CACHE_TAG);
  return headers;
}

/**
 * A request body read in full, or null as soon as it passes `limit` bytes (the
 * rest is cancelled, never buffered). No body reads as empty.
 */
export async function readBounded(
  body: ReadableStream<Uint8Array> | null,
  limit: number,
): Promise<Uint8Array | null> {
  if (body === null) return new Uint8Array(0);
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}
