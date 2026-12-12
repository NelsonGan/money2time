import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import {
  DEVICE_TTL_MS,
  devicesFor,
  forgetUser,
  MAX_DEVICES_PER_USER,
  parseRegistration,
  registerDevice,
  unregisterDevice,
  unregisterInstall,
} from '../src/devices.ts';
import type { Env } from '../src/env.ts';
import { Notifications } from '../src/index.ts';
import { PUSH_KEYS, PUSH_TEXTS } from '../src/messages.generated.ts';
import { formatMoney, pushLocale, renderBody, renderLine } from '../src/messages.ts';
import { checkReceipts } from '../src/receipts.ts';
import { expoMessages, parseRequest, sendPushes } from '../src/send.ts';
import { testD1 } from './d1.ts';

// The notifications Worker: phones' tokens per account, each push written in
// its phone's language, Expo's tickets and receipts. Expo itself is a fake
// fetch; D1 is node:sqlite with the Worker's schema.

const NOW = Date.parse('2026-12-12T10:00:00.000Z');
const BEN = 'user-ben-0001';
const CAT = 'user-cat-0001';
const token = (name: string) => `ExponentPushToken[${name.padEnd(12, 'x')}]`;

function setup(limited: string[] = []) {
  const { d1, db } = testD1();
  const env: Env = {
    NOTIFICATIONS_DB: d1,
    RECIPIENT_LIMITER: {
      async limit({ key }: { key: string }) {
        return { success: !limited.includes(key) };
      },
    } as RateLimit,
  };
  const count = (sql: string) => (db.prepare(sql).get() as { n: number }).n;
  return { env, db, count };
}

const device = (userId: string, name: string, fields: Record<string, unknown> = {}) =>
  parseRegistration({
    userId,
    token: token(name),
    platform: 'ios',
    locale: 'en',
    topics: ['groups'],
    installId: `m2t_${name}_install`,
    appVersion: '1.10.2',
    ...fields,
  })!;

/** Expo's push API, answering with `answer` and recording what it was sent. */
function fakeExpo(answer: (path: string, body: unknown) => Response | Promise<Response>) {
  const calls: { path: string; body: unknown; auth: string | null }[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    const body = JSON.parse(String(init?.body));
    calls.push({
      path: url.pathname,
      body,
      auth: new Headers(init?.headers).get('authorization'),
    });
    return answer(url.pathname, body);
  }) as typeof fetch;
  return calls;
}

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const billLine = {
  key: 'notifications.group_activity.push.bill_added' as const,
  values: { actor: 'Ann', title: 'Dinner', money: { money: 1234.5, currency: 'MYR' } },
};
const paidLine = {
  key: 'notifications.group_activity.push.paid_you' as const,
  values: { actor: 'Ben', money: { money: 45, currency: 'SGD' } },
};

test('every language has every string, with the same placeholders as English', () => {
  const placeholders = (text: string) =>
    [...text.matchAll(/(?:\{\{|%\{)(\w+)\}\}?/g)].map((match) => match[1]).sort();
  assert.ok(Object.keys(PUSH_TEXTS).length >= 20);
  for (const [locale, texts] of Object.entries(PUSH_TEXTS)) {
    for (const key of PUSH_KEYS) {
      assert.ok(texts[key], `${locale} ${key}`);
      assert.deepEqual(placeholders(texts[key]), placeholders(PUSH_TEXTS.en[key]), `${locale} ${key}`);
    }
  }
});

test('a phone gets its own language, or the nearest the app has', () => {
  assert.equal(pushLocale('ms'), 'ms');
  assert.equal(pushLocale('zh-Hant'), 'zh-Hant');
  assert.equal(pushLocale('zh-TW'), 'zh-Hant');
  assert.equal(pushLocale('zh_HK'), 'zh-Hant');
  assert.equal(pushLocale('pt-BR'), PUSH_TEXTS['pt-BR'] ? 'pt-BR' : 'pt');
  assert.equal(pushLocale('tl'), 'fil');
  assert.equal(pushLocale('nn'), 'nb');
  assert.equal(pushLocale('xx-YY'), 'en');
  assert.equal(pushLocale(42), 'en');
});

test('lines read as the app writes them: money, names, its own words', () => {
  assert.equal(formatMoney(1234.5, 'MYR'), 'RM1,234.50');
  assert.equal(formatMoney(5, 'XYZ'), 'XYZ5.00');
  assert.equal(
    renderBody([billLine, paidLine], 'en'),
    `Ann added Dinner · your share RM1,234.50\nBen paid you ${formatMoney(45, 'SGD')}`,
  );
  // A value it was not given is left out rather than shown raw.
  assert.equal(
    renderLine({ key: 'notifications.group_activity.push.paid_you', values: { actor: 'Ann' } }, 'en'),
    'Ann paid you',
  );
  // A name is filled in as it is, never read as a placeholder, and is kept short.
  assert.equal(
    renderLine({ ...billLine, values: { ...billLine.values, actor: '{{title}}', title: 'x'.repeat(200) } }, 'en'),
    `{{title}} added ${'x'.repeat(79)}… · your share RM1,234.50`,
  );
  // A cut never leaves half an emoji (a lone surrogate) for the phone to draw.
  const emoji = renderLine(
    { ...billLine, values: { ...billLine.values, title: `${'x'.repeat(78)}🍜🍜` } },
    'en',
  );
  assert.equal(emoji, `Ann added ${'x'.repeat(78)}… · your share RM1,234.50`);
  assert.doesNotMatch(emoji, /[\ud800-\udbff](?![\udc00-\udfff])/);
  assert.match(renderLine(billLine, 'ms'), /Ann/);
  assert.notEqual(renderLine(billLine, 'ms'), renderLine(billLine, 'en'));
});

test('a request is checked: unknown strings, accounts and topics are dropped', () => {
  assert.equal(parseRequest(null), null);
  assert.equal(parseRequest({ userId: 'short', topic: 'groups', title: 'T', lines: [billLine] }), null);
  assert.equal(parseRequest({ userId: BEN, topic: 'ads', title: 'T', lines: [billLine] }), null);
  assert.equal(parseRequest({ userId: BEN, topic: 'groups', title: 'T', lines: [{ key: 'nope' }] }), null);
  const parsed = parseRequest({
    userId: BEN,
    topic: 'groups',
    title: 'T'.repeat(300),
    lines: [{ ...billLine, values: { ...billLine.values, bad: { text: 'not.a.key' }, 'x y': 'z' } }],
    data: { url: 'money2time://group/a', n: 4 },
    threadId: 'group-a',
  })!;
  assert.equal(parsed.title, 'T'.repeat(100));
  const emojiTitle = parseRequest({ userId: BEN, topic: 'groups', title: `${'T'.repeat(99)}🌴`, lines: [billLine] })!;
  assert.equal(emojiTitle.title, 'T'.repeat(99));
  // A flag (two characters) or a joined family is kept whole or left out.
  const flag = parseRequest({ userId: BEN, topic: 'groups', title: `${'T'.repeat(98)}🇯🇵`, lines: [billLine] })!;
  assert.equal(flag.title, 'T'.repeat(98));
  const family = parseRequest({ userId: BEN, topic: 'groups', title: `${'T'.repeat(95)}👨‍👩‍👧`, lines: [billLine] })!;
  assert.equal(family.title, 'T'.repeat(95));
  assert.deepEqual(Object.keys(parsed.lines[0].values!), ['actor', 'title', 'money']);
  assert.deepEqual(parsed.data, { url: 'money2time://group/a' });
});

test('a registration is checked', () => {
  assert.equal(parseRegistration({ userId: BEN, token: 'not-a-token', platform: 'ios' }), null);
  assert.equal(parseRegistration({ userId: BEN, token: token('a'), platform: 'web' }), null);
  assert.deepEqual(
    parseRegistration({
      userId: BEN,
      token: token('a'),
      platform: 'android',
      locale: 'zh-TW',
      topics: ['groups', 'groups', 'later-topic', 'Not A Topic', 7],
      installId: 'has spaces',
      appVersion: 'v1',
    }),
    {
      userId: BEN,
      token: token('a'),
      platform: 'android',
      locale: 'zh-Hant',
      // A topic this Worker does not send yet is kept, for a newer app.
      topics: ['groups', 'later-topic'],
      installId: null,
      appVersion: null,
    },
  );
});

test('phones: a token follows its account, an account keeps ten', async () => {
  const { env, count, db } = setup();
  await registerDevice(env, device(BEN, 'phone1'), NOW);
  await registerDevice(env, device(BEN, 'phone1', { locale: 'ms' }), NOW + 1);
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 1);
  assert.equal((db.prepare('SELECT locale FROM push_devices').get() as { locale: string }).locale, 'ms');

  // The same phone signed in to Cat now.
  await registerDevice(env, device(CAT, 'phone1'), NOW + 2);
  assert.deepEqual(await devicesFor(env, [BEN], 'groups'), []);
  assert.equal((await devicesFor(env, [CAT], 'groups')).length, 1);

  // Another phone with the same App User ID (restored from one backup), or
  // someone naming Cat's: neither drops Cat's phone. A token that no longer
  // reaches a phone goes when Expo says so.
  await registerDevice(env, device(CAT, 'phone1b', { installId: 'm2t_phone1_install' }), NOW + 3);
  await registerDevice(env, device(BEN, 'phone1c', { installId: 'm2t_phone1_install' }), NOW + 4);
  assert.deepEqual(
    (await devicesFor(env, [CAT], 'groups')).map((row) => row.token).sort(),
    [token('phone1'), token('phone1b')].sort(),
  );
  await unregisterDevice(env, CAT, token('phone1b'));

  for (let i = 0; i < MAX_DEVICES_PER_USER + 2; i += 1) {
    await registerDevice(env, device(BEN, `many${i}`), NOW + 10 + i);
  }
  const bens = await devicesFor(env, [BEN], 'groups');
  assert.equal(bens.length, MAX_DEVICES_PER_USER);
  assert.ok(!bens.some((row) => row.token === token('many0')));

  // A phone with groups off is not sent group pushes.
  await registerDevice(env, device(CAT, 'quiet', { topics: [] }), NOW + 30);
  assert.equal((await devicesFor(env, [CAT], 'groups')).length, 1);
});

test('phones are dropped: by their account only, on sign-out, on account deletion', async () => {
  const { env, count } = setup();
  await registerDevice(env, device(BEN, 'phone1'), NOW);
  await registerDevice(env, device(BEN, 'phone2'), NOW);
  await registerDevice(env, device(CAT, 'phone3'), NOW);
  await unregisterDevice(env, CAT, token('phone1'));
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 3);
  await unregisterDevice(env, BEN, token('phone1'));
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 2);
  await unregisterInstall(env, CAT, 'm2t_phone2_install');
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 2);
  await unregisterInstall(env, BEN, 'm2t_phone2_install');
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 1);
  await forgetUser(env, CAT);
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 0);
});

test('each phone gets the push in its language, in the group thread and channel', () => {
  const messages = expoMessages(
    [
      {
        userId: BEN,
        topic: 'groups',
        title: '  Bali   trip ',
        lines: [billLine, paidLine],
        data: { url: 'money2time://group/album-1' },
        threadId: 'group-album-1',
      },
    ],
    [
      { token: token('en'), user_id: BEN, locale: 'en', topics: 'groups' },
      { token: token('ms'), user_id: BEN, locale: 'ms', topics: 'groups' },
      { token: token('off'), user_id: BEN, locale: 'en', topics: '' },
      { token: token('cat'), user_id: CAT, locale: 'en', topics: 'groups' },
    ],
  );
  assert.equal(messages.length, 2);
  assert.deepEqual(messages[0], {
    to: token('en'),
    title: 'Bali trip',
    body: `Ann added Dinner · your share RM1,234.50\nBen paid you ${formatMoney(45, 'SGD')}`,
    data: { url: 'money2time://group/album-1' },
    sound: 'default',
    channelId: 'groups',
    threadId: 'group-album-1',
    priority: 'high',
    ttl: 86_400,
  });
  assert.equal(messages[1].to, token('ms'));
  assert.notEqual(messages[1].body, messages[0].body);
});

test('a send reaches the phones, keeps the tickets and drops a gone token', async () => {
  const { env, count } = setup([`${CAT}:groups`]);
  env.EXPO_ACCESS_TOKEN = 'secret-token';
  await registerDevice(env, device(BEN, 'phone1'), NOW);
  await registerDevice(env, device(BEN, 'gone'), NOW);
  await registerDevice(env, device(CAT, 'phone3'), NOW);
  const calls = fakeExpo((_, body) => {
    const messages = body as { to: string }[];
    return Response.json({
      data: messages.map((message, index) =>
        message.to === token('gone')
          ? { status: 'error', message: 'gone', details: { error: 'DeviceNotRegistered' } }
          : { status: 'ok', id: `ticket-${index}` },
      ),
    });
  });
  const request = { userId: BEN, topic: 'groups', title: 'Bali trip', lines: [billLine] };
  const result = await sendPushes(
    env,
    [request, { ...request, userId: CAT }, { nonsense: true }],
    NOW,
  );
  // Cat is over the rate: dropped. The nonsense is not a request.
  assert.deepEqual(result, { accepted: 1, sent: 1 });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].path, '/--/api/v2/push/send');
  assert.equal(calls[0].auth, 'Bearer secret-token');
  assert.equal((calls[0].body as unknown[]).length, 2);
  assert.equal(count('SELECT COUNT(*) AS n FROM push_tickets'), 1);
  assert.deepEqual(
    (await devicesFor(env, [BEN], 'groups')).map((row) => row.token),
    [token('phone1')],
  );
});

test('Expo down: one retry, then the send gives up without throwing', async () => {
  const { env, count } = setup();
  await registerDevice(env, device(BEN, 'phone1'), NOW);
  const calls = fakeExpo(() => new Response('busy', { status: 503 }));
  const request = { userId: BEN, topic: 'groups', title: 'Bali trip', lines: [billLine] };
  assert.deepEqual(await sendPushes(env, [request], NOW), { accepted: 1, sent: 0 });
  assert.equal(calls.length, 2);
  assert.equal(count('SELECT COUNT(*) AS n FROM push_tickets'), 0);
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 1);
});

test("a token from another Expo project does not stop the others' pushes", async () => {
  const { env, count } = setup();
  await registerDevice(env, device(BEN, 'phone1'), NOW);
  await registerDevice(env, device(BEN, 'foreign'), NOW);
  await registerDevice(env, device(CAT, 'phone3'), NOW);
  const calls = fakeExpo((_, body) => {
    const messages = body as { to: string }[];
    const tokens = messages.map((message) => message.to);
    if (tokens.includes(token('foreign')) && tokens.length > 1) {
      return Response.json(
        {
          errors: [
            {
              code: 'PUSH_TOO_MANY_EXPERIENCE_IDS',
              message: 'All push notification messages in the same request must be for the same project',
              details: {
                '@nelsongan/money2time': tokens.filter((to) => to !== token('foreign')),
                '@someone/other-app': [token('foreign')],
              },
            },
          ],
        },
        { status: 400 },
      );
    }
    return Response.json({
      data: messages.map((message, index) => ({ status: 'ok', id: `${message.to}-${index}` })),
    });
  });
  const request = { userId: BEN, topic: 'groups', title: 'Bali trip', lines: [billLine] };
  const result = await sendPushes(env, [request, { ...request, userId: CAT }], NOW);
  // Refused whole, then each project's part on its own.
  assert.equal(calls.length, 3);
  assert.deepEqual(
    calls.slice(1).map((call) => (call.body as { to: string }[]).map((message) => message.to)),
    [[token('phone1'), token('phone3')], [token('foreign')]],
  );
  assert.deepEqual(result, { accepted: 2, sent: 3 });
  assert.equal(count('SELECT COUNT(*) AS n FROM push_tickets'), 3);
});

test('receipts: Expo down, the tickets wait and old rows still go', async () => {
  const { env, db, count } = setup();
  await registerDevice(env, device(BEN, 'phone1'), NOW);
  await registerDevice(env, device(CAT, 'stale'), NOW - DEVICE_TTL_MS - 1);
  const insert = db.prepare('INSERT INTO push_tickets (id, token, created_at) VALUES (?, ?, ?)');
  insert.run('t-wait', token('phone1'), NOW - 20 * 60_000);
  insert.run('t-old', token('phone1'), NOW - 25 * 60 * 60_000);
  fakeExpo(() => new Response('busy', { status: 503 }));
  assert.deepEqual(await checkReceipts(env, NOW), { gone: 0 });
  assert.deepEqual(
    (db.prepare('SELECT id FROM push_tickets').all() as { id: string }[]).map((row) => row.id),
    ['t-wait'],
  );
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 1);
});

test('receipts: a gone device is dropped, answered tickets are cleared, old rows go', async () => {
  const { env, db, count } = setup();
  await registerDevice(env, device(BEN, 'phone1'), NOW);
  await registerDevice(env, device(BEN, 'gone'), NOW);
  await registerDevice(env, device(CAT, 'stale'), NOW - DEVICE_TTL_MS - 1);
  const insert = db.prepare('INSERT INTO push_tickets (id, token, created_at) VALUES (?, ?, ?)');
  insert.run('t-ok', token('phone1'), NOW - 20 * 60_000);
  insert.run('t-gone', token('gone'), NOW - 20 * 60_000);
  insert.run('t-pending', token('phone1'), NOW - 20 * 60_000);
  insert.run('t-new', token('phone1'), NOW - 60_000);
  insert.run('t-old', token('phone1'), NOW - 25 * 60 * 60_000);
  const calls = fakeExpo(() =>
    Response.json({
      data: {
        't-ok': { status: 'ok' },
        't-gone': { status: 'error', details: { error: 'DeviceNotRegistered' } },
      },
    }),
  );
  assert.deepEqual(await checkReceipts(env, NOW), { gone: 1 });
  assert.equal(calls[0].path, '/--/api/v2/push/getReceipts');
  assert.deepEqual(
    [...(calls[0].body as { ids: string[] }).ids].sort(),
    ['t-gone', 't-ok', 't-old', 't-pending'],
  );
  assert.deepEqual(
    (db.prepare('SELECT id FROM push_tickets ORDER BY id').all() as { id: string }[]).map(
      (row) => row.id,
    ),
    ['t-new', 't-pending'],
  );
  assert.deepEqual(
    (db.prepare('SELECT token FROM push_devices').all() as { token: string }[]).map((row) => row.token),
    [token('phone1')],
  );
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 1);
});

test('the RPC entrypoint refuses what is not well formed', async () => {
  const { env, count } = setup();
  const service = new Notifications({} as ExecutionContext, env);
  assert.equal(await service.registerDevice({ userId: BEN, token: 'x', platform: 'ios' }), false);
  assert.equal(await service.registerDevice(device(BEN, 'phone1')), true);
  await service.unregisterDevice(BEN, 'not-a-token');
  await service.forgetUser('');
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 1);
  assert.deepEqual(await service.send([]), { accepted: 0, sent: 0 });
  await service.forgetUser(BEN);
  assert.equal(count('SELECT COUNT(*) AS n FROM push_devices'), 0);
});
