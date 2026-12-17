import migration from '~/lib/db/migrations/111_drop_deleted_group_debts';

import { openAppDatabase } from '../helpers/appDatabase';

// Migration 111 takes the debts of shared albums deleted before the app
// dropped them itself off the Balances page: each share still owed on such
// an album's bills goes, and what was paid stays. Run on real SQLite after
// every migration, on rows written the way the app wrote them.

jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));

const NOW = '2026-11-12T00:00:00.000Z';
const GONE = '2026-12-10T00:00:00.000Z';
let app: ReturnType<typeof openAppDatabase>;

beforeEach(() => {
  app = openAppDatabase();
  app.connection.exec(`
    INSERT INTO albums (id, ledger_id, name, sort_order, created_at, updated_at, deleted_at)
      VALUES ('bangkok', 'default', 'Bangkok', 0, '${NOW}', '${GONE}', '${GONE}'),
             ('left', 'default', 'Left, kept', 1, '${NOW}', '${NOW}', NULL),
             ('mine', 'default', 'My trip', 2, '${NOW}', '${GONE}', '${GONE}');
    INSERT INTO transactions (id, ledger_id, type, amount, currency, date, created_at, updated_at)
      VALUES ('kx-food', 'default', 'expense', 200, 'THB', '2026-12-10', '${NOW}', '${NOW}'),
             ('my-taxi', 'default', 'expense', 90, 'THB', '2026-12-09', '${NOW}', '${NOW}'),
             ('kept', 'default', 'expense', 30, 'MYR', '2026-12-01', '${NOW}', '${NOW}'),
             ('typed', 'default', 'expense', 40, 'MYR', '2026-12-01', '${NOW}', '${NOW}'),
             ('moved', 'default', 'expense', 10, 'MYR', '2026-12-01', '${NOW}', '${NOW}');
    INSERT INTO album_transactions (id, album_id, transaction_id, sort_order, created_at, updated_at, deleted_at)
      VALUES ('l1', 'bangkok', 'kx-food', 0, '${NOW}', '${GONE}', '${GONE}'),
             ('l2', 'bangkok', 'my-taxi', 1, '${NOW}', '${GONE}', '${GONE}'),
             ('l3', 'left', 'kept', 0, '${NOW}', '${NOW}', NULL),
             ('l4', 'mine', 'typed', 0, '${NOW}', '${GONE}', '${GONE}'),
             ('l5', 'bangkok', 'moved', 2, '${NOW}', '${NOW}', '${NOW}');
    INSERT INTO transaction_splits (id, transaction_id, person_name, amount, is_self, is_payer,
        share_amount, album_member_id, paid_at, part_of_split_id, sort_order, created_at, updated_at)
      VALUES
        -- KX paid: the user owes their 200.
        ('kx-food:self', 'kx-food', NULL, 200, 1, NULL, NULL, NULL, NULL, NULL, 0, '${NOW}', '${NOW}'),
        ('kx-food:kx', 'kx-food', 'KX', 0, 0, 1, 200, 'kx', NULL, NULL, 1, '${NOW}', '${NOW}'),
        -- The user paid: KX paid 10 of 30 back, in two parts; Ana all of hers.
        ('my-taxi:self', 'my-taxi', NULL, 30, 1, NULL, NULL, NULL, NULL, NULL, 0, '${NOW}', '${NOW}'),
        ('my-taxi:kx', 'my-taxi', 'KX', 20, 0, NULL, NULL, 'kx', NULL, NULL, 1, '${NOW}', '${NOW}'),
        ('my-taxi:p1', 'my-taxi', 'KX', 4, 0, NULL, NULL, 'kx', '${NOW}', 'my-taxi:kx', 2, '2026-12-09T01:00:00.000Z', '${NOW}'),
        ('my-taxi:p2', 'my-taxi', 'KX', 6, 0, NULL, NULL, 'kx', '${NOW}', 'my-taxi:kx', 3, '2026-12-09T02:00:00.000Z', '${NOW}'),
        ('my-taxi:ana', 'my-taxi', 'Ana', 30, 0, NULL, NULL, 'ana', '${NOW}', NULL, 4, '${NOW}', '${NOW}'),
        -- A group the user left and kept: settled on Balances.
        ('kept:ben', 'kept', 'Ben', 15, 0, NULL, NULL, 'ben', NULL, NULL, 1, '${NOW}', '${NOW}'),
        -- The user's own album: names typed on the bill.
        ('typed:sam', 'typed', 'Sam', 20, 0, NULL, NULL, NULL, NULL, NULL, 1, '${NOW}', '${NOW}'),
        -- Taken out of the group before it was deleted.
        ('moved:ben', 'moved', 'Ben', 5, 0, NULL, NULL, 'ben', NULL, NULL, 1, '${NOW}', '${NOW}');
  `);
  migration.up(app.db);
});

afterEach(() => app.close());

const live = (transactionId: string) =>
  app.connection
    .prepare(
      `SELECT id, part_of_split_id AS partOf FROM transaction_splits
       WHERE transaction_id = ? AND deleted_at IS NULL ORDER BY sort_order`,
    )
    .all(transactionId);

describe('drop deleted group debts migration (111)', () => {
  it('takes what is still owed on a deleted shared album’s bills off Balances', () => {
    // What the user owed KX goes; their own share stays as their spending.
    expect(live('kx-food')).toEqual([{ id: 'kx-food:self', partOf: null }]);
    // What KX still owed goes; his payments stay one share, under the first.
    expect(live('my-taxi')).toEqual([
      { id: 'my-taxi:self', partOf: null },
      { id: 'my-taxi:p1', partOf: null },
      { id: 'my-taxi:p2', partOf: 'my-taxi:p1' },
      { id: 'my-taxi:ana', partOf: null },
    ]);
    expect(
      app.connection
        .prepare('SELECT COUNT(*) AS n FROM transactions WHERE deleted_at IS NULL')
        .get(),
    ).toEqual({ n: 5 });
  });

  it('leaves a group the user only left, their own album and a bill taken out before', () => {
    expect(live('kept')).toEqual([{ id: 'kept:ben', partOf: null }]);
    expect(live('typed')).toEqual([{ id: 'typed:sam', partOf: null }]);
    expect(live('moved')).toEqual([{ id: 'moved:ben', partOf: null }]);
  });

  it('is numbered 111 and safe to run again', () => {
    expect(migration.version).toBe(111);
    expect(migration.name).toBe('111_drop_deleted_group_debts');
    migration.up(app.db);
    expect(live('kx-food')).toHaveLength(1);
    expect(live('my-taxi')).toHaveLength(4);
  });
});
