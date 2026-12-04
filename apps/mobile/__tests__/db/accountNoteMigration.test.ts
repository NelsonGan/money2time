import type { SQLiteDatabase } from 'expo-sqlite';

import migration from '~/lib/db/migrations/101_account_note';

function makeDb(initialColumns: string[]) {
  const columns = [...initialColumns];
  const executed: string[] = [];
  const db = {
    getAllSync: () => columns.map((column) => ({ name: column })),
    execSync: (sql: string) => {
      executed.push(sql.trim());
      const match = /ALTER TABLE \w+ ADD COLUMN (\w+)/.exec(sql);
      if (match?.[1]) columns.push(match[1]);
    },
  } as unknown as SQLiteDatabase;
  return { db, executed, columns };
}

describe('account note migration', () => {
  it('adds a nullable TEXT note column to accounts', () => {
    const { db, executed, columns } = makeDb(['id']);
    migration.up(db);
    expect(columns).toContain('note');
    expect(executed).toEqual(['ALTER TABLE accounts ADD COLUMN note TEXT;']);
  });

  it('is a no-op when replayed on a database that already has it', () => {
    const { db, executed } = makeDb(['id', 'note']);
    migration.up(db);
    expect(executed).toHaveLength(0);
  });

  it('is numbered 101', () => {
    expect(migration.version).toBe(101);
    expect(migration.name).toBe('101_account_note');
  });
});
