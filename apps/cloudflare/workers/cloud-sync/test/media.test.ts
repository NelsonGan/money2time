import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test, type TestContext } from 'node:test';

import type { Env } from '../src/env.ts';
import { isStorable, typeOf } from '../src/fileTypes.ts';
import {
  contentTypeFor,
  deleteAllMedia,
  deleteMedia,
  existingMedia,
  getMedia,
  ledgerSpace,
  putMedia,
  REFUSALS_HEADER,
  userSpace,
} from '../src/media.ts';
import {
  MAX_ACCOUNT_BYTES,
  MAX_ALL_SHARED_BYTES,
  MAX_SHARED_BYTES,
  recountSpaces,
} from '../src/mediaUsage.ts';

// The error R2 threw in production on 2026-11-06 (PostHog 01a1ae5f, 01a1ae9d).
const R2_INTERNAL = 'We encountered an internal error. Please try again. (10001)';

type Op = 'head' | 'put' | 'get' | 'list' | 'delete';

/** An in-memory R2 bucket whose next `fail[op]` calls of `op` throw `error`. */
function fakeBucket(fail: Partial<Record<Op, number>>, error = R2_INTERNAL) {
  const objects = new Map<string, Uint8Array>();
  const calls: Record<Op, number> = { head: 0, put: 0, get: 0, list: 0, delete: 0 };
  const putBodies: string[] = [];
  const failing = (op: Op) => {
    calls[op] += 1;
    if ((fail[op] ?? 0) > 0) {
      fail[op]! -= 1;
      throw new Error(`${op}: ${error}`);
    }
  };
  const bucket = {
    async head(key: string) {
      failing('head');
      const held = objects.get(key);
      return held ? { key, size: held.byteLength } : null;
    },
    async put(key: string, value: ReadableStream | ArrayBuffer | Uint8Array) {
      putBodies.push(value instanceof ReadableStream ? 'stream' : 'buffer');
      failing('put');
      const bytes =
        value instanceof ReadableStream
          ? new Uint8Array(await new Response(value).arrayBuffer())
          : new Uint8Array(value as ArrayBuffer);
      objects.set(key, bytes);
      return { key };
    },
    async get(key: string) {
      failing('get');
      const bytes = objects.get(key);
      return bytes ? { body: bytes, httpMetadata: { contentType: 'image/jpeg' } } : null;
    },
    async list({ prefix }: { prefix: string }) {
      failing('list');
      const held = [...objects].filter(([key]) => key.startsWith(prefix));
      return {
        objects: held.map(([key, bytes]) => ({ key, size: bytes.byteLength })),
        truncated: false,
      };
    },
    async delete(keys: string | string[]) {
      failing('delete');
      for (const key of [keys].flat()) objects.delete(key);
    },
  };
  return { bucket, objects, calls, putBodies };
}

/** Real SQL against the D1 schema, with only the Cloudflare binding adapted. */
function fixture(t: TestContext, fail: Partial<Record<Op, number>>, error?: string) {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../../../d1/cloud-sync/schema.sql', import.meta.url), 'utf8'));
  t.after(() => db.close());
  db.prepare('INSERT INTO user VALUES (?, ?, ?, 1, NULL, ?, ?)').run(
    'u1',
    'U1',
    'u1@example.com',
    '2026-11-06',
    '2026-11-06',
  );
  const prepare = (sql: string) => {
    const statement = db.prepare(sql.replace(/\?(\d+)/g, ':p$1'));
    let values: Record<string, string | number | null> = {};
    return {
      bind(...args: (string | number | null)[]) {
        values = Object.fromEntries(args.map((value, i) => [`p${i + 1}`, value]));
        return this;
      },
      async first() {
        return statement.get(values) ?? null;
      },
      async all() {
        return { results: statement.all(values) };
      },
      async run() {
        return { meta: { changes: Number(statement.run(values).changes) } };
      },
    };
  };
  const r2 = fakeBucket(fail, error);
  const env = { AUTH_DB: { prepare }, MEDIA: r2.bucket } as unknown as Env;
  const count = () =>
    (
      db.prepare('SELECT objects FROM media_usage WHERE user_id = ?').get('u1') as
        | { objects: number }
        | undefined
    )?.objects ?? 0;
  /** What the space is charged, or null when it was never measured. */
  const charged = (prefix = 'u/u1/') =>
    (
      db.prepare('SELECT bytes FROM media_bytes WHERE prefix = ?').get(prefix) as
        | { bytes: number }
        | undefined
    )?.bytes ?? null;
  return { env, r2, count, charged, db };
}

// workerd's own: a stream R2 can be given, whose length is known up front.
(globalThis as any).FixedLengthStream ??= class extends TransformStream<Uint8Array, Uint8Array> {
  constructor(length: number) {
    let left = length;
    super({
      transform(chunk, controller) {
        left -= chunk.byteLength;
        if (left < 0) throw new TypeError('Attempt to write too many bytes');
        controller.enqueue(chunk);
      },
      flush() {
        if (left > 0) throw new TypeError('FixedLengthStream did not see all expected bytes');
      },
    });
  }
};

const space = userSpace('u1');
/** What an app that syncs on past a refused image sends. */
const copes = { [REFUSALS_HEADER]: '1' };
const image = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);

function upload(body: Uint8Array = image, headers: Record<string, string> = copes): Request {
  return new Request('https://sync.test/v1/media/receipts/a.jpg', {
    method: 'PUT',
    body,
    headers: { 'content-length': String(body.byteLength), ...headers },
  });
}

test('an upload survives R2 failing the existence check once', async (t) => {
  const { env, r2, count } = fixture(t, { head: 1 });
  const res = await putMedia(env, space, 'receipts/a.jpg', upload());
  assert.equal(res.status, 200);
  assert.deepEqual(r2.objects.get('u/u1/receipts/a.jpg'), image);
  assert.equal(count(), 1);
});

test('an upload survives R2 failing the write once, and is counted once', async (t) => {
  const { env, r2, count } = fixture(t, { put: 1 });
  const res = await putMedia(env, space, 'receipts/a.jpg', upload());
  assert.equal(res.status, 200);
  assert.equal(r2.calls.put, 2);
  assert.deepEqual(r2.objects.get('u/u1/receipts/a.jpg'), image);
  assert.equal(count(), 1);
});

test('the exists check survives R2 failing a head once', async (t) => {
  const { env } = fixture(t, { head: 1 });
  await putMedia(env, space, 'receipts/a.jpg', upload());
  const res = await existingMedia(env, space, ['receipts/a.jpg', 'receipts/b.jpg']);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { existing: ['receipts/a.jpg'] });
});

test('R2 still failing after the retries throws, and the image stays uncounted', async (t) => {
  const { env, r2, count } = fixture(t, { put: 10 });
  await assert.rejects(putMedia(env, space, 'receipts/a.jpg', upload()), /10001/);
  assert.equal(r2.calls.put, 3);
  assert.equal(count(), 0);
});

test('an error that is not R2 asking for a retry is not retried', async (t) => {
  const { env, r2 } = fixture(t, { head: 1 }, 'Unauthorized (10002)');
  await assert.rejects(putMedia(env, space, 'receipts/a.jpg', upload()), /10002/);
  assert.equal(r2.calls.head, 1);
});

test('a body shorter than its Content-Length is refused and left uncounted', async (t) => {
  const { env, r2, count } = fixture(t, {});
  const res = await putMedia(
    env,
    space,
    'receipts/a.jpg',
    new Request('https://sync.test/v1/media/receipts/a.jpg', {
      method: 'PUT',
      body: image,
      headers: { 'content-length': String(image.byteLength + 10) },
    }),
  );
  assert.equal(res.status, 400);
  assert.equal(r2.calls.put, 0);
  assert.equal(count(), 0);
});

test('an upload the phone abandons midway is a 400, not a server error', async (t) => {
  const { env, r2, count } = fixture(t, {});
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(image.slice(0, 4));
      controller.error(new Error('client disconnected'));
    },
  });
  const res = await putMedia(
    env,
    space,
    'receipts/a.jpg',
    new Request('https://sync.test/v1/media/receipts/a.jpg', {
      method: 'PUT',
      body,
      duplex: 'half',
      headers: { 'content-length': String(image.byteLength) },
    } as RequestInit),
  );
  assert.equal(res.status, 400);
  assert.equal(r2.calls.put, 0);
  assert.equal(count(), 0);
});

test('R2 being briefly unavailable (10043) is retried too', async (t) => {
  const { env, r2 } = fixture(t, { put: 1 }, 'Service is temporarily unavailable. (10043)');
  const res = await putMedia(env, space, 'receipts/a.jpg', upload());
  assert.equal(res.status, 200);
  assert.equal(r2.calls.put, 2);
});

test('an image over 4 MB still streams to R2 once, without a retry', async (t) => {
  const { env, r2, count } = fixture(t, { put: 1 });
  const big = new Uint8Array(4 * 1024 * 1024 + 1);
  big.set(image);
  await assert.rejects(putMedia(env, space, 'receipts/big.jpg', upload(big)), /10001/);
  assert.deepEqual(r2.putBodies, ['stream']);
  assert.equal(count(), 0);
  const res = await putMedia(env, space, 'receipts/big.jpg', upload(big));
  assert.equal(res.status, 200);
  assert.equal(r2.objects.get('u/u1/receipts/big.jpg')?.byteLength, big.byteLength);
});

test('reading an image survives R2 failing once', async (t) => {
  const { env } = fixture(t, { get: 1 });
  await putMedia(env, space, 'receipts/a.jpg', upload());
  const res = await getMedia(env, space, 'receipts/a.jpg');
  assert.equal(res.status, 200);
  assert.deepEqual(new Uint8Array(await res.arrayBuffer()), image);
});

test('deleting every image survives R2 failing the list and the delete once', async (t) => {
  const fail: Partial<Record<Op, number>> = {};
  const { env, r2 } = fixture(t, fail);
  await putMedia(env, space, 'receipts/a.jpg', upload());
  Object.assign(fail, { list: 1, delete: 1 });
  r2.calls.list = 0;
  await deleteAllMedia(env, space);
  assert.equal(r2.objects.size, 0);
  assert.equal(r2.calls.list, 2);
  assert.equal(r2.calls.delete, 2);
});

test('bundled logo and card-design folders return 404 without touching R2', async (t) => {
  const { env, r2 } = fixture(t, {});
  const res = await getMedia(env, space, 'malaysia/maybank');
  assert.equal(res.status, 404);
  assert.equal(r2.calls.get, 0);
  const card = await getMedia(env, space, 'mascot/chick');
  assert.equal(card.status, 404);
  assert.equal(r2.calls.get, 0);
  const exists = await existingMedia(env, space, ['malaysia/maybank', 'global/netflix']);
  assert.equal(exists.status, 200);
  assert.deepEqual(await exists.json(), { existing: [] });
  assert.equal(r2.calls.head, 0);
  const putUnknown = await putMedia(env, space, 'malaysia/maybank.jpg', upload());
  assert.equal(putUnknown.status, 400);
  assert.equal(r2.calls.put, 0);
});

test('a PDF is stored as a receipt only, and served as a PDF', () => {
  assert.equal(contentTypeFor('receipts/a1.pdf'), 'application/pdf');
  assert.equal(contentTypeFor('receipts/a1.jpg'), 'image/jpeg');
  // Every other folder holds images: a PDF there is refused.
  assert.equal(contentTypeFor('album-covers/a1.pdf'), null);
  assert.equal(contentTypeFor('avatars/a1.pdf'), null);
});

const text = (value: string) => new TextEncoder().encode(value);
const samples: Record<string, Uint8Array> = {
  jpg: image,
  png: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  webp: text('RIFF\x10\0\0\0WEBPVP8 '),
  heic: text('\0\0\0\x18ftypheic\0\0\0\0'),
  heif: text('\0\0\0\x18ftypmiaf\0\0\0\0'),
  jxl: new Uint8Array([0xff, 0x0a, 0x10, 0x20]),
  avif: text('\0\0\0\x18ftypavif\0\0\0\0'),
  gif: text('GIF89a\x01\0\x01\0'),
  bmp: text('BM\x36\0\0\0\0\0\0\0'),
  tiff: text('II*\0\x08\0\0\0'),
  pdf: text('%PDF-1.7\n'),
};

test('a file is known by its first bytes', () => {
  for (const [type, bytes] of Object.entries(samples)) assert.equal(typeOf(bytes), type);
  for (const other of ['<!doctype html>', 'PK\x03\x04', 'BMW invoice', '\0\0\0\x18ftypisom', ''])
    assert.equal(typeOf(text(other)), null, other);
});

test('the app may store any real image under an image name, and only a PDF as a PDF', () => {
  const { pdf, ...images } = samples;
  // The app names a type it does not know .png, and an old app stops syncing
  // for good at an image that is refused.
  for (const bytes of Object.values(images)) {
    for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'heic', 'gif', 'JPG'])
      assert.ok(isStorable(`receipts/a.${ext}`, bytes));
    assert.ok(!isStorable('receipts/a.pdf', bytes));
  }
  assert.ok(isStorable('receipts/a.pdf', pdf));
  assert.ok(isStorable('receipts/a.pdf', text('\n\n%PDF-1.4')));
  assert.ok(!isStorable('receipts/a.jpg', pdf));
});

test('data that is no image is refused, small or streamed, and charged to nobody', async (t) => {
  const { env, r2, count, charged } = fixture(t, {});
  const page = text('<!doctype html><script>');
  const large = new Uint8Array(4 * 1024 * 1024 + 1);
  large.set(page);
  for (const body of [page, large]) {
    const res = await putMedia(env, space, 'receipts/a.jpg', upload(body));
    assert.equal(res.status, 415);
    assert.deepEqual(await res.json(), { error: 'wrong_type' });
  }
  // Streamed, it is read to the end first: workerd drops the connection of a
  // refusal sent while the body is still arriving, and the phone sees no 415.
  let left = 6;
  const stream = new ReadableStream({
    pull(controller) {
      if (left-- > 0) controller.enqueue(new Uint8Array(1024 * 1024).fill(32));
      else controller.close();
    },
  });
  const streamed = await putMedia(
    env,
    space,
    'receipts/a.jpg',
    new Request('https://sync.test/v1/media/receipts/a.jpg', {
      method: 'PUT',
      body: stream,
      duplex: 'half',
      headers: { 'content-length': String(6 * 1024 * 1024), ...copes },
    } as RequestInit),
  );
  assert.equal(streamed.status, 415);
  assert.equal(left, -1);
  assert.equal(r2.calls.put, 0);
  assert.equal(count(), 0);
  assert.equal(charged() ?? 0, 0);
  const gif = await putMedia(env, space, 'receipts/a.gif', upload(samples.gif));
  assert.equal(gif.status, 200);
});

test('an app that would stop syncing at a refusal is told all is well, and the file is still not stored', async (t) => {
  t.mock.method(console, 'warn', () => undefined);
  const { env, r2, count, charged } = fixture(t, {});
  const large = new Uint8Array(4 * 1024 * 1024 + 1);
  large.set(text('<svg xmlns='));
  for (const [path, body] of [
    // What the released app does send: a web page saved as a PDF, and a
    // drawing it could not re-encode.
    ['receipts/a.pdf', text('<!doctype html>')],
    ['receipts/b.png', large],
  ] as const) {
    const res = await putMedia(env, space, path, upload(body, {}));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, stored: false });
  }
  assert.equal(r2.objects.size, 0);
  assert.equal(count(), 0);
  assert.equal(charged() ?? 0, 0);
  // Everything else is answered as it is to any app.
  assert.equal((await putMedia(env, space, 'receipts/a.jpg', upload(image, {}))).status, 200);
  assert.equal(r2.objects.size, 1);
});

/** Shares a ledger of u1's, and returns its space. */
function share(db: DatabaseSync, id: string) {
  db.prepare(
    `INSERT INTO shared_ledgers (id, ledger_id, owner_user_id, name, db_name, db_url, created_at)
     VALUES (?1, ?1, 'u1', 'Home', ?1, 'http://local', 0)`,
  ).run(id);
  return ledgerSpace(id, 'u1');
}
const sized = (bytes: number) => {
  const body = new Uint8Array(bytes);
  body.set(image);
  return body;
};
const put = async (env: Env, where: typeof space, path: string, bytes: number) =>
  (await putMedia(env, where, path, upload(sized(bytes)))).status;
const setCharged = (db: DatabaseSync, prefix: string, bytes: number, measuredAt = Date.now()) =>
  db
    .prepare('UPDATE media_bytes SET bytes = ?, measured_at = ? WHERE prefix = ?')
    .run(bytes, measuredAt, prefix);

test('what was stored before the cap is measured with the first upload, with every ledger', async (t) => {
  const { env, r2, db, charged } = fixture(t, {});
  const home = share(db, 'home');
  r2.objects.set('u/u1/receipts/old.jpg', sized(700));
  r2.objects.set('l/home/receipts/old.jpg', sized(300));
  assert.equal(await put(env, space, 'receipts/new.jpg', 50), 200);
  assert.equal(charged(), 750);
  assert.equal(charged(home.prefix), 300);
  // Measured once: the next upload lists nothing.
  const { list } = r2.calls;
  assert.equal(await put(env, home, 'receipts/new.jpg', 50), 200);
  assert.equal(charged(home.prefix), 350);
  assert.equal(r2.calls.list, list);
  // A ledger shared later is measured before anything more is charged.
  share(db, 'later');
  assert.equal(await put(env, space, 'receipts/more.jpg', 50), 200);
  assert.equal(charged('l/later/'), 0);
});

test('replacing a file charges the difference, and deleting it gives it back', async (t) => {
  const { env, count, charged } = fixture(t, {});
  assert.equal(await put(env, space, 'receipts/a.jpg', 100), 200);
  assert.equal(await put(env, space, 'receipts/a.jpg', 160), 200);
  assert.equal(charged(), 160);
  assert.equal(await put(env, space, 'receipts/a.jpg', 40), 200);
  assert.equal(charged(), 40);
  assert.equal(count(), 1);
  await deleteMedia(env, space, 'receipts/a.jpg');
  assert.equal(charged(), 0);
  assert.equal(count(), 0);
  await deleteMedia(env, space, 'receipts/a.jpg');
  assert.equal(count(), 0);
});

test('a write R2 refuses gives back what it took, and frees nothing of the file it would replace', async (t) => {
  const { env, r2, count, charged } = fixture(t, {});
  assert.equal(await put(env, space, 'receipts/a.jpg', 100), 200);
  const { bucket } = r2;
  const { put: write } = bucket;
  bucket.put = async () => {
    throw new Error('Unauthorized (10002)');
  };
  for (const [path, bytes] of [
    ['receipts/a.jpg', 500],
    ['receipts/a.jpg', 20],
    ['receipts/b.jpg', 50],
  ] as const)
    await assert.rejects(put(env, space, path, bytes), /10002/);
  bucket.put = write;
  assert.equal(charged(), 100);
  assert.equal(count(), 1);
});

test('one cap covers an owner’s copy, ledgers and albums', async (t) => {
  const { env, db, charged, count } = fixture(t, {});
  const home = share(db, 'home');
  assert.equal(await put(env, space, 'receipts/a.jpg', 100), 200);
  setCharged(db, home.prefix, 1000);
  setCharged(db, space.prefix, MAX_ACCOUNT_BYTES - 1000 - 60);
  assert.equal(await put(env, space, 'receipts/b.jpg', 61), 507);
  assert.equal(await put(env, home, 'receipts/b.jpg', 61), 507);
  assert.equal(count(), 1);
  assert.equal(await put(env, home, 'receipts/b.jpg', 60), 200);
  assert.equal(charged(home.prefix), 1060);
  // Full, a file can still be replaced by one no larger.
  assert.equal(await put(env, space, 'receipts/a.jpg', 100), 200);
  assert.equal(await put(env, space, 'receipts/a.jpg', 101), 507);
});

test('a shared ledger cannot take all its owner’s storage', async (t) => {
  const { env, db } = fixture(t, {});
  const home = share(db, 'home');
  assert.equal(await put(env, home, 'receipts/a.jpg', 100), 200);
  setCharged(db, home.prefix, MAX_SHARED_BYTES - 10);
  assert.equal(await put(env, home, 'receipts/b.jpg', 11), 507);
  assert.equal(await put(env, space, 'receipts/b.jpg', 11), 200);
});

test('nor can all of them together: a gigabyte is left for the owner’s own copy', async (t) => {
  const { env, db, charged } = fixture(t, {});
  const spaces = Array.from({ length: 5 }, (_, i) => share(db, `album${i}`));
  assert.equal(await put(env, spaces[4], 'receipts/a.jpg', 100), 200);
  for (const { prefix } of spaces.slice(0, 4)) setCharged(db, prefix, MAX_ALL_SHARED_BYTES / 4);
  setCharged(db, spaces[4].prefix, 0);
  assert.equal(await put(env, spaces[4], 'receipts/b.jpg', 11), 507);
  assert.equal(await put(env, space, 'receipts/b.jpg', 11), 200);
  assert.equal(charged(), 11);
  // The owner's own files count towards the account alone.
  setCharged(db, spaces[0].prefix, MAX_ALL_SHARED_BYTES / 4 - 11);
  assert.equal(await put(env, spaces[4], 'receipts/b.jpg', 11), 200);
});

test('uploads at once cannot pass the cap together', async (t) => {
  const { env, r2, db, charged } = fixture(t, {});
  assert.equal(await put(env, space, 'receipts/a.jpg', 100), 200);
  setCharged(db, space.prefix, MAX_ACCOUNT_BYTES - 250);
  const answers = await Promise.all(
    Array.from({ length: 8 }, (_, i) => put(env, space, `receipts/p${i}.jpg`, 100)),
  );
  assert.deepEqual(answers.sort(), [200, 200, 507, 507, 507, 507, 507, 507]);
  assert.equal(charged(), MAX_ACCOUNT_BYTES - 50);
  assert.equal(r2.objects.size, 3);
});

test('the first uploads of an account, at once, are all charged', async (t) => {
  const { env, r2, charged } = fixture(t, {});
  r2.objects.set('u/u1/receipts/old.jpg', sized(500));
  const answers = await Promise.all(
    Array.from({ length: 6 }, (_, i) => put(env, space, `receipts/p${i}.jpg`, 100)),
  );
  assert.deepEqual(new Set(answers), new Set([200]));
  assert.equal(charged(), 1100);
});

test('a first upload that finds the account just measured by another is not refused', async (t) => {
  const { env, charged } = fixture(t, {});
  const { prepare } = env.AUTH_DB;
  // The second upload looks for a row before the first has made it, and asks
  // what to measure only after.
  let release = () => {};
  const measured = new Promise<void>((done) => (release = done));
  let asked = 0;
  env.AUTH_DB.prepare = ((sql: string) => {
    const statement = prepare(sql) as any;
    if (sql.includes('FROM (SELECT 1) LEFT JOIN media_bytes') && ++asked === 2) {
      const { all } = statement;
      statement.all = async function () {
        await measured;
        return all.call(this);
      };
    }
    return statement;
  }) as typeof prepare;
  const first = put(env, space, 'receipts/a.jpg', 100).then((status) => (release(), status));
  const second = put(env, space, 'receipts/b.jpg', 100);
  assert.deepEqual(await Promise.all([first, second]), [200, 200]);
  assert.equal(asked, 2);
  assert.equal(charged(), 200);
});

test('nobody is refused on a total that drifted: it is measured first, though not on every try', async (t) => {
  const { env, r2, db, charged, count } = fixture(t, {});
  assert.equal(await put(env, space, 'receipts/a.jpg', 100), 200);
  setCharged(db, space.prefix, MAX_ACCOUNT_BYTES, Date.now() - 60 * 60 * 1000);
  assert.equal(await put(env, space, 'receipts/b.jpg', 50), 200);
  assert.equal(charged(), 150);
  assert.equal(count(), 2);
  setCharged(db, space.prefix, MAX_ACCOUNT_BYTES);
  const { list } = r2.calls;
  assert.equal(await put(env, space, 'receipts/c.jpg', 50), 507);
  assert.equal(r2.calls.list, list);
});

test('the daily run measures every space once, then puts drift right', async (t) => {
  const { env, r2, db, charged } = fixture(t, {});
  const home = share(db, 'home');
  r2.objects.set('u/u1/receipts/a.jpg', sized(700));
  r2.objects.set('l/home/receipts/a.jpg', sized(300));
  db.exec(
    "INSERT INTO media_usage VALUES ('u1', 1); INSERT INTO ledger_media_usage VALUES ('home', 1)",
  );
  await recountSpaces(env);
  assert.equal(charged(), 700);
  assert.equal(charged(home.prefix), 300);
  setCharged(db, space.prefix, 5);
  await recountSpaces(env);
  assert.equal(charged(), 700);
  // A ledger no longer shared stops counting with its row.
  db.exec("PRAGMA foreign_keys = ON; DELETE FROM shared_ledgers WHERE id = 'home'");
  assert.equal(charged(home.prefix), null);
});
