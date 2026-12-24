import type { DbMigration } from './types';

// Deleting a shared album kept every share still owed on its bills, so the
// group's debts stayed on the Balances page with nowhere to settle them but
// one bill at a time. Deleting one now removes them
// (`albumsRepository.dropGroupDebts`); this does the same for the shared
// albums already deleted: each share of their bills still owed between the
// user and a member (`album_member_id`, never the user's own row) goes, as
// Remove on the Balances page removes one. Shares already paid stay, and a
// removed share's part payments stay one share under its first part. Only a
// bill the album held when it was deleted (its link stamped with the album's
// time) counts.
export const migration111DropDeletedGroupDebts: DbMigration = {
  version: 111,
  name: '111_drop_deleted_group_debts',
  up(db) {
    const now = new Date().toISOString();
    const owed = db.getAllSync<{ id: string }>(
      `SELECT s.id FROM transaction_splits s
       JOIN transactions t ON t.id = s.transaction_id AND t.deleted_at IS NULL
       WHERE s.deleted_at IS NULL AND s.is_self = 0 AND s.paid_at IS NULL
         AND s.album_member_id IS NOT NULL
         AND EXISTS (
           SELECT 1 FROM album_transactions l JOIN albums a ON a.id = l.album_id
           WHERE l.transaction_id = t.id AND a.deleted_at IS NOT NULL
             AND l.deleted_at = a.deleted_at
         )`,
    );
    for (const { id } of owed) {
      db.runSync('UPDATE transaction_splits SET deleted_at = ?, updated_at = ? WHERE id = ?', [
        now,
        now,
        id,
      ]);
      const parts = db.getAllSync<{ id: string }>(
        `SELECT id FROM transaction_splits
         WHERE part_of_split_id = ? AND deleted_at IS NULL
         ORDER BY created_at, id`,
        [id],
      );
      const [first, ...rest] = parts;
      if (!first) continue;
      db.runSync(
        'UPDATE transaction_splits SET part_of_split_id = NULL, updated_at = ? WHERE id = ?',
        [now, first.id],
      );
      for (const part of rest) {
        db.runSync(
          'UPDATE transaction_splits SET part_of_split_id = ?, updated_at = ? WHERE id = ?',
          [first.id, now, part.id],
        );
      }
    }
  },
};

export default migration111DropDeletedGroupDebts;
