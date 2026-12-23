import { DatabaseSync } from 'node:sqlite';

import type { SQLiteDatabase } from 'expo-sqlite';

import migration from '~/lib/db/migrations/118_investments_in_totals';

function settingsDb() {
  const connection = new DatabaseSync(':memory:');
  connection.exec(`
    CREATE TABLE settings (id TEXT, show_investments_in_accounts INTEGER NOT NULL DEFAULT 1);
    INSERT INTO settings (id) VALUES ('primary');
  `);
  const db = {
    execSync: (sql: string) => connection.exec(sql),
    getAllSync: (sql: string) => connection.prepare(sql).all(),
  } as unknown as SQLiteDatabase;
  const read = () => ({
    ...connection
      .prepare(
        'SELECT show_investments_in_accounts AS shown, include_investments_in_totals AS counted FROM settings',
      )
      .get(),
  });
  return { connection, db, read };
}

describe('investments in totals migration', () => {
  it('leaves investments off the Accounts page and out of Net Assets', () => {
    const { db, read } = settingsDb();
    migration.up(db);
    expect(read()).toEqual({ shown: 0, counted: 0 });
  });

  it('has Cloud Sync send the row even when investments were hidden already', () => {
    const { connection, db } = settingsDb();
    connection.exec(`
      UPDATE settings SET show_investments_in_accounts = 0;
      CREATE TABLE queued (id TEXT);
      CREATE TRIGGER upd AFTER UPDATE ON settings
        WHEN OLD.show_investments_in_accounts IS NOT NEW.show_investments_in_accounts
        BEGIN INSERT INTO queued VALUES (NEW.id); END;
    `);
    migration.up(db);
    expect(connection.prepare('SELECT COUNT(*) AS n FROM queued').get()).toEqual({ n: 2 });
  });

  it('keeps what was turned on since when it runs again', () => {
    const { connection, db, read } = settingsDb();
    migration.up(db);
    connection.exec(
      'UPDATE settings SET show_investments_in_accounts = 1, include_investments_in_totals = 1',
    );
    migration.up(db);
    expect(read()).toEqual({ shown: 1, counted: 1 });
  });
});
