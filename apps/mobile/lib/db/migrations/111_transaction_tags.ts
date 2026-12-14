import { addColumnsIfMissing } from './helpers';
import type { DbMigration } from './types';

// Hashtags on a transaction (utils/tags.ts): a JSON array of tag names without
// the "#", in the order the user added them (`["japan2026","work"]`). NULL
// when the entry has none. A tag is only a name: there is no tags table, so a
// tag exists while some entry carries it, and renaming or deleting one
// rewrites the entries. See utils/tags.ts for what a tag name may hold.
// Sent to shared-ledger members and the Web Dashboard with the rest of the row.
export const migration111TransactionTags: DbMigration = {
  version: 111,
  name: '111_transaction_tags',
  up(db) {
    addColumnsIfMissing(db, 'transactions', [['tags', 'TEXT']]);
  },
};

export default migration111TransactionTags;
