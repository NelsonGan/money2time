import type { SQLiteDatabase } from 'expo-sqlite';

import migration from '~/lib/db/migrations/104_tax_claim_receipt';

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

describe('tax claim receipt migration', () => {
  it('adds a receipt_uri column to tax_claims', () => {
    const { db, executed, columns } = makeDb(['id']);
    migration.up(db);
    expect(columns).toContain('receipt_uri');
    expect(executed).toEqual(['ALTER TABLE tax_claims ADD COLUMN receipt_uri TEXT;']);
  });

  it('is a no-op when replayed on a database that already has it', () => {
    const { db, executed } = makeDb(['id', 'receipt_uri']);
    migration.up(db);
    expect(executed).toHaveLength(0);
  });

  it('is numbered 104', () => {
    expect(migration.version).toBe(104);
    expect(migration.name).toBe('104_tax_claim_receipt');
  });
});
