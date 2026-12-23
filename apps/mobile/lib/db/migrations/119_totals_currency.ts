import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// settings.totals_currency: the currency the totals on Accounts and Investments
// are shown in. Null follows the main currency. Nothing is stored converted.
const migration: DbMigration = {
  version: 119,
  name: '119_totals_currency',
  up(db) {
    addColumnIfMissing(db, 'settings', 'totals_currency', 'TEXT');
  },
};

export default migration;
