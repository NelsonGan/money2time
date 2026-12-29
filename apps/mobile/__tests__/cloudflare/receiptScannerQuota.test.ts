// The receipt-scanner quota against the real D1 schema, on Node's SQLite:
// tier limits, and a Pro member's own ceiling from quota_overrides.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// require, not import: the app's typecheck does not know Workers types.
const {
  checkQuota,
  consumeQuota,
  takeAddressAttempt,
} = require('../../../cloudflare/workers/receipt-scanner/src/ratelimit');

const SCHEMA = join(__dirname, '../../../cloudflare/d1/receipt-scanner/schema.sql');
const USER = 'm2t_heavy_scanner';
const NOW = new Date('2026-11-29T08:00:00Z');

// Just enough of D1's prepare/bind/first API over a SQLite database.
function d1(db: DatabaseSync) {
  return {
    prepare: (sql: string) => ({
      bind: (...args: (string | number | null)[]) => ({
        first: async () => {
          const statement = db.prepare(sql.replace(/\?(\d+)/g, ':p$1'));
          const params = Object.fromEntries(args.map((value, i) => [`p${i + 1}`, value]));
          return statement.get(params) ?? null;
        },
      }),
    }),
  };
}

let db: DatabaseSync;
let env: never;

beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec(readFileSync(SCHEMA, 'utf8'));
  env = {
    MONEY2TIME_D1_RECEIPT_SCANNER: d1(db),
    FREE_LIMIT: '20',
    FREE_INTERVAL: '100year',
    PRO_LIMIT: '500',
    PRO_INTERVAL: 'month',
    NOTIFICATION_PRO_LIMIT: '3000',
    NOTIFICATION_PRO_INTERVAL: 'month',
  } as never;
});

afterEach(() => db.close());

async function useScans(count: number, isPro = true) {
  await consumeQuota(USER, isPro, env, NOW, 'scan', count);
}

function override(meter: string, limit: number, expiresAt: number | null = null, user = USER) {
  db.prepare(
    `INSERT INTO quota_overrides (app_user_id, meter, pro_limit, expires_at, note, created_at)
     VALUES (?, ?, ?, ?, 'asked by email', ?)`,
  ).run(user, meter, limit, expiresAt, NOW.getTime());
}

it('blocks a Pro member at PRO_LIMIT without an override', async () => {
  await useScans(500);
  expect(await checkQuota(USER, true, env, NOW)).toEqual({
    allowed: false,
    used: 500,
    limit: 500,
    interval: 'month',
  });
});

it("lets a Pro member scan up to their own ceiling, on the month's count", async () => {
  await useScans(500);
  override('scan', 1500);
  expect(await checkQuota(USER, true, env, NOW)).toEqual({
    allowed: true,
    used: 500,
    limit: 1500,
    interval: 'month',
  });
  await useScans(1000);
  expect(await checkQuota(USER, true, env, NOW)).toMatchObject({ allowed: false, used: 1500 });
});

it('applies a ceiling to its own meter and member only', async () => {
  override('scan', 1500);
  override('notification', 9000, null, 'm2t_someone_else');
  expect((await checkQuota(USER, true, env, NOW, 'notification')).limit).toBe(3000);
  expect((await checkQuota('m2t_someone_else', true, env, NOW)).limit).toBe(500);
  expect((await checkQuota('m2t_someone_else', true, env, NOW, 'notification')).limit).toBe(9000);
});

it('ignores a ceiling while the member is on the free plan', async () => {
  await useScans(20, false);
  override('scan', 1500);
  expect(await checkQuota(USER, false, env, NOW)).toEqual({
    allowed: false,
    used: 20,
    limit: 20,
    interval: '100year',
  });
});

it('falls back to PRO_LIMIT once a ceiling expires', async () => {
  await useScans(600);
  override('scan', 1500, NOW.getTime() + 1);
  expect((await checkQuota(USER, true, env, NOW)).allowed).toBe(true);
  const later = new Date(NOW.getTime() + 1);
  expect(await checkQuota(USER, true, env, later)).toMatchObject({ allowed: false, limit: 500 });
});

it('can also lower a ceiling', async () => {
  await useScans(100);
  override('scan', 100);
  expect(await checkQuota(USER, true, env, NOW)).toMatchObject({ allowed: false, limit: 100 });
});

it('refuses a meter or a ceiling the Worker cannot use', () => {
  expect(() => override('receipts', 1500)).toThrow(/CHECK/);
  expect(() => override('scan', -1)).toThrow(/CHECK/);
});

describe('AI requests per address per day', () => {
  const take = (address: string, now = NOW, limit = '2') =>
    takeAddressAttempt(address, { ...(env as object), AI_ADDRESS_DAILY_LIMIT: limit }, now);

  it('allows the limit, then refuses until the next UTC day', async () => {
    expect([await take('203.0.113.9'), await take('203.0.113.9')]).toEqual([true, true]);
    expect(await take('203.0.113.9')).toBe(false);
    expect(await take('203.0.113.10')).toBe(true);
    expect(await take('203.0.113.9', new Date('2026-11-30T00:00:00Z'))).toBe(true);
  });

  it('counts requests at once, and keeps the hashed address only until the day ends', async () => {
    const answers = await Promise.all([1, 2, 3, 4].map(() => take('2a01:4f8:c17:1a2b::/64')));
    expect(answers.filter(Boolean)).toHaveLength(2);
    const rows = db.prepare('SELECT app_user_id, count, expires_at FROM scan_usage').all();
    expect(rows).toEqual([
      {
        app_user_id: expect.stringMatching(/^ip:[0-9a-f]{32}$/),
        count: 4,
        expires_at: Date.parse('2026-11-30T00:00:00Z'),
      },
    ]);
  });

  it('falls back to a limit when the setting is not a number', async () => {
    expect(await take('203.0.113.9', NOW, 'none')).toBe(true);
  });
});
