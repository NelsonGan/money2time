import type { DbMigration } from './types';

// Account balances are summed from the transactions table at launch and after
// every save, edit, delete and Cloud Sync pull (`accountsRepository.getBalances`).
// These partial indexes hold every column those sums read, so SQLite answers
// them from the indexes without visiting the table's rows: on 20,000 entries
// the query went from about 30 ms to 2 ms, for about 12% more file size.
// `deleted_at` is in each index, although always NULL there, so SQLite counts
// the index as covering the query's `deleted_at IS NULL` too.
export const migration099BalanceCoveringIndexes: DbMigration = {
  version: 99,
  name: '099_balance_covering_indexes',
  up(db) {
    db.execSync(`
      CREATE INDEX IF NOT EXISTS idx_transactions_balance_account
        ON transactions(account_id, type, account_amount, amount, deleted_at)
        WHERE deleted_at IS NULL;
      CREATE INDEX IF NOT EXISTS idx_transactions_balance_to_account
        ON transactions(to_account_id, type, to_amount, amount, deleted_at)
        WHERE deleted_at IS NULL;
      CREATE INDEX IF NOT EXISTS idx_transactions_balance_from_account
        ON transactions(from_account_id, type, amount, deleted_at)
        WHERE deleted_at IS NULL;
    `);
  },
};

export default migration099BalanceCoveringIndexes;
