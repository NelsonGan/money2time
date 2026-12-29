import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test, type TestContext } from 'node:test';

import type { Env } from '../src/env.ts';
import {
  checkInPhone,
  installHasAccountPro,
  MAX_PRO_PHONES,
  purchaseLinkedElsewhere,
  SLOT_IDLE_MS,
} from '../src/revenuecat.ts';

const phone = (n: number) => `m2t_00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

/**
 * Real SQL against the D1 schema. Every database call takes one tick of a
 * logical clock, and calls started together share their tick, so `trips()`
 * is how many round trips to D1 the request waited for one after another.
 */
function fixture(t: TestContext, proPhones: string[]) {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../../../d1/cloud-sync/schema.sql', import.meta.url), 'utf8'));
  t.after(() => db.close());
  let clock = 0;
  let calls = 0;
  const trip = async <T>(work: () => T): Promise<T> => {
    const startedAt = clock;
    calls += 1;
    await new Promise((resolve) => setImmediate(resolve));
    const result = work();
    clock = Math.max(clock, startedAt + 1);
    return result;
  };
  const prepare = (sql: string) => {
    const statement = db.prepare(sql.replace(/\?(\d+)/g, ':p$1'));
    let values: Record<string, string | number | null> = {};
    const reads = /^\s*(SELECT|WITH)/i.test(sql);
    const execute = () =>
      reads
        ? { results: statement.all(values), meta: { changes: 0 } }
        : { results: [], meta: { changes: Number(statement.run(values).changes) } };
    return {
      bind(...args: (string | number | null)[]) {
        values = Object.fromEntries(args.map((value, i) => [`p${i + 1}`, value]));
        return this;
      },
      first: () => trip(() => statement.get(values) ?? null),
      all: () => trip(() => ({ results: statement.all(values) })),
      run: () => trip(execute),
      execute,
    };
  };
  const env = {
    REVENUECAT_SECRET_KEY: 'test-key',
    REVENUECAT_ENTITLEMENT_ID: 'pro',
    AUTH_DB: {
      prepare,
      batch: (statements: { execute(): unknown }[]) =>
        trip(() => statements.map((statement) => statement.execute())),
    },
  } as unknown as Env;
  db.prepare('INSERT INTO user VALUES (?, ?, ?, 1, NULL, ?, ?)').run(
    'user',
    'User',
    'user@example.test',
    '2026-10-31',
    '2026-10-31',
  );
  // RevenueCat: the phones in `proPhones` hold a lifetime purchase.
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const id = decodeURIComponent(String(input).split('/').pop() ?? '');
    const entitlements = proPhones.includes(id) ? { pro: { expires_date: null } } : {};
    return new Response(JSON.stringify({ subscriber: { entitlements } }), { status: 200 });
  }) as typeof fetch;
  t.after(() => {
    globalThis.fetch = realFetch;
  });
  return {
    db,
    env,
    /** Round trips waited for one after another, and calls made, since the last ask. */
    trips() {
      const counted = { waited: clock, calls };
      clock = 0;
      calls = 0;
      return counted;
    },
  };
}

test('a phone with its own purchase is Pro, and stays so from the cache', async (t) => {
  const { env, trips } = fixture(t, [phone(1)]);
  assert.deepEqual(await checkInPhone(env, 'user', phone(1)), { isPro: true, limited: false });
  trips();
  // The call every later sync makes: one batched read, no D1 writes, RevenueCat not asked.
  assert.deepEqual(await checkInPhone(env, 'user', phone(1)), { isPro: true, limited: false });
  // Was 4 one after another (then 3 / 4 calls): now one single D1 batch.
  assert.deepEqual(trips(), { waited: 1, calls: 1 });
});

test("a second phone gets the account's Pro, up to the limit", async (t) => {
  const { env, trips } = fixture(t, [phone(1)]);
  await checkInPhone(env, 'user', phone(1));
  for (let n = 2; n <= MAX_PRO_PHONES + 1; n += 1) {
    assert.deepEqual(await checkInPhone(env, 'user', phone(n)), { isPro: true, limited: false });
  }
  trips();
  assert.deepEqual(await checkInPhone(env, 'user', phone(2), { storePro: false }), {
    isPro: true,
    limited: false,
  });
  // Was 5 one after another (then 3 / 4 calls): now one single D1 batch.
  assert.deepEqual(trips(), { waited: 1, calls: 1 });
  // One past the limit waits for a place.
  assert.deepEqual(await checkInPhone(env, 'user', phone(MAX_PRO_PHONES + 2)), {
    isPro: false,
    limited: true,
  });
});

test('storePro: false skips RevenueCat for an unlinked secondary phone while keeping account Pro', async (t) => {
  const { env } = fixture(t, [phone(1)]);
  await checkInPhone(env, 'user', phone(1));
  let rcCalls = 0;
  const prevFetch = globalThis.fetch;
  globalThis.fetch = (async (...args: Parameters<typeof fetch>) => {
    rcCalls += 1;
    return prevFetch(...args);
  }) as typeof fetch;
  try {
    assert.deepEqual(await checkInPhone(env, 'user', phone(2), { storePro: false }), {
      isPro: true,
      limited: false,
    });
    assert.equal(rcCalls, 0);
  } finally {
    globalThis.fetch = prevFetch;
  }
});

test('an account with no purchase is not Pro', async (t) => {
  const { env } = fixture(t, []);
  assert.deepEqual(await checkInPhone(env, 'user', phone(1)), { isPro: false, limited: false });
  assert.deepEqual(await checkInPhone(env, 'user', null), { isPro: false, limited: false });
});

test('an app that sends no App User ID is answered by the account', async (t) => {
  const { env } = fixture(t, [phone(1)]);
  await checkInPhone(env, 'user', phone(1));
  assert.deepEqual(await checkInPhone(env, 'user', null), { isPro: true, limited: false });
});

test('a phone claimed by another account neither links nor takes a place', async (t) => {
  const { db, env } = fixture(t, [phone(1)]);
  db.prepare('INSERT INTO user VALUES (?, ?, ?, 1, NULL, ?, ?)').run(
    'other',
    'Other',
    'other@example.test',
    '2026-10-31',
    '2026-10-31',
  );
  await checkInPhone(env, 'other', phone(1));
  assert.deepEqual(await checkInPhone(env, 'user', phone(1)), { isPro: false, limited: false });
  assert.equal(
    db.prepare("SELECT COUNT(*) AS n FROM account_phones WHERE user_id = 'user'").get()?.n,
    0,
  );
  assert.equal(
    db.prepare("SELECT COUNT(*) AS n FROM pro_links WHERE user_id = 'user'").get()?.n,
    0,
  );
});

test('a purchase on another account names only how that account signs in', async (t) => {
  const proPhones = [phone(1)];
  const { db, env } = fixture(t, proPhones);
  db.prepare('INSERT INTO user VALUES (?, ?, ?, 1, NULL, ?, ?)').run(
    'other',
    'Other',
    'other@example.test',
    '2026-10-31',
    '2026-10-31',
  );
  assert.equal(await purchaseLinkedElsewhere(env, 'user', phone(1)), null);
  await checkInPhone(env, 'other', phone(1));
  // Signed up with an emailed code: no row in `account`.
  assert.deepEqual(await purchaseLinkedElsewhere(env, 'user', phone(1)), ['email']);
  const addProvider = (provider: string) =>
    db
      .prepare(
        'INSERT INTO account (id, accountId, providerId, userId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(provider, provider, provider, 'other', '2026-10-31', '2026-10-31');
  addProvider('google');
  assert.deepEqual(await purchaseLinkedElsewhere(env, 'user', phone(1)), ['google']);
  addProvider('apple');
  assert.deepEqual(await purchaseLinkedElsewhere(env, 'user', phone(1)), ['apple', 'google']);
  // Its own account is not "elsewhere".
  assert.equal(await purchaseLinkedElsewhere(env, 'other', phone(1)), null);
  // So it is when this account is Pro through another phone, which alone
  // would read as past the phone limit.
  proPhones.push(phone(2));
  await checkInPhone(env, 'user', phone(2));
  assert.deepEqual(await checkInPhone(env, 'user', phone(1)), { isPro: false, limited: true });
  assert.deepEqual(await purchaseLinkedElsewhere(env, 'user', phone(1)), ['apple', 'google']);
  // Renewed since the other account last checked: RevenueCat is asked.
  db.prepare('UPDATE pro_links SET is_pro = 0 WHERE app_user_id = ?').run(phone(1));
  assert.deepEqual(await purchaseLinkedElsewhere(env, 'user', phone(1)), ['apple', 'google']);
  // Really ended: it explains nothing.
  proPhones.length = 0;
  assert.equal(await purchaseLinkedElsewhere(env, 'user', phone(1)), null);
  // Also when the other account last checked before it ended.
  db.prepare('UPDATE pro_links SET is_pro = 1, checked_at = 1 WHERE app_user_id = ?').run(phone(1));
  assert.equal(await purchaseLinkedElsewhere(env, 'user', phone(1)), null);
  proPhones.push(phone(1));
  // Signing out there frees the purchase for this account.
  db.prepare('DELETE FROM pro_links').run();
  assert.deepEqual(await checkInPhone(env, 'user', phone(1)), { isPro: true, limited: false });
});

test('two accounts racing to claim the same Pro App User ID only grant Pro to the winner', async (t) => {
  const { db, env } = fixture(t, [phone(1)]);
  db.prepare('INSERT INTO user VALUES (?, ?, ?, 1, NULL, ?, ?)').run(
    'other',
    'Other',
    'other@example.test',
    '2026-10-31',
    '2026-10-31',
  );
  // Both check-ins run concurrently before either INSERT commits; both see no owner in D1.
  const [first, second] = await Promise.all([
    checkInPhone(env, 'user', phone(1)),
    checkInPhone(env, 'other', phone(1)),
  ]);
  const proCount = [first.isPro, second.isPro].filter(Boolean).length;
  assert.equal(proCount, 1);
  // The loser has no account_phones row left behind either.
  const winnerId = first.isPro ? 'user' : 'other';
  const loserId = first.isPro ? 'other' : 'user';
  assert.equal(
    db.prepare('SELECT user_id FROM pro_links WHERE app_user_id = ?').get(phone(1))?.user_id,
    winnerId,
  );
  assert.equal(
    db.prepare('SELECT COUNT(*) AS n FROM account_phones WHERE user_id = ?').get(loserId)?.n,
    0,
  );
});

test('a phone whose own purchase just lapsed immediately takes an account Pro slot on the same call', async (t) => {
  // Phone 1 is still Pro; phone 2 used to have its own purchase, now lapsed.
  const { db, env } = fixture(t, [phone(1)]);
  await checkInPhone(env, 'user', phone(1));
  const staleAt = Date.now() - 2 * 60 * 60 * 1000;
  db.prepare('INSERT INTO pro_links VALUES (?, ?, 1, ?)').run('user', phone(2), staleAt);
  db.prepare('INSERT INTO account_phones VALUES (?, ?, ?, ?)').run(
    'user',
    phone(2),
    Date.now(),
    Date.now(),
  );
  // Force phone 1 to also be stale so isAccountPro refreshes both links in place.
  db.prepare('UPDATE pro_links SET checked_at = ? WHERE app_user_id = ?').run(staleAt, phone(1));
  // Phone 2's purchase lapsed, but the account is still Pro via phone 1 -> gets a slot, not limited.
  assert.deepEqual(await checkInPhone(env, 'user', phone(2)), { isPro: true, limited: false });
});

test("installHasAccountPro: a signed-in phone without its own purchase has the account's Pro", async (t) => {
  // Phone 1 bought Pro; phone 2 signed in to the same account and linked its data.
  const { db, env } = fixture(t, [phone(1)]);
  await checkInPhone(env, 'user', phone(1));
  await checkInPhone(env, 'user', phone(2), { storePro: false });
  const before = db.prepare('SELECT * FROM account_phones ORDER BY app_user_id').all();
  assert.equal(await installHasAccountPro(env, phone(2)), true);
  // The purchase's own phone answers the same.
  assert.equal(await installHasAccountPro(env, phone(1)), true);
  // Read-only: no phone joined or was marked as seen.
  assert.deepEqual(db.prepare('SELECT * FROM account_phones ORDER BY app_user_id').all(), before);
});

test('installHasAccountPro: not Pro when the phone is on no account, or the account has no purchase', async (t) => {
  const { env } = fixture(t, []);
  assert.equal(await installHasAccountPro(env, phone(3)), false);
  await checkInPhone(env, 'user', phone(1));
  await checkInPhone(env, 'user', phone(2));
  assert.equal(await installHasAccountPro(env, phone(2)), false);
  assert.equal(await installHasAccountPro(env, 'not-an-app-user-id'), false);
});

test('installHasAccountPro: a phone past the limit, idle or signed out does not get Pro', async (t) => {
  const { db, env } = fixture(t, [phone(1)]);
  await checkInPhone(env, 'user', phone(1));
  for (let n = 2; n <= MAX_PRO_PHONES + 2; n += 1) {
    await checkInPhone(env, 'user', phone(n), { storePro: false });
  }
  assert.equal(await installHasAccountPro(env, phone(MAX_PRO_PHONES + 1)), true);
  // One past the limit waits for a place, as on its own status check.
  assert.equal(await installHasAccountPro(env, phone(MAX_PRO_PHONES + 2)), false);
  // A phone unused for SLOT_IDLE_MS gave up its place.
  db.prepare('UPDATE account_phones SET last_seen_at = ? WHERE app_user_id = ?').run(
    Date.now() - SLOT_IDLE_MS - 1000,
    phone(2),
  );
  assert.equal(await installHasAccountPro(env, phone(2)), false);
  // Signing out removes the phone from the account.
  db.prepare('DELETE FROM account_phones WHERE app_user_id = ?').run(phone(3));
  assert.equal(await installHasAccountPro(env, phone(3)), false);
});

test('installHasAccountPro: a phone linked to another account gets nothing from this one', async (t) => {
  const { db, env } = fixture(t, [phone(1)]);
  db.prepare('INSERT INTO user VALUES (?, ?, ?, 1, NULL, ?, ?)').run(
    'other',
    'Other',
    'other@example.test',
    '2026-10-31',
    '2026-10-31',
  );
  await checkInPhone(env, 'user', phone(1));
  // Phone 2 joined this Pro account once (a sign-out that never reached the
  // Worker left its row), then linked its own, since lapsed, purchase to another.
  db.prepare('INSERT INTO account_phones VALUES (?, ?, ?, ?)').run(
    'user',
    phone(2),
    Date.now(),
    Date.now(),
  );
  db.prepare('INSERT INTO pro_links VALUES (?, ?, 0, ?)').run('other', phone(2), Date.now());
  assert.equal(await installHasAccountPro(env, phone(2)), false);
  // The phone's own status check agrees.
  assert.equal((await checkInPhone(env, 'user', phone(2))).isPro, false);
});
