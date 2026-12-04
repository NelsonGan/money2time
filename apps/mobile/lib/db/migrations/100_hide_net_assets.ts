import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

export const migration100HideNetAssets: DbMigration = {
  version: 100,
  name: '100_hide_net_assets',
  up(db) {
    // Whether the Accounts page masks only its Net Assets card (the card's own
    // eye), leaving every account's balance showing. Off by default.
    addColumnIfMissing(db, 'settings', 'hide_net_assets', 'INTEGER NOT NULL DEFAULT 0');
  },
};

export default migration100HideNetAssets;
