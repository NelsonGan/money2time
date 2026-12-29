import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import vm from 'node:vm';

import { MAX_ACCOUNT_BYTES } from '../src/mediaUsage.ts';
import { UPLOAD_BOX_URI, uploadBoxContents } from '../src/mcp/uploadBox.ts';
import { connected, fixture, type Fixture, origin } from './mcpFixture.ts';

const chatgpt = 'https://chatgpt.com/connector/oauth/abc';
const pdf = new TextEncoder().encode('%PDF-1.7\n%%EOF\n');
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

async function setup(t: TestContext, { full = false, callback = undefined as string | undefined }) {
  const f = fixture();
  t.after(f.close);
  const connection = await connected(f, callback);
  if (full) f.auth.exec("UPDATE mcp_grants SET mode='full'");
  const refusal = async (name: string, args: object) => {
    const { result } = await (await connection.rpc('tools/call', { name, arguments: args })).json();
    assert.ok(result.isError, 'it was not refused');
    return result.content[0].text as string;
  };
  return { f, ...connection, refusal };
}
const send = async (f: Fixture, url: string, body: Uint8Array) => {
  const res = await f.send(new URL(url).pathname, {
    method: 'PUT',
    body: body as BodyInit,
    headers: { 'content-length': String(body.byteLength) },
  });
  return { status: res.status, ...(await res.json()) };
};
const lunch = (f: Fixture) => {
  const { data, rev } = f.cloud
    .prepare("SELECT data,rev FROM sync_rows WHERE row_id='lunch'")
    .get() as { data: string; rev: string };
  const row = JSON.parse(data);
  return {
    rev,
    note: row.note,
    receipts: [row.receipt_uri ?? null, ...JSON.parse(row.extra_receipt_uris ?? '[]')],
  };
};
const setLunch = (f: Fixture, values: object) => {
  const { data } = f.cloud.prepare("SELECT data FROM sync_rows WHERE row_id='lunch'").get()!;
  f.cloud
    .prepare("UPDATE sync_rows SET data=?,rev='phone-' || hex(randomblob(4)) WHERE row_id='lunch'")
    .run(JSON.stringify({ ...JSON.parse(String(data)), ...values }));
};

test('the app’s uploads are limited per person, on their own copy and a shared ledger alike', async (t) => {
  const { f } = await setup(t, {});
  f.auth
    .exec(`INSERT INTO shared_ledgers (id,ledger_id,owner_user_id,name,db_name,db_url,created_at)
    VALUES ('home','home','lee','Home','home','http://local',0)`);
  const keys: string[] = [];
  let open = true;
  Object.assign(f.env, {
    MEDIA_LIMITER: {
      limit: async ({ key }: { key: string }) => (keys.push(key), { success: open }),
    },
  });
  const put = (path: string) =>
    f.send(path, {
      method: 'PUT',
      body: jpeg,
      headers: { authorization: 'Bearer session-lee', 'content-length': String(jpeg.byteLength) },
    });
  const paths = ['/v1/media/receipts/a.jpg', '/v1/ledgers/home/media/receipts/a.jpg'];
  for (const path of paths) assert.equal((await put(path)).status, 200);
  open = false;
  for (const path of paths) {
    const res = await put(path);
    assert.equal(res.status, 429);
    assert.deepEqual(await res.json(), { error: 'rate_limited' });
  }
  assert.deepEqual(keys, ['lee', 'lee', 'lee', 'lee']);
  // Reading is not held up by it.
  const exists = await f.post('/v1/media/exists', { paths: ['receipts/a.jpg'] });
  assert.deepEqual(await exists.json(), { existing: ['receipts/a.jpg'] });
});

test('an assistant’s upload and the app’s share the account’s cap', async (t) => {
  const { f, call } = await setup(t, {});
  const { files } = await call('upload_receipts', { files: ['a.pdf', 'b.pdf'] });
  assert.equal((await send(f, files[0].uploadUrl, pdf)).status, 200);
  f.auth.prepare('UPDATE media_bytes SET bytes=?').run(MAX_ACCOUNT_BYTES);
  const refused = await send(f, files[1].uploadUrl, pdf);
  assert.equal(refused.status, 507);
  assert.equal(refused.message, 'Cloud storage for this account is full.');
});

test('assistants are told to try curl first, chat attachments too, and what to allow if it is blocked', async (t) => {
  const { call, rpc } = await setup(t, {});
  const { tools } = (await (await rpc('tools/list')).json()).result;
  for (const [name, args] of [
    ['upload_receipts', { files: ['a.pdf'] }],
    ['upload_images', { files: ['a.png'], use: 'account_logo' }],
  ] as const) {
    const { instructions } = await call(name, args);
    assert.match(instructions, /^Always try curl first, also for files attached to this chat/);
    assert.match(instructions, /blocks it.*mcp\.money2time\.com.*upload box/);
    assert.doesNotMatch(instructions, /cannot be passed on/);
    const { description } = tools.find((tool: any) => tool.name === name);
    assert.match(
      description,
      /always try .* with curl first, files attached to this chat included/,
    );
    assert.doesNotMatch(description, /cannot carry files/);
  }
});

test('with Full allow, receipts attach to the transaction as they arrive, after the ones it has', async (t) => {
  const { f, call } = await setup(t, { full: true });
  setLunch(f, { receipt_uri: 'receipts/phone.jpg' });
  const reserved = await call('upload_receipts', {
    files: ['a.pdf', 'b.jpg'],
    transaction_id: 'lunch',
  });
  assert.equal(reserved.attach, undefined);
  assert.match(reserved.instructions, /do not call write_changes/);
  const [a, b] = reserved.files;
  // A file that is refused attaches nothing.
  assert.equal((await send(f, a.uploadUrl, jpeg)).status, 415);
  assert.deepEqual(lunch(f).receipts, ['receipts/phone.jpg']);
  assert.deepEqual(await send(f, a.uploadUrl, pdf), {
    status: 200,
    ok: true,
    path: a.path,
    attached: true,
  });
  assert.equal((await send(f, b.uploadUrl, jpeg)).attached, true);
  assert.deepEqual(lunch(f).receipts, ['receipts/phone.jpg', a.path, b.path]);
  assert.equal(lunch(f).note, 'Lunch');
  assert.ok(f.notices.length >= 2, 'the phones were told');
  // Attached, so fixed: neither replaced nor swept.
  assert.equal((await send(f, a.uploadUrl, pdf)).status, 409);
  const { files } = await (await f.send(new URL(reserved.link).pathname + '/files')).json();
  assert.deepEqual(
    files.map((file: any) => file.state),
    ['attached', 'attached'],
  );
});

test('receipts dropped together all attach, once each', async (t) => {
  const { f, call } = await setup(t, { full: true });
  const { files } = await call('upload_receipts', {
    files: Array.from({ length: 20 }, (_, i) => `r${i}.pdf`),
    transaction_id: 'lunch',
  });
  const answers = await Promise.all(files.map((file: any) => send(f, file.uploadUrl, pdf)));
  assert.ok(answers.every((answer) => answer.status === 200 && answer.attached));
  const { receipts } = lunch(f);
  assert.deepEqual([...receipts].sort(), files.map((file: any) => file.path).sort());
});

test('a connection that confirms changes gets the change to send, and nothing is saved before it is approved', async (t) => {
  const { f, call } = await setup(t, {});
  setLunch(f, {
    receipt_uri: 'receipts/phone.jpg',
    extra_receipt_uris: JSON.stringify(['receipts/phone-2.jpg']),
  });
  const { files, attach, instructions } = await call('upload_receipts', {
    files: ['a.pdf'],
    transaction_id: 'lunch',
  });
  assert.match(instructions, /write_changes with the arguments in attach/);
  const uploaded = await send(f, files[0].uploadUrl, pdf);
  assert.equal(uploaded.status, 200);
  assert.equal(uploaded.attached, undefined);
  const held = ['receipts/phone.jpg', 'receipts/phone-2.jpg'];
  assert.deepEqual(lunch(f).receipts, held);
  const { id } = await call('write_changes', attach);
  assert.deepEqual(lunch(f).receipts, held);
  assert.equal((await call('confirm_changes', { id, decision: 'approve' })).status, 'applied');
  assert.deepEqual(lunch(f).receipts, [...held, files[0].path]);
});

test('Full allow taken away before the file arrives leaves it uploaded, not attached', async (t) => {
  const { f, call } = await setup(t, { full: true });
  const { files } = await call('upload_receipts', { files: ['a.pdf'], transaction_id: 'lunch' });
  f.auth.exec("UPDATE mcp_grants SET mode='confirm'");
  const answer = await send(f, files[0].uploadUrl, pdf);
  assert.equal(answer.status, 200);
  assert.equal(answer.attached, false);
  assert.deepEqual(lunch(f).receipts, [null]);
});

test('a transaction that is missing, deleted or unreadable is never written', async (t) => {
  const { f, call, refusal } = await setup(t, { full: true });
  const files = ['a.pdf'];
  assert.match(
    await refusal('upload_receipts', { files, transaction_id: 'nope' }),
    /No transaction has this transaction_id/,
  );
  assert.equal(f.auth.prepare('SELECT count(*) AS n FROM mcp_uploads').get()!.n, 0);
  setLunch(f, { receipt_uri: 'receipts/phone.jpg', extra_receipt_uris: 'not json' });
  assert.match(
    await refusal('upload_receipts', { files, transaction_id: 'lunch' }),
    /cannot be read, so none were added/,
  );
  setLunch(f, { extra_receipt_uris: null });
  const reserved = await call('upload_receipts', { files, transaction_id: 'lunch' });
  setLunch(f, { deleted_at: '2026-12-24' });
  assert.equal((await send(f, reserved.files[0].uploadUrl, pdf)).attached, false);
  assert.deepEqual(lunch(f).receipts, ['receipts/phone.jpg']);
});

/** Serves ChatGPT's file host over the fixture's fetch, and records what is asked. */
function fileHost(t: TestContext, answers: Record<string, () => Response>) {
  const asked: { url: string; init?: RequestInit }[] = [];
  const inner = globalThis.fetch;
  globalThis.fetch = (async (input: any, init?: RequestInit) => {
    const url = String(input);
    if (url.startsWith('http://local/')) return inner(input, init);
    asked.push({ url, init });
    const answer = answers[url];
    assert.ok(answer, `fetched ${url}`);
    return answer();
  }) as typeof fetch;
  t.after(() => {
    globalThis.fetch = inner;
  });
  return asked;
}
const file = (download_url: string, file_name?: string) => ({
  download_url,
  file_id: 'file_1',
  ...(file_name ? { file_name } : {}),
});
const redirectTo = (location: string) => () =>
  new Response(null, { status: 302, headers: { location } });

test('only ChatGPT is offered upload_chat_files, with the file schema it asks for', async (t) => {
  const other = await setup(t, {});
  const listed = async (rpc: any) => (await (await rpc('tools/list')).json()).result.tools;
  const named = (tools: any[]) => tools.find((tool) => tool.name === 'upload_chat_files');
  assert.equal(named(await listed(other.rpc)), undefined);
  const called = await other.rpc('tools/call', {
    name: 'upload_chat_files',
    arguments: { files: [] },
  });
  assert.equal((await called.json()).error.code, -32602);

  const { rpc } = await setup(t, { callback: chatgpt });
  const tool = named(await listed(rpc));
  assert.deepEqual(tool._meta['openai/fileParams'], ['files']);
  const { items } = tool.inputSchema.properties.files;
  assert.deepEqual(Object.keys(items.properties), [
    'download_url',
    'file_id',
    'mime_type',
    'file_name',
  ]);
  assert.deepEqual(items.required, ['download_url', 'file_id']);
});

test('files from a ChatGPT chat are fetched, typed by their bytes and attached by a write', async (t) => {
  const { f, call } = await setup(t, { callback: chatgpt });
  const asked = fileHost(t, {
    'https://files.oaiusercontent.com/a?sig=1': redirectTo('https://x1.oaiusercontent.com/a'),
    'https://x1.oaiusercontent.com/a': () => new Response(pdf),
    'https://files.oaiusercontent.com/b': () => new Response(jpeg),
    'https://files.oaiusercontent.com/c': () => new Response('<!doctype html>'),
  });
  const result = await call('upload_chat_files', {
    files: [
      file('https://files.oaiusercontent.com/a?sig=1', 'invoice.pdf'),
      // Named as what it is not: the bytes decide.
      file('https://files.oaiusercontent.com/b', 'photo.png'),
      file('https://files.oaiusercontent.com/c', 'page.jpg'),
    ],
  });
  assert.equal(result.status, 'uploaded');
  const [a, b] = result.files;
  assert.match(a.path, /^receipts\/[0-9a-f-]{36}\.pdf$/);
  assert.match(b.path, /^receipts\/[0-9a-f-]{36}\.jpg$/);
  assert.deepEqual(result.failed, [
    { name: 'page.jpg', error: 'it is not a pdf, jpg, png, webp or heic' },
  ]);
  assert.deepEqual(f.media.get('u/lee/' + a.path)!.bytes, pdf);
  assert.ok(asked.every(({ init }) => init?.redirect === 'manual' && !init.headers));
  const { id } = await call('write_changes', {
    changes: [
      {
        table: 'transactions',
        op: 'update',
        id: 'lunch',
        rev: lunch(f).rev,
        values: { receipt_uri: a.path },
      },
    ],
  });
  assert.equal((await call('confirm_changes', { id, decision: 'approve' })).status, 'applied');
  // The one no write named is swept like any other upload.
  f.auth.exec('UPDATE mcp_uploads SET expires_at=1');
  const { default: worker } = await import('../src/index.ts');
  await worker.scheduled({} as ScheduledController, f.env);
  assert.deepEqual([...f.media.keys()], ['u/lee/' + a.path]);
});

test('a chat file is attached at once with Full allow, or handed over as a change', async (t) => {
  const answers = { 'https://files.oaiusercontent.com/a': () => new Response(pdf) };
  const args = {
    files: [file('https://files.oaiusercontent.com/a', 'a.pdf')],
    transaction_id: 'lunch',
  };
  const full = await setup(t, { callback: chatgpt, full: true });
  fileHost(t, answers);
  const attached = await full.call('upload_chat_files', args);
  assert.equal(attached.status, 'attached');
  assert.deepEqual(lunch(full.f).receipts, [attached.files[0].path]);

  const confirms = await setup(t, { callback: chatgpt });
  fileHost(t, answers);
  const handed = await confirms.call('upload_chat_files', args);
  assert.deepEqual(lunch(confirms.f).receipts, [null]);
  assert.deepEqual(handed.attach.changes[0].values, { receipt_uri: handed.files[0].path });
});

test('every chat file is attached when the first write’s answer is lost, whether or not it saved', async (t) => {
  for (const saved of [false, true]) {
    const { f, call } = await setup(t, { callback: chatgpt, full: true });
    fileHost(t, { 'https://files.oaiusercontent.com/a': () => new Response(pdf) });
    const inner = globalThis.fetch;
    let lost = 0;
    globalThis.fetch = (async (input: any, init?: RequestInit) => {
      if (!String(init?.body).includes('BEGIN IMMEDIATE') || lost++) return inner(input, init);
      if (saved) await inner(input, init);
      throw new TypeError('connection lost');
    }) as typeof fetch;
    const result = await call('upload_chat_files', {
      files: ['a', 'b', 'c'].map((name) =>
        file('https://files.oaiusercontent.com/a', `${name}.pdf`),
      ),
      transaction_id: 'lunch',
    });
    globalThis.fetch = inner;
    assert.equal(result.status, 'attached');
    assert.deepEqual(
      lunch(f).receipts,
      result.files.map((x: any) => x.path),
    );
  }
});

test('a chat file whose store fails keeps its record, so the sweep deletes what was written', async (t) => {
  const { f, rpc } = await setup(t, { callback: chatgpt });
  fileHost(t, { 'https://files.oaiusercontent.com/a': () => new Response(pdf) });
  t.mock.method(console, 'error', () => undefined);
  const media = f.env.MEDIA as any;
  const { put, delete: remove } = media;
  // R2 keeps the file but answers with an error, and is still down for a delete.
  media.put = async (...args: unknown[]) => {
    await put.apply(media, args);
    throw new Error('put: internal (10002)');
  };
  media.delete = async () => {
    throw new Error('delete: internal (10002)');
  };
  const failed = await rpc('tools/call', {
    name: 'upload_chat_files',
    arguments: { files: [file('https://files.oaiusercontent.com/a', 'a.pdf')] },
  });
  assert.equal(failed.status, 500);
  assert.equal(f.media.size, 1);
  Object.assign(media, { put, delete: remove });
  f.auth.exec('UPDATE mcp_uploads SET expires_at=1');
  const { default: worker } = await import('../src/index.ts');
  await worker.scheduled({} as ScheduledController, f.env);
  assert.equal(f.media.size, 0);
});

test('a link to OpenAI’s storage account is fetched through OpenAI’s own domain', async (t) => {
  const { f, call } = await setup(t, { callback: chatgpt });
  const path = '/files/1/raw?se=2026&sig=a%2Bb%3D';
  const storage = 'https://oaisdmntprindiasocentral.blob.core.windows.net' + path;
  const asked = fileHost(t, {
    ['https://sdmntprindiasocentral.oaiusercontent.com' + path]: () => new Response(pdf),
    'https://files.oaiusercontent.com/moved': redirectTo(storage),
  });
  const result = await call('upload_chat_files', {
    files: [file(storage, 'a.pdf'), file('https://files.oaiusercontent.com/moved', 'b.pdf')],
  });
  // The signed link is a credential: the record holds only its own id.
  const records = f.auth.prepare('SELECT link FROM mcp_uploads').all();
  assert.ok(records.length === 2 && records.every(({ link }) => /^chat:/.test(String(link))));
  assert.equal(result.files.length, 2);
  assert.equal(f.media.size, 2);
  // Azure sells the account names, so the storage host itself is never asked.
  assert.ok(asked.every(({ url }) => new URL(url).hostname.endsWith('.oaiusercontent.com')));
});

test('a chat file that does not arrive is logged under the host ChatGPT named, not the link', async (t) => {
  const { refusal } = await setup(t, { callback: chatgpt });
  fileHost(t, {
    'https://files.oaiusercontent.com/moved': redirectTo(
      'https://oaisdmntprwestus.blob.core.windows.net/a?sig=secret',
    ),
    'https://sdmntprnowhere.oaiusercontent.com/a?sig=secret': () => {
      throw new TypeError('fetch failed');
    },
    'https://sdmntprwestus.oaiusercontent.com/a?sig=secret': () =>
      new Response('', { status: 403 }),
  });
  const logged: unknown[][] = [];
  t.mock.method(console, 'warn', (...line: unknown[]) => logged.push(line.slice(0)));
  const storage = (account: string) => account + '.blob.core.windows.net';
  const ask = (url: string) => refusal('upload_chat_files', { files: [file(url)] });
  await ask(`https://${storage('oaisdmntprnowhere')}/a?sig=secret`);
  await ask(`https://${storage('oaisdmntprwestus')}/a?sig=secret`);
  await ask('https://files.oaiusercontent.com/moved');
  await ask(`http://${storage('oaisdmntprwestus')}/a?sig=secret`);
  assert.deepEqual(logged, [
    ['[cloud-sync] chat file not sent', storage('oaisdmntprnowhere'), 'TypeError'],
    ['[cloud-sync] chat file not sent', storage('oaisdmntprwestus'), 403],
    // After a redirect, the host that failed and not the one that sent us there.
    ['[cloud-sync] chat file not sent', storage('oaisdmntprwestus'), 403],
    ['[cloud-sync] chat file host refused', storage('oaisdmntprwestus')],
  ]);
});

test('nothing but ChatGPT’s file host is fetched, at first or after a redirect', async (t) => {
  const { f, refusal } = await setup(t, { callback: chatgpt });
  const loop = 'https://files.oaiusercontent.com/loop';
  const asked = fileHost(t, {
    'https://files.oaiusercontent.com/out': redirectTo('https://evil.example/a'),
    'https://files.oaiusercontent.com/down': redirectTo('http://files.oaiusercontent.com/a'),
    [loop]: redirectTo(loop),
  });
  t.mock.method(console, 'warn', () => undefined);
  const refused = [
    'http://files.oaiusercontent.com/a',
    'https://files.oaiusercontent.com:8443/a',
    'https://user:pass@files.oaiusercontent.com/a',
    'https://oaiusercontent.com.evil.example/a',
    'https://evil-oaiusercontent.com/a',
    'https://169.254.169.254/latest',
    'file:///etc/passwd',
    'https://someone.blob.core.windows.net/a',
    'https://evil.oaisdmntprwestus.blob.core.windows.net/a',
    'https://oaisdmntprwestus.blob.core.windows.net.evil.example/a',
    'http://oaisdmntprwestus.blob.core.windows.net/a',
  ];
  for (const url of refused)
    assert.match(await refusal('upload_chat_files', { files: [file(url)] }), /not a ChatGPT file/);
  assert.equal(asked.length, 0);
  for (const path of ['out', 'down'])
    assert.match(
      await refusal('upload_chat_files', {
        files: [file('https://files.oaiusercontent.com/' + path)],
      }),
      /not a ChatGPT file/,
    );
  assert.equal(asked.length, 2);
  assert.match(await refusal('upload_chat_files', { files: [file(loop)] }), /did not send it/);
  assert.equal(asked.length, 6);
  assert.match(await refusal('upload_chat_files', { files: ['a.pdf'] }), /did not pass the file/);
  assert.equal(f.media.size, 0);
  assert.equal(f.auth.prepare('SELECT count(*) AS n FROM mcp_uploads').get()!.n, 0);
});

test('a chat file over 15 MB is refused whatever size it claims, and one over the cap leaves nothing behind', async (t) => {
  const { f, refusal } = await setup(t, { callback: chatgpt });
  const megabyte = new Uint8Array(1024 * 1024);
  let sent = 0;
  const endless = () =>
    new Response(
      new ReadableStream({
        pull(controller) {
          sent += 1;
          controller.enqueue(megabyte);
        },
      }),
    );
  fileHost(t, {
    'https://files.oaiusercontent.com/endless': endless,
    'https://files.oaiusercontent.com/claims': () =>
      new Response(pdf, { headers: { 'content-length': String(16 * 1024 * 1024) } }),
    'https://files.oaiusercontent.com/a': () => new Response(pdf),
  });
  for (const path of ['endless', 'claims'])
    assert.match(
      await refusal('upload_chat_files', {
        files: [file('https://files.oaiusercontent.com/' + path)],
      }),
      /over 15 MB/,
    );
  assert.ok(sent < 20, 'it stopped reading at the limit');
  f.auth
    .prepare("INSERT INTO media_bytes VALUES ('u/lee/','lee',NULL,?,?)")
    .run(MAX_ACCOUNT_BYTES, Date.now());
  assert.match(
    await refusal('upload_chat_files', { files: [file('https://files.oaiusercontent.com/a')] }),
    /storage for this account is full/,
  );
  assert.equal(f.media.size, 0);
  assert.equal(f.auth.prepare('SELECT count(*) AS n FROM mcp_uploads').get()!.n, 0);
});

/** Runs the upload box's script against just enough of a page to see what it shows. */
function openBox(
  t: TestContext,
  answer: () =>
    | Promise<{ status: number; states?: string[] }>
    | { status: number; states?: string[] },
  put: () => { status: number; body?: object } = () => ({ status: 200 }),
) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const element = (): any => ({
    children: [] as any[],
    listeners: {} as Record<string, () => void>,
    style: { setProperty() {} },
    classList: { add() {}, remove() {} },
    className: '',
    textContent: '',
    hidden: true,
    appendChild(child: any) {
      this.children.push(child);
    },
    setAttribute() {},
    addEventListener(name: string, run: () => void) {
      this.listeners[name] = run;
    },
    getBoundingClientRect: () => ({ height: 1 }),
  });
  const byId: Record<string, any> = {};
  const posted: any[] = [];
  const parent = { postMessage: (message: any) => posted.push(message) };
  let receive = (_event: any) => {};
  const document = {
    hidden: false,
    documentElement: element(),
    createElement: element,
    createTextNode: (value: string) => ({ textContent: value }),
    getElementById: (id: string) => (byId[id] ??= element()),
  };
  let asked = 0;
  const paths = ['receipts/a.pdf', 'receipts/b.pdf'];
  const { text } = uploadBoxContents({ MCP_ORIGIN: origin } as any);
  // `list.textContent = ''` empties it in a browser.
  byId.list = new Proxy(element(), {
    set(target, key, value) {
      if (key === 'textContent') target.children = [];
      target[key as string] = value;
      return true;
    },
  });
  vm.runInNewContext(/<script>([\s\S]*)<\/script>/.exec(text)![1], {
    window: {
      parent,
      addEventListener: (_name: string, listener: typeof receive) => (receive = listener),
    },
    document,
    setTimeout,
    clearTimeout,
    fetch: async (_url: string, init?: any) => {
      if (init?.method === 'PUT') {
        const { status, body = {} } = put();
        return { ok: status === 200, status, json: async () => body };
      }
      asked += 1;
      const { status, states } = await answer();
      return {
        ok: status === 200,
        status,
        json: async () => ({ files: paths.map((path, i) => ({ path, state: states![i] })) }),
      };
    },
  });
  const settle = () => new Promise((done) => setImmediate(done));
  return {
    byId,
    document,
    /** What the assistant was last told. */
    told: () =>
      posted.filter((message) => message.method === 'ui/update-model-context').at(-1)?.params,
    asked: () => asked,
    settle,
    states: () => byId.list.children.map((li: any) => li.children[1].textContent),
    pickers: () => byId.list.children.filter((li: any) => li.children.length > 2).length,
    async pick(index: number) {
      const input = byId.list.children[index].children[2].children[1];
      input.files = [{ name: 'x.pdf', size: 10 }];
      input.listeners.change();
      await settle();
      await settle();
    },
    async start() {
      receive({
        source: parent,
        data: {
          jsonrpc: '2.0',
          method: 'ui/notifications/tool-result',
          params: {
            structuredContent: {
              link: origin + '/upload/x',
              files: paths.map((path, i) => ({
                name: `${'ab'[i]}.pdf`,
                path,
                uploadUrl: origin + '/upload/x/' + path,
              })),
            },
          },
        },
      });
      await settle();
    },
    async wait(ms: number) {
      t.mock.timers.tick(ms);
      await settle();
    },
  };
}

test('the upload box shows files the assistant uploads itself, asks for none of them again, then stops checking', async (t) => {
  assert.equal(UPLOAD_BOX_URI, 'ui://money2time/receipt-upload.html');
  let states = ['waiting', 'waiting'];
  const box = openBox(t, () => ({ status: 200, states }));
  await box.start();
  assert.equal(box.asked(), 1);
  assert.equal(box.pickers(), 2);
  states = ['uploaded', 'waiting'];
  await box.wait(3000);
  assert.deepEqual(box.states(), ['Uploaded', '']);
  assert.equal(box.byId.done.hidden, true);
  // Out of sight it asks nothing.
  box.document.hidden = true;
  await box.wait(3000);
  assert.equal(box.asked(), 2);
  box.document.hidden = false;
  states = ['uploaded', 'uploaded'];
  await box.wait(3000);
  assert.deepEqual(box.states(), ['Uploaded', 'Uploaded']);
  assert.equal(box.byId.sub.textContent, 'All in. There is nothing for you to upload.');
  assert.equal(box.byId.done.hidden, true, 'the assistant knows what it sent');
  const { asked } = box;
  const settled = asked();
  await box.wait(60_000);
  assert.equal(asked(), settled);
});

test('the upload box closes when its link does', async (t) => {
  let status = 200;
  const box = openBox(t, () => ({ status, states: ['waiting', 'waiting'] }));
  await box.start();
  status = 404;
  await box.wait(3000);
  assert.match(box.byId.sub.textContent, /link has closed/);
  assert.equal(box.pickers(), 0);
  const asked = box.asked();
  await box.wait(60_000);
  assert.equal(box.asked(), asked);
});

test('files picked in the box bring up Done, also in a chat reopened before it was pressed', async (t) => {
  let states = ['waiting', 'waiting'];
  const box = openBox(t, () => ({ status: 200, states }));
  await box.start();
  await box.pick(0);
  assert.equal(box.byId.done.hidden, true, 'one is still missing');
  await box.pick(1);
  assert.deepEqual(box.states(), ['Uploaded', 'Uploaded']);
  assert.equal(box.byId.done.hidden, false);
  states = ['uploaded', 'uploaded'];
  await box.start();
  assert.equal(box.byId.done.hidden, false);
});

test('files the assistant sends while the user is in another tab are not put down to the user', async (t) => {
  let states = ['waiting', 'waiting'];
  const box = openBox(t, () => ({ status: 200, states }));
  box.document.hidden = true;
  await box.start();
  assert.equal(box.asked(), 1);
  states = ['uploaded', 'uploaded'];
  await box.wait(3000);
  assert.equal(box.asked(), 1);
  box.document.hidden = false;
  await box.wait(3000);
  assert.deepEqual(box.states(), ['Uploaded', 'Uploaded']);
  assert.equal(box.byId.done.hidden, true);
  assert.match(box.byId.sub.textContent, /nothing for you to upload/);
});

test('the assistant is told which files are on the transaction already, so it does not write them again', async (t) => {
  let attached = true;
  const box = openBox(
    t,
    () => ({ status: 200, states: ['waiting', 'waiting'] }),
    () => ({ status: 200, body: { attached } }),
  );
  await box.start();
  await box.pick(0);
  assert.equal(
    box.told().content[0].text,
    'Upload box: already attached a.pdf (receipts/a.pdf), do not write it again; still waiting for b.pdf.',
  );
  attached = false;
  await box.pick(1);
  assert.equal(
    box.told().content[0].text,
    'Upload box: uploaded b.pdf (receipts/b.pdf); already attached a.pdf (receipts/a.pdf), do not write it again; all files are in.',
  );
  assert.deepEqual(JSON.parse(JSON.stringify(box.told().structuredContent)), {
    uploaded: ['receipts/b.pdf'],
    attached: ['receipts/a.pdf'],
  });
});

test('an answer older than an upload does not undo it', async (t) => {
  let answer = async () => ({ status: 200, states: ['attached', 'waiting'] });
  const box = openBox(
    t,
    () => answer(),
    () => ({ status: 200, body: { attached: true } }),
  );
  await box.start();
  let late = (_: { status: number; states: string[] }) => {};
  answer = () => new Promise((done) => (late = done));
  await box.wait(3000);
  await box.pick(1);
  assert.deepEqual(box.states(), ['Attached', 'Attached']);
  late({ status: 200, states: ['attached', 'uploaded'] });
  await box.settle();
  await box.settle();
  assert.deepEqual(box.states(), ['Attached', 'Attached']);
  assert.equal(box.byId.done.hidden, true);
});

test('a replacement that failed keeps saying so while the link still holds the older file', async (t) => {
  const box = openBox(
    t,
    () => ({ status: 200, states: ['uploaded', 'waiting'] }),
    () => ({ status: 415 }),
  );
  await box.start();
  await box.pick(0);
  assert.deepEqual(box.states(), ['Not a PDF file', '']);
  await box.wait(3000);
  assert.deepEqual(box.states(), ['Not a PDF file', '']);
});

test('ten slow chat files share one deadline, and the ones that came are kept', async (t) => {
  const { call } = await setup(t, { callback: chatgpt });
  const timeouts: number[] = [];
  const controller = new AbortController();
  t.mock.method(AbortSignal, 'timeout', (ms: number) => (timeouts.push(ms), controller.signal));
  const inner = globalThis.fetch;
  t.after(() => (globalThis.fetch = inner));
  let asked = 0;
  globalThis.fetch = (async (input: any, init?: RequestInit) => {
    if (String(input).startsWith('http://local/')) return inner(input, init);
    asked += 1;
    if (asked === 3) controller.abort();
    init!.signal!.throwIfAborted();
    return new Response(pdf);
  }) as typeof fetch;
  const result = await call('upload_chat_files', {
    files: Array.from({ length: 10 }, (_, i) =>
      file('https://files.oaiusercontent.com/a', `r${i}.pdf`),
    ),
  });
  // Reads of the user's data have their own limit of 20 s.
  assert.deepEqual(
    timeouts.filter((ms) => ms !== 20_000),
    [40_000],
  );
  assert.equal(result.files.length, 2);
  assert.equal(result.failed.length, 8);
  assert.match(result.failed[0].error, /in time/);
});
