import { notifyAlbumGroups } from '~/features/albums/services/albumGroupStore';
import { assistantGroupOf } from '~/features/assistant/lib/groupData';
import { getDb, getSQLite } from '~/lib/db/client';

import { groupRows } from '../../helpers/albumGroupRows';
import { openAppDatabase } from '../../helpers/appDatabase';

// The group the Assistant reads (get_group) is the one the album's page
// shows: a payment is one payment however many bills it ran along, and
// someone who left reads as having left.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));
jest.mock('~/services/userAssets', () => ({ getAlbumCoverUri: () => null }));
jest.mock('~/features/cloudSync/services/cloudSyncApi', () => ({
  CloudSyncApiError: class extends Error {},
}));

const GROUP = 'bali';
let app: ReturnType<typeof openAppDatabase>;

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  groupRows.createMember(GROUP, { id: 'me', name: 'Nelson', userId: 'u-me' });
  groupRows.createMember(GROUP, { id: 'ann', name: 'Ann', userId: 'u-ann' });
  // Ben left: his row stays, with no account.
  groupRows.createMember(GROUP, { id: 'ben', name: 'Ben', userId: null });
  for (const [id, paidBy, owes] of [
    ['dinner', 'ben', 'ann'],
    ['boat', 'me', 'ben'],
  ] as const) {
    groupRows.upsertExpense({
      id,
      groupId: GROUP,
      date: '2026-11-12',
      note: id,
      amount: 100,
      currency: 'MYR',
      paidBy,
      shares: [
        { memberId: paidBy, amount: 50 },
        { memberId: owes, amount: 50 },
      ],
      createdBy: 'u-me',
    });
  }
  notifyAlbumGroups();
});

afterEach(() => app.close());

it('reads a simplified payment along two bills as the one payment it was', () => {
  // Ann pays the user her simplified 50, through Ben: two rows, one payment.
  groupRows.createSettlements(
    GROUP,
    [
      { expenseId: 'dinner', fromMember: 'ann', toMember: 'ben', amount: 50, currency: 'MYR' },
      { expenseId: 'boat', fromMember: 'ben', toMember: 'me', amount: 50, currency: 'MYR' },
    ],
    { date: '2026-11-13', createdBy: 'u-ann' },
  );
  // And one undone, which is no payment at all.
  const [undone] = groupRows.createSettlements(
    GROUP,
    [{ expenseId: 'boat', fromMember: 'ben', toMember: 'me', amount: 5, currency: 'MYR' }],
    { date: '2026-11-14', createdBy: 'u-me' },
  );
  groupRows.softDeleteSettlement(GROUP, undone);
  notifyAlbumGroups();
  const group = assistantGroupOf({ ledgerId: GROUP, userId: 'u-me' }, 'Bali');
  expect(group.payments).toEqual([
    { date: '2026-11-13', from: 'ann', to: 'me', amount: 50, currency: 'MYR', bill: null },
  ]);
  expect(group.debts).toEqual([]);
});

it('names the bill a payment on one bill was for, and who has left', () => {
  groupRows.createSettlement({
    groupId: GROUP,
    expenseId: 'boat',
    fromMember: 'ben',
    toMember: 'me',
    amount: 20,
    currency: 'MYR',
    date: '2026-11-13',
    createdBy: 'u-me',
  });
  notifyAlbumGroups();
  const group = assistantGroupOf({ ledgerId: GROUP, userId: 'u-me' }, 'Bali');
  expect(group.payments).toEqual([
    { date: '2026-11-13', from: 'ben', to: 'me', amount: 20, currency: 'MYR', bill: 'boat' },
  ]);
  expect(group.members.map((member) => [member.id, member.self, member.left])).toEqual([
    ['me', true, false],
    ['ann', false, false],
    ['ben', false, true],
  ]);
});
