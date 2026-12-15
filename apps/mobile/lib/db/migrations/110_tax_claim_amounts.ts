import type { DbMigration } from './types';

// Tax Relief is amount-first from here: every claim is an amount (typed in,
// or filled in once from the entry tagged to it) that no longer follows the
// entry. A claim made from an entry used to leave `amount` NULL ("the whole
// entry") and had no label or date of its own, so fill those in from the
// entry, the way a new one is made:
// - amount: the entry's value in the profile's currency, from what the entry
//   froze (its own amount, its reporting snapshot, or its account amount), as
//   features/taxRelief/lib/claimMath.ts `transactionValueIn` reads it, to the
//   sen. Left NULL when none is in that currency: the app then shows the
//   claim as not converted, as before, for the user to type one.
// - label: the entry's title, else its shared album's category name, else
//   its category's name.
// - date: the entry's day.
// Only claims that count today: the entry is live, of the line's kind (income
// for a business or rental income line, else an expense) and in the profile's
// income year. A claim set aside (its entry moved to another year, or changed
// kind) keeps no amount, so it still follows its entry and comes back if the
// entry does, instead of counting on its own.
// The profile's currency is its country's: Malaysia MYR, Singapore SGD.
export const migration110TaxClaimAmounts: DbMigration = {
  version: 110,
  name: '110_tax_claim_amounts',
  up(db) {
    const now = new Date().toISOString();
    db.runSync(
      `UPDATE tax_claims AS claim SET
         amount = COALESCE(claim.amount, (
           SELECT ROUND(CASE
             WHEN tx.currency = cur.code THEN ABS(tx.amount)
             WHEN tx.reporting_currency = cur.code AND tx.reporting_amount IS NOT NULL
               THEN ABS(tx.reporting_amount)
             WHEN tx.account_amount IS NOT NULL AND EXISTS (
               SELECT 1 FROM accounts AS a WHERE a.id = tx.account_id AND a.currency = cur.code
             ) THEN ABS(tx.account_amount)
           END, 2)
           FROM transactions AS tx, tax_profiles AS profile,
             (SELECT 'MY' AS country, 'MYR' AS code UNION ALL SELECT 'SG', 'SGD') AS cur
           WHERE tx.id = claim.transaction_id AND profile.id = claim.profile_id
             AND cur.country = profile.country
         )),
         label = COALESCE(NULLIF(TRIM(claim.label), ''), (
           SELECT COALESCE(
             NULLIF(TRIM(tx.note), ''),
             CASE WHEN tx.album_category IS NOT NULL THEN NULLIF(TRIM(tx.album_category_name), '') END,
             c.name
           )
           FROM transactions AS tx LEFT JOIN categories AS c ON c.id = tx.category_id
           WHERE tx.id = claim.transaction_id
         )),
         date = COALESCE(claim.date, (
           SELECT substr(tx.date, 1, 10) FROM transactions AS tx WHERE tx.id = claim.transaction_id
         )),
         updated_at = ?
       WHERE claim.deleted_at IS NULL AND claim.transaction_id IS NOT NULL
         AND (claim.amount IS NULL OR claim.label IS NULL OR TRIM(claim.label) = '' OR claim.date IS NULL)
         AND EXISTS (
           SELECT 1 FROM transactions AS tx, tax_profiles AS profile
           WHERE tx.id = claim.transaction_id AND tx.deleted_at IS NULL
             AND profile.id = claim.profile_id
             AND substr(tx.date, 1, 4) = CAST(profile.year AS TEXT)
             AND tx.type = CASE
               WHEN claim.relief_key IN ('business_income', 'rental_income') THEN 'income'
               ELSE 'expense'
             END
         )`,
      [now],
    );
  },
};

export default migration110TaxClaimAmounts;
