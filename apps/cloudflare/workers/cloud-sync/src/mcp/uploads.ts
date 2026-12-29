// Receipt files, and pictures for logos, icons and covers, an assistant adds.
// MCP tool calls carry text, not file bytes (ChatGPT's excepted, chatFiles.ts),
// so upload_receipts and
// upload_images reserve a `<folder>/<uuid>.<ext>` path for each file and
// return a link that works for an hour. An agent that can run
// commands PUTs each file to its URL. In a chat app that shows MCP Apps the
// user picks the files in the upload box under the tool call (uploadBox.ts),
// which PUTs them from its sandboxed frame; anyone else opens the link in a
// browser. The secret in the URL is the only credential, so any origin may
// send to it. The bytes land in the user's media space, the same place the
// phone uploads its own receipts, and the phone downloads them once a synced
// row points at them. Until then a file is inert: write_changes is what
// attaches it, under the connection's usual confirmation. Once a write names a
// file it can no longer be replaced, and a file no write named is deleted by
// the daily sweep after its link expires.
import type { GroupDb } from '../albumGroups';
import { clientIp } from '../clientIp';
import type { Env } from '../env';
import { type FileType, startsAs } from '../fileTypes';
import { json } from '../http';
import {
  deleteMedia,
  headOf,
  isValidAssetPath,
  MAX_MEDIA_BYTES,
  mediaKey,
  storeMedia,
  userSpace,
} from '../media';
import { uploadPageHtml } from '../pages';
import { withR2Retry } from '../r2';
import { open } from '../secretBox';
import { digest, existingCloud, random } from './access';
import { attachArrived, receiptChange } from './attach';
import { customPath, iconKindOf, pictureFolder, refOf, UPLOAD_FOLDERS } from './icons';
import { check, object, type Change, type Plan, type Table } from './input';
import type { Grant } from './reviews';

const lifetime = 60 * 60 * 1000;
const MAX_FILES = 20;
/** Live reservations per connection, so a looping agent cannot fill the media quota. */
const MAX_LIVE = 100;
const TOO_MANY =
  'Too many open uploads. Attach the files already uploaded, or wait an hour for older links to expire.';

/** The receipt types the app opens, by the extension a file is named with. */
const kinds: Record<string, FileType> = {
  pdf: 'pdf',
  jpg: 'jpg',
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  heic: 'heic',
};
/** What the phone, the widgets and a browser all draw. */
const pictures = new Set<FileType>(['jpg', 'png', 'webp']);
const extensionOf = (name: string) => /\.([a-z]+)$/i.exec(name)?.[1].toLowerCase() ?? '';
const kindOf = (name: string) => {
  const ext = extensionOf(name);
  return Object.hasOwn(kinds, ext) ? kinds[ext] : undefined;
};

/** The media folder files go to: receipts, unless `use` says what the pictures are for. */
export function folderFor(use: unknown): string {
  check(
    use === undefined || (typeof use === 'string' && Object.hasOwn(UPLOAD_FOLDERS, use)),
    'use is one of ' + Object.keys(UPLOAD_FOLDERS).join(', '),
  );
  return use === undefined ? 'receipts' : UPLOAD_FOLDERS[use as string];
}

/** Whether a file of this type can be a receipt or, with a `use`, a picture. */
export const isAccepted = (type: FileType, use: unknown): boolean =>
  use === undefined ? Object.values(kinds).includes(type) : pictures.has(type);

/** The part of a path its upload link ends with. */
const fileOf = (path: string) => path.slice(path.indexOf('/') + 1);

/**
 * The upload_receipts and upload_images tools: one link for the files named in
 * `files`. `use` is what the pictures are for; left out, the files are receipts,
 * for the transaction `transaction` names if any (attach.ts).
 */
export async function reserveUploads(
  env: Env,
  cloud: GroupDb,
  grant: Grant,
  files: unknown,
  use?: unknown,
  transaction?: unknown,
) {
  const folder = folderFor(use);
  check(
    Array.isArray(files) && files.length > 0 && files.length <= MAX_FILES,
    `List between 1 and ${MAX_FILES} file names`,
  );
  const reserved = files.map((name) => {
    check(
      typeof name === 'string' && name.trim() && name.length <= 120 && !/[\0-\x1f]/.test(name),
      'Each file needs a name, e.g. invoice-51378.pdf',
    );
    const kind = kindOf(name.trim());
    check(
      kind && isAccepted(kind, use),
      `Unsupported file: ${name}. Use ${use === undefined ? 'pdf, jpg, jpeg, png, webp or heic' : 'jpg, jpeg, png or webp'}.`,
    );
    return { name: name.trim(), path: `${folder}/${crypto.randomUUID()}.${kind}` };
  });
  let change = null;
  if (transaction !== undefined) {
    check(typeof transaction === 'string', 'transaction_id is the id of a transaction');
    change = await receiptChange(
      cloud,
      transaction,
      reserved.map(({ path }) => path),
    );
  }
  // Only Full allow saves without asking; the others are handed the change.
  const attaches = change !== null && grant.mode === 'full';
  const now = Date.now();
  const live = await env.AUTH_DB.prepare(
    'SELECT count(*) AS n FROM mcp_uploads WHERE grant_id=? AND expires_at>?',
  )
    .bind(grant.id, now)
    .first<{ n: number }>();
  check((live?.n ?? 0) + reserved.length <= MAX_LIVE, TOO_MANY);
  const secret = random();
  const link = await digest(secret);
  const expires = now + lifetime;
  await env.AUTH_DB.batch([
    ...reserved.map(({ name, path }, order) =>
      env.AUTH_DB.prepare(
        'INSERT INTO mcp_uploads (link,path,user_id,grant_id,name,sort_order,expires_at) VALUES (?,?,?,?,?,?,?)',
      ).bind(link, path, grant.user_id, grant.id, name, order, expires),
    ),
    ...(attaches
      ? [
          env.AUTH_DB.prepare(
            'INSERT INTO mcp_upload_targets (link,user_id,transaction_id,expires_at) VALUES (?,?,?,?)',
          ).bind(link, grant.user_id, transaction, expires),
        ]
      : []),
  ]);
  const page = `${env.MCP_ORIGIN}/upload/${secret}`;
  return {
    status: 'waiting',
    link: page,
    expiresAt: new Date(expires).toISOString(),
    files: reserved.map(({ name, path }) => ({
      name,
      path: refOf(path),
      uploadUrl: `${page}/${fileOf(path)}`,
    })),
    ...(change && !attaches ? { attach: { changes: [change] } } : {}),
    instructions:
      howToUpload(env) +
      (attaches ? ATTACHES : change ? READY : THEN[use === undefined ? 'receipt' : 'picture']),
  };
}

/** Curl first: a host that keeps chat attachments on disk needs nothing from the user. */
const howToUpload = (env: Env) =>
  "Always try curl first, also for files attached to this chat: if you can run commands, find each file on disk and run curl --fail-with-body -sS -T '<file>' '<uploadUrl>'. A refusal explains itself. " +
  `If the network blocks it, tell the user that allowing ${new URL(env.MCP_ORIGIN).host} in the network settings of this assistant lets you upload files yourself, then have them use the upload box for now. ` +
  'If you cannot run commands or the file is not on disk, go straight to the box: ask the user to choose the files in the Money2Time upload box shown with this result. ' +
  'If no box appears, give them the link to open in a browser. When they upload, wait until they say the files are in. ';
const REFUSED = 'A write naming a file that is not uploaded yet is refused.';
const THEN = {
  receipt:
    'Then attach the paths with write_changes: receipt_uri takes the first and extra_receipt_uris a JSON array of the rest, on a transaction or a tax claim. A jpg, png or webp can also be set as a logo, icon or cover: write its path in that field. ' +
    REFUSED,
  picture:
    'Then set each path with write_changes exactly as given, in the field it is for. ' + REFUSED,
};
const ATTACHES =
  'Each file is attached to the transaction as it arrives, after the receipts it has, so do not call write_changes for them. The answer to each upload says attached true; if it says false, attach that path with write_changes.';
const READY =
  'Then call write_changes with the arguments in attach exactly as given: it adds the files after the receipts the transaction has. If it says the revision is stale, read the row and send the change again with the new rev, keeping its receipts. ' +
  REFUSED;

/** Records a file this Worker stores itself, as an upload the sweep and writes know. */
export async function recordUpload(
  env: Env,
  grant: Grant,
  file: { link: string; path: string; name: string; order: number; uploadedAt?: number },
): Promise<void> {
  const now = Date.now();
  const recorded = await env.AUTH_DB.prepare(
    `INSERT INTO mcp_uploads (link,path,user_id,grant_id,name,sort_order,uploaded_at,expires_at)
     SELECT ?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM mcp_uploads WHERE grant_id=? AND expires_at>?)<?
     ON CONFLICT (link,path) DO NOTHING`,
  )
    .bind(
      file.link,
      file.path,
      grant.user_id,
      grant.id,
      file.name,
      file.order,
      file.uploadedAt ?? now,
      now + lifetime,
      grant.id,
      now,
      MAX_LIVE,
    )
    .run();
  if (recorded.meta.changes) return;
  const known = await env.AUTH_DB.prepare('SELECT 1 FROM mcp_uploads WHERE link=? AND path=?')
    .bind(file.link, file.path)
    .first();
  check(known, TOO_MANY);
}

/** A receipt picture a write puts where a logo, icon or cover goes, and the path its copy gets. */
interface PictureCopy {
  receipt: string;
  path: string;
  name: string;
  uploadedAt: number;
}

/**
 * Chat apps keep the tool list a chat connected with, so one from before
 * upload_images sends a logo through upload_receipts. A write that names such
 * a picture where a logo, icon or cover goes gets a copy of it in that
 * column's folder, where the phone looks for it. This names the copies in the
 * changes and stores nothing: copyPictures does, once plan() accepts them.
 * A receipt the user does not have is left for plan() to refuse.
 */
export async function receiptPictures(env: Env, user: string, changes: unknown) {
  const copies = new Map<string, PictureCopy>();
  // plan() refuses a batch of another size; do not look its files up first.
  if (!Array.isArray(changes) || changes.length > 20) return { changes, copies: [] };
  const named: unknown[] = [];
  for (const change of changes) {
    if (!object(change) || !object(change.values)) {
      named.push(change);
      continue;
    }
    const values = { ...change.values };
    for (const [field, value] of Object.entries(values)) {
      const folder = pictureFolder(change.table as Table, field);
      if (!folder || typeof value !== 'string') continue;
      const receipt = customPath(value) ?? value;
      if (!receipt.startsWith('receipts/') || !isValidAssetPath(receipt)) continue;
      const key = folder + ' ' + receipt;
      const copy = copies.get(key) ?? (await pictureCopy(env, user, receipt, folder));
      if (!copy) continue;
      copies.set(key, copy);
      values[field] = refOf(copy.path);
    }
    named.push({ ...change, values });
  }
  return { changes: named, copies: [...copies.values()] };
}

/** Not a link's digest, so no upload page lists a copy or can replace it. */
const COPY = 'copy:';

async function pictureCopy(
  env: Env,
  user: string,
  receipt: string,
  folder: string,
): Promise<PictureCopy | null> {
  const upload = await env.AUTH_DB.prepare(
    'SELECT name,uploaded_at FROM mcp_uploads WHERE user_id=? AND path=?',
  )
    .bind(user, receipt)
    .first<{ name: string; uploaded_at: number | null }>();
  const stored = await withR2Retry(() => env.MEDIA.head(mediaKey(userSpace(user), receipt)));
  if (!upload && !stored) return null;
  const name = upload?.name ?? fileOf(receipt);
  const ext = extensionOf(receipt);
  check(
    kindOf(receipt) && pictures.has(kindOf(receipt)!),
    `${name} cannot be drawn there. Use a jpg, png or webp.`,
  );
  check(
    stored,
    `Not uploaded: ${receipt}. Upload the file to its uploadUrl, or ask the user to pick it in the upload box or at the link, then send the changes again. If the link has expired, ask for a new one with upload_receipts.`,
  );
  // Zero for a receipt no open link can replace any more. One replaced since
  // it was copied has a new time, and gets a new copy.
  const uploadedAt = upload?.uploaded_at ?? 0;
  const made = await env.AUTH_DB.prepare(
    'SELECT path FROM mcp_uploads WHERE link=? AND user_id=? AND uploaded_at=? AND expires_at>? AND path LIKE ?',
  )
    .bind(COPY + receipt, user, uploadedAt, Date.now(), folder + '/%')
    .first<{ path: string }>();
  return {
    receipt,
    path: made?.path ?? `${folder}/${crypto.randomUUID()}.${ext}`,
    name,
    uploadedAt,
  };
}

/**
 * Stores the copies an accepted write names. Each is an upload like any other:
 * the write locks it, and the daily sweep deletes one no write holds.
 */
export async function copyPictures(env: Env, grant: Grant, copies: PictureCopy[]) {
  const space = userSpace(grant.user_id);
  for (const { receipt, path, name, uploadedAt } of copies) {
    if (await withR2Retry(() => env.MEDIA.head(mediaKey(space, path)))) continue;
    // Recorded before it is stored, so the sweep finds it whatever fails next.
    await recordUpload(env, grant, { link: COPY + receipt, path, name, order: 0, uploadedAt });
    const file = await withR2Retry(() => env.MEDIA.get(mediaKey(space, receipt)));
    check(file, `Not uploaded: ${receipt}. Upload it again with upload_receipts.`);
    check(
      await storeMedia(env, space, path, await file.arrayBuffer()),
      'Cloud storage for this account is full.',
    );
  }
}

/** The image and receipt paths a row names. */
function pathsOf(table: Table, row: Change['after']) {
  const paths = new Set<string>();
  for (const [field, value] of Object.entries(row ?? {})) {
    if (typeof value !== 'string') continue;
    if (field === 'extra_receipt_uris') {
      try {
        const list: unknown = JSON.parse(value);
        if (Array.isArray(list)) for (const p of list) if (typeof p === 'string') paths.add(p);
      } catch {
        // plan() refuses a list that is not JSON; an older stored row may hold anything.
      }
    } else if (field.endsWith('_uri')) paths.add(value);
    else if (iconKindOf(table, field)) {
      const path = customPath(value);
      if (path) paths.add(path);
    }
  }
  return paths;
}

/**
 * Refuses a write that makes a row point at an image or receipt the user's
 * media space does not hold, so a synced row never names a file the phone
 * cannot download: a reserved upload that has not arrived (or was swept), or
 * a made-up path. Paths the row already held pass unchecked. The files named
 * are then locked, so what the preview shows is what gets saved.
 */
export async function requireStored(env: Env, user: string, changes: Change[]) {
  const added = new Set<string>();
  for (const { table, before, after } of changes) {
    const held = pathsOf(table, before);
    for (const path of pathsOf(table, after)) if (!held.has(path)) added.add(path);
  }
  if (!added.size) return undefined;
  const space = userSpace(user);
  const listed = [...added];
  const missing: string[] = [];
  for (let i = 0; i < listed.length; i += 20) {
    const slice = listed.slice(i, i + 20);
    const heads = await Promise.all(
      slice.map((path) => withR2Retry(() => env.MEDIA.head(mediaKey(space, path)))),
    );
    missing.push(...slice.filter((_, j) => !heads[j]));
  }
  check(
    !missing.length,
    `Not uploaded: ${missing.join(', ')}. Upload each file to its uploadUrl from upload_receipts or upload_images, or ask the user to open the link and pick it, then send the changes again. After the link expires, ask for a new one with the same tool.`,
  );
  const now = Date.now();
  await env.AUTH_DB.batch(
    listed.map((path) =>
      env.AUTH_DB.prepare(
        'UPDATE mcp_uploads SET proposed_at=? WHERE user_id=? AND path=? AND proposed_at IS NULL',
      ).bind(now, user, path),
    ),
  );
  return { paths: listed, at: now };
}

/**
 * A proposal that saved nothing (declined, or rolled back by a conflict)
 * names no file any more: give back what it locked, so the link can replace
 * a wrong file and the sweep can delete one nothing attaches. A file another
 * pending proposal also names passes to it instead, and one another proposal
 * locked first, or a saved change holds, has another time and is left alone.
 */
export async function releaseUploads(env: Env, user: string, locked: Plan['locked']) {
  if (!locked?.paths.length) return;
  const pending = await env.AUTH_DB.prepare(
    `SELECT r.payload FROM mcp_reviews r JOIN mcp_grants g ON g.id=r.grant_id
     WHERE g.user_id=? AND r.status='pending' AND r.expires_at>? AND r.payload IS NOT NULL`,
  )
    .bind(user, Date.now())
    .all<{ payload: string }>();
  const heir = new Map<string, number>();
  for (const { payload } of pending.results ?? []) {
    const opened = await open(env, 'mcp-review', payload);
    const other = opened ? (JSON.parse(opened) as Plan).locked : undefined;
    for (const path of other?.paths ?? []) if (!heir.has(path)) heir.set(path, other!.at);
  }
  await env.AUTH_DB.batch(
    locked.paths.map((path) =>
      env.AUTH_DB.prepare(
        'UPDATE mcp_uploads SET proposed_at=? WHERE user_id=? AND path=? AND proposed_at=?',
      ).bind(heir.get(path) ?? null, user, path, locked.at),
    ),
  );
}

/**
 * A change that saved (or may have) holds its files for good, whoever locked
 * them: a new time, so declining another proposal naming them releases nothing.
 */
export async function holdUploads(env: Env, user: string, locked: Plan['locked']) {
  if (!locked?.paths.length) return;
  const now = Math.max(Date.now(), locked.at + 1);
  await env.AUTH_DB.batch(
    locked.paths.map((path) =>
      env.AUTH_DB.prepare('UPDATE mcp_uploads SET proposed_at=? WHERE user_id=? AND path=?').bind(
        now,
        user,
        path,
      ),
    ),
  );
}

/**
 * Daily: forgets expired reservations, first deleting each file that arrived
 * but that no write ever named, so an abandoned upload does not hold quota.
 */
export async function sweepUploads(env: Env) {
  const now = Date.now();
  const { results } = await env.AUTH_DB.prepare(
    'SELECT user_id,path FROM mcp_uploads WHERE expires_at<? AND uploaded_at IS NOT NULL AND proposed_at IS NULL',
  )
    .bind(now)
    .all<{ user_id: string; path: string }>();
  for (const { user_id, path } of results) await deleteMedia(env, userSpace(user_id), path);
  await env.AUTH_DB.batch(
    ['mcp_uploads', 'mcp_upload_targets'].map((table) =>
      env.AUTH_DB.prepare(`DELETE FROM ${table} WHERE expires_at<?`).bind(now),
    ),
  );
}

const refuse = (status: number, error: string, message: string) => json({ error, message }, status);

interface Slot {
  path: string;
  name: string;
  uploaded_at: number | null;
  proposed_at: number | null;
  user_id: string;
  grant_id: string;
  /** The transaction this link's files are attached to as they arrive. */
  transaction_id: string | null;
}

/** Any origin may send: the link's secret is the credential, and no cookie rides along. */
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '600',
};

/**
 * `GET /upload/<secret>` (the page), `GET /upload/<secret>/files` (each
 * file's state, for the upload box) and `PUT /upload/<secret>/<file>` (one file).
 */
export async function uploadRoute(request: Request, url: URL, env: Env): Promise<Response> {
  // Limited here, not in index.ts, so the box can read a 429 like any refusal.
  const key = 'mcp:' + clientIp(request);
  const limited = env.MCP_LIMITER && !(await env.MCP_LIMITER.limit({ key })).success;
  const response = limited
    ? refuse(429, 'rate_limited', 'Too many uploads at once. Wait a minute and try again.')
    : await route(request, url, env);
  if (response.headers.get('content-type')?.startsWith('text/html')) return response;
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(cors)) headers.set(name, value);
  return new Response(response.body, { status: response.status, headers });
}

async function route(request: Request, url: URL, env: Env): Promise<Response> {
  const match = /^\/upload\/([a-f0-9]{64})(?:\/(files|[a-f0-9-]{36}\.[a-z]{3,4}))?$/.exec(
    url.pathname,
  );
  if (match && request.method === 'OPTIONS') return new Response(null, { status: 204 });
  const page = request.method === 'GET' && match && !match[2];
  const list = request.method === 'GET' && match?.[2] === 'files';
  const put = request.method === 'PUT' && match?.[2] && match[2] !== 'files';
  if (!match || (!page && !list && !put)) return json({ error: 'not_found' }, 404);
  const now = Date.now();
  const link = await digest(match[1]);
  // Only a live connection that may write can receive files. A receipt picture
  // is held while a write holds its copy, as replacing it would change nothing.
  const { results: slots } = await env.AUTH_DB.prepare(
    `SELECT u.path,u.name,u.uploaded_at,u.user_id,u.grant_id,
       (SELECT t.transaction_id FROM mcp_upload_targets t WHERE t.link=u.link) AS transaction_id,
       COALESCE(u.proposed_at,(SELECT max(c.proposed_at) FROM mcp_uploads c
         WHERE c.link='copy:'||u.path AND c.user_id=u.user_id)) AS proposed_at
     FROM mcp_uploads u
     JOIN mcp_grants g ON g.id=u.grant_id AND g.user_id=u.user_id
     WHERE u.link=? AND u.expires_at>? AND g.expires_at>? AND g.mode<>'read'
     ORDER BY u.sort_order`,
  )
    .bind(link, now, now)
    .all<Slot>();
  const stateOf = (s: Slot) =>
    s.proposed_at !== null ? 'attached' : s.uploaded_at !== null ? 'uploaded' : 'waiting';
  if (list) {
    if (!slots.length)
      return refuse(404, 'expired', 'This upload link no longer works. Ask for a new one.');
    return json({
      files: slots.map((s) => ({ name: s.name, path: refOf(s.path), state: stateOf(s) })),
    });
  }
  if (page) {
    const { html, headers } = uploadPageHtml(
      slots.map((s) => ({
        name: s.name,
        url: `${url.pathname}/${fileOf(s.path)}`,
        state: stateOf(s),
        accept: s.path.endsWith('.jpg') ? '.jpg,.jpeg' : '.' + extensionOf(s.path),
      })),
      random(),
    );
    return new Response(html, { status: slots.length ? 200 : 404, headers });
  }
  const slot = slots.find((s) => fileOf(s.path) === match[2]);
  if (!slot)
    return refuse(
      404,
      'expired',
      'This upload link no longer works. Ask your assistant for a new one.',
    );
  // The assistant has proposed this file: replacing it now would change
  // what the user approved.
  if (slot.proposed_at !== null)
    return refuse(
      409,
      'attached',
      'A change already names this file, so it can no longer be replaced. Reserve a new file instead.',
    );
  const length = Number(request.headers.get('content-length') ?? '');
  if (!Number.isFinite(length) || length <= 0 || !request.body)
    return refuse(411, 'length_required', 'Send the file with its Content-Length (curl -T does).');
  if (length > MAX_MEDIA_BYTES) return refuse(413, 'too_large', 'Files can be up to 15 MB.');
  const cloud = await existingCloud(env, slot.user_id);
  if (!cloud)
    return refuse(403, 'sync_required', 'Cloud Sync with Pro must be on in the Money2Time app.');
  const bytes = await request.arrayBuffer().catch(() => null);
  if (!bytes || bytes.byteLength !== length)
    return refuse(400, 'incomplete_body', 'The upload was cut off. Send the file again.');
  const kind = kindOf(slot.path);
  if (!kind || !startsAs(kind, headOf(bytes)))
    return refuse(
      415,
      'wrong_type',
      `This file is not a ${extensionOf(slot.path).toUpperCase()}. Send the file named ${slot.name}.`,
    );
  if (!(await storeMedia(env, userSpace(slot.user_id), slot.path, bytes)))
    return refuse(507, 'quota', 'Cloud storage for this account is full.');
  await env.AUTH_DB.prepare('UPDATE mcp_uploads SET uploaded_at=? WHERE link=? AND path=?')
    .bind(Date.now(), link, slot.path)
    .run();
  if (slot.transaction_id === null) return json({ ok: true, path: slot.path });
  // The file is stored whatever happens here, and can be attached by a write.
  const attached = await attachArrived(
    env,
    cloud,
    { id: slot.grant_id, user_id: slot.user_id },
    { link, paths: [slot.path], transaction: slot.transaction_id },
  ).catch((error: unknown) => {
    console.error('[cloud-sync] attach', error instanceof Error ? error.message : 'unknown');
    return false;
  });
  return json({ ok: true, path: slot.path, attached });
}
