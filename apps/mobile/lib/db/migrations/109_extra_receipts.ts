import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

export const migration109ExtraReceipts: DbMigration = {
  version: 109,
  name: '109_extra_receipts',
  up(db) {
    // An entry's or a tax claim's receipts after its first: a JSON array of
    // paths under user-assets/receipts/ (`["receipts/a.jpg","receipts/b.pdf"]`),
    // in the order they were added. Null = none. The first stays in
    // `receipt_uri`, so an older app still sees one (utils/receiptList.ts).
    addColumnIfMissing(db, 'transactions', 'extra_receipt_uris', 'TEXT');
    addColumnIfMissing(db, 'tax_claims', 'extra_receipt_uris', 'TEXT');
  },
};

export default migration109ExtraReceipts;
