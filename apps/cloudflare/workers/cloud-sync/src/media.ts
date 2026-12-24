// Images (receipts, album and goal covers, custom icons, avatar, payment QR)
// and PDF receipts in R2. Each set of synced data has its own space: a user's personal cloud
// copy under `u/<userId>/`, a shared ledger under `l/<sharedLedgerId>/`. The
// asset path after the prefix is the same relative path the app stores in its
// rows (`receipts/<uuid>.jpg`), so a synced row finds its image under the
// same name on every phone.

import type { Env } from './env';
import { HEAD_BYTES, isStorable } from './fileTypes';
import { json } from './http';
import {
  forEachPage,
  forget,
  ledgerSpace,
  type MediaSpace,
  type Reservation,
  reserve,
  userSpace,
} from './mediaUsage';
import { withR2Retry } from './r2';

export { ledgerSpace, type MediaSpace, userSpace };

/** One folder and one file name, as `services/userAssets.ts` writes them. */
const ASSET_PATH = /^[a-z][a-z-]{1,40}\/[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/;
/**
 * The only folders `services/userAssets.ts` writes. Bundled bank/subscription
 * logos (`malaysia/maybank`, `global/netflix`) and card designs (`mascot/chick`)
 * also contain a slash; older app versions asked R2 for them and always got
 * 404. Rejecting unknown folders before touching R2 eliminates those lookups.
 */
export const KNOWN_MEDIA_FOLDERS: ReadonlySet<string> = new Set([
  'account-logos',
  'album-covers',
  'avatars',
  'card-designs',
  'goal-covers',
  'category-icons',
  'item-icons',
  'payment-qr',
  'receipts',
  'subscription-logos',
]);
export const MAX_MEDIA_BYTES = 15 * 1024 * 1024;
const MAX_EXISTS_BATCH = 100;
const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  gif: 'image/gif',
};

export function isValidAssetPath(path: string): boolean {
  return ASSET_PATH.test(path);
}

/** Whether `path`'s leading folder is one of the user-asset folders the app writes. */
export function isKnownMediaFolder(path: string): boolean {
  const slash = path.indexOf('/');
  return slash > 0 && KNOWN_MEDIA_FOLDERS.has(path.slice(0, slash));
}

/** File types other than images, and the only folder each may be stored in. */
const DOCUMENT_TYPES: Record<string, { contentType: string; folder: string }> = {
  // A receipt attached as a PDF (an e-invoice, a hospital bill).
  pdf: { contentType: 'application/pdf', folder: 'receipts' },
};

export function contentTypeFor(path: string): string | null {
  const ext = path.split('.').pop()?.toLowerCase() ?? '';
  const document = DOCUMENT_TYPES[ext];
  if (document) return path.startsWith(`${document.folder}/`) ? document.contentType : null;
  return CONTENT_TYPES[ext] ?? null;
}

/**
 * Images up to this size are read whole before the write, so the write can be
 * sent again when R2 asks; the app's compressed photos are well under it.
 * Larger ones stream once, as before, so a few big uploads cannot fill the
 * Worker's memory.
 */
const RETRYABLE_UPLOAD_BYTES = 4 * 1024 * 1024;

/**
 * Sent by an app that leaves a refused image behind and syncs the rest
 * (`uploadMedia` in the app's cloudSyncApi.ts). One from before 2026-12-24 does
 * not: a refusal stops its every later sync, so none of its rows go up again.
 */
export const REFUSALS_HEADER = 'x-image-refusals';

/**
 * The answer for data that is no image or PDF, which is never stored. An older
 * app is told all is well: its other phones show the row's fallback, and it
 * keeps syncing. It does send such files: anything named `.pdf`, or an image
 * it could not re-encode.
 */
function wrongType(request: Request, path: string): Response {
  if (request.headers.has(REFUSALS_HEADER)) return json({ error: 'wrong_type' }, 415);
  console.warn('[cloud-sync] left out a file that is not what it says', path);
  return json({ ok: true, stored: false });
}

export function mediaKey(space: MediaSpace, path: string): string {
  return `${space.prefix}${path}`;
}

/** The asset path of a `/v1/…/media/<path>` URL, or null when it does not decode. */
export function decodeMediaPath(encoded: string): string | null {
  try {
    return decodeURIComponent(encoded);
  } catch {
    return null;
  }
}

export async function putMedia(
  env: Env,
  space: MediaSpace,
  path: string,
  request: Request,
): Promise<Response> {
  const contentType = contentTypeFor(path);
  if (!isValidAssetPath(path) || !isKnownMediaFolder(path) || !contentType) {
    return json({ error: 'bad_path' }, 400);
  }
  // A declared length is required, so an oversized upload or a full quota is
  // refused before the body is read.
  const length = Number(request.headers.get('content-length') ?? '');
  if (!Number.isFinite(length) || length <= 0 || !request.body) {
    return json({ error: 'length_required' }, 411);
  }
  if (length > MAX_MEDIA_BYTES) return json({ error: 'too_large' }, 413);
  const key = mediaKey(space, path);
  if (length > RETRYABLE_UPLOAD_BYTES) {
    return putLarge(env, space, path, request, request.body, length);
  }
  // Overlap reading the small image body with the R2 HEAD + D1 quota check.
  // A phone that drops mid-upload fails the read: its client error, not ours.
  const [room, bytes] = await Promise.all([
    reserve(env, space, key, length),
    request.arrayBuffer().catch(() => null),
  ]);
  if (!room) return json({ error: 'quota' }, 507);
  const refused =
    !bytes || bytes.byteLength !== length
      ? json({ error: 'incomplete_body' }, 400)
      : isStorable(path, headOf(bytes))
        ? null
        : wrongType(request, path);
  if (refused) {
    await room.release();
    return refused;
  }
  await write(room, () =>
    withR2Retry(() => env.MEDIA.put(key, bytes!, { httpMetadata: { contentType } })),
  );
  return json({ ok: true });
}

export const headOf = (bytes: ArrayBuffer) =>
  new Uint8Array(bytes, 0, Math.min(HEAD_BYTES, bytes.byteLength));

/** Runs the R2 write a reservation is for, which is given back if it fails. */
async function write(room: Reservation, put: () => Promise<unknown>): Promise<void> {
  try {
    await put();
  } catch (error) {
    await room.release();
    throw error;
  }
  await room.settle();
}

/** Checks a large upload's first bytes, then streams it to R2 without holding it. */
async function putLarge(
  env: Env,
  space: MediaSpace,
  path: string,
  request: Request,
  body: ReadableStream<Uint8Array>,
  length: number,
): Promise<Response> {
  const reader = body.getReader();
  let head: Uint8Array = new Uint8Array();
  try {
    while (head.byteLength < HEAD_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      const longer = new Uint8Array(head.byteLength + value.byteLength);
      longer.set(head);
      longer.set(value, head.byteLength);
      head = longer;
    }
  } catch {
    return json({ error: 'incomplete_body' }, 400);
  }
  // Read to the end first: answering with the body still arriving drops the
  // connection, and the phone never learns why it was refused.
  const refuse = async (answer: Response) => {
    while (!(await reader.read().catch(() => ({ done: true }))).done);
    return answer;
  };
  if (!isStorable(path, head.subarray(0, HEAD_BYTES))) return refuse(wrongType(request, path));
  const key = mediaKey(space, path);
  const room = await reserve(env, space, key, length);
  if (!room) return refuse(json({ error: 'quota' }, 507));
  // R2 takes only a stream whose length is known.
  const { readable, writable } = new FixedLengthStream(length);
  const sent = (async () => {
    const writer = writable.getWriter();
    await writer.write(head);
    writer.releaseLock();
    reader.releaseLock();
    await body.pipeTo(writable);
  })();
  // A phone that drops fails the write below too, which is what answers.
  sent.catch(() => undefined);
  const contentType = contentTypeFor(path)!;
  await write(room, () => env.MEDIA.put(key, readable, { httpMetadata: { contentType } }));
  return json({ ok: true });
}

/**
 * Stores bytes already read and checked (an assistant's upload), charged as
 * putMedia charges them. Returns false when there is no room.
 */
export async function storeMedia(
  env: Env,
  space: MediaSpace,
  path: string,
  bytes: ArrayBuffer,
): Promise<boolean> {
  const contentType = contentTypeFor(path);
  if (!isValidAssetPath(path) || !isKnownMediaFolder(path) || !contentType) {
    throw new Error('bad_path');
  }
  const key = mediaKey(space, path);
  const room = await reserve(env, space, key, bytes.byteLength);
  if (!room) return false;
  await write(room, () =>
    withR2Retry(() => env.MEDIA.put(key, bytes, { httpMetadata: { contentType } })),
  );
  return true;
}

/** Deletes one stored file and gives its storage back. */
export async function deleteMedia(env: Env, space: MediaSpace, path: string): Promise<void> {
  const key = mediaKey(space, path);
  const stored = await withR2Retry(() => env.MEDIA.head(key));
  if (!stored) return;
  await withR2Retry(() => env.MEDIA.delete(key));
  await forget(env, space, stored.size);
}

export async function getMedia(env: Env, space: MediaSpace, path: string): Promise<Response> {
  if (!isValidAssetPath(path)) return json({ error: 'bad_path' }, 400);
  if (!isKnownMediaFolder(path)) return json({ error: 'not_found' }, 404);
  const object = await withR2Retry(() => env.MEDIA.get(mediaKey(space, path)));
  if (!object) return json({ error: 'not_found' }, 404);
  return new Response(object.body, {
    headers: {
      'Content-Type': object.httpMetadata?.contentType ?? 'application/octet-stream',
      'Cache-Control': 'private, no-store',
    },
  });
}

/** Which of `paths` are already stored, so a phone uploads each image once. */
export async function existingMedia(
  env: Env,
  space: MediaSpace,
  paths: unknown,
): Promise<Response> {
  if (!Array.isArray(paths) || paths.length > MAX_EXISTS_BATCH) {
    return json({ error: 'bad_paths' }, 400);
  }
  const valid = paths.filter(
    (p): p is string => typeof p === 'string' && isValidAssetPath(p) && isKnownMediaFolder(p),
  );
  const heads = await Promise.all(
    valid.map((p) => withR2Retry(() => env.MEDIA.head(mediaKey(space, p)))),
  );
  return json({ existing: valid.filter((_, index) => heads[index] !== null) });
}

/**
 * Deletes every image of the space (account deletion, a ledger no longer
 * shared). What it stored goes with the user's or ledger's D1 row.
 */
export async function deleteAllMedia(env: Env, space: MediaSpace): Promise<void> {
  await forEachPage(env, space, (files) =>
    withR2Retry(() => env.MEDIA.delete(files.map(({ key }) => key))),
  );
}
