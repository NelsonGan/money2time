import { getDb, getSQLite } from '~/lib/db/client';
import migration094 from '~/lib/db/migrations/094_album_lines';
import migration108 from '~/lib/db/migrations/108_clear_orphan_album_categories';
import { albumsRepository } from '~/lib/repositories/albumsRepository';

import { openAppDatabase } from '../helpers/appDatabase';

// An entry is in one album at most, on real SQLite: migration 094 drops an
// older version's second links the same way on every phone, and putting an
// entry in an album moves it there.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

const NOW = '2026-11-12T00:00:00.000Z';
let app: ReturnType<typeof openAppDatabase>;

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  for (const id of ['bali', 'tokyo', 'gone', 'shared']) {
    app.connection.exec(`
      INSERT INTO albums (id, ledger_id, name, sort_order, created_at, updated_at, deleted_at)
        VALUES ('${id}', 'default', '${id}', 0, '${NOW}', '${NOW}', ${id === 'gone' ? `'${NOW}'` : 'NULL'});
    `);
  }
  for (const [id, group] of [
    ['t1', null],
    ['t2', null],
    ['t3', 'shared'],
    ['t4', null],
  ] as const) {
    app.connection.exec(`
      INSERT INTO transactions (id, ledger_id, type, amount, currency, date, created_at, updated_at, album_group_id)
        VALUES ('${id}', 'default', 'expense', 10, 'MYR', '${NOW}', '${NOW}', '${NOW}', ${group ? `'${group}'` : 'NULL'});
    `);
  }
});

afterEach(() => app.close());

const link = (
  id: string,
  albumId: string,
  transactionId: string,
  deletedAt: string | null = null,
) =>
  app.connection.exec(`
    INSERT INTO album_transactions (id, album_id, transaction_id, sort_order, created_at, updated_at, deleted_at)
      VALUES ('${id}', '${albumId}', '${transactionId}', 0, '${NOW}', '${NOW}', ${deletedAt ? `'${deletedAt}'` : 'NULL'});
  `);

const liveLinks = () =>
  app.connection
    .prepare(
      `SELECT id, album_id AS albumId, transaction_id AS transactionId FROM album_transactions
       WHERE deleted_at IS NULL ORDER BY transaction_id, id`,
    )
    .all();

describe('migration 094', () => {
  it('keeps one link per entry: its shared album’s, else the lowest id; then holds it', () => {
    // As an older version left the table.
    app.connection.exec('DROP INDEX idx_album_transactions_one_album');
    link('b', 'bali', 't1');
    link('a', 'tokyo', 't1');
    link('c', 'bali', 't2');
    link('z', 'shared', 't3');
    link('d', 'bali', 't3');
    // A link to a deleted album is not an album the entry is in.
    link('e', 'gone', 't4');
    link('f', 'bali', 't4', NOW);
    migration094.up(app.db);
    expect(liveLinks()).toEqual([
      { id: 'a', albumId: 'tokyo', transactionId: 't1' },
      { id: 'c', albumId: 'bali', transactionId: 't2' },
      { id: 'z', albumId: 'shared', transactionId: 't3' },
    ]);
    expect(() => link('g', 'bali', 't1')).toThrow(/UNIQUE/);
    // A deleted link does not count.
    link('h', 'bali', 't4', NOW);
    // Replayed, it changes nothing.
    migration094.up(app.db);
    expect(liveLinks()).toHaveLength(3);
  });

  it('adds the album category, archive and share-ended columns', () => {
    const columns = (table: string) =>
      (app.connection.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map(
        (column) => column.name,
      );
    expect(columns('album_expenses')).toContain('category_key');
    expect(columns('transactions')).toContain('album_category');
    expect(columns('albums')).toEqual(expect.arrayContaining(['archived_at', 'share_ended_at']));
  });
});

describe('putting entries in an album', () => {
  it('moves an entry from another album on its own link row, and keeps a shared bill where it is', () => {
    link('l1', 'tokyo', 't1');
    link('l3', 'shared', 't3');
    albumsRepository.addTransactions('bali', ['t1', 't2', 't3', 't2']);
    expect(liveLinks()).toEqual([
      // The same row, now in Bali: one row to sync, as any edit.
      { id: 'l1', albumId: 'bali', transactionId: 't1' },
      expect.objectContaining({ albumId: 'bali', transactionId: 't2' }),
      { id: 'l3', albumId: 'shared', transactionId: 't3' },
    ]);
    expect(albumsRepository.getAllTransactionIdsByAlbum()).toEqual(
      new Map([
        ['bali', ['t1', 't2']],
        ['shared', ['t3']],
      ]),
    );
    // Again: nothing changes.
    albumsRepository.addTransactions('bali', ['t1']);
    expect(liveLinks()).toHaveLength(3);
  });

  it('frees the entries of a deleted album', () => {
    albumsRepository.addTransactions('bali', ['t1', 't2']);
    albumsRepository.softDelete('bali');
    expect(liveLinks()).toEqual([]);
    albumsRepository.addTransactions('tokyo', ['t1']);
    expect(liveLinks()).toEqual([
      expect.objectContaining({ albumId: 'tokyo', transactionId: 't1' }),
    ]);
  });

  it('allows an orphaned entry with stale album_category into an album, while still protecting linked group payment entries', () => {
    // t1: orphaned personal entry with stale album_category (not in any album).
    app.connection.exec(`UPDATE transactions SET album_category = 'food' WHERE id = 't1'`);
    // t2: projected part-payment entry (album_group_id NULL, album_category set, linked to shared).
    app.connection.exec(`UPDATE transactions SET album_category = 'food' WHERE id = 't2'`);
    link('l2', 'shared', 't2');

    albumsRepository.addTransactions('shared', ['t1']);
    albumsRepository.addTransactions('bali', ['t2']);

    expect(liveLinks()).toEqual([
      expect.objectContaining({ albumId: 'shared', transactionId: 't1' }),
      { id: 'l2', albumId: 'shared', transactionId: 't2' },
    ]);
  });
});

describe('migration 108', () => {
  it('clears stale album_category on orphaned entries without touching live group bills, group payments, or frozen album bills', () => {
    // t1: orphaned personal entry (no album_group_id, no live album link) -> cleared.
    app.connection.exec(
      `UPDATE transactions SET album_category = 'food', album_category_name = 'Food', album_category_icon = '🍽️' WHERE id = 't1'`,
    );
    // t2: part-payment entry linked to shared album -> kept.
    app.connection.exec(
      `UPDATE transactions SET album_category = 'food', album_category_name = 'Food', album_category_icon = '🍽️' WHERE id = 't2'`,
    );
    link('l2', 'shared', 't2');
    // t3: live group bill (album_group_id = 'shared') -> kept.
    app.connection.exec(`UPDATE transactions SET album_category = 'transport' WHERE id = 't3'`);
    link('l3', 'shared', 't3');
    // t4: frozen album bill (share_ended_at set, album_group_id NULL, live link) -> kept.
    app.connection.exec(`UPDATE albums SET share_ended_at = '${NOW}' WHERE id = 'bali'`);
    app.connection.exec(`UPDATE transactions SET album_category = 'bills' WHERE id = 't4'`);
    link('l4', 'bali', 't4');

    migration108.up(app.db);

    const cats = app.connection
      .prepare(
        `SELECT id, album_category AS albumCategory, album_category_name AS albumCategoryName, album_category_icon AS albumCategoryIcon
         FROM transactions ORDER BY id`,
      )
      .all();
    expect(cats).toEqual([
      { id: 't1', albumCategory: null, albumCategoryName: null, albumCategoryIcon: null },
      { id: 't2', albumCategory: 'food', albumCategoryName: 'Food', albumCategoryIcon: '🍽️' },
      { id: 't3', albumCategory: 'transport', albumCategoryName: null, albumCategoryIcon: null },
      { id: 't4', albumCategory: 'bills', albumCategoryName: null, albumCategoryIcon: null },
    ]);
  });
});
