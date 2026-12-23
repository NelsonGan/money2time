import { addColumnIfMissing, hasColumn } from './helpers';
import type { DbMigration } from './types';

// Investments keep to their own tab unless asked for.
// - settings.include_investments_in_totals: whether they count in Net Assets
//   and Asset history. Off by default. An account's own `include_in_totals`
//   still leaves that one out when this is on.
// - settings.show_investments_in_accounts was on by default (migration 115) and
//   is off by default from here. It is turned off once for everyone: nearly
//   every 1 is that old default, and nothing tells one that was chosen apart.
const migration: DbMigration = {
  version: 118,
  name: '118_investments_in_totals',
  up(db) {
    // Run again on a database that has it, this must not undo a choice made since.
    if (hasColumn(db, 'settings', 'include_investments_in_totals')) return;
    addColumnIfMissing(
      db,
      'settings',
      'include_investments_in_totals',
      'INTEGER NOT NULL DEFAULT 0',
    );
    // By way of 1, so the row always changes: that is what has Cloud Sync send it,
    // with the new column, also when it was off already. Without it the assistant
    // would go on counting investments until some other setting is saved.
    db.execSync(`
      UPDATE settings SET show_investments_in_accounts = 1;
      UPDATE settings SET show_investments_in_accounts = 0;
    `);
  },
};

export default migration;
