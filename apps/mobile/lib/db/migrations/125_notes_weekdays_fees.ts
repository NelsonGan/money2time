import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// An app from before this pulled rules and split receipts without the two
// columns below, so the next sync takes those rows again: their recorded
// revisions go, and each channel they came from is marked as having rows to
// apply (as in migration 122). A change still waiting to go up does not clear
// what the cloud has in them (`keepAddedColumns` in the sync engine).

const migration: DbMigration = {
  version: 125,
  name: '125_notes_weekdays_fees',
  up(db) {
    // Whether transaction rows show their longer note. Off by default, so every
    // existing install keeps the rows it already has.
    addColumnIfMissing(db, 'settings', 'show_transaction_details', 'INTEGER NOT NULL DEFAULT 0');
    // The days of the week a weekly rule runs on ("1,2,3,4,5", 0 for Sunday).
    // Null is the run date's own weekday, as every rule so far has it.
    addColumnIfMissing(db, 'recurring_rules', 'recurrence_weekdays', 'TEXT');
    // A delivery or packing fee among a split receipt's items.
    addColumnIfMissing(db, 'receipt_split_items', 'is_fee', 'INTEGER NOT NULL DEFAULT 0');
    db.execSync(`
      INSERT OR REPLACE INTO sync_state (key, value)
        SELECT DISTINCT
          CASE channel WHEN 'personal' THEN 'apply_pending' ELSE 'apply_pending:' || channel END,
          '1'
        FROM sync_row_meta
        WHERE table_name IN ('recurring_rules', 'receipt_split_items');
      DELETE FROM sync_row_meta WHERE table_name IN ('recurring_rules', 'receipt_split_items');
    `);
  },
};

export default migration;
