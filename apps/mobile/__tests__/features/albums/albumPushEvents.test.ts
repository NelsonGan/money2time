import { DatabaseSync } from 'node:sqlite';

import type { SQLiteDatabase } from 'expo-sqlite';

import {
  albumNewsFor,
  MAX_NAMED,
  resetAlbumPushEventsForTests,
  RETRY_GAP_MS,
} from '~/features/albums/services/albumPushEvents';
import { listAlbumShares } from '~/features/cloudSync/services/sharedLedgerStore';
import { getSQLite } from '~/lib/db/client';
import { migration093AlbumActivity } from '~/lib/db/migrations/093_album_activity';

const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStore.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStore.set(key, value);
    }),
  },
}));
jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn() }));
jest.mock('~/features/cloudSync/services/sharedLedgerStore', () => ({
  listAlbumShares: jest.fn(),
}));

// After a group's change goes up, its phone names the user's own new bills
// and payments in the notify, so the Worker can push them: each until the
// Worker has seen it, and only while it is news.

const NOW = Date.parse('2026-12-12T10:00:00.000Z');
const iso = (msAgo: number) => new Date(NOW - msAgo).toISOString();
const HOUR = 60 * 60 * 1000;

let app: DatabaseSync;

function insert(id: string, fields: Record<string, unknown> = {}) {
  const row = {
    id,
    ledger_id: 'album-1',
    kind: 'bill_added',
    actor_member_id: 'm-ann',
    actor_user_id: 'user-ann',
    expense_id: 'bill-1',
    data_json: '{}',
    sort_order: 0,
    created_at: iso(60_000),
    updated_at: iso(60_000),
    deleted_at: null,
    ...fields,
  };
  const names = Object.keys(row);
  app
    .prepare(
      `INSERT INTO album_activity (${names.join(', ')}) VALUES (${names.map(() => '?').join(', ')})`,
    )
    .run(...(Object.values(row) as (string | number | null)[]));
}

beforeEach(() => {
  mockStore.clear();
  resetAlbumPushEventsForTests();
  app = new DatabaseSync(':memory:');
  const db = {
    execSync: (sql: string) => app.exec(sql),
    getAllSync: (sql: string, args: (string | number | null)[] = []) =>
      app.prepare(sql).all(...args),
  } as unknown as SQLiteDatabase;
  migration093AlbumActivity.up(db);
  (getSQLite as jest.Mock).mockReturnValue(db);
  (listAlbumShares as jest.Mock).mockReturnValue([
    { ledgerId: 'album-1', shareId: 'share-1', kind: 'album', userId: 'user-ann' },
    { ledgerId: 'album-2', shareId: 'share-2', kind: 'album', userId: null },
  ]);
});

it("names the user's own new bills and payments, oldest first", async () => {
  insert('a-1', { created_at: iso(5 * 60_000) });
  insert('a-2', { kind: 'payment_recorded', expense_id: null });
  insert('a-3', { kind: 'bill_edited' });
  insert('a-4', { actor_user_id: 'user-ben' });
  insert('a-5', { ledger_id: 'album-9' });
  insert('a-6', { deleted_at: iso(0) });
  const news = await albumNewsFor('share-1', NOW);
  expect(news?.ids).toEqual(['a-1', 'a-2']);
});

it('names nothing for a ledger, a share with no account yet, or nothing new', async () => {
  insert('a-1');
  expect(await albumNewsFor('share-ledger', NOW)).toBeNull();
  expect(await albumNewsFor('share-2', NOW)).toBeNull();
  const news = await albumNewsFor('share-1', NOW);
  await news!.done([]);
  expect(await albumNewsFor('share-1', NOW)).toBeNull();
});

it('names an entry again until the Worker has seen it', async () => {
  insert('a-1');
  insert('a-2', { created_at: iso(30_000) });
  const first = await albumNewsFor('share-1', NOW);
  await first!.done(['a-2']);
  expect((await albumNewsFor('share-1', NOW))?.ids).toEqual(['a-2']);
  // What it saw survives a restart of the app.
  resetAlbumPushEventsForTests();
  expect((await albumNewsFor('share-1', NOW))?.ids).toEqual(['a-2']);
});

it('stops naming entries once they are old news', async () => {
  // A phone that names entries for the first time: those made just before
  // count (the change that brought the notify), not older ones.
  insert('old', { created_at: iso(3 * HOUR) });
  insert('recent', { created_at: iso(10 * 60_000) });
  expect((await albumNewsFor('share-1', NOW))?.ids).toEqual(['recent']);
  // Two days on, an entry never seen is no longer named.
  expect(await albumNewsFor('share-1', NOW + 48 * HOUR)).toBeNull();
});

it('names at most what one notify takes, the newest', async () => {
  for (let i = 0; i < MAX_NAMED + 5; i += 1) {
    insert(`e-${String(i).padStart(3, '0')}`, { created_at: iso(60_000 - i) });
  }
  const ids = (await albumNewsFor('share-1', NOW))!.ids;
  expect(ids).toHaveLength(MAX_NAMED);
  expect(ids[0]).toBe('e-005');
  expect(ids[ids.length - 1]).toBe(`e-0${MAX_NAMED + 4}`);
});

it('starts again for another account on the phone', async () => {
  insert('a-1');
  await (await albumNewsFor('share-1', NOW))!.done([]);
  (listAlbumShares as jest.Mock).mockReturnValue([
    { ledgerId: 'album-1', shareId: 'share-1', kind: 'album', userId: 'user-ben' },
  ]);
  insert('b-1', { actor_user_id: 'user-ben' });
  expect((await albumNewsFor('share-1', NOW))?.ids).toEqual(['b-1']);
});

it('names what a failed notify left after a sync that sent nothing, at most once a minute', async () => {
  insert('a-1');
  // The notify after the push failed: nothing was seen.
  expect((await albumNewsFor('share-1', NOW))?.ids).toEqual(['a-1']);
  const again = await albumNewsFor('share-1', NOW + 1000, true);
  expect(again?.ids).toEqual(['a-1']);
  // The next sync a few seconds on does not ask again.
  expect(await albumNewsFor('share-1', NOW + 5000, true)).toBeNull();
  const later = await albumNewsFor('share-1', NOW + 1000 + RETRY_GAP_MS, true);
  expect(later?.ids).toEqual(['a-1']);
  await later!.done([]);
  expect(await albumNewsFor('share-1', NOW + 1000 + 3 * RETRY_GAP_MS, true)).toBeNull();
});
