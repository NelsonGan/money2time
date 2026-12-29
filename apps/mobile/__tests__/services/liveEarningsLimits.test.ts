import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import {
  CRON_BATCH_SIZE,
  NEW_SESSION_PLACES,
  runPushWindow,
  type SessionRow,
  type SessionStore,
} from '../../../cloudflare/workers/live-earnings/src/sessions';
import {
  MAX_STARTS_PER_WINDOW,
  NEW_SCHEDULE_PLACES,
  runScheduledStarts,
  type ScheduleRow,
} from '../../../cloudflare/workers/live-earnings/src/starts';

// require, not import: the app's typecheck does not know Workers types.
const worker = require('../../../cloudflare/workers/live-earnings/src/index').default;

const NOW = 1_700_003_600_000;
const SCHEMA = join(__dirname, '../../../cloudflare/d1/live-earnings/schema.sql');

/** The live-earnings schema in SQLite, keeping the rows of the batch a pass reads. */
function database() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(SCHEMA, 'utf8'));
  const batches: unknown[][] = [];
  const store: SessionStore = {
    prepare: (sql) => ({
      bind: (...args) => ({
        all: async <T>() => {
          const results = db.prepare(sql).all(...(args as SQLInputValue[])) as T[];
          batches.push(results);
          // Only the read is under test: nothing is pushed.
          return { results: [] };
        },
        run: async () => db.prepare(sql).run(...(args as SQLInputValue[])),
      }),
    }),
    batch: async (bound) => {
      for (const statement of bound) await statement.run();
    },
  };
  return { db, store, batches };
}
const credentials = { keyId: 'K', teamId: 'T', privateKeyPem: 'unused', bundleId: 'app' };

describe('a full batch', () => {
  it('keeps the cards already updating, and lets the oldest new ones in', async () => {
    const { db, store, batches } = database();
    const add = db.prepare(
      `INSERT INTO live_activity_sessions VALUES (?, ?, 'production', ?, ?, 45, 'RM', ?, ?, ?)`,
    );
    const session = (token: string, endsAt: number, text: string | null, createdAt: number) =>
      add.run(token, token, NOW - 1000, endsAt, text, createdAt, createdAt);
    db.exec('BEGIN');
    for (let i = 0; i < 700; i += 1) session(`updating-${i}`, NOW + 9_000_000 + i, 'RM1.00', NOW);
    // More new cards than fit, ending sooner than any of those.
    for (let i = 0; i < 1000; i += 1) session(`new-${i}`, NOW + 60_000, null, NOW - 5000 + i);
    db.exec('COMMIT');

    await runPushWindow({
      store,
      credentials,
      startedAt: NOW,
      now: () => NOW,
      sleep: async () => {},
    });
    const tokens = (batches[0] as SessionRow[]).map((row) => row.push_token);
    expect(tokens).toHaveLength(CRON_BATCH_SIZE);
    expect(tokens.filter((token) => token.startsWith('updating-'))).toHaveLength(700);
    expect(tokens.slice(0, NEW_SESSION_PLACES)).toEqual(
      Array.from({ length: NEW_SESSION_PLACES }, (_, i) => `new-${i}`),
    );
    db.close();
  });

  it('still lets new cards in when those updating would fill it', async () => {
    const { db, store, batches } = database();
    const add = db.prepare(
      `INSERT INTO live_activity_sessions VALUES (?, 'u', 'production', 1, ?, 45, 'RM', ?, 1, 1)`,
    );
    db.exec('BEGIN');
    for (let i = 0; i < 1000; i += 1) add.run(`updating-${i}`, NOW + 1000 + i, 'RM1.00');
    for (let i = 0; i < 3; i += 1) add.run(`new-${i}`, NOW + 9_000_000, null);
    db.exec('COMMIT');
    await runPushWindow({
      store,
      credentials,
      startedAt: NOW,
      now: () => NOW,
      sleep: async () => {},
    });
    const tokens = (batches[0] as SessionRow[]).map((row) => row.push_token);
    expect(tokens).toHaveLength(CRON_BATCH_SIZE);
    expect(tokens.filter((token) => token.startsWith('new-'))).toHaveLength(3);
    // The rest in the order they end, as before.
    expect(tokens[3]).toBe('updating-0');
    db.close();
  });

  it('starts schedules that have raised a card before ahead of new ones', async () => {
    const { db, store, batches } = database();
    const add = db.prepare(
      `INSERT INTO live_activity_schedules
         (push_to_start_token, app_user_id, environment, time_zone, days, hour, minute,
          duration_minutes, hourly_rate, currency_symbol, title_text, rate_text, ends_text,
          total_text, refresh_text, zero_text, alert_title, alert_body, accent_light, accent_dark,
          next_start_at, last_started_at, created_at, updated_at)
       VALUES (?, 'u', 'production', 'UTC', '[1]', 9, 0, 60, 45, 'RM', '', '', '', '', '', '',
               '', '', 0, 0, ?, ?, ?, ?)`,
    );
    db.exec('BEGIN');
    for (let i = 0; i < 450; i += 1) add.run(`known-${i}`, NOW, NOW - 86_400_000, 1, NOW);
    for (let i = 0; i < 600; i += 1) add.run(`new-${i}`, NOW - 60_000, null, i, NOW);
    db.exec('COMMIT');
    await runScheduledStarts({ store, credentials, now: () => NOW });
    const tokens = (batches[0] as ScheduleRow[]).map((row) => row.push_to_start_token);
    expect(tokens).toHaveLength(MAX_STARTS_PER_WINDOW);
    expect(tokens.filter((token) => token.startsWith('new-'))).toEqual(
      Array.from({ length: NEW_SCHEDULE_PLACES }, (_, i) => `new-${i}`),
    );
    db.close();
  });
});

describe('the live-earnings endpoints', () => {
  const paths = [
    '/live-earnings/register',
    '/live-earnings/unregister',
    '/live-earnings/schedule',
    '/live-earnings/schedule/clear',
  ];
  const post = (path: string, env: object) =>
    worker.fetch(
      new Request(`https://live.test${path}`, {
        method: 'POST',
        headers: { 'cf-connecting-ip': '2a01:4f8:c17:1a2b::1' },
        body: JSON.stringify({ appUserId: 'm2t_a' }),
      }),
      env,
    );

  it.each(paths)('%s refuses an address over its limit', async (path) => {
    const limiter = { limit: jest.fn(async () => ({ success: false })) };
    const response = await post(path, { LIVE_EARNINGS_LIMITER: limiter });
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: 'rate_limited' });
    expect(limiter.limit).toHaveBeenCalledWith({ key: '2a01:4f8:c17:1a2b::/64' });
  });

  it('accepts unsigned requests only where local development says so', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const run = jest.fn(async () => ({}));
    const env = {
      MONEY2TIME_D1_LIVE_EARNINGS: { prepare: () => ({ bind: () => ({ run }) }) },
    };
    try {
      expect((await post('/live-earnings/unregister', env)).status).toBe(401);
      expect(run).not.toHaveBeenCalled();
      const local = { ...env, ALLOW_UNSIGNED_REQUESTS: 'true' };
      expect((await post('/live-earnings/unregister', local)).status).toBe(200);
      const signed = { ...local, MONEY2TIME_REQUEST_SIGNING_KEY: 'key' };
      expect((await post('/live-earnings/unregister', signed)).status).toBe(401);
    } finally {
      error.mockRestore();
    }
  });
});
