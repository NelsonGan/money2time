import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

const migration: DbMigration = {
  version: 114,
  name: '114_show_transaction_person',
  up(db) {
    // Whether rows in a shared ledger name whose entry it is. On by default,
    // so every existing install keeps the rows it already has.
    addColumnIfMissing(db, 'settings', 'show_transaction_person', 'INTEGER NOT NULL DEFAULT 1');
  },
};

export default migration;
