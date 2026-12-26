import { DEFAULT_ALBUM_CATEGORY_LIST } from '~/features/albums/lib/albumCategories';
import { localBill } from '~/features/albums/lib/albumGroup';
import {
  openShares,
  pairwiseDebts,
  recordPaymentRows,
  settleDebt,
  simplifyDebts,
} from '~/features/albums/lib/groupDebts';
import {
  evenGroupPayments,
  type GroupEnv,
  type projectGroup as projectEntries,
} from '~/features/albums/services/albumGroupSync';
import { saveSharedLedger } from '~/features/cloudSync/services/sharedLedgerStore';
import { getDb, getSQLite } from '~/lib/db/client';
import { albumGroupsRepository } from '~/lib/repositories/albumGroupsRepository';

import { groupRows } from '../helpers/albumGroupRows';
import { openAppDatabase } from '../helpers/appDatabase';
import { projectAsSaved } from '../helpers/projectAsSaved';

// A shared album's group through many random histories, as a user's phone
// sees them: bills added, edited (amount, payer, currency) and deleted, debts
// paid in full or in part, Record a payment past what is owed, payments
// undone, Simplify turned on and off, rates moving, in ringgit and baht. After
// every change the user's own entries must be what the group says, and stay
// so: a second pass writes nothing, and another phone of theirs, starting
// from the same group, holds the same bills, shares and payments.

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

const NOW = '2026-11-12T00:00:00.000Z';
const GROUP = 'bali';
const SELF = 'me';
/** Ben has left: his row and bills stay. */
const MEMBERS: Record<string, string | null> = {
  me: 'u-me',
  aisha: 'u-aisha',
  ben: null,
  cara: 'u-cara',
};
const PEOPLE = Object.keys(MEMBERS);
const ACCOUNTS = ['cash', 'bank', 'thb', null];

const baseEnv: GroupEnv = {
  userId: 'u-me',
  meLabel: 'Me',
  rateTable: { base: 'MYR', rates: { MYR: 1, THB: 7.5 }, asOfDate: null },
  reportingCurrency: 'MYR',
  currencyOf: (id) => (id === 'thb' ? 'THB' : 'MYR'),
  defaultPaybackAccountId: 'bank',
  categoryIdFor: () => 'food',
  categories: DEFAULT_ALBUM_CATEGORY_LIST,
};

/** The user's own bills and payments were saved on this phone, from 'cash'. */
const projectGroup = (...args: Parameters<typeof projectEntries>) =>
  projectAsSaved('cash', ...args);

type Phone = ReturnType<typeof openAppDatabase>;

/** Works on `phone` from now on. */
function onPhone(phone: Phone): Phone {
  (getSQLite as jest.Mock).mockReturnValue(phone.db);
  (getDb as jest.Mock).mockReturnValue(phone.orm);
  saveSharedLedger({
    ledgerId: GROUP,
    shareId: 'share-bali',
    role: 'owner',
    name: 'Bali trip',
    ownerName: 'Me',
    memberCount: PEOPLE.length,
    active: true,
    userId: 'u-me',
    ownerUserId: 'u-me',
    kind: 'album',
  });
  return phone;
}

function newPhone(): Phone {
  const phone = onPhone(openAppDatabase());
  phone.connection.exec(`
    INSERT INTO albums (id, ledger_id, name, is_active, sort_order, created_at, updated_at)
      VALUES ('${GROUP}', 'default', 'Bali trip', 1, 0, '${NOW}', '${NOW}');
  `);
  for (const [id, userId] of Object.entries(MEMBERS)) {
    groupRows.createMember(GROUP, { id, name: id, userId });
  }
  return phone;
}

/** The group's rows as Cloud Sync brings them to another phone. */
function copyGroup(from: Phone, to: Phone) {
  for (const table of ['album_expenses', 'album_settlements', 'album_groups']) {
    for (const row of from.all(`SELECT * FROM ${table}`)) {
      const columns = Object.keys(row);
      to.connection
        .prepare(
          `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
        )
        .run(...(columns.map((column) => row[column]) as (string | number | null)[]));
    }
  }
}

/** The user's entries and shares, as the next pass compares them. */
const ledger = (phone: Phone) => ({
  entries: phone.all(
    `SELECT id, type, amount, currency, account_id, from_account_id, to_account_id, to_amount,
        account_amount FROM transactions WHERE deleted_at IS NULL ORDER BY id`,
  ),
  shares: phone.all(
    `SELECT id, transaction_id, amount, share_amount, is_payer, paid_at, settlement_id,
        payback_account_id, paid_transaction_id, part_of_split_id
       FROM transaction_splits WHERE deleted_at IS NULL ORDER BY id`,
  ),
});

/** What another phone holds the same, whatever account each payment went through. */
const sameEverywhere = (phone: Phone) => {
  const { entries, shares } = ledger(phone);
  return {
    entries: entries
      .filter((entry) => entry.type !== 'transfer')
      .map(({ id, type, amount, currency }) => ({ id, type, amount, currency })),
    shares: shares.map(
      ({ payback_account_id: _a, paid_transaction_id: _t, transaction_id: _x, ...rest }) => rest,
    ),
  };
};

const cents = (value: unknown) => Math.round((value as number) * 100);

/** Everything wrong with the user's entries on `phone`, by the group's rows. */
function problemsOn(phone: Phone): string[] {
  const problems: string[] = [];
  const bills = albumGroupsRepository.listExpenses(GROUP);
  const settlements = albumGroupsRepository.listSettlements(GROUP);
  // Spending: the user's side of every bill, in its own currency.
  const want = new Map<string, number>();
  for (const bill of bills) {
    const side = bill.deletedAt ? null : localBill(bill, settlements, SELF);
    if (!side) continue;
    let total = cents(side.amount);
    for (const payment of side.payments) {
      if (payment.kind === 'sent_part') total += cents(payment.amount);
    }
    want.set(bill.currency, (want.get(bill.currency) ?? 0) + total);
  }
  const got = new Map<string, number>();
  for (const row of phone.all(
    "SELECT amount, currency FROM transactions WHERE deleted_at IS NULL AND type = 'expense'",
  )) {
    got.set(row.currency as string, (got.get(row.currency as string) ?? 0) + cents(row.amount));
  }
  for (const currency of new Set([...want.keys(), ...got.keys()])) {
    if ((want.get(currency) ?? 0) !== (got.get(currency) ?? 0)) {
      problems.push(`spending in ${currency}: ${got.get(currency)} for ${want.get(currency)}`);
    }
  }
  // Every entry a payment made belongs to a share that names it, and back.
  const live = new Set(
    phone.all('SELECT id FROM transactions WHERE deleted_at IS NULL').map((row) => row.id),
  );
  const named = new Set<unknown>();
  for (const share of phone.all(
    'SELECT id, paid_transaction_id FROM transaction_splits WHERE deleted_at IS NULL AND paid_transaction_id IS NOT NULL',
  )) {
    named.add(share.paid_transaction_id);
    if (!live.has(share.paid_transaction_id)) {
      problems.push(`share ${share.id} names a missing ${share.paid_transaction_id}`);
    }
  }
  for (const id of live) {
    if (String(id).includes(':') && !named.has(id)) problems.push(`no share names ${id}`);
  }
  // What came in and went out in one act meets on one account.
  const acts = new Map<string, { in: boolean; out: boolean; accounts: Set<unknown> }>();
  for (const leg of phone.all(
    `SELECT s.settlement_id AS id, s.payback_account_id AS account, s.is_payer AS payer,
        s.share_amount AS share, s.part_of_split_id AS part, t.account_id AS bill, t.currency
       FROM transaction_splits s JOIN transactions t ON t.id = s.transaction_id
      WHERE s.deleted_at IS NULL AND t.deleted_at IS NULL AND s.settlement_id LIKE '%.%'`,
  )) {
    const key = `${String(leg.id).split('.')[0]}|${leg.currency}`;
    const act = acts.get(key) ?? { in: false, out: false, accounts: new Set() };
    const sent = !!leg.payer || (leg.part != null && leg.share != null);
    act[sent ? 'out' : 'in'] = true;
    const account = leg.payer ? leg.bill : sent ? leg.account : (leg.account ?? leg.bill);
    // Money the user sent that someone else recorded waits on no account.
    if (account != null) act.accounts.add(account);
    acts.set(key, act);
  }
  for (const [key, act] of acts) {
    if (act.in && act.out && act.accounts.size > 1) {
      problems.push(`act ${key} on ${[...act.accounts].join(', ')}`);
    }
  }
  return problems;
}

/** A tiny fixed random source, so every run checks the same histories. */
function randomOf(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

/** One history of `steps` changes; what went wrong in it, with what it did. */
function runHistory(seed: number, steps: number): string[] {
  const random = randomOf(seed);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)];
  const phone = newPhone();
  const done: string[] = [];
  let env = baseEnv;
  let simplified = random() < 0.5;
  let bills = 0;
  let acts = 0;
  // An act recorded together, on the phone that recorded it with the account picked.
  const record = (
    rows: { expenseId: string | null; from: string; to: string; amount: number }[],
    currency: string,
  ) => {
    const by = pick(['u-me', 'u-aisha']);
    const account = pick(ACCOUNTS);
    const picked = new Map<string, string | null>();
    acts += 1;
    rows.forEach((row, index) => {
      const id = `act${acts}.${index}`;
      groupRows.createSettlement({
        id,
        groupId: GROUP,
        expenseId: row.expenseId,
        fromMember: row.from,
        toMember: row.to,
        amount: row.amount,
        currency,
        date: '2026-11-13',
        createdBy: by,
        createdAt: `2026-11-13T00:${String(acts).padStart(2, '0')}:00.000Z`,
      });
      if (by === 'u-me' && (row.from === SELF || row.to === SELF)) picked.set(id, account);
    });
    return { picked, by, account };
  };
  try {
    for (let step = 0; step < steps; step += 1) {
      const roll = random();
      const all = albumGroupsRepository.listExpenses(GROUP);
      const settlements = albumGroupsRepository
        .listSettlements(GROUP)
        .filter((item) => !item.deletedAt);
      const live = all.filter((bill) => !bill.deletedAt);
      const open = openShares(all, settlements);
      let picked = new Map<string, string | null>();
      if (roll < 0.35 || !live.length) {
        const id = `b${(bills += 1)}`;
        const paidBy = pick(PEOPLE.filter((member) => MEMBERS[member]));
        const on = PEOPLE.filter((member) => MEMBERS[member] && random() < 0.7);
        if (!on.length) on.push(paidBy);
        const amount = (100 + Math.floor(random() * 20000)) / 100;
        const each = Math.floor(cents(amount) / on.length);
        const currency = random() < 0.3 ? 'THB' : 'MYR';
        groupRows.upsertExpense({
          id,
          groupId: GROUP,
          date: '2026-11-12',
          note: id,
          amount,
          currency,
          category: 'food',
          paidBy,
          shares: on.map((memberId, index) => ({
            memberId,
            amount: (index ? each : cents(amount) - each * (on.length - 1)) / 100,
          })),
          createdBy: paidBy === SELF ? 'u-me' : pick(['u-aisha', 'u-cara', 'u-me']),
        });
        done.push(`${id}: ${paidBy} paid ${currency} ${amount} for ${on.join(', ')}`);
      } else if (roll < 0.45) {
        const bill = pick(live);
        const paidBy =
          random() < 0.3 ? pick(PEOPLE.filter((member) => MEMBERS[member])) : bill.paidBy;
        const factor = pick([0.5, 0.8, 1.2, 2]);
        const currency = random() < 0.1 ? (bill.currency === 'MYR' ? 'THB' : 'MYR') : bill.currency;
        const shares = bill.shares.map((share) => ({
          memberId: share.memberId,
          amount: Math.round(share.amount * factor * 100) / 100,
        }));
        groupRows.upsertExpense({
          ...bill,
          amount: shares.reduce((sum, share) => sum + cents(share.amount), 0) / 100,
          currency,
          paidBy,
          shares,
          createdBy: pick(['u-aisha', 'u-me']),
        });
        done.push(`${bill.id} edited: ${paidBy} paid, x${factor}, in ${currency}`);
      } else if (roll < 0.5) {
        const bill = pick(live);
        groupRows.softDeleteExpense(GROUP, bill.id, 'u-aisha');
        done.push(`${bill.id} deleted`);
      } else if (roll < 0.72) {
        const debts = simplified ? simplifyDebts(open) : pairwiseDebts(open);
        if (!debts.length) continue;
        const debt = pick(debts);
        const amount =
          random() < 0.6 ? debt.amount : Math.max(0.01, Math.round(debt.amount * 50) / 100);
        const rows = settleDebt(open, { ...debt, amount }, { simplified });
        if (!rows.length) continue;
        const act = record(rows, debt.currency);
        picked = act.picked;
        done.push(
          `${debt.from} paid ${debt.to} ${debt.currency} ${amount} (by ${act.by}, into ${act.account})`,
        );
      } else if (roll < 0.82) {
        const from = pick(PEOPLE);
        const to = pick(PEOPLE.filter((member) => member !== from));
        const amount = (100 + Math.floor(random() * 10000)) / 100;
        const currency = random() < 0.3 ? 'THB' : 'MYR';
        const rows = recordPaymentRows(
          open,
          { from, to, amount, currency },
          [],
          Infinity,
          simplified,
        );
        if (!rows.length) continue;
        const act = record(rows, currency);
        picked = act.picked;
        done.push(
          `recorded ${from} paid ${to} ${currency} ${amount} (by ${act.by}, into ${act.account})`,
        );
      } else if (roll < 0.9) {
        if (!settlements.length) continue;
        const payment = pick(settlements);
        groupRows.softDeleteSettlement(GROUP, payment.id);
        done.push(`${payment.id} undone`);
      } else if (roll < 0.93) {
        const rate = pick([7, 7.5, 8]);
        env = { ...env, rateTable: { ...env.rateTable, rates: { MYR: 1, THB: rate } } };
        done.push(`THB at ${rate}`);
      } else if (roll < 0.96) {
        simplified = !simplified;
        groupRows.setSimplifyDebts(GROUP, simplified);
        done.push(`simplify ${simplified ? 'on' : 'off'}`);
      } else if (simplified) {
        // An even group closes itself (`evenGroupPayments`).
        for (const { row } of evenGroupPayments(GROUP)) {
          groupRows.createSettlement({
            id: row.id as string,
            groupId: GROUP,
            expenseId: row.expense_id as string,
            fromMember: row.from_member as string,
            toMember: row.to_member as string,
            amount: row.amount as number,
            currency: row.currency as string,
            date: row.date as string,
            createdBy: 'u-me',
          });
        }
        done.push('even group closed');
      }
      projectGroup(GROUP, env, { hints: { accounts: picked } });
      const problems = problemsOn(phone);
      const before = ledger(phone);
      // At another day's rates too: what moved once never moves again by itself.
      const nextDay = { ...env, rateTable: { ...env.rateTable, rates: { MYR: 1, THB: 11 } } };
      if (projectGroup(GROUP, nextDay)) {
        const after = ledger(phone);
        const rows = (side: typeof before) =>
          new Set([...side.entries, ...side.shares].map((row) => JSON.stringify(row)));
        const was = rows(before);
        const now = rows(after);
        problems.push(
          'a second pass wrote',
          ...[...was].filter((row) => !now.has(row)).map((row) => `- ${row}`),
          ...[...now].filter((row) => !was.has(row)).map((row) => `+ ${row}`),
        );
      }
      if (problems.length) return [`seed ${seed}`, ...done, ...problems];
    }
    // Another phone of the user's, from the same group.
    const other = newPhone();
    copyGroup(phone, other);
    projectGroup(GROUP, env);
    const problems = problemsOn(other);
    const there = JSON.stringify(sameEverywhere(other));
    onPhone(phone);
    if (JSON.stringify(sameEverywhere(phone)) !== there) problems.push('the other phone differs');
    other.close();
    return problems.length ? [`seed ${seed}`, ...done, ...problems] : [];
  } finally {
    phone.close();
  }
}

it('keeps the user’s entries what the group says, through many histories', () => {
  const failures: string[][] = [];
  for (let seed = 1; seed <= 60 && failures.length < 3; seed += 1) {
    const failure = runHistory(seed, 14);
    if (failure.length) failures.push(failure);
  }
  expect(failures.map((failure) => failure.join('\n'))).toEqual([]);
});
