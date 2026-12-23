import type { SQLiteBindParams, SQLiteDatabase, SQLiteStatement } from 'expo-sqlite';

/**
 * The connection to hand to Drizzle, whose Expo driver prepares a statement for
 * every query and never finalizes it. expo-sqlite holds an unfinalized
 * statement until the connection closes, even once JavaScript has dropped it,
 * so each query kept about 9 KB of native memory for as long as the app ran.
 *
 * Here a statement lives for one execution: its rows are read at once and it is
 * finalized. Running a query Drizzle prepared earlier prepares it again.
 */
export function finalizingConnection(db: SQLiteDatabase): SQLiteDatabase {
  // `prepareSync` is all Drizzle's driver asks of a connection.
  const connection: Pick<SQLiteDatabase, 'prepareSync'> = {
    prepareSync: (source) => {
      const statement = {
        executeSync: (params: SQLiteBindParams) =>
          runOnce(db, source, (native) => native.executeSync(params)),
        executeForRawResultSync: (params: SQLiteBindParams) =>
          runOnce(db, source, (native) => native.executeForRawResultSync(params)),
      };
      return statement as unknown as SQLiteStatement;
    },
  };
  return connection as SQLiteDatabase;
}

interface ExecuteResult {
  changes: number;
  lastInsertRowId: number;
  getAllSync: () => unknown[];
}

function runOnce(
  db: SQLiteDatabase,
  source: string,
  execute: (statement: SQLiteStatement) => ExecuteResult,
) {
  const statement = db.prepareSync(source);
  let rows: unknown[];
  let result: ExecuteResult;
  try {
    result = execute(statement);
    rows = result.getAllSync();
  } catch (error) {
    try {
      statement.finalizeSync();
    } catch {
      // Finalizing reports the failed run again; the first error is the one to surface.
    }
    throw error;
  }
  statement.finalizeSync();
  return {
    changes: result.changes,
    lastInsertRowId: result.lastInsertRowId,
    getAllSync: () => rows,
    getFirstSync: () => rows[0] ?? null,
  };
}
