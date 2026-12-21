import { addColumnsIfMissing } from './helpers';
import type { DbMigration } from './types';

const migration: DbMigration = {
  version: 113,
  name: '113_transaction_tags',
  up(db) {
    addColumnsIfMissing(db, 'transactions', [['tags', 'TEXT']]);
  },
};

export default migration;
