import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// Investment accounts (accounts.type = 'investment'). The account row and its
// ordinary transactions keep the uninvested cash; what it owns is here:
// - investment_holdings: one thing owned (a stock, a coin, gold), a ledger's
//   root row, priced in its own currency. `solo` marks one that is its account
//   rather than one of several in it: gold or EPF kept as an account of its own.
//   It goes by the account's name and logo. `asset_id` is the listed asset it was
//   picked as (constants/investmentAssets), and `price_source` whether its price is
//   typed ('manual') or follows that asset's on the market ('auto').
// - investment_entries: a holding's dated history. 'buy' and 'sell' move units,
//   'price' records what one unit was worth that day (or the whole holding,
//   for one tracked by its worth: unit 'value'), 'dividend' what it paid out,
//   'split' a change of units, 'move' units taken to or from another account
//   (INVESTMENT_ENTRY_TYPES in types/index.ts). Units, cost, gain and
//   every month's value are worked out from these, never stored
//   (features/investments/lib/investmentMath.ts).
//   `cash_amount` is what a trade did to the account's cash, in the account's
//   currency (null when the money is not tracked), and `transaction_id` the
//   transfer that paid for it from, or paid it out to, another account, or the
//   income a dividend was recorded as.
//   `move_id` is shared by the two lines of a move, and by the price that came
//   along with it; `move_income` is what the moved units had paid out.
//   `source` says who wrote the row: 'manual' today. A price feed can add
//   'price' rows of its own beside the typed ones without a schema change.
// - market_prices: what followed assets were worth, a row an asset and day, as
//   the market-data Worker said. The phone's own copy, like downloaded exchange
//   rates: it never syncs, and serves every holding of an asset.
// - settings.show_investments_in_accounts: whether the Accounts page lists them
//   too, or only the Investments tab beside it does. On by default.
const migration115Investments: DbMigration = {
  version: 115,
  name: '115_investments',
  up(db) {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS investment_holdings (
        id TEXT PRIMARY KEY NOT NULL,
        ledger_id TEXT NOT NULL,
        account_id TEXT NOT NULL,
        kind TEXT NOT NULL,
        name TEXT NOT NULL,
        symbol TEXT,
        logo_id TEXT,
        unit TEXT NOT NULL,
        currency TEXT NOT NULL,
        solo INTEGER NOT NULL DEFAULT 0,
        asset_id TEXT,
        price_source TEXT NOT NULL DEFAULT 'manual',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_investment_holdings_active_ledger
        ON investment_holdings(ledger_id, account_id)
        WHERE deleted_at IS NULL;
      CREATE TABLE IF NOT EXISTS investment_entries (
        id TEXT PRIMARY KEY NOT NULL,
        holding_id TEXT NOT NULL,
        type TEXT NOT NULL,
        date TEXT NOT NULL,
        quantity REAL NOT NULL DEFAULT 0,
        price REAL NOT NULL,
        fee REAL NOT NULL DEFAULT 0,
        cash_amount REAL,
        transaction_id TEXT,
        move_id TEXT,
        move_income REAL,
        source TEXT NOT NULL DEFAULT 'manual',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_investment_entries_active_holding
        ON investment_entries(holding_id, date)
        WHERE deleted_at IS NULL;
      CREATE TABLE IF NOT EXISTS market_prices (
        asset_id TEXT NOT NULL,
        day TEXT NOT NULL,
        price REAL NOT NULL,
        currency TEXT NOT NULL,
        provider TEXT NOT NULL,
        as_of TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (asset_id, day)
      );
    `);
    addColumnIfMissing(
      db,
      'settings',
      'show_investments_in_accounts',
      'INTEGER NOT NULL DEFAULT 1',
    );
  },
};

export default migration115Investments;
