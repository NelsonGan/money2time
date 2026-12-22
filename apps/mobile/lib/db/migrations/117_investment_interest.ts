import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// Interest a fixed deposit, savings account or money market fund earns by itself
// (features/investments/lib/interest.ts). What it adds is worked out each time and
// never saved; these are its terms, on an investment tracked by its worth.
// - `interest_every`: how often it is added ('daily', 'weekly', 'monthly',
//   'quarterly', 'semiannually', 'yearly', or 'maturity' for once at the end of
//   the term); null for an investment that earns none by itself.
// - `interest_effective`: the rate is an APY or AER, with compounding in it.
// - `interest_tax`: percent of it withheld as tax; null for none.
// - `interest_paid_out`: it is paid elsewhere instead of staying in.
// - `interest_start_date`, `interest_matures_on`: the local days a fixed term
//   begins and matures, YYYY-MM-DD; null without one. `interest_renews`: another
//   term as long follows by itself.
//
// Its rates are lines of the history, as they change over time: an entry of the
// new type 'rate' has the yearly rate in percent as `price`, from its date on.
// `quantity` is 0, or for an investment moved from another account the interest
// it had earned there and not been paid yet. An older app leaves them out.
const migration: DbMigration = {
  version: 117,
  name: '117_investment_interest',
  up(db) {
    addColumnIfMissing(db, 'investment_holdings', 'interest_every', 'TEXT');
    addColumnIfMissing(
      db,
      'investment_holdings',
      'interest_effective',
      'INTEGER NOT NULL DEFAULT 0',
    );
    addColumnIfMissing(db, 'investment_holdings', 'interest_tax', 'REAL');
    addColumnIfMissing(
      db,
      'investment_holdings',
      'interest_paid_out',
      'INTEGER NOT NULL DEFAULT 0',
    );
    addColumnIfMissing(db, 'investment_holdings', 'interest_start_date', 'TEXT');
    addColumnIfMissing(db, 'investment_holdings', 'interest_matures_on', 'TEXT');
    addColumnIfMissing(db, 'investment_holdings', 'interest_renews', 'INTEGER NOT NULL DEFAULT 0');
  },
};

export default migration;
