// Drizzle's Expo driver prepares a statement for every query and never
// finalizes it, and expo-sqlite keeps an unfinalized statement's native memory
// until the connection closes. These run the real Drizzle driver on real
// SQLite and count the statements left open.
import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import type { SQLiteDatabase } from 'expo-sqlite';

import { finalizingConnection } from '~/lib/db/finalizingConnection';

import { openAppDatabase } from '../helpers/appDatabase';

const mockOpenDatabaseSync = jest.fn();
jest.mock('expo-sqlite', () => ({
  addDatabaseChangeListener: jest.fn(),
  openDatabaseSync: () => mockOpenDatabaseSync(),
}));
jest.mock('../../lib/db/migrations', () => ({ runMigrations: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

const items = sqliteTable('test_items', {
  id: text('id').primaryKey(),
  n: integer('n').notNull(),
});

function open() {
  const app = openAppDatabase();
  let prepared = 0;
  let finalized = 0;
  const counting = {
    ...app.db,
    prepareSync: (source: string) => {
      const statement = app.db.prepareSync(source);
      prepared += 1;
      return {
        ...statement,
        finalizeSync: () => {
          finalized += 1;
        },
      };
    },
  } as unknown as SQLiteDatabase;
  app.db.execSync('CREATE TABLE test_items (id TEXT PRIMARY KEY, n INTEGER NOT NULL)');
  return {
    app,
    counting,
    orm: drizzle(finalizingConnection(counting)),
    counts: () => ({ prepared, open: prepared - finalized }),
  };
}

(globalThis as { __DEV__?: boolean }).__DEV__ = false;

it('leaves no statement open after reads and writes', () => {
  const { app, orm, counts } = open();
  expect(orm.insert(items).values({ id: 'a', n: 1 }).run()).toMatchObject({ changes: 1 });
  expect(orm.insert(items).values({ id: 'b', n: 2 }).returning().all()).toEqual([
    { id: 'b', n: 2 },
  ]);
  expect(orm.update(items).set({ n: 5 }).where(eq(items.id, 'b')).run()).toMatchObject({
    changes: 1,
  });
  expect(orm.select().from(items).orderBy(items.id).all()).toEqual([
    { id: 'a', n: 1 },
    { id: 'b', n: 5 },
  ]);
  expect(orm.select().from(items).where(eq(items.id, 'b')).get()).toEqual({ id: 'b', n: 5 });
  expect(orm.select().from(items).where(eq(items.id, 'missing')).get()).toBeUndefined();
  expect(orm.get(sql`SELECT COUNT(*) AS total FROM test_items`)).toEqual({ total: 2 });
  expect(orm.all(sql`SELECT id FROM test_items ORDER BY id`)).toEqual([{ id: 'a' }, { id: 'b' }]);
  expect(counts()).toEqual({ prepared: 8, open: 0 });
  app.close();
});

it('leaves no statement open after a transaction, committed or rolled back', () => {
  const { app, orm, counts } = open();
  orm.transaction((tx) => tx.insert(items).values({ id: 'kept', n: 1 }).run());
  expect(() =>
    orm.transaction((tx) => {
      tx.insert(items).values({ id: 'dropped', n: 1 }).run();
      throw new Error('stop');
    }),
  ).toThrow('stop');
  expect(orm.select({ id: items.id }).from(items).all()).toEqual([{ id: 'kept' }]);
  expect(counts().open).toBe(0);
  app.close();
});

it('runs a prepared query again, finalizing each run', () => {
  const { app, orm, counts } = open();
  const add = orm
    .insert(items)
    .values({ id: sql.placeholder('id'), n: 1 })
    .prepare();
  add.run({ id: 'a' });
  add.run({ id: 'b' });
  expect(orm.select().from(items).all()).toHaveLength(2);
  expect(counts()).toEqual({ prepared: 3, open: 0 });
  app.close();
});

it('finalizes a statement that fails and reports the failure itself', () => {
  let finalized = 0;
  const failing = {
    prepareSync: () => ({
      executeSync: () => {
        throw new Error('disk I/O error');
      },
      // SQLite reports the failed run again when the statement is finalized.
      finalizeSync: () => {
        finalized += 1;
        throw new Error('finalize');
      },
    }),
  } as unknown as SQLiteDatabase;
  const orm = drizzle(finalizingConnection(failing));
  expect(() => orm.insert(items).values({ id: 'a', n: 1 }).run()).toThrow('disk I/O error');
  expect(finalized).toBe(1);
});

it('is what the app reads through', () => {
  const { app, counting, counts } = open();
  mockOpenDatabaseSync.mockReturnValue(counting);
  const { getDb } = jest.requireActual<typeof import('../../lib/db/client')>('../../lib/db/client');
  getDb().insert(items).values({ id: 'a', n: 1 }).run();
  expect(getDb().select().from(items).all()).toEqual([{ id: 'a', n: 1 }]);
  expect(counts()).toEqual({ prepared: 2, open: 0 });
  app.close();
});
