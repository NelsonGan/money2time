import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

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
  },
};

export default migration;
