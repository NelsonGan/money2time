import { d1Database, r2Storage } from '@hot-updater/cloudflare/worker';
import { createHotUpdater } from '@hot-updater/server';
import { apiKeys, insights, remoteConfig } from '@hot-updater/server/plugins';
import { env } from 'cloudflare:workers';

import {
  catalogCacheHeaders,
  fileCacheControl,
  fileKeyFromPath,
  fileUrl,
  readBounded,
} from './files';

// The app's over-the-air update server (README: OTA updates). It is the
// Worker `hot-updater init` deploys for Cloudflare (the same HotUpdater
// server, plugins, D1 schema and R2 layout, pinned to the same version as the
// app's packages), with three changes for speed:
//
// 1. Downloads come from this Worker's edge cache, not from R2. The stock
//    Worker hands devices presigned R2 URLs, which go to the bucket's region on
//    every download and never touch Cloudflare's cache. Here every artifact
//    URL points at /files/<key> on this Worker, and the content-addressed files
//    are cached for a year (they never change under their name).
// 2. The Release Catalog stays at the edge longer: 30 seconds fresh and 30
//    stale while it revalidates, instead of 5 and 5. A check runs in the
//    background after the app has rendered, so a deploy or a disable reaching
//    devices up to a minute later costs nothing, and a busy location answers
//    most checks without running the Worker or reading D1.
// 3. Insights reports are written after the response, with waitUntil: the
//    app gets its 204 before D1 is touched.
//
// Admin routes (bundle management, Insights queries, Remote Config
// publishing) are not mounted, as in the stock Worker: the CLI reaches D1 and
// R2 directly with its own credentials.

export interface Env {
  DB: D1Database;
  BUCKET: R2Bucket;
  BUCKET_NAME: string;
  /** Origin the artifact URLs point at: this Worker's custom domain. */
  PUBLIC_BASE_URL: string;
}

const workerEnv = env as unknown as Env;

const storage = r2Storage({ bucket: workerEnv.BUCKET, bucketName: workerEnv.BUCKET_NAME });

const hotUpdater = createHotUpdater({
  database: d1Database(workerEnv.DB),
  plugins: [insights(), apiKeys(), remoteConfig()],
  storage: {
    ...storage,
    // Called for every file of an artifact the app is about to download.
    async getDownloadUrl({ storageUri }: { storageUri: string }) {
      return { url: fileUrl(workerEnv.PUBLIC_BASE_URL, workerEnv.BUCKET_NAME, storageUri) };
    },
  },
});

const FILES_PREFIX = '/files/';
// The Insights client sends small JSON batches; anything bigger is not one.
const MAX_EVENTS_BODY_BYTES = 256 * 1024;

async function serveFile(request: Request, pathname: string): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
  }
  const key = fileKeyFromPath(pathname.slice(FILES_PREFIX.length));
  if (key === null) return notFound();
  const object = await workerEnv.BUCKET.get(key);
  if (object === null) return notFound();
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('content-length', String(object.size));
  headers.set('cache-control', fileCacheControl(key));
  return new Response(request.method === 'HEAD' ? null : object.body, { headers });
}

function tooLarge(): Response {
  return new Response(null, { status: 413, headers: { 'cache-control': 'private, no-store' } });
}

function notFound(): Response {
  return new Response('Not found', { status: 404, headers: { 'cache-control': 'private, no-store' } });
}

/**
 * Answers an Insights report at once and writes it afterwards. The client
 * only reads the status (204 delivered, 404 Insights off, 5xx retry), and a
 * report that fails to write is not worth holding the app's request for.
 */
async function acceptEvents(request: Request, ctx: ExecutionContext): Promise<Response> {
  const length = Number(request.headers.get('content-length') ?? '0');
  if (length > MAX_EVENTS_BODY_BYTES) return tooLarge();
  // The body has to be read before the response goes out, and without a
  // Content-Length only as far as the limit.
  const body = await readBounded(request.body, MAX_EVENTS_BODY_BYTES);
  if (body === null) return tooLarge();
  const replay = new Request(request.url, { method: 'POST', headers: request.headers, body });
  ctx.waitUntil(
    hotUpdater.handlers
      .client(replay)
      .then(async (response) => {
        if (response.status !== 204) {
          console.warn('Insights report not recorded', response.status, await response.text());
        }
      })
      .catch((error: unknown) => console.error('Insights report failed', error)),
  );
  return new Response(null, { status: 204, headers: { 'cache-control': 'private, no-store' } });
}

export default {
  async fetch(request: Request, _env: Env, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith(FILES_PREFIX)) return serveFile(request, pathname);
    if (request.method === 'POST' && pathname === '/events') return acceptEvents(request, ctx);

    const response = await hotUpdater.handlers.client(request);
    if (!pathname.startsWith('/release-catalogs/')) return response;
    const cacheHeaders = catalogCacheHeaders(response.headers);
    if (cacheHeaders === null) return response;
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: cacheHeaders,
    });
  },
} satisfies ExportedHandler<Env>;
