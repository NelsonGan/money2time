import { TAX_COUNTRIES } from '~/features/taxRelief/countries';
import { TAX_COUNTRY_RULES } from '~/features/taxRelief/countries/core';
import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { taxReliefRepository } from '~/lib/repositories/taxReliefRepository';

import { openAppDatabase } from '../helpers/appDatabase';

// Tax profiles and their claims on real SQLite (migrations 102, 104, 109 and
// 110): every claim is an amount, an entry is tagged to one amount of a
// profile at most (claiming it again moves it), and a profile takes its
// claims with it.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
// The setup screens are UI; the registry check below only needs the codes.
jest.mock('~/features/taxRelief/countries/malaysia/setup', () => ({ MALAYSIA_SETUP_STEPS: [] }));
jest.mock('~/features/taxRelief/countries/singapore/setup', () => ({ SINGAPORE_SETUP_STEPS: [] }));
jest.mock('~/features/taxRelief/components/TaxQuestions', () => ({ questionSteps: () => [] }));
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

const fromEntry = (transactionId: string, amount = 10) => ({
  transactionId,
  amount,
  label: `Entry ${transactionId}`,
  date: '2026-11-12',
});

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

  it('tags an entry to one line of a profile, leaving the amount it had elsewhere untagged', () => {
    const id = newProfile();
    taxReliefRepository.claimTransactions(id, 'lifestyle', [
      fromEntry('t1'),
      fromEntry('t2'),
      fromEntry('t1'),
    ]);
    taxReliefRepository.claimTransactions(id, 'sports', [fromEntry('t2', 99)]);
    const claims = taxReliefRepository.listClaims();
    expect(
      claims
        .map((claim) => [claim.transactionId, claim.reliefKey, claim.amount, claim.label])
        .sort(),
    ).toEqual(
      [
        ['t1', 'lifestyle', 10, 'Entry t1'],
        ['t2', 'sports', 99, 'Entry t2'],
        [null, 'lifestyle', 10, 'Entry t2'],
      ].sort(),
    );
  });

  it('tags an entry to one amount of a profile at most', () => {
    const id = newProfile();
    const first = taxReliefRepository.addManualClaim(id, {
      reliefKey: 'medical_serious',
      amount: 450,
      label: 'Dental',
      transactionId: 't1',
    });
    const second = taxReliefRepository.addManualClaim(id, {
      reliefKey: 'medical_serious',
      amount: 120,
      label: 'Checkup',
    });
    const claim = (claimId: string) =>
      taxReliefRepository.listClaims().find((entry) => entry.id === claimId);
    expect(claim(first)?.transactionId).toBe('t1');

    // Tagging t1 to the second takes it off the first, which keeps its amount.
    taxReliefRepository.tagClaim(second, 't1');
    expect(claim(second)).toMatchObject({ transactionId: 't1', amount: 120 });
    expect(claim(first)).toMatchObject({ transactionId: null, amount: 450 });

    taxReliefRepository.tagClaim(second, null);
    expect(claim(second)?.transactionId).toBeNull();
    // A new amount tagged to an entry another amount holds takes it over.
    taxReliefRepository.tagClaim(first, 't2');
    const third = taxReliefRepository.addManualClaim(id, {
      reliefKey: 'lifestyle',
      amount: 5,
      label: 'Third',
      transactionId: 't2',
    });
    expect(claim(third)?.transactionId).toBe('t2');
    expect(claim(first)?.transactionId).toBeNull();
  });

  it('lets the same entry count in two profiles (a spouse’s return)', () => {
    const mine = newProfile('Me');
    const spouse = newProfile('Spouse');
    taxReliefRepository.claimTransactions(mine, 'lifestyle', [fromEntry('t1')]);
    taxReliefRepository.claimTransactions(spouse, 'lifestyle', [fromEntry('t1')]);
    expect(taxReliefRepository.listClaims()).toHaveLength(2);
  });

  it('keeps typed-in amounts, edits and removes claims, and deletes a profile with its claims', () => {
    const id = newProfile();
    const manual = taxReliefRepository.addManualClaim(id, {
      reliefKey: 'epf',
      amount: 4_000,
      label: 'EPF statement',
    });
    taxReliefRepository.claimTransactions(id, 'lifestyle', [fromEntry('t1')]);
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

  it('keeps a claim’s receipts in order: the first in receipt_uri, the rest as JSON (109)', () => {
    const id = newProfile();
    const withPhotos = taxReliefRepository.addManualClaim(id, {
      reliefKey: 'medical_serious',
      amount: 850,
      label: 'Clinic bill',
      receiptUris: ['receipts/clinic.jpg', 'receipts/invoice.pdf', 'receipts/clinic.jpg'],
    });
    const without = taxReliefRepository.addManualClaim(id, {
      reliefKey: 'lifestyle',
      amount: 120,
      label: 'Gym',
    });
    const claim = (claimId: string) =>
      taxReliefRepository.listClaims().find((entry) => entry.id === claimId);
    const columns = (claimId: string) =>
      app.connection
        .prepare(
          'SELECT receipt_uri AS first, extra_receipt_uris AS rest FROM tax_claims WHERE id = ?',
        )
        .get(claimId) as { first: string | null; rest: string | null };
    expect(claim(withPhotos)?.receiptUris).toEqual(['receipts/clinic.jpg', 'receipts/invoice.pdf']);
    expect(columns(withPhotos)).toEqual({
      first: 'receipts/clinic.jpg',
      rest: '["receipts/invoice.pdf"]',
    });
    expect(claim(without)?.receiptUris).toEqual([]);
    expect(columns(without)).toEqual({ first: null, rest: null });

    taxReliefRepository.updateClaim(without, { receiptUris: ['receipts/gym.jpg'] });
    expect(claim(without)?.receiptUris).toEqual(['receipts/gym.jpg']);
    expect(columns(without).rest).toBeNull();
    taxReliefRepository.updateClaim(withPhotos, { receiptUris: [] });
    expect(claim(withPhotos)?.receiptUris).toEqual([]);

    // An older app that only knows receipt_uri cleared the first: the rest still read.
    app.connection
      .prepare(
        `UPDATE tax_claims SET receipt_uri = NULL, extra_receipt_uris = '["receipts/b.jpg"]' WHERE id = ?`,
      )
      .run(without);
    expect(claim(without)?.receiptUris).toEqual(['receipts/b.jpg']);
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
