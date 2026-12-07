import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

export const migration104TaxClaimReceipt: DbMigration = {
  version: 104,
  name: '104_tax_claim_receipt',
  up(db) {
    // The receipt photo of an amount typed in (no entry to hold it), under
    // user-assets/receipts/ like `transactions.receipt_uri`. Null = none yet;
    // a claimed entry's receipt stays on the entry.
    addColumnIfMissing(db, 'tax_claims', 'receipt_uri', 'TEXT');
  },
};

export default migration104TaxClaimReceipt;
