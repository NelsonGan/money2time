import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

export const migration101AccountNote: DbMigration = {
  version: 101,
  name: '101_account_note',
  up(db) {
    // A short line the user writes under an account's name, such as whose
    // account it is in a ledger shared by two. Null = no note.
    addColumnIfMissing(db, 'accounts', 'note', 'TEXT');
  },
};

export default migration101AccountNote;
