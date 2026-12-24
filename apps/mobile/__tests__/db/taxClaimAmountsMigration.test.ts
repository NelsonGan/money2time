import migration from '~/lib/db/migrations/110_tax_claim_amounts';

import { openAppDatabase } from '../helpers/appDatabase';

// Migration 110 makes every claim an amount: an entry's claim gets the
// entry's value in the profile's currency, its title (or category) as the
// description and its day as the date. Run on real SQLite after every
// migration, then again on rows written the way older apps wrote them.

jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));

const NOW = '2026-11-12T00:00:00.000Z';
let app: ReturnType<typeof openAppDatabase>;

beforeEach(() => {
  app = openAppDatabase();
  app.connection.exec(`
    INSERT INTO categories (id, ledger_id, name, icon, type, created_at, updated_at)
      VALUES ('cat-med', 'default', 'Medical', 'medical', 'expense', '${NOW}', '${NOW}');
    INSERT INTO accounts (id, ledger_id, name, type, currency, created_at, updated_at)
      VALUES ('acc-myr', 'default', 'Maybank', 'debit', 'MYR', '${NOW}', '${NOW}');
    INSERT INTO tax_profiles (id, ledger_id, country, year, name, created_at, updated_at)
      VALUES ('my', 'default', 'MY', 2026, 'Me', '${NOW}', '${NOW}'),
             ('sg', 'default', 'SG', 2026, 'Me', '${NOW}', '${NOW}');
    INSERT INTO transactions (id, ledger_id, type, amount, currency, reporting_currency,
        reporting_amount, account_id, account_amount, category_id, note, date, created_at, updated_at, deleted_at)
      VALUES
        ('own', 'default', 'expense', -450, 'MYR', NULL, NULL, NULL, NULL, 'cat-med', 'Dental scaling', '2026-03-12T10:00', '${NOW}', '${NOW}', NULL),
        ('reported', 'default', 'expense', -100, 'USD', 'MYR', -470, NULL, NULL, 'cat-med', '  ', '2026-04-01T09:00', '${NOW}', '${NOW}', NULL),
        ('account', 'default', 'expense', -50, 'EUR', 'SGD', -75, 'acc-myr', -240, NULL, 'Pharmacy', '2026-05-02T09:00', '${NOW}', '${NOW}', NULL),
        ('foreign', 'default', 'expense', -30, 'JPY', 'JPY', -30, NULL, NULL, NULL, 'Ramen', '2026-06-03T09:00', '${NOW}', '${NOW}', NULL),
        ('part', 'default', 'expense', -300, 'MYR', NULL, NULL, NULL, NULL, NULL, 'Gym', '2026-08-05T09:00', '${NOW}', '${NOW}', NULL),
        ('lastyear', 'default', 'expense', -90, 'MYR', NULL, NULL, NULL, NULL, NULL, 'Old bill', '2025-12-30T09:00', '${NOW}', '${NOW}', NULL),
        ('rent', 'default', 'income', 1500.456, 'MYR', NULL, NULL, NULL, NULL, NULL, 'Rent', '2026-02-01T09:00', '${NOW}', '${NOW}', NULL),
        ('gone', 'default', 'expense', -80, 'MYR', NULL, NULL, NULL, NULL, NULL, 'Deleted', '2026-07-04T09:00', '${NOW}', '${NOW}', '${NOW}');
    INSERT INTO tax_claims (id, profile_id, relief_key, transaction_id, amount, label, date, created_at, updated_at)
      VALUES
        ('c-own', 'my', 'medical_serious', 'own', NULL, NULL, NULL, '${NOW}', '${NOW}'),
        ('c-reported', 'my', 'medical_serious', 'reported', NULL, NULL, NULL, '${NOW}', '${NOW}'),
        ('c-account', 'my', 'medical_serious', 'account', NULL, NULL, NULL, '${NOW}', '${NOW}'),
        ('c-sg', 'sg', 'medical', 'account', NULL, NULL, NULL, '${NOW}', '${NOW}'),
        ('c-foreign', 'my', 'lifestyle', 'foreign', NULL, NULL, NULL, '${NOW}', '${NOW}'),
        ('c-part', 'my', 'lifestyle', 'part', 200, 'Kept', '2026-01-01', '${NOW}', '${NOW}'),
        ('c-lastyear', 'my', 'lifestyle', 'lastyear', NULL, NULL, NULL, '${NOW}', '${NOW}'),
        ('c-rent', 'my', 'rental_income', 'rent', NULL, NULL, NULL, '${NOW}', '${NOW}'),
        ('c-wrongkind', 'sg', 'rental_income', 'own', NULL, NULL, NULL, '${NOW}', '${NOW}'),
        ('c-gone', 'my', 'lifestyle', 'gone', NULL, NULL, NULL, '${NOW}', '${NOW}'),
        ('c-typed', 'my', 'epf', NULL, 4000, 'EPF', '2026-12-31', '${NOW}', '${NOW}');
  `);
  migration.up(app.db);
});

afterEach(() => app.close());

const claim = (id: string) =>
  app.connection
    .prepare('SELECT amount, label, date, updated_at AS updatedAt FROM tax_claims WHERE id = ?')
    .get(id) as {
    amount: number | null;
    label: string | null;
    date: string | null;
    updatedAt: string;
  };

describe('tax claim amounts migration (110)', () => {
  it('fills an entry’s claim in from the entry, in the profile’s currency', () => {
    expect(claim('c-own')).toMatchObject({
      amount: 450,
      label: 'Dental scaling',
      date: '2026-03-12',
    });
    // A blank title falls back to the category; the reporting snapshot is in MYR.
    expect(claim('c-reported')).toMatchObject({
      amount: 470,
      label: 'Medical',
      date: '2026-04-01',
    });
    // Valued in the account's currency when that is the profile's.
    expect(claim('c-account')).toMatchObject({ amount: 240, label: 'Pharmacy' });
    // A Singapore profile reads the SGD snapshot.
    expect(claim('c-sg').amount).toBe(75);
    expect(claim('c-own').updatedAt).not.toBe(NOW);
  });

  it('leaves an amount it cannot value, a set amount and a gone entry’s claim', () => {
    expect(claim('c-foreign')).toMatchObject({ amount: null, label: 'Ramen' });
    expect(claim('c-part')).toMatchObject({ amount: 200, label: 'Kept', date: '2026-01-01' });
    expect(claim('c-gone')).toMatchObject({ amount: null, label: null, updatedAt: NOW });
    expect(claim('c-typed')).toMatchObject({ amount: 4000, label: 'EPF', updatedAt: NOW });
  });

  it('leaves a set-aside claim following its entry, and rounds to the sen', () => {
    // Out of the profile's year, or not the line's kind: no amount of its own.
    expect(claim('c-lastyear')).toMatchObject({ amount: null, label: null, updatedAt: NOW });
    expect(claim('c-wrongkind')).toMatchObject({ amount: null, updatedAt: NOW });
    // An income line takes income.
    expect(claim('c-rent')).toMatchObject({ amount: 1500.46, label: 'Rent' });
  });

  it('is numbered 110 and safe to run again', () => {
    expect(migration.version).toBe(110);
    expect(migration.name).toBe('110_tax_claim_amounts');
    const before = claim('c-own');
    migration.up(app.db);
    expect(claim('c-own')).toMatchObject({ amount: before.amount, label: before.label });
  });
});
