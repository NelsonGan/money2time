import { rewriteLegacyDates } from '../legacyDates';
import type { DbMigration } from './types';

// Transaction and recurring-rule dates stop being UTC instants: each is
// rewritten as the day (and clock time) it showed where it was written, so a
// trip abroad no longer moves entries to the day before or after. See
// `lib/db/legacyDates.ts` for how home is found and `utils/transactionDate.ts`
// for the stored form.
export const migration105LocalTransactionDates: DbMigration = {
  version: 105,
  name: '105_local_transaction_dates',
  up(db) {
    rewriteLegacyDates(db);
  },
};

export default migration105LocalTransactionDates;
