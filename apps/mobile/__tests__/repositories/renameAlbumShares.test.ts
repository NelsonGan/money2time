import { getDb, getSQLite } from '~/lib/db/client';
import { transactionSplitsRepository } from '~/lib/repositories/transactionSplitsRepository';

import { openAppDatabase } from '../helpers/appDatabase';

// Renaming an offline album's person, against real SQLite: the bills that
// name them without a link (a Friend group chip, a typed name, a bill added to
// the album later) follow the rename too, so Balances never splits one friend
// into two names.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

const NOW = '2026-12-05T00:00:00.000Z';

let app: ReturnType<typeof openAppDatabase>;

function addBill(id: string, inAlbum: string | null) {
  app.connection.exec(`
    INSERT INTO transactions (id, ledger_id, type, amount, currency, date, created_at, updated_at)
      VALUES ('${id}', 'default', 'expense', 40, 'MYR', '${NOW}', '${NOW}', '${NOW}');
  `);
  if (inAlbum) {
    app.connection.exec(`
      INSERT INTO album_transactions (id, album_id, transaction_id, created_at, updated_at)
        VALUES ('at-${id}', '${inAlbum}', '${id}', '${NOW}', '${NOW}');
    `);
  }
}

function addShare(id: string, transactionId: string, name: string, memberId: string | null) {
  app.connection.exec(`
    INSERT INTO transaction_splits
      (id, transaction_id, person_name, amount, is_self, album_member_id, created_at, updated_at)
      VALUES ('${id}', '${transactionId}', '${name}', 20, 0,
        ${memberId ? `'${memberId}'` : 'NULL'}, '${NOW}', '${NOW}');
  `);
}

const nameOf = (id: string) =>
  transactionSplitsRepository
    .listByTransactionId(id.split(':')[0])
    .find((split) => split.id === id.split(':')[1])?.personName;

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  app.connection.exec(`
    INSERT INTO albums (id, ledger_id, name, is_active, sort_order, created_at, updated_at)
      VALUES ('trip', 'default', 'Trip', 1, 0, '${NOW}', '${NOW}');
  `);
});

afterEach(() => app.close());

describe('renaming an offline album person', () => {
  it('renames linked shares and links the album bills that only name them', () => {
    addBill('linked', 'trip');
    addShare('s1', 'linked', 'Sam', 'p-sam');
    addBill('fromGroup', 'trip');
    addShare('s2', 'fromGroup', 'sam', null);
    addBill('elsewhere', null);
    addShare('s3', 'elsewhere', 'Sam', null);
    addBill('other', 'trip');
    addShare('s4', 'other', 'Samira', null);

    transactionSplitsRepository.renameAlbumShares('p-sam', 'Samuel', {
      albumId: 'trip',
      previousName: 'Sam',
    });

    expect(nameOf('linked:s1')).toBe('Samuel');
    expect(nameOf('fromGroup:s2')).toBe('Samuel');
    // Not this album's bill, and not this person: left alone.
    expect(nameOf('elsewhere:s3')).toBe('Sam');
    expect(nameOf('other:s4')).toBe('Samira');

    // Linked now, so the next rename needs no name match.
    transactionSplitsRepository.renameAlbumShares('p-sam', 'Sammy');
    expect(nameOf('fromGroup:s2')).toBe('Sammy');
  });

  it('matches names case-insensitively beyond ASCII', () => {
    addBill('dinner', 'trip');
    addShare('s1', 'dinner', 'élodie', null);
    transactionSplitsRepository.renameAlbumShares('p-elo', 'Élodie B', {
      albumId: 'trip',
      previousName: 'Élodie',
    });
    expect(nameOf('dinner:s1')).toBe('Élodie B');
  });
});
