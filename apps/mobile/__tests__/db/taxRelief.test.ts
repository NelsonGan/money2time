import { TAX_COUNTRIES } from '~/features/taxRelief/countries';
import { TAX_COUNTRY_RULES } from '~/features/taxRelief/countries/core';
import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { taxReliefRepository } from '~/lib/repositories/taxReliefRepository';

import { openAppDatabase } from '../helpers/appDatabase';

// Tax profiles and their claims on real SQLite (migration 102): an entry
// counts toward one line of a profile, claiming it again moves it, and a
// profile takes its claims with it.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
// The setup screens are UI; the registry check below only needs the codes.
jest.mock('~/features/taxRelief/countries/malaysia/setup', () => ({ MALAYSIA_SETUP_STEPS: [] }));
jest.mock('~/features/taxRelief/countries/singapore/setup', () => ({ SINGAPORE_SETUP_STEPS: [] }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

const NOW = '2026-11-12T00:00:00.000Z';
let app: ReturnType<typeof openAppDatabase>;

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  setActiveLedgerId('default');
  for (const id of ['t1', 't2']) {
    app.connection.exec(`
      INSERT INTO transactions (id, ledger_id, type, amount, currency, date, created_at, updated_at)
        VALUES ('${id}', 'default', 'expense', 10, 'MYR', '${NOW}', '${NOW}', '${NOW}');
    `);
  }
});

afterEach(() => app.close());

const newProfile = (name = 'Me') =>
  taxReliefRepository.createProfile({
    country: 'MY',
    year: 2026,
    name,
    answers: { marital: 'single' },
  });

describe('tax relief storage', () => {
  it('reads back a profile with its answers and income', () => {
    const id = newProfile();
    taxReliefRepository.updateProfile(id, { income: { salary: 84_000, confirmed: true } });
    expect(taxReliefRepository.listProfiles()).toEqual([
      expect.objectContaining({
        id,
        country: 'MY',
        year: 2026,
        answers: { marital: 'single' },
        income: { salary: 84_000, confirmed: true },
      }),
    ]);
  });

  it('keeps an entry on one line of a profile, moving it when claimed elsewhere', () => {
    const id = newProfile();
    taxReliefRepository.claimTransactions(id, 'lifestyle', ['t1', 't2', 't1']);
    taxReliefRepository.claimTransactions(id, 'sports', ['t2']);
    const claims = taxReliefRepository.listClaims();
    expect(claims.map((claim) => [claim.transactionId, claim.reliefKey]).sort()).toEqual([
      ['t1', 'lifestyle'],
      ['t2', 'sports'],
    ]);
  });

  it('lets the same entry count in two profiles (a spouse’s return)', () => {
    const mine = newProfile('Me');
    const spouse = newProfile('Spouse');
    taxReliefRepository.claimTransactions(mine, 'lifestyle', ['t1']);
    taxReliefRepository.claimTransactions(spouse, 'lifestyle', ['t1']);
    expect(taxReliefRepository.listClaims()).toHaveLength(2);
  });

  it('keeps typed-in amounts, edits and removes claims, and deletes a profile with its claims', () => {
    const id = newProfile();
    const manual = taxReliefRepository.addManualClaim(id, {
      reliefKey: 'epf',
      amount: 4_000,
      label: 'EPF statement',
    });
    taxReliefRepository.claimTransactions(id, 'lifestyle', ['t1']);
    taxReliefRepository.updateClaim(manual, { amount: 3_500 });
    expect(taxReliefRepository.listClaims().find((claim) => claim.id === manual)).toMatchObject({
      transactionId: null,
      amount: 3_500,
      label: 'EPF statement',
    });
    taxReliefRepository.removeClaims([manual]);
    expect(taxReliefRepository.listClaims()).toHaveLength(1);

    taxReliefRepository.deleteProfile(id);
    expect(taxReliefRepository.listProfiles()).toEqual([]);
    const live = app.connection
      .prepare('SELECT COUNT(*) AS n FROM tax_claims WHERE deleted_at IS NULL')
      .get() as { n: number };
    expect(live.n).toBe(0);
  });

  it('keeps a typed-in amount’s receipt photo on the claim (migration 104)', () => {
    const id = newProfile();
    const withPhoto = taxReliefRepository.addManualClaim(id, {
      reliefKey: 'medical_serious',
      amount: 850,
      label: 'Clinic bill',
      receiptUri: 'receipts/clinic.jpg',
    });
    const without = taxReliefRepository.addManualClaim(id, {
      reliefKey: 'lifestyle',
      amount: 120,
      label: 'Gym',
    });
    const claim = (claimId: string) =>
      taxReliefRepository.listClaims().find((entry) => entry.id === claimId);
    expect(claim(withPhoto)?.receiptUri).toBe('receipts/clinic.jpg');
    expect(claim(without)?.receiptUri).toBeNull();

    taxReliefRepository.updateClaim(without, { receiptUri: 'receipts/gym.jpg' });
    expect(claim(without)?.receiptUri).toBe('receipts/gym.jpg');
    taxReliefRepository.updateClaim(withPhoto, { receiptUri: null });
    expect(claim(withPhoto)?.receiptUri).toBeNull();
  });

  it('shows only the open ledger’s profiles', () => {
    newProfile();
    setActiveLedgerId('work');
    expect(taxReliefRepository.listProfiles()).toEqual([]);
    setActiveLedgerId('default');
    expect(taxReliefRepository.listProfiles()).toHaveLength(1);
  });
});

describe('country registries', () => {
  it('gives every country the app offers its rules, in the same order', () => {
    expect(TAX_COUNTRIES.map((country) => country.code)).toEqual(
      TAX_COUNTRY_RULES.map((country) => country.code),
    );
    for (const country of TAX_COUNTRY_RULES) {
      for (const { year } of country.years) {
        expect(country.rules(year, country.defaultAnswers())).not.toBeNull();
      }
    }
  });
});
