import { addColumnsIfMissing } from './helpers';
import type { DbMigration } from './types';

export const migration112TransferIncome: DbMigration = {
  version: 112,
  name: '112_transfer_income',
  up(db) {
    for (const table of ['transactions', 'recurring_rules']) {
      addColumnsIfMissing(db, table, [['counts_as_income', 'INTEGER NOT NULL DEFAULT 0']]);
    }
  },
};

export default migration112TransferIncome;
