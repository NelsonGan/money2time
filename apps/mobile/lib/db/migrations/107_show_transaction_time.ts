import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

export const migration107ShowTransactionTime: DbMigration = {
  version: 107,
  name: '107_show_transaction_time',
  up(db) {
    // Whether transaction rows show the time they happened, for rows that
    // have one (a day picked without a time shows none). Off by default, so
    // every existing install keeps the rows it already has.
    addColumnIfMissing(db, 'settings', 'show_transaction_time', 'INTEGER NOT NULL DEFAULT 0');
  },
};

export default migration107ShowTransactionTime;
