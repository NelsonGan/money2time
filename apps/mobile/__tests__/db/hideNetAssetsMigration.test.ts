import type { SQLiteDatabase } from 'expo-sqlite';

import migration from '~/lib/db/migrations/100_hide_net_assets';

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

describe('hide net assets migration', () => {
  it('adds an off-by-default hide_net_assets column to settings', () => {
    const { db, executed, columns } = makeDb(['id']);
    migration.up(db);
    expect(columns).toContain('hide_net_assets');
    expect(executed).toEqual([
      'ALTER TABLE settings ADD COLUMN hide_net_assets INTEGER NOT NULL DEFAULT 0;',
    ]);
  });

  it('is a no-op when replayed on a database that already has it', () => {
    const { db, executed } = makeDb(['id', 'hide_net_assets']);
    migration.up(db);
    expect(executed).toHaveLength(0);
  });

  it('is numbered 100', () => {
    expect(migration.version).toBe(100);
    expect(migration.name).toBe('100_hide_net_assets');
  });
});
