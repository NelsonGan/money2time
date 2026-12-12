// D1 over node:sqlite, with the Worker's schema: enough of prepare, bind,
// all, first, run and batch for the Worker's own SQL to run as D1 runs it.

import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const SCHEMA = new URL('../../../d1/notifications/schema.sql', import.meta.url);

export function testD1(): { d1: D1Database; db: DatabaseSync } {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(SCHEMA, 'utf8'));
  const statement = (sql: string, args: unknown[] = []) => ({
    bind: (...next: unknown[]) => statement(sql, next),
    async all() {
      return { results: db.prepare(sql).all(...(args as never[])), success: true };
    },
    async first() {
      return db.prepare(sql).get(...(args as never[])) ?? null;
    },
    async run() {
      db.prepare(sql).run(...(args as never[]));
      return { success: true };
    },
  });
  const d1 = {
    prepare: (sql: string) => statement(sql),
    async batch(statements: { run(): Promise<unknown> }[]) {
      db.exec('BEGIN');
      try {
        const results = [];
        for (const item of statements) results.push(await item.run());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
  return { d1: d1 as unknown as D1Database, db };
}
