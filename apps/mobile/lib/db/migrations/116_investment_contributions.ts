import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// Money put into an investment by itself: a monthly EPF contribution, say. It is
// part of the holding, which has one or none; `repeat_amount` is null for none.
// The phone adds each as it falls due (lib/repositories/investmentContributions.ts).
// - `repeat_id`: names what it adds, on every phone alike, and goes with it when all
//   of the investment moves. Null is the holding's own id.
// - `repeat_move_id`: on a holding it left, the move it went with, which brings it
//   back when undone.
// - `repeat_amount`: how much, in the holding's currency.
// - `repeat_account_id`: the account that pays; null when that is not tracked.
// - `repeat_pattern`, `repeat_interval`, `repeat_anchor_day`: as on recurring_rules; without an
//   anchor day, the start's own.
// - `repeat_start_date`: the local day of the first one, YYYY-MM-DD. Adding one never
//   writes here: what is due is worked out from the entries already there, so a
//   phone that was offline cannot undo a change made on another.
//
// Nothing changes for a payout kept in an investment: it is a 'dividend' whose
// `quantity`, always 0 until now, is the amount that stayed.
const migration: DbMigration = {
  version: 116,
  name: '116_investment_contributions',
  up(db) {
    addColumnIfMissing(db, 'investment_holdings', 'repeat_id', 'TEXT');
    addColumnIfMissing(db, 'investment_holdings', 'repeat_move_id', 'TEXT');
    addColumnIfMissing(db, 'investment_holdings', 'repeat_amount', 'REAL');
    addColumnIfMissing(db, 'investment_holdings', 'repeat_account_id', 'TEXT');
    addColumnIfMissing(db, 'investment_holdings', 'repeat_pattern', 'TEXT');
    addColumnIfMissing(db, 'investment_holdings', 'repeat_interval', 'INTEGER');
    addColumnIfMissing(db, 'investment_holdings', 'repeat_anchor_day', 'INTEGER');
    addColumnIfMissing(db, 'investment_holdings', 'repeat_start_date', 'TEXT');
  },
};

export default migration;
