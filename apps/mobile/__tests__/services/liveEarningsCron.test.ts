import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import {
  APNS_TIMEOUT_MS,
  invalidateProviderToken,
} from '../../../cloudflare/workers/live-earnings/src/apns';
import {
  CRON_BATCH_SIZE,
  MAX_PUSHES_PER_WINDOW,
  runPushWindow,
  type SessionStore,
  TICKS_PER_WINDOW,
  WINDOW_DEADLINE_MS,
} from '../../../cloudflare/workers/live-earnings/src/sessions';

/**
 * The push window: which sessions get pushed, at what priority, which get
 * ended, which rows get dropped.
 *
 * The priority split is the load-bearing case. Apple meters `apns-priority: 10`
 * against a budget it does not publish, and a developer sending ~8 metered
 * pushes a minute had their Live Activity stop updating for up to 24 hours. So
 * exactly one push per window may be metered, however many ticks it sends.
 *
 * D1 is faked at the statement level - the Worker only ever uses
 * prepare().bind().all()/run() - and the clock and sleep are injected, so a
 * whole 60-second window runs instantly and deterministically.
 */

interface Row {
  push_token: string;
  app_user_id: string;
  environment: 'sandbox' | 'production';
  started_at: number;
  ends_at: number;
  hourly_rate: number;
  currency_symbol: string;
  last_pushed_text: string | null;
  updated_at: number;
}

const NOW = 1_700_003_600_000; // one hour into the sessions below
const START = 1_700_000_000_000;
const END = START + 8 * 60 * 60 * 1000;

function row(over: Partial<Row> = {}): Row {
  return {
    push_token: 'a1b2c3d4e5f60718',
    app_user_id: 'user-1',
    environment: 'production',
    started_at: START,
    ends_at: END,
    hourly_rate: 45,
    currency_symbol: 'RM',
    last_pushed_text: null,
    updated_at: START,
    ...over,
  };
}

/** A real P-256 key, so the window exercises the real ES256 signer. */
let privateKeyPem = '';
const credentials = () => ({
  keyId: 'ABCDE12345',
  teamId: 'TEAM123456',
  privateKeyPem,
  bundleId: 'com.nelsongan.money2time',
});

function fakeStore(rows: Row[]) {
  const statements: { sql: string; args: unknown[] }[] = [];
  /** How many round trips the cron made: each call, or each batch as one. */
  const roundTrips = { count: 0 };
  const store: SessionStore = {
    async batch(bound) {
      roundTrips.count += 1;
      for (const statement of bound) await statement.run();
      roundTrips.count -= bound.length;
      return [];
    },
    prepare(sql: string) {
      return {
        bind(...args: unknown[]) {
          return {
            async all<T>() {
              roundTrips.count += 1;
              statements.push({ sql, args });
              return { results: rows as unknown as T[] };
            },
            async run() {
              roundTrips.count += 1;
              statements.push({ sql, args });
              return {};
            },
          };
        },
      };
    },
  };
  return { statements, store, roundTrips };
}

function stubApns(status = 200, reason?: string) {
  const sent: {
    token: string;
    priority: string;
    authorization: string;
    body: Record<string, unknown>;
  }[] = [];
  global.fetch = jest.fn(async (url: unknown, init?: unknown) => {
    const request = init as RequestInit;
    const aps = (JSON.parse(String(request.body)) as { aps: Record<string, unknown> }).aps;
    sent.push({
      token: String(url).split('/3/device/')[1],
      priority: String((request.headers as Record<string, string>)['apns-priority']),
      authorization: String((request.headers as Record<string, string>).authorization),
      body: aps,
    });
    return new Response(reason ? JSON.stringify({ reason }) : '', { status });
  }) as unknown as typeof fetch;
  return sent;
}

/**
 * Runs a whole window on a virtual clock: `sleep` advances time, never waits.
 * `dragMs` adds elapsed time per tick, to simulate a slow APNs round trip.
 */
function runWindow(store: SessionStore, creds: ReturnType<typeof credentials> | null, dragMs = 0) {
  let clock = NOW;
  return runPushWindow({
    store,
    credentials: creds,
    startedAt: NOW,
    now: () => {
      clock += dragMs;
      return clock;
    },
    sleep: async (ms: number) => {
      clock += ms;
    },
  });
}

describe('live-earnings push window', () => {
  beforeAll(async () => {
    const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
      'sign',
      'verify',
    ])) as CryptoKeyPair;
    const body = Buffer.from(await crypto.subtle.exportKey('pkcs8', pair.privateKey)).toString(
      'base64',
    );
    privateKeyPem = `-----BEGIN PRIVATE KEY-----\n${
      body.match(/.{1,64}/g)?.join('\n') ?? body
    }\n-----END PRIVATE KEY-----\n`;
  });

  beforeEach(() => jest.restoreAllMocks());

  it('meters exactly one push per window, whatever the tick count', async () => {
    const { store } = fakeStore([row()]);
    const sent = stubApns();
    await runWindow(store, credentials());

    expect(sent).toHaveLength(TICKS_PER_WINDOW);
    // Six metered pushes a minute is what revokes the budget for a day.
    expect(sent.filter((s) => s.priority === '10')).toHaveLength(1);
    expect(sent[0].priority).toBe('10');
    expect(sent.slice(1).every((s) => s.priority === '5')).toBe(true);
  });

  it('carries the figure forward across the window', async () => {
    const { store } = fakeStore([row()]);
    const sent = stubApns();
    await runWindow(store, credentials());

    // RM45/hr is RM0.125 per ten seconds, so every tick is a new figure.
    const amounts = sent.map((s) => (s.body['content-state'] as { earnedText: string }).earnedText);
    expect(amounts[0]).toBe('RM45.00');
    expect(amounts.at(-1)).toBe('RM45.63');
    expect(new Set(amounts).size).toBe(TICKS_PER_WINDOW);
  });

  it('does nothing at all when APNs is not configured', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { store, statements } = fakeStore([row()]);
    const sent = stubApns();
    await runWindow(store, null);

    expect(sent).toHaveLength(0);
    // Must not prune either: the sessions are running, just not pushable yet.
    expect(statements).toHaveLength(0);
    expect(warn).toHaveBeenCalled();
  });

  it('sends nothing while the figure is too small to move', async () => {
    // At RM0.10/hr the second decimal does not change within a minute.
    const { store } = fakeStore([row({ hourly_rate: 0.1, last_pushed_text: 'RM0.10' })]);
    const sent = stubApns();
    await runWindow(store, credentials());
    expect(sent).toHaveLength(0);
  });

  it('ends a session that has run out, once, and stops pushing it', async () => {
    const endsAt = NOW - 1000;
    const { store } = fakeStore([
      row({ ends_at: endsAt, last_pushed_text: 'RM45.00', started_at: endsAt - 3_600_000 }),
    ]);
    const sent = stubApns();
    await runWindow(store, credentials());

    expect(sent).toHaveLength(1);
    expect(sent[0].body.event).toBe('end');
  });

  it('drops a dead token and stops pushing it for the rest of the window', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { store, statements } = fakeStore([row()]);
    const sent = stubApns(410, 'Unregistered');
    await runWindow(store, credentials());

    // One attempt, then the row is out for the remaining ticks.
    expect(sent).toHaveLength(1);
    expect(warn).toHaveBeenCalled();
    const del = statements.find((s) => s.sql.includes('DELETE FROM live_activity_sessions'));
    expect(String(del?.args[1])).toContain('a1b2c3d4e5f60718');
  });

  it('keeps a row after a transient failure so the next window retries', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { store, statements } = fakeStore([row()]);
    stubApns(429, 'TooManyRequests');
    await runWindow(store, credentials());

    const del = statements.find((s) => s.sql.includes('DELETE FROM live_activity_sessions'));
    expect(String(del?.args[1])).toBe('[]');
    expect(warn).toHaveBeenCalled();
  });

  it('loses one push, not the window, when the connection to Apple drops', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { store, statements } = fakeStore([
      row({ push_token: 'aaaa' }),
      row({ push_token: 'bbbb' }),
    ]);
    const sent = stubApns();
    const answer = global.fetch;
    let dropped = false;
    global.fetch = jest.fn(async (...args: Parameters<typeof fetch>) => {
      if (!dropped && String(args[0]).endsWith('aaaa')) {
        dropped = true;
        throw new TypeError('Network connection lost.');
      }
      return answer(...args);
    }) as unknown as typeof fetch;
    await runWindow(store, credentials());

    // The other card gets every push, and this one is back on the next tick.
    expect(sent.filter((s) => s.token === 'bbbb')).toHaveLength(TICKS_PER_WINDOW);
    expect(sent.filter((s) => s.token === 'aaaa')).toHaveLength(TICKS_PER_WINDOW - 1);
    // The window still records what it sent, and drops nobody.
    expect(statements.filter((s) => s.sql.startsWith('UPDATE'))).toHaveLength(2);
    const del = statements.find((s) => s.sql.includes('DELETE FROM live_activity_sessions'));
    expect(String(del?.args[1])).toBe('[]');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Network connection lost.'));
  });

  it('gives up on a connection that hangs instead of holding every card', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const timeout = AbortSignal.timeout.bind(AbortSignal);
    const limits = jest.spyOn(AbortSignal, 'timeout').mockImplementation(() => timeout(5));
    const { store } = fakeStore([row({ push_token: 'aaaa' }), row({ push_token: 'bbbb' })]);
    const sent = stubApns();
    const answer = global.fetch;
    global.fetch = jest.fn((...args: Parameters<typeof fetch>) => {
      if (!String(args[0]).endsWith('aaaa')) return answer(...args);
      // Never answers: only the caller's own time limit ends it.
      return new Promise<Response>((_, reject) => {
        const signal = args[1]?.signal;
        signal?.addEventListener('abort', () => reject(signal.reason));
      });
    }) as unknown as typeof fetch;
    await runWindow(store, credentials());

    expect(sent.filter((s) => s.token === 'bbbb')).toHaveLength(TICKS_PER_WINDOW);
    expect(limits).toHaveBeenCalledWith(APNS_TIMEOUT_MS);
    expect(warn).toHaveBeenCalled();
  }, 2_000);

  it('writes to D1 once per session, not once per tick', async () => {
    const { store, statements } = fakeStore([row()]);
    stubApns();
    await runWindow(store, credentials());

    const updates = statements.filter((s) => s.sql.includes('SET last_pushed_text'));
    expect(updates).toHaveLength(1);
    expect(updates[0].args[0]).toBe('RM45.63');
    // and the rows are read once for the whole window
    expect(statements.filter((s) => s.sql.includes('SELECT push_token'))).toHaveLength(1);
  });

  it("makes the window's writes in one D1 round trip", async () => {
    const { store, statements, roundTrips } = fakeStore([
      row(),
      row({ push_token: 'b'.repeat(64) }),
      row({ push_token: 'c'.repeat(64) }),
    ]);
    stubApns();
    await runWindow(store, credentials());

    expect(statements.filter((s) => s.sql.includes('SET last_pushed_text'))).toHaveLength(3);
    expect(statements.filter((s) => s.sql.includes('DELETE'))).toHaveLength(1);
    // The rows read, then one batch of three updates and the prune.
    expect(roundTrips.count).toBe(2);
  });

  /** D1 refusing the read of the running sessions `failures` times, then answering. */
  function overloadedStore(rows: Row[], failures: number, onRead: () => void = () => {}) {
    const { store, statements } = fakeStore(rows);
    let reads = 0;
    const overloaded: SessionStore = {
      ...store,
      prepare(sql: string) {
        const prepared = store.prepare(sql);
        return {
          bind(...args: unknown[]) {
            const bound = prepared.bind(...args);
            return {
              ...bound,
              async all<T>() {
                reads += 1;
                onRead();
                if (reads <= failures) throw new Error('D1_ERROR: D1 DB is overloaded.');
                return bound.all<T>();
              },
            };
          },
        };
      },
    };
    return { store: overloaded, statements, reads: () => reads };
  }

  it('reads the sessions again when D1 is overloaded, and loses one tick', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const sent = stubApns();
    const { store, reads } = overloadedStore([row({ hourly_rate: 3600 })], 1);

    await runWindow(store, credentials());

    expect(reads()).toBe(2);
    expect(sent).toHaveLength(TICKS_PER_WINDOW - 1);
    expect(sent.filter((push) => push.priority === '10')).toHaveLength(1);
    warn.mockRestore();
  });

  it('fails, before the next window starts, when D1 stays overloaded', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const sent = stubApns();
    const { store, reads } = overloadedStore([row()], Infinity);

    await expect(runWindow(store, credentials())).rejects.toThrow('overloaded');

    expect(reads()).toBe(TICKS_PER_WINDOW);
    expect(sent).toHaveLength(0);
    warn.mockRestore();
  });

  it('sends nothing when a slow D1 answers after the next window has started', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const sent = stubApns();
    let clock = NOW;
    // Refused after 30 s in D1's queue, then answered after 25 s: t+65s.
    const { store, reads } = overloadedStore([row()], 1, () => {
      clock += reads() === 1 ? 30_000 : 25_000;
    });

    await runPushWindow({
      store,
      credentials: credentials(),
      startedAt: NOW,
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
      },
    });

    expect(reads()).toBe(2);
    expect(sent).toHaveLength(0);
    warn.mockRestore();
  });

  it('counts the time spent before the window against its minute', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const sent = stubApns();
    let clock = NOW + 12_000; // the start pass took 12 s
    const { store, reads } = overloadedStore([row()], Infinity);

    await expect(
      runPushWindow({
        store,
        credentials: credentials(),
        startedAt: NOW,
        now: () => clock,
        sleep: async (ms) => {
          clock += ms;
        },
      }),
    ).rejects.toThrow('overloaded');

    expect(clock - NOW).toBeLessThanOrEqual(WINDOW_DEADLINE_MS);
    expect(reads()).toBe(5);
    expect(sent).toHaveLength(0);
    warn.mockRestore();
  });

  /** D1 dropping the window's closing batch `failures` times, then taking it. */
  function droppingStore(rows: Row[], failures: number) {
    const { store, statements } = fakeStore(rows);
    let batches = 0;
    const dropping: SessionStore = {
      ...store,
      async batch(bound) {
        batches += 1;
        if (batches <= failures) throw new Error('D1_ERROR: Network connection lost.');
        return store.batch(bound);
      },
    };
    return { store: dropping, statements, batches: () => batches };
  }

  it("makes the window's writes again when D1 drops them", async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const sent = stubApns();
    const { store, statements, batches } = droppingStore([row()], 1);

    await runWindow(store, credentials());

    expect(batches()).toBe(2);
    const updates = statements.filter((s) => s.sql.includes('SET last_pushed_text'));
    expect(updates.map((s) => s.args[0])).toEqual(['RM45.63']);
    expect(statements.filter((s) => s.sql.includes('DELETE'))).toHaveLength(1);
    // Only the write is made again, never the pushes.
    expect(sent).toHaveLength(TICKS_PER_WINDOW);
    warn.mockRestore();
  });

  it('fails when D1 keeps dropping the writes', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    stubApns();
    const { store, batches } = droppingStore([row()], Infinity);

    await expect(runWindow(store, credentials())).rejects.toThrow('Network connection lost');

    expect(batches()).toBe(3);
    warn.mockRestore();
  });

  /**
   * A window over a real database. Its first closing batch is kept, or dropped
   * before or after it lands. `during` runs in the first pause after `from`
   * batches: 0 is inside the window, 1 is before the batch is made again.
   */
  async function runOnDatabase(
    first: 'kept' | 'landed' | 'lost',
    during: (db: DatabaseSync) => void = () => {},
    from = 1,
  ) {
    const db = new DatabaseSync(':memory:');
    db.exec(
      readFileSync(join(__dirname, '../../../cloudflare/d1/live-earnings/schema.sql'), 'utf8'),
    );
    register(db, START);
    const retryPauses: number[] = [];
    let done = false;
    let batches = 0;
    let clock = NOW;
    const store: SessionStore = {
      prepare: (sql) => ({
        bind: (...args) => ({
          all: async <T>() => ({
            results: db.prepare(sql).all(...(args as SQLInputValue[])) as T[],
          }),
          run: async () => db.prepare(sql).run(...(args as SQLInputValue[])),
        }),
      }),
      async batch(bound) {
        batches += 1;
        if (batches > 1 || first !== 'lost') for (const statement of bound) await statement.run();
        if (batches === 1 && first !== 'kept')
          throw new Error('D1_ERROR: Network connection lost.');
      },
    };
    await runPushWindow({
      store,
      credentials: credentials(),
      startedAt: NOW,
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
        if (batches > 0) retryPauses.push(ms);
        if (batches !== from || done) return;
        done = true;
        during(db);
      },
    });
    expect(retryPauses).toEqual(first === 'kept' ? [] : [1_000]);
    return db.prepare('SELECT hourly_rate, last_pushed_text FROM live_activity_sessions').all();
  }

  /** What `/register` writes, stamped `at` however late it lands. */
  function register(db: DatabaseSync, at: number, hourlyRate = 45) {
    const { push_token, app_user_id, environment, started_at, ends_at } = row();
    db.prepare(
      `INSERT INTO live_activity_sessions VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'RM', NULL, ?7, ?7)
         ON CONFLICT(push_token) DO UPDATE SET
           hourly_rate = excluded.hourly_rate, updated_at = excluded.updated_at`,
    ).run(push_token, app_user_id, environment, started_at, ends_at, hourlyRate, at);
  }

  it('saves over a card the app registered again during the window', async () => {
    stubApns();
    const again = (db: DatabaseSync) => register(db, NOW + 1);
    expect(await runOnDatabase('kept', again, 0)).toEqual([
      { hourly_rate: 45, last_pushed_text: 'RM45.63' },
    ]);
    stubApns(400, 'BadDeviceToken');
    expect(await runOnDatabase('kept', again, 0)).toEqual([]);
  });

  describe.each(['landed', 'lost'] as const)('when the first batch is dropped: %s', (first) => {
    let warn: jest.SpyInstance;
    beforeEach(() => {
      warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    });
    afterEach(() => warn.mockRestore());

    it('saves the figure, or forgets a dead card', async () => {
      stubApns();
      expect(await runOnDatabase(first)).toEqual([
        { hourly_rate: 45, last_pushed_text: 'RM45.63' },
      ]);
      stubApns(400, 'BadDeviceToken');
      expect(await runOnDatabase(first)).toEqual([]);
    });

    it('keeps a card registered again, though stamped before the batch', async () => {
      stubApns(400, 'BadDeviceToken');
      const rows = await runOnDatabase(first, (db) => register(db, NOW + 1, 60));

      expect(rows).toEqual([{ hourly_rate: 60, last_pushed_text: null }]);
    });

    it('keeps what a newer window saved, though it closed earlier', async () => {
      stubApns();
      const rows = await runOnDatabase(first, (db) => {
        db.prepare(
          "UPDATE live_activity_sessions SET last_pushed_text = 'newer', updated_at = ?",
        ).run(NOW + 1);
      });

      expect(rows).toEqual([{ hourly_rate: 45, last_pushed_text: 'newer' }]);
    });
  });

  // --- cost and blast radius ------------------------------------------------
  //
  // A Worker invocation is capped on external subrequests (10,000 paid, 50
  // free) and exceeding it throws part-way through, leaving an arbitrary subset
  // of users pushed. So the window scales its work to the budget instead.

  it('drops the tick rate rather than the subrequest budget under load', async () => {
    // Enough sessions that six ticks each would blow the budget.
    const many = Array.from({ length: 300 }, (_, i) =>
      row({ push_token: `token${String(i).padStart(12, '0')}` }),
    );
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { store } = fakeStore(many);
    const sent = stubApns();
    await runWindow(store, credentials());

    expect(sent.length).toBeLessThanOrEqual(MAX_PUSHES_PER_WINDOW);
    // Every session still gets its guaranteed metered push...
    expect(sent.filter((s) => s.priority === '10')).toHaveLength(300);
    // ...and the degradation is announced, not silent.
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('dropping to'));
  });

  it('shouts when sessions are being dropped entirely', async () => {
    const full = Array.from({ length: CRON_BATCH_SIZE }, (_, i) =>
      row({ push_token: `token${String(i).padStart(12, '0')}` }),
    );
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { store } = fakeStore(full);
    stubApns();
    await runWindow(store, credentials());

    expect(error).toHaveBeenCalledWith(expect.stringContaining('not being pushed'));
  });

  it('gives up its remaining ticks rather than overlap the next window', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { store } = fakeStore([row()]);
    const sent = stubApns();
    // Each clock read costs 6s, so the window blows its deadline early.
    await runWindow(store, credentials(), 6_000);

    expect(sent.length).toBeLessThan(TICKS_PER_WINDOW);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('ran long'));
    // The deadline must leave headroom before the next cron fires.
    expect(WINDOW_DEADLINE_MS).toBeLessThan(60_000);
  });

  it('does not write to D1 every idle minute', async () => {
    const { store, statements } = fakeStore([]);
    stubApns();
    await runWindow(store, credentials());
    // NOW is not a sweep minute: the read happens, the delete does not.
    expect(statements.filter((s) => s.sql.includes('DELETE'))).toHaveLength(0);
  });

  it('still sweeps expired rows on a sweep minute', async () => {
    const { store, statements } = fakeStore([]);
    stubApns();
    let clock = 1_700_003_400_000; // a minute divisible by 10
    await runPushWindow({
      store,
      credentials: credentials(),
      startedAt: clock,
      now: () => clock,
      sleep: async (ms: number) => {
        clock += ms;
      },
    });
    expect(statements.filter((s) => s.sql.includes('DELETE'))).toHaveLength(1);
  });

  it('retries a finished session whose end push failed, rather than stranding it', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const endsAt = NOW - 1000;
    const { store, statements } = fakeStore([
      row({ ends_at: endsAt, started_at: endsAt - 3_600_000 }),
    ]);
    stubApns(503, 'ServiceUnavailable');
    await runWindow(store, credentials());

    // Not dropped: the card would otherwise sit on its second-to-last figure.
    const del = statements.find((s) => s.sql.includes('DELETE FROM live_activity_sessions'));
    expect(String(del?.args[1])).toBe('[]');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('end push failed'));
  });

  it('addresses each row through its own APNs environment', async () => {
    const { store } = fakeStore([
      row({ push_token: 'aaaa1111bbbb2222', environment: 'production' }),
      row({ push_token: 'cccc3333dddd4444', environment: 'sandbox' }),
    ]);
    const sent = stubApns();
    await runWindow(store, credentials());
    expect(new Set(sent.map((s) => s.token))).toEqual(
      new Set(['aaaa1111bbbb2222', 'cccc3333dddd4444']),
    );
    // and each still gets exactly one metered push
    expect(sent.filter((s) => s.priority === '10')).toHaveLength(2);
  });

  // Apple refuses a provider token that replaces one it saw minutes ago
  // (TooManyProviderTokenUpdates), and every signature is different, so a cold
  // isolate that signs once per session gets most of its first tick refused.
  it('signs one provider token for every session of a cold window', async () => {
    invalidateProviderToken();
    const { store } = fakeStore(
      ['aaaa1111', 'bbbb2222', 'cccc3333', 'dddd4444'].map((push_token) => row({ push_token })),
    );
    const sent = stubApns();
    await runWindow(store, credentials());
    expect(sent).toHaveLength(4 * TICKS_PER_WINDOW);
    expect(new Set(sent.map((s) => s.authorization)).size).toBe(1);
  });

  it('signs one replacement for every session after Apple refuses the token', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    invalidateProviderToken();
    const { store } = fakeStore(
      ['aaaa1111', 'bbbb2222', 'cccc3333', 'dddd4444'].map((push_token) => row({ push_token })),
    );
    const sent = stubApns(403, 'ExpiredProviderToken');
    await runWindow(store, credentials());
    // Every tick is refused here, so each one signs again: once, not per session.
    expect(sent).toHaveLength(4 * TICKS_PER_WINDOW);
    expect(new Set(sent.map((s) => s.authorization)).size).toBe(TICKS_PER_WINDOW);
  });
});
