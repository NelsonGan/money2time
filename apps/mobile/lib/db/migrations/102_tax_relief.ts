import type { DbMigration } from './types';

// Tax Relief (features/taxRelief): a tax profile is one person's return for
// one country and year of assessment, and its claims are what the user put
// toward each line of it.
// - tax_profiles: listed by ledger (`ledger_id`), but one person's: Cloud Sync
//   keeps both tables on the user's personal channel, never a shared ledger's.
//   - country: ISO 3166-1 alpha-2 (`MY` is the only one supported today).
//   - year: the year of assessment (YA2026 = income earned in 2026).
//   - name: whose return it is ("Me", a spouse's name), shown in the switcher.
//   - answers_json: the setup answers (marital status, disability, children,
//     income types...) that decide the form and the reliefs, as the country's
//     rules read them (features/taxRelief/countries/<country>).
//   - income_json: the "Income & tax paid" figures behind the estimate
//     (salary, tax withheld, instalments paid...). `{}` until the user fills it.
//   - filed_at: when the user marked the return filed; NULL while to file.
//     Filed returns are the filing history, and get no more reminders.
// - tax_claims: a child of its profile.
//   - relief_key: the line it counts toward: a relief (`lifestyle`), or a
//     business or rental income or expense line (`business_expense`).
//   - transaction_id: the entry claimed, or NULL for an amount typed in (an
//     EPF statement, a payslip deduction), which then carries label and date.
//   - amount: the part of the entry claimed, in the profile's currency; NULL
//     claims the whole entry, so editing the entry moves the claim with it.
//   An entry counts toward one line per profile at most (a partial unique
//   index on linked claims: when two phones both claimed it, sync keeps the
//   lower id; typed-in amounts, with no entry, never clash).
export const migration102TaxRelief: DbMigration = {
  version: 102,
  name: '102_tax_relief',
  up(db) {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS tax_profiles (
        id TEXT PRIMARY KEY NOT NULL,
        ledger_id TEXT NOT NULL,
        country TEXT NOT NULL,
        year INTEGER NOT NULL,
        name TEXT NOT NULL,
        answers_json TEXT NOT NULL DEFAULT '{}',
        income_json TEXT NOT NULL DEFAULT '{}',
        filed_at TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
      CREATE TABLE IF NOT EXISTS tax_claims (
        id TEXT PRIMARY KEY NOT NULL,
        profile_id TEXT NOT NULL,
        relief_key TEXT NOT NULL,
        transaction_id TEXT,
        amount REAL,
        label TEXT,
        date TEXT,
        note TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_tax_claims_active_profile
        ON tax_claims(profile_id)
        WHERE deleted_at IS NULL;
      CREATE UNIQUE INDEX IF NOT EXISTS idx_tax_claims_one_line_per_entry
        ON tax_claims(profile_id, transaction_id)
        WHERE deleted_at IS NULL AND transaction_id IS NOT NULL;
    `);
  },
};

export default migration102TaxRelief;
