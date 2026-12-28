import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// albums.hide_own_spending: the user leaves the bills that are only theirs
// (they paid, nobody else has a share) out of a shared album's list, Insights
// and total. Off by default. The user's own, never the group's, like
// `fx_rates_json`: everyone in a group sets theirs. See
// features/albums/lib/billEffect.ts.
const migration: DbMigration = {
  version: 122,
  name: '122_album_hide_own_spending',
  up(db) {
    addColumnIfMissing(db, 'albums', 'hide_own_spending', 'INTEGER NOT NULL DEFAULT 0');
  },
};

export default migration;
