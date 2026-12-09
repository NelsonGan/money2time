// Just enough of D1's API over a Node SQLite database for the Worker tests:
// prepare/bind/first/run/all, and batch, which D1 runs as one transaction.
import type { DatabaseSync } from 'node:sqlite';

type Param = string | number | null;

export function fakeD1(db: DatabaseSync) {
  const statement = (sql: string) => db.prepare(sql.replace(/\?(\d+)/g, ':p$1'));
  return {
    prepare: (sql: string) => ({
      bind: (...args: Param[]) => {
        const params = Object.fromEntries(args.map((value, i) => [`p${i + 1}`, value]));
        const results = () => statement(sql).all(params);
        return {
          first: async () => statement(sql).get(params) ?? null,
          run: async () => ({ meta: { changes: Number(statement(sql).run(params).changes) } }),
          all: async () => ({ results: results() }),
          results,
        };
      },
    }),
    batch: async (statements: { results: () => unknown[] }[]) => {
      db.exec('BEGIN');
      try {
        const out = statements.map((s) => ({ results: s.results() }));
        db.exec('COMMIT');
        return out;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}
