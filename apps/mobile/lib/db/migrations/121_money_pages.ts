import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// settings.money_pages_json: the order of the pages of the Money tab. Null is
// the usual order. See features/money/lib/moneyPages.ts.
// settings.stay_on_money_page: the tab opens on the page it was left on, not
// the first one. Off by default.
const migration: DbMigration = {
  version: 121,
  name: '121_money_pages',
  up(db) {
    addColumnIfMissing(db, 'settings', 'money_pages_json', 'TEXT');
    addColumnIfMissing(db, 'settings', 'stay_on_money_page', 'INTEGER NOT NULL DEFAULT 0');
  },
};

export default migration;
