import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// album_members.hide_own_spending: the member keeps their own spending in the
// group (bills they paid with nobody else on them) to themselves: everyone
// else's app and the website leave it out (features/albums/lib/groupPlan.ts,
// `privateSpending`). NULL or 0 shows it, as every member starts.
//
// An app from before this pulled the members' rows without the column, so the
// next sync of each group takes them again: their recorded revisions go, and
// each group's channel is marked as having rows to apply.
const migration: DbMigration = {
  version: 122,
  name: '122_album_member_private_spending',
  up(db) {
    addColumnIfMissing(db, 'album_members', 'hide_own_spending', 'INTEGER');
    db.execSync(`
      INSERT OR REPLACE INTO sync_state (key, value)
        SELECT DISTINCT 'apply_pending:' || channel, '1' FROM sync_row_meta
        WHERE table_name = 'album_members';
      DELETE FROM sync_row_meta WHERE table_name = 'album_members';
    `);
  },
};

export default migration;
