import type { DbMigration } from './types';

// Unsplit personal expenses created while a shared album was open or active
// previously had `album_category` stamped on them with `album_group_id = NULL`,
// which kept them out of every album and locked their category picker. Clear
// that stale album category on any entry that neither belongs to a live group
// bill nor sits in any album (a live group payment entry and a frozen album's
// bill both still hold a live `album_transactions` row).
export const migration108ClearOrphanAlbumCategories: DbMigration = {
  version: 108,
  name: '108_clear_orphan_album_categories',
  up(db) {
    const now = new Date().toISOString();
    db.runSync(
      `UPDATE transactions
       SET album_category = NULL,
           album_category_name = NULL,
           album_category_icon = NULL,
           updated_at = ?
       WHERE album_category IS NOT NULL
         AND album_group_id IS NULL
         AND id NOT IN (
           SELECT transaction_id FROM album_transactions WHERE deleted_at IS NULL
         )`,
      [now],
    );
  },
};

export default migration108ClearOrphanAlbumCategories;
