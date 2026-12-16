// Receipt files an assistant attaches. MCP tool calls carry text, not file
// bytes, so upload_receipts reserves a `receipts/<uuid>.<ext>` path for each
// file and returns a link that works for an hour. An agent that can run
// commands PUTs each file to its URL; anyone else opens the link in a browser
// and picks the files. The bytes land in the user's media space, the same
// place the phone uploads its own receipts, and the phone downloads them once
// a synced row points at them. Until then a file is inert: write_changes is
// what attaches it, under the connection's usual confirmation.
import type { Env } from '../env';
import { json } from '../http';
import { MAX_MEDIA_BYTES, putMedia, userSpace } from '../media';
import { uploadPageHtml } from '../pages';
import { digest, existingCloud, random } from './access';
import { check, object } from './input';
import type { Grant } from './reviews';

const lifetime = 60 * 60 * 1000;
const MAX_FILES = 20;

/** The receipt types the app opens, by extension, with the bytes each file starts with. */
const kinds: Record<string, { ext: string; matches: (head: Uint8Array) => boolean }> = {
  // Some PDF writers put a few bytes before the header; readers look within 1 KB.
  pdf: { ext: 'pdf', matches: (b) => ascii(b, 0, 1024).includes('%PDF-') },
  jpg: { ext: 'jpg', matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  jpeg: { ext: 'jpg', matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  png: { ext: 'png', matches: (b) => ascii(b, 1, 4) === 'PNG' && b[0] === 0x89 },
  webp: { ext: 'webp', matches: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP' },
  heic: { ext: 'heic', matches: (b) => ascii(b, 4, 8) === 'ftyp' },
};
const ascii = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.subarray(from, to));
const extensionOf = (name: string) => /\.([a-z]+)$/i.exec(name)?.[1].toLowerCase() ?? '';

/** The upload_receipts tool: one link for the files named in `files`. */
export async function reserveUploads(env: Env, grant: Grant, files: unknown) {
  check(
    Array.isArray(files) && files.length > 0 && files.length <= MAX_FILES,
    `List between 1 and ${MAX_FILES} file names`,
  );
  const names = files.map((name) => {
    check(
      typeof name === 'string' && name.trim() && name.length <= 120 && !/[\0-\x1f]/.test(name),
      'Each file needs a name, e.g. invoice-51378.pdf',
    );
    check(
      kinds[extensionOf(name.trim())],
      `Unsupported file: ${name}. Use pdf, jpg, jpeg, png, webp or heic.`,
    );
    return name.trim();
  });
  const secret = random();
  const link = await digest(secret);
  const expires = Date.now() + lifetime;
  const reserved = names.map((name) => ({
    name,
    path: `receipts/${crypto.randomUUID()}.${kinds[extensionOf(name)].ext}`,
  }));
  await env.AUTH_DB.batch(
    reserved.map(({ name, path }, order) =>
      env.AUTH_DB.prepare(
        'INSERT INTO mcp_uploads (link,path,grant_id,name,sort_order,expires_at) VALUES (?,?,?,?,?,?)',
      ).bind(link, path, grant.id, name, order, expires),
    ),
  );
  const page = `${env.MCP_ORIGIN}/upload/${secret}`;
  return {
    status: 'waiting',
    link: page,
    expiresAt: new Date(expires).toISOString(),
    files: reserved.map(({ name, path }) => ({
      name,
      path,
      uploadUrl: `${page}/${path.slice('receipts/'.length)}`,
    })),
    instructions:
      "If you can run commands with network access, upload each file with curl -fsS -T '<file>' '<uploadUrl>'. " +
      'Otherwise give the user the link to open in a browser, where they pick each file, and wait until they say it is done. ' +
      'Then attach the paths with write_changes: receipt_uri takes the first and extra_receipt_uris a JSON array of the rest, ' +
      'on a transaction or a tax claim. A write naming a file that is not uploaded yet is refused.',
  };
}

/**
 * Refuses a write that points at a receipt upload_receipts reserved but no
 * file has reached yet, so a synced row never names a file the phone cannot
 * download. Paths the phone stored itself pass as before.
 */
export async function requireUploaded(env: Env, user: string, changes: unknown) {
  const paths = new Set<string>();
  for (const change of Array.isArray(changes) ? changes : []) {
    if (!object(change) || !object(change.values)) continue;
    for (const [field, value] of Object.entries(change.values)) {
      if (typeof value !== 'string') continue;
      // plan() has already checked the list is a JSON array of image paths.
      if (field === 'extra_receipt_uris') for (const p of JSON.parse(value)) paths.add(p);
      else if (field.endsWith('_uri')) paths.add(value);
    }
  }
  if (!paths.size) return;
  const listed = [...paths];
  const { results } = await env.AUTH_DB.prepare(
    `SELECT u.path FROM mcp_uploads u JOIN mcp_grants g ON g.id=u.grant_id
     WHERE g.user_id=? AND u.uploaded_at IS NULL AND u.path IN (${listed.map(() => '?').join(',')})`,
  )
    .bind(user, ...listed)
    .all<{ path: string }>();
  check(
    !results.length,
    `Not uploaded yet: ${results.map((r) => r.path).join(', ')}. Upload each file to its uploadUrl from upload_receipts, or ask the user to open the link and pick it, then send the changes again.`,
  );
}

interface Slot {
  path: string;
  name: string;
  uploaded_at: number | null;
  user_id: string;
}

/** `GET /upload/<secret>` (the page) and `PUT /upload/<secret>/<file>` (one file). */
export async function uploadRoute(request: Request, url: URL, env: Env): Promise<Response> {
  const match = /^\/upload\/([a-f0-9]{64})(?:\/([a-f0-9-]{36}\.[a-z]{3,4}))?$/.exec(url.pathname);
  const page = request.method === 'GET' && match && !match[2];
  const put = request.method === 'PUT' && match?.[2];
  if (!page && !put) return json({ error: 'not_found' }, 404);
  const now = Date.now();
  // Only a live connection that may write can receive files.
  const { results: slots } = await env.AUTH_DB.prepare(
    `SELECT u.path,u.name,u.uploaded_at,g.user_id FROM mcp_uploads u JOIN mcp_grants g ON g.id=u.grant_id
     WHERE u.link=? AND u.expires_at>? AND g.expires_at>? AND g.mode<>'read' AND g.user_id IS NOT NULL
     ORDER BY u.sort_order`,
  )
    .bind(await digest(match![1]), now, now)
    .all<Slot>();
  if (page) {
    const { html, headers } = uploadPageHtml(
      slots.map((s) => ({
        name: s.name,
        url: `${url.pathname}/${s.path.slice('receipts/'.length)}`,
        uploaded: s.uploaded_at !== null,
        accept: s.path.endsWith('.jpg') ? '.jpg,.jpeg' : '.' + extensionOf(s.path),
      })),
      random(),
    );
    return new Response(html, { status: slots.length ? 200 : 404, headers });
  }
  // The page uploads from its own origin; curl sends no Origin at all.
  const origin = request.headers.get('origin');
  if (origin && origin !== env.MCP_ORIGIN) return json({ error: 'forbidden' }, 403);
  const slot = slots.find((s) => s.path === 'receipts/' + match![2]);
  if (!slot) return json({ error: 'expired' }, 404);
  const length = Number(request.headers.get('content-length') ?? '');
  if (!Number.isFinite(length) || length <= 0 || !request.body)
    return json({ error: 'length_required' }, 411);
  if (length > MAX_MEDIA_BYTES) return json({ error: 'too_large' }, 413);
  if (!(await existingCloud(env, slot.user_id))) return json({ error: 'sync_required' }, 403);
  const bytes = await request.arrayBuffer();
  if (
    !kinds[extensionOf(slot.path)].matches(
      new Uint8Array(bytes, 0, Math.min(1024, bytes.byteLength)),
    )
  )
    return json({ error: 'wrong_type' }, 415);
  const stored = await putMedia(
    env,
    userSpace(slot.user_id),
    slot.path,
    new Request(url, {
      method: 'PUT',
      body: bytes,
      headers: { 'content-length': String(bytes.byteLength) },
    }),
  );
  if (!stored.ok) return stored;
  await env.AUTH_DB.prepare('UPDATE mcp_uploads SET uploaded_at=? WHERE link=? AND path=?')
    .bind(Date.now(), await digest(match![1]), slot.path)
    .run();
  return json({ ok: true, path: slot.path });
}
