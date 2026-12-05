import type { SQLiteDatabase } from 'expo-sqlite';

import migration from '~/lib/db/migrations/103_split_presets';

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

describe('split presets migration', () => {
  it('adds a split_presets_json column to settings', () => {
    const { db, executed, columns } = makeDb(['id']);
    migration.up(db);
    expect(columns).toContain('split_presets_json');
    expect(executed).toEqual(['ALTER TABLE settings ADD COLUMN split_presets_json TEXT;']);
  });

  it('is a no-op when replayed on a database that already has it', () => {
    const { db, executed } = makeDb(['id', 'split_presets_json']);
    migration.up(db);
    expect(executed).toHaveLength(0);
  });

  it('is numbered 103', () => {
    expect(migration.version).toBe(103);
    expect(migration.name).toBe('103_split_presets');
  });
});
