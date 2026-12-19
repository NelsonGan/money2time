import type { LedgerPeople, LedgerPerson } from '~/features/sharedLedgers/lib/ledgerPeople';
import type { BackupData } from '~/services/dataManagementService';
import { withWebDashboardLedgerPeople } from '~/services/webDashboardLedgerPeople';

// What the Web Dashboard is told about a shared ledger's people. Pure: no
// database, no React.

function person(memberId: string | null, name: string, color: string): LedgerPerson {
  return {
    memberId,
    name,
    named: true,
    avatarUri: null,
    avatarFileUri: null,
    role: memberId ? 'member' : 'owner',
    isSelf: memberId === null,
    color,
  };
}

const owner = person(null, 'Nelson Gan', '#4F8A8B');
const aisha = person('user-a', 'Aisha Rahman', '#7A6FB0');
const people: LedgerPeople = {
  ledgerId: 'home',
  people: [owner, aisha],
  personFor: (memberId) =>
    memberId === 'user-a' ? aisha : memberId ? person(memberId, 'Member', '#C07A3A') : owner,
};

function backup(transactions: Record<string, unknown>[]): BackupData {
  return {
    version: 3,
    exportedAt: '2026-12-07T00:00:00.000Z',
    tables: {
      ledgers: [{ id: 'home' }],
      accounts: [],
      account_groups: [],
      categories: [],
      transactions,
      transaction_splits: [],
      recurring_rules: [],
      settings: [],
      monthly_wage_settings: [],
    },
  };
}

describe('withWebDashboardLedgerPeople', () => {
  it('lists the ledger’s people, then anyone only found on an entry', () => {
    const peopleFor = jest.fn(() => people);
    const data = withWebDashboardLedgerPeople(
      backup([
        { id: 't1', member_id: null },
        { id: 't2', member_id: 'user-a' },
        { id: 't3', member_id: 'user-gone' },
        { id: 't4', member_id: 'user-deleted', deleted_at: '2026-12-01' },
      ]),
      peopleFor,
    );
    expect(peopleFor).toHaveBeenCalledWith('home');
    const rows = (data.tables as unknown as Record<string, Record<string, unknown>[]>)
      .web_ledger_people;
    expect(rows).toEqual([
      {
        id: 'owner',
        member_id: null,
        name: 'Nelson Gan',
        label: 'Nelson',
        color: '#4F8A8B',
        role: 'owner',
        is_self: true,
        current: true,
        sort_order: 0,
      },
      {
        id: 'user-a',
        member_id: 'user-a',
        name: 'Aisha Rahman',
        label: 'Aisha',
        color: '#7A6FB0',
        role: 'member',
        is_self: false,
        current: true,
        sort_order: 1,
      },
      {
        id: 'user-gone',
        member_id: 'user-gone',
        name: 'Member',
        label: 'Member',
        color: '#C07A3A',
        role: 'member',
        is_self: false,
        current: false,
        sort_order: 2,
      },
    ]);
  });

  it('adds nothing outside a shared ledger', () => {
    const data = backup([{ id: 't1', member_id: null }]);
    expect(withWebDashboardLedgerPeople(data, () => null)).toBe(data);
  });

  it('never falls back to the currently open ledger when the exported ledger is missing', () => {
    const data = backup([]);
    delete data.tables.ledgers;
    const peopleFor = jest.fn(() => people);
    expect(withWebDashboardLedgerPeople(data, peopleFor)).toBe(data);
    expect(peopleFor).not.toHaveBeenCalled();
  });
});
