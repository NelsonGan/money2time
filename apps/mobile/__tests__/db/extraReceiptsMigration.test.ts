import type { SQLiteDatabase } from 'expo-sqlite';

import migration from '~/lib/db/migrations/109_extra_receipts';

function makeDb(initial: Record<string, string[]>) {
  const columns: Record<string, string[]> = {
    transactions: [...(initial.transactions ?? [])],
    tax_claims: [...(initial.tax_claims ?? [])],
  };
  const executed: string[] = [];
  const db = {
    getAllSync: (sql: string) => {
      const table = /table_info\("?(\w+)"?\)/.exec(sql)?.[1] ?? '';
      return (columns[table] ?? []).map((name) => ({ name }));
    },
    execSync: (sql: string) => {
      executed.push(sql.trim());
      const match = /ALTER TABLE (\w+) ADD COLUMN (\w+)/.exec(sql);
      if (match?.[1] && match[2]) columns[match[1]]?.push(match[2]);
    },
  } as unknown as SQLiteDatabase;
  return { db, executed, columns };
}

describe('extra receipts migration (109)', () => {
  it('adds an extra_receipt_uris list to transactions and tax claims', () => {
    const { db, executed, columns } = makeDb({ transactions: ['id'], tax_claims: ['id'] });
    migration.up(db);
    expect(columns.transactions).toContain('extra_receipt_uris');
    expect(columns.tax_claims).toContain('extra_receipt_uris');
    expect(executed).toEqual([
      'ALTER TABLE transactions ADD COLUMN extra_receipt_uris TEXT;',
      'ALTER TABLE tax_claims ADD COLUMN extra_receipt_uris TEXT;',
    ]);
  });

  it('is a no-op when replayed', () => {
    const { db, executed } = makeDb({
      transactions: ['id', 'extra_receipt_uris'],
      tax_claims: ['id', 'extra_receipt_uris'],
    });
    migration.up(db);
    expect(executed).toHaveLength(0);
  });

  it('is numbered 109', () => {
    expect(migration.version).toBe(109);
    expect(migration.name).toBe('109_extra_receipts');
  });
});
