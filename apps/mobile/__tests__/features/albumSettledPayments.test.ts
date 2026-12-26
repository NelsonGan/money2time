import { DEFAULT_ALBUM_CATEGORY_LIST } from '~/features/albums/lib/albumCategories';
import { type GroupEnv, projectGroup } from '~/features/albums/services/albumGroupSync';
import { saveSharedLedger } from '~/features/cloudSync/services/sharedLedgerStore';
import { getDb, getSQLite } from '~/lib/db/client';
import { albumGroupsRepository } from '~/lib/repositories/albumGroupsRepository';
import type { AlbumExpense } from '~/types';

import { groupRows } from '../helpers/albumGroupRows';
import { openAppDatabase } from '../helpers/appDatabase';

// Money that was paid stays paid: whatever happens to a trip's bills, and
// whatever the day's rates are, a payment the user did not touch stays on its
// account, at what it came to there. Random histories, checked after each step.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));
jest.mock('~/features/cloudSync/services/cloudSyncApi', () => ({
  CloudSyncApiError: class extends Error {},
}));
jest.mock('~/services/userAssets', () => ({
  getProfileAvatarUri: () => null,
  getAlbumCoverUri: () => null,
}));

const TRIP = 'trip';
const NOW = '2026-11-12T00:00:00.000Z';
const ACCOUNTS: Record<string, string> = {
  bank: 'MYR',
  wallet: 'MYR',
  baht: 'THB',
  dollars: 'USD',
  savings: 'USD',
};
const NAMES = Object.keys(ACCOUNTS);

function randomOf(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

interface Paid {
  amount: number;
  account: string;
  /** What reached or left the account, in its money; null while no entry says it. */
  value: number | null;
  /** Paid by the user, not to them. */
  out: boolean;
}

function runHistory(seed: number, steps: number): string[] {
  const random = randomOf(seed * 7919);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)];
  const app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  app.connection.exec(`
    INSERT INTO albums (id, ledger_id, name, is_active, sort_order, created_at, updated_at)
      VALUES ('${TRIP}', 'default', 'Trip', 1, 0, '${NOW}', '${NOW}');`);
  saveSharedLedger({
    ledgerId: TRIP,
    shareId: 'share-trip',
    role: 'owner',
    name: 'Trip',
    ownerName: 'Me',
    memberCount: 2,
    active: true,
    userId: 'u-me',
    ownerUserId: 'u-me',
    kind: 'album',
  });
  groupRows.createMember(TRIP, { id: 'me', name: 'Me', userId: 'u-me' });
  groupRows.createMember(TRIP, { id: 'aisha', name: 'Aisha', userId: 'u-aisha' });

  const done: string[] = [];
  const seen = new Map<string, Paid>();
  let bills = 0;
  let acts = 0;
  let before = new Map<string, Paid>();
  /** Every payment on a bill, as the user's entries show it now. */
  const paid = (): Map<string, Paid> => {
    const now = new Map<string, Paid>();
    for (const row of app.all(
      `SELECT s.settlement_id AS id, s.amount AS share, s.payback_account_id AS account,
          s.is_payer AS final, b.amount AS bill, b.account_id AS billAccount,
          b.account_amount AS charged, e.type, e.amount, e.to_amount, e.account_amount,
          e.account_id, e.to_account_id
         FROM transaction_splits s JOIN transactions b ON b.id = s.transaction_id
         LEFT JOIN transactions e ON e.id = s.paid_transaction_id AND e.deleted_at IS NULL
        WHERE s.deleted_at IS NULL AND b.deleted_at IS NULL AND s.settlement_id IS NOT NULL`,
    ) as Record<string, string | number | null>[]) {
      const paidOut = row.type === 'expense';
      const entry = row.type
        ? {
            amount: paidOut ? row.amount : row.share,
            account: paidOut ? row.account_id : row.to_account_id,
            value: paidOut ? (row.account_amount ?? row.amount) : (row.to_amount ?? row.amount),
          }
        : row.final
          ? { amount: row.bill, account: row.billAccount, value: row.charged ?? row.bill }
          : { amount: row.share, account: row.account, value: null };
      if (entry.account) {
        now.set(String(row.id), { ...entry, out: paidOut || !!row.final } as Paid);
      }
    }
    return now;
  };
  const save = (bill: Pick<AlbumExpense, 'id' | 'currency' | 'paidBy' | 'shares'>) =>
    groupRows.upsertExpense({
      ...bill,
      groupId: TRIP,
      date: '2026-11-12',
      note: bill.id,
      amount: Math.round(bill.shares.reduce((sum, share) => sum + share.amount, 0) * 100) / 100,
      category: 'food',
      createdBy: 'u-me',
    });

  try {
    for (let step = 0; step < steps; step += 1) {
      // Another day, other rates.
      const rates = { MYR: 1, THB: 5 + random() * 5, USD: 0.15 + random() * 0.15 };
      const env: GroupEnv = {
        userId: 'u-me',
        meLabel: 'Me',
        rateTable: { base: 'MYR', rates, asOfDate: null },
        reportingCurrency: 'MYR',
        currencyOf: (id) => ACCOUNTS[id] ?? null,
        defaultPaybackAccountId: 'bank',
        categoryIdFor: () => null,
        categories: DEFAULT_ALBUM_CATEGORY_LIST,
      };
      const all = albumGroupsRepository.listExpenses(TRIP);
      const live = all.filter((bill) => !bill.deletedAt);
      const touched = new Set<string>();
      let options: Parameters<typeof projectGroup>[2] = {};
      const roll = random();
      if (roll < 0.2 || !live.length) {
        const id = `b${(bills += 1)}`;
        const paidBy = random() < 0.6 ? 'me' : 'aisha';
        const share = () => 50 + Math.floor(random() * 500);
        save({
          id,
          currency: pick(['MYR', 'THB', 'USD']),
          paidBy,
          shares: [
            { memberId: 'me', amount: random() < 0.3 && paidBy === 'me' ? 0 : share() },
            { memberId: 'aisha', amount: share() },
          ].filter((item) => item.amount > 0),
        });
        const account = pick(NAMES);
        if (paidBy === 'me') options = { expenseId: id, hints: { entry: { accountId: account } } };
        done.push(`${id} paid by ${paidBy}${paidBy === 'me' ? ` from ${account}` : ''}`);
      } else if (roll < 0.5) {
        // One payment, or several bills settled in one act.
        const on = random() < 0.4 ? live.slice(-3) : [pick(live)];
        const account = pick(NAMES);
        acts += 1;
        on.forEach((bill, index) => {
          const from = bill.paidBy === 'me' ? 'aisha' : 'me';
          const share = bill.shares.find((item) => item.memberId === from)?.amount ?? 0;
          const id = on.length > 1 ? `act${acts}.${index}` : `act${acts}`;
          touched.add(id);
          groupRows.createSettlement({
            id,
            groupId: TRIP,
            expenseId: bill.id,
            fromMember: from,
            toMember: bill.paidBy,
            amount: Math.max(1, Math.round(share * pick([0.2, 0.5, 1, 0.999]) * 100) / 100),
            currency: bill.currency,
            date: '2026-11-13',
            createdBy: 'u-me',
            createdAt: new Date(Date.parse(NOW) + acts * 60000 + index).toISOString(),
          });
        });
        options = { hints: { accounts: new Map([...touched].map((id) => [id, account])) } };
        done.push(`${[...touched].join(', ')} on ${on.map((bill) => bill.id)} by ${account}`);
      } else if (roll < 0.7) {
        const bill = pick(live);
        const factor = pick([0.5, 0.8, 1.25, 2]);
        const shares = bill.shares.map((share) => ({
          ...share,
          amount: Math.max(1, Math.round(share.amount * factor * 100) / 100),
        }));
        save({ ...bill, shares });
        done.push(`${bill.id} x${factor}`);
      } else if (roll < 0.8) {
        const bill = pick(live);
        if (bill.paidBy !== 'me') continue;
        const account = pick(NAMES);
        options = { expenseId: bill.id, hints: { entry: { accountId: account } } };
        done.push(`${bill.id} moved to ${account}`);
      } else if (roll < 0.92) {
        const gone = all.filter((bill) => bill.deletedAt);
        if (gone.length && random() < 0.6) {
          app.connection.exec(
            `UPDATE album_expenses SET deleted_at = NULL WHERE id = '${gone[0].id}'`,
          );
          done.push(`${gone[0].id} restored`);
        } else {
          const bill = pick(live);
          groupRows.softDeleteExpense(TRIP, bill.id, 'u-aisha');
          done.push(`${bill.id} deleted`);
        }
      } else {
        done.push('another day');
      }
      projectGroup(TRIP, env, options);
      const now = paid();
      for (const [id, is] of now) {
        const was = seen.get(id);
        if (was && !touched.has(id)) {
          // A few cents say too little of a rate to grow back from. What the user
          // paid and a lowered bill had no room for a while is priced again: its
          // charge was on the bill's own entry, which went to another payment.
          const value =
            was.value === null || was.value < 1 || was.amount < 1 || (is.out && !before.has(id))
              ? null
              : (was.value * is.amount) / was.amount;
          if (
            is.account !== was.account ||
            // Whole cents, cut and grown again: far less than any day's rate.
            (value !== null &&
              is.value !== null &&
              Math.abs(is.value - value) > 0.02 + Math.abs(value) * 0.01)
          ) {
            return [
              `seed ${seed}`,
              ...done,
              `${id}: ${JSON.stringify(was)} became ${JSON.stringify(is)}`,
            ];
          }
        }
        seen.set(
          id,
          is.value === null && was?.value != null && was.account === is.account ? was : is,
        );
      }
      before = now;
      if (
        projectGroup(TRIP, {
          ...env,
          rateTable: { ...env.rateTable, rates: { MYR: 1, THB: 2, USD: 1 } },
        })
      ) {
        return [`seed ${seed}`, ...done, 'a second sync wrote again'];
      }
    }
    return [];
  } finally {
    app.close();
  }
}

it('a payment the user does not touch stays where it is, at what it came to', () => {
  const failures: string[][] = [];
  for (let seed = 1; seed <= 60 && failures.length < 3; seed += 1) {
    const failure = runHistory(seed, 16);
    if (failure.length) failures.push(failure);
  }
  expect(failures.map((failure) => failure.join('\n'))).toEqual([]);
});
