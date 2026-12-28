import type * as AppContextModule from '~/context/AppContext';
import { holdingPosition } from '~/features/investments/lib/investmentMath';
import { getDb, getSQLite } from '~/lib/db/client';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import { albumsRepository } from '~/lib/repositories/albumsRepository';
import { exchangeRatesRepository } from '~/lib/repositories/exchangeRatesRepository';
import { investmentsRepository } from '~/lib/repositories/investmentsRepository';
import { transactionSplitsRepository } from '~/lib/repositories/transactionSplitsRepository';
import {
  type CreateTransactionInput,
  transactionsRepository,
} from '~/lib/repositories/transactionsRepository';
import type { TransactionSplit, TransactionWithRelations } from '~/types';

import { openAppDatabase } from '../helpers/appDatabase';
import { renderProvider, resetHooks } from '../helpers/hooksRuntime';

// Split bill and payback actions read back only the rows they wrote. These run
// the app's real provider and repositories on real SQLite and hold the result
// against a full reload: the same rows, fields, order and balances.

jest.mock('react', () => require('../helpers/hooksRuntime').hooksReact);
jest.mock('react-native', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-sqlite', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-splash-screen', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-file-system/next', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-secure-store', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-document-picker', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-sharing', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('~/services/haptics', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('~/services/notifications', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('~/services/autoBackup', () => ({
  registerBackgroundTask: jest.fn(),
  unregisterBackgroundTask: jest.fn(),
  runAutoBackupIfDue: async () => ({ skipped: true }),
}));
// No network: the rates are the ones stored below.
jest.mock('~/services/exchangeRates', () => ({
  ...jest.requireActual('~/services/exchangeRates'),
  runRateRefreshIfDue: async () => ({ skipped: true }),
  refreshRatesNow: async () => undefined,
}));
jest.mock('~/services/userAssetGc', () => ({
  runUserAssetGc: jest.fn(),
  runUserAssetGcBackfillOnce: jest.fn(),
}));
jest.mock('~/lib/db/client', () => ({
  getSQLite: jest.fn(),
  getDb: jest.fn(),
  initializeDatabase: () => ({ isDowngrade: false }),
}));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

const {
  AppProvider,
  useApp: readApp,
  useTransactions: readTransactions,
} = require('~/context/AppContext') as typeof AppContextModule;

let db: ReturnType<typeof openAppDatabase>;
let list: jest.SpyInstance;

const render = () => renderProvider(AppProvider as never);
const app = () => readApp();
const rows = () => readTransactions().transactions;
const row = (id: string) => rows().find((tx) => tx.id === id);
const splitsOf = (id: string) => row(id)?.splits ?? [];

/** Lets every deferred write and the reads after it finish. */
function settle() {
  for (let step = 0; step < 4; step += 1) {
    render();
    jest.advanceTimersByTime(1);
  }
  jest.advanceTimersByTime(400);
  render();
}

/** What is on screen is what a full reload would put there. */
function expectSameAsReload() {
  const calls = list.mock.calls.length;
  const reloaded = transactionsRepository.list();
  expect(rows().map((tx) => tx.id)).toEqual(reloaded.map((tx) => tx.id));
  expect(rows()).toEqual(reloaded);
  const balances = (all: { accountId: string; balance: number }[]) =>
    new Map(all.map(({ accountId, balance }) => [accountId, balance]));
  expect(balances(readTransactions().accountBalances)).toEqual(
    balances(accountsRepository.getBalances()),
  );
  list.mock.calls.length = calls;
}

type SplitDraftInput = AppContextModule.SplitDraftInput;
const me = (amount: number): SplitDraftInput => ({
  personName: null,
  amount,
  isSelf: true,
  paybackAccountId: null,
});
const friend = (name: string, amount: number, extra: Partial<SplitDraftInput> = {}) => ({
  personName: name,
  amount,
  isSelf: false,
  paybackAccountId: null,
  ...extra,
});
const expense = (amount: number, extra: Partial<CreateTransactionInput> = {}) =>
  ({
    type: 'expense',
    amount,
    currency: 'MYR',
    date: '2026-12-10',
    accountId: 'bank',
    categoryId: 'food',
    note: 'Dinner',
    ...extra,
  }) as CreateTransactionInput;
const draftOf = (split: TransactionSplit): SplitDraftInput => ({ ...split, paid: undefined });

function addBill(friends: SplitDraftInput[] = [friend('Ana', 30), friend('Ben', 30)]) {
  const id = app().createTransactionWithSplits(expense(90), [me(30), ...friends]);
  settle();
  return id;
}
/** A bill Ana paid, of which the user owes 40. */
function addFriendPaidBill() {
  const id = app().createTransactionWithSplits(expense(40, { accountId: null }), [
    me(40),
    friend('Ana', 0, { isPayer: true, shareAmount: 20 }),
    friend('Ben', 0, { shareAmount: 20 }),
  ]);
  settle();
  return id;
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2026-12-25T10:00:00.000Z') });
  db = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(db.db);
  (getDb as jest.Mock).mockReturnValue(db.orm);
  db.db.execSync(`
    INSERT INTO settings (id,app_user_id,currency_code,currency_symbol,created_at,updated_at)
      VALUES ('primary','test','MYR','RM','x','x');
    INSERT INTO categories (id,name,type,icon,created_at,updated_at)
      VALUES ('food','Food','expense','utensils','x','x');
    INSERT INTO accounts (id,name,type,currency,created_at,updated_at) VALUES
      ('bank','Bank','bank','MYR','x','x'),('cash','Cash','cash','MYR','x','x'),
      ('usd','Dollars','bank','USD','x','x'),('eur','Euros','bank','EUR','x','x');
  `);
  exchangeRatesRepository.setManualRate('MYR', 'USD', 0.23, '2026-12-01');
  exchangeRatesRepository.setManualRate('MYR', 'EUR', 0.21, '2026-12-01');
  list = jest.spyOn(transactionsRepository, 'list');
  render();
  settle();
  list.mockClear();
});
afterEach(() => {
  resetHooks();
  jest.restoreAllMocks();
  jest.useRealTimers();
  db.close();
});

const friendRow = (billId: string, name = 'Ana') =>
  splitsOf(billId).find((split) => split.personName === name && !split.paidAt)!;
const payerRow = (billId: string) => splitsOf(billId).find((split) => split.isPayer)!;

describe('each action reads back only what it wrote', () => {
  it.each<[string, () => void]>([
    ['a new bill', () => void addBill()],
    [
      'a new bill with a friend who paid into another account',
      () =>
        void addBill([
          friend('Ana', 30, {
            paybackAccountId: 'cash',
            paid: { paidAt: '2026-12-10T00:00:00.000Z', paidTransactionId: null },
          }),
          friend('Ben', 30),
        ]),
    ],
    [
      'Mark paid into the same account',
      () => app().markSplitPaid(friendRow(addBill()).id, { paybackAccountId: 'bank' }),
    ],
    [
      'Mark paid into an account in another currency',
      () => app().markSplitPaid(friendRow(addBill()).id, { paybackAccountId: 'usd' }),
    ],
    [
      'a part payment',
      () => app().recordSplitPayment(friendRow(addBill()).id, 12.5, { paybackAccountId: 'cash' }),
    ],
    [
      'undoing a part payment, which folds it back into the share',
      () => {
        const bill = addBill();
        app().recordSplitPayment(friendRow(bill).id, 12.5, { paybackAccountId: 'cash' });
        settle();
        app().markSplitUnpaid(splitsOf(bill).find((split) => split.paidAt)!.id);
      },
    ],
    [
      'another payback account',
      () => app().updateSplitPaybackAccount(friendRow(addBill()).id, 'eur'),
    ],
    [
      'removing a paid share',
      () => {
        const bill = addBill();
        const { id } = friendRow(bill);
        app().markSplitPaid(id, { paybackAccountId: 'cash' });
        settle();
        app().deleteSplit(id);
      },
    ],
    [
      'edited shares',
      () => {
        const bill = addBill();
        const [self, ana] = splitsOf(bill);
        app().updateTransactionSplits(bill, [
          { ...draftOf(self!), amount: 50 },
          { ...draftOf(ana!), personName: 'Anna' },
          friend('Cy', 10),
        ]);
      },
    ],
    [
      'paying a friend back in full, and undoing it',
      () => {
        const bill = addFriendPaidBill();
        app().recordPayBack(payerRow(bill).id, 40, { accountId: 'usd' });
        settle();
        expectSameAsReload();
        app().undoPayBackPayer(payerRow(bill).id);
      },
    ],
    [
      'paying a friend back in part, and undoing it',
      () => {
        const bill = addFriendPaidBill();
        app().recordPayBack(payerRow(bill).id, 15, { accountId: 'usd' });
        settle();
        expect(rows()).toHaveLength(3);
        expectSameAsReload();
        app().undoPayBackPart(splitsOf(bill).find((split) => split.partOfSplitId)!.id);
      },
    ],
    [
      'deleting a payback, which reopens the share',
      () => {
        const bill = addBill();
        app().markSplitPaid(friendRow(bill).id, { paybackAccountId: 'usd' });
        settle();
        app().deleteTransaction(rows().find((tx) => tx.type === 'transfer')!.id);
      },
    ],
    [
      'deleting a refund, which reopens the expense',
      () => {
        const id = app().createTransaction(expense(20, { reimbursable: true }));
        settle();
        app().markTransactionReimbursed(id, { accountId: 'cash' });
        settle();
        app().deleteTransaction(row(id)!.reimbursementTransactionId!);
      },
    ],
  ])('%s', (_name, act) => {
    transactionsRepository.createWithId('other', expense(5, { date: '2026-12-11' }));
    app().refreshAll();
    settle();
    list.mockClear();
    act();
    settle();
    expect(list).not.toHaveBeenCalled();
    expectSameAsReload();
  });

  it.each(['markSplitUnpaid', 'deleteSplit', 'deleteTransaction'] as const)(
    '%s takes out a fee the list was given back before the write',
    (action) => {
      const bill = addBill();
      const { id } = friendRow(bill);
      app().markSplitPaid(id, { paybackAccountId: 'cash' });
      settle();
      const transfer = rows().find((tx) => tx.type === 'transfer')!;
      // From another phone: stored, and not in the list when the user taps.
      transactionsRepository.createWithId('fee', expense(1, { feeOfId: transfer.id }));
      app()[action](action === 'deleteTransaction' ? transfer.id : id);
      app().refreshAll(); // a sync lands between the tap and its write
      render();
      expect(row('fee')).toBeDefined();
      list.mockClear();
      settle();
      expect(row('fee')).toBeUndefined();
      expect(row(transfer.id)).toBeUndefined();
      expect(list).not.toHaveBeenCalled();
      expectSameAsReload();
    },
  );
});

describe('the whole ledger is still read', () => {
  it('when a write fails halfway, and nothing of it stays', () => {
    const bill = addBill();
    list.mockClear();
    const before = transactionsRepository.list();
    list.mockClear();
    jest.spyOn(transactionSplitsRepository, 'update').mockImplementationOnce(() => {
      throw new Error('disk I/O error');
    });
    app().markSplitPaid(friendRow(bill).id, { paybackAccountId: 'cash' });
    settle();
    expect(list).toHaveBeenCalled();
    expect(rows()).toEqual(before);
    expectSameAsReload();
  });

  it('when the rows cannot be read back by id', () => {
    const bill = addBill();
    list.mockClear();
    jest.spyOn(transactionsRepository, 'listByIds').mockImplementationOnce(() => {
      throw new Error('disk I/O error');
    });
    app().markSplitPaid(friendRow(bill).id, { paybackAccountId: 'cash' });
    settle();
    expect(list).toHaveBeenCalledTimes(1);
    expectSameAsReload();
  });

  it("for a bill that is a shared album's", () => {
    const bill = addBill();
    db.db.runSync("UPDATE transactions SET album_group_id = 'group' WHERE id = ?", [bill]);
    app().refreshAll();
    settle();
    list.mockClear();
    app().markSplitPaid(friendRow(bill).id, { paybackAccountId: 'cash' });
    settle();
    expect(list).toHaveBeenCalledTimes(1);
    list.mockClear();
    app().deleteTransaction(rows().find((tx) => tx.type === 'transfer')!.id);
    settle();
    expect(list).toHaveBeenCalledTimes(1);
    expectSameAsReload();
  });
});

it('paying a part back on a bill in an album ends as a reload would show it', () => {
  const bill = addFriendPaidBill();
  const album = albumsRepository.create({ name: 'Trip' } as never);
  albumsRepository.addTransactions(album, [bill]);
  app().recordPayBack(payerRow(bill).id, 15, { accountId: 'usd' });
  settle();
  expectSameAsReload();
});

it('two quick taps on one share pay it once', () => {
  const bill = addBill();
  const { id } = friendRow(bill);
  app().markSplitPaid(id, { paybackAccountId: 'cash' });
  app().markSplitPaid(id, { paybackAccountId: 'cash' });
  settle();
  expect(rows()).toHaveLength(2);
  expectSameAsReload();
});

it('a second tap that finds the share already paid leaves no transfer behind', () => {
  const bill = addBill();
  const { id } = friendRow(bill);
  app().markSplitPaid(id, { paybackAccountId: 'cash' });
  render();
  app().refreshAll(); // a sync reloads before the write: the share reads as owed again
  render();
  app().markSplitPaid(id, { paybackAccountId: 'usd' });
  render();
  expect(rows()).toHaveLength(2);
  settle();
  expect(rows()).toHaveLength(2);
  expectSameAsReload();
});

it.each(['a plain delete', 'a new fee'])(
  '%s holds when a sync reloads before its write',
  (what) => {
    const bill = addBill();
    app().markSplitPaid(friendRow(bill).id, { paybackAccountId: 'cash' });
    const plain = app().createTransaction(expense(5));
    settle();
    const transfer = rows().find((tx) => tx.type === 'transfer')!;
    if (what === 'a new fee') {
      app().saveTransferFee(transfer, { amount: 1, side: 'from', categoryId: 'food' });
    } else {
      app().deleteTransaction(plain);
    }
    render();
    app().refreshAll();
    settle();
    expect(rows()).toHaveLength(what === 'a new fee' ? 4 : 2);
    expectSameAsReload();
  },
);

it.each(['marking a refund', 'undoing a refund'])(
  '%s holds when a sync reloads before its write',
  (what) => {
    const id = app().createTransaction(expense(20, { reimbursable: true }));
    settle();
    if (what === 'undoing a refund') {
      app().markTransactionReimbursed(id, { accountId: 'cash' });
      settle();
      app().unmarkTransactionReimbursed(id);
    } else {
      app().markTransactionReimbursed(id, { accountId: 'cash' });
    }
    render();
    app().refreshAll();
    settle();
    expect(rows()).toHaveLength(what === 'undoing a refund' ? 1 : 2);
    expectSameAsReload();
  },
);

describe('money paid back in parts', () => {
  const claim = (amount: number, extra: Partial<CreateTransactionInput> = {}) => {
    const id = app().createTransaction(expense(amount, { reimbursable: true, ...extra }));
    settle();
    return id;
  };
  const refundsOf = (id: string) => rows().filter((tx) => tx.reimbursementOfId === id);
  const paidOf = (id: string) => refundsOf(id).reduce((sum, tx) => sum + tx.amount, 0);
  const pay = (parts: { id: string; amount: number }[], date = '2026-12-24') => {
    app().recordReimbursements(parts, { accountId: 'cash', date });
    settle();
    // Each payment is newer than the last.
    jest.setSystemTime(Date.now() + 1000);
  };

  it('stays pending until the parts add up, then settles', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    expect(row(id)?.reimbursedAt).toBeNull();
    expect(refundsOf(id).map((tx) => [tx.amount, tx.date.slice(0, 10), tx.accountId])).toEqual([
      [40, '2026-12-24', 'cash'],
    ]);
    expectSameAsReload();
    pay([{ id, amount: 60 }]);
    expect(row(id)?.reimbursedAt).toBeTruthy();
    expect(paidOf(id)).toBe(100);
    expectSameAsReload();
  });

  it('records one payment over several claims', () => {
    const [a, b] = [claim(60), claim(400)];
    pay([
      { id: a, amount: 60 },
      { id: b, amount: 240 },
    ]);
    expect([row(a)?.reimbursedAt, row(b)?.reimbursedAt]).toEqual([expect.any(String), null]);
    expect([paidOf(a), paidOf(b)]).toEqual([60, 240]);
    expectSameAsReload();
  });

  it('never takes more than is left', () => {
    const id = claim(100);
    pay([{ id, amount: 70 }]);
    app().markTransactionReimbursed(id, { accountId: 'cash' });
    settle();
    expect(paidOf(id)).toBe(100);
    expect(row(id)?.reimbursedAt).toBeTruthy();
  });

  it('undoes the newest payment first', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    pay([{ id, amount: 60 }]);
    app().unmarkTransactionReimbursed(id);
    settle();
    expect(row(id)?.reimbursedAt).toBeNull();
    expect(refundsOf(id).map((tx) => tx.amount)).toEqual([40]);
    expectSameAsReload();
    app().unmarkTransactionReimbursed(id);
    settle();
    expect(refundsOf(id)).toEqual([]);
    expect(row(id)?.reimbursementTransactionId).toBeNull();
    expectSameAsReload();
  });

  it('undoes the newest payment even when the claim points at an older one', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    const older = refundsOf(id)[0].id;
    pay([{ id, amount: 60 }]);
    // As a sync can leave it when two phones each recorded a part.
    transactionsRepository.update(id, { reimbursedAt: null, reimbursementTransactionId: older });
    app().refreshAll();
    settle();
    app().unmarkTransactionReimbursed(id);
    settle();
    expect(refundsOf(id).map((tx) => tx.amount)).toEqual([40]);
    expect(row(id)?.reimbursementTransactionId).toBeNull();
    expectSameAsReload();
  });

  it('reopens on the part that is kept when one is deleted, and takes them all with the expense', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    pay([{ id, amount: 60 }]);
    const [first] = refundsOf(id).filter((tx) => tx.amount === 40);
    app().deleteTransaction(refundsOf(id).find((tx) => tx.amount === 60)!.id);
    settle();
    expect(row(id)).toMatchObject({ reimbursedAt: null, reimbursementTransactionId: null });
    expect(refundsOf(id)).toEqual([first]);
    expectSameAsReload();
    pay([{ id, amount: 10 }]);
    app().deleteTransaction(id);
    settle();
    expect(rows()).toEqual([]);
    expectSameAsReload();
  });

  it('leaves a part moved to another currency alone when the expense is saved again', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    app().updateTransaction(refundsOf(id)[0].id, { amount: 10, currency: 'USD' });
    settle();
    app().updateTransaction(id, { amount: 90, currency: 'MYR' });
    settle();
    expect(refundsOf(id)).toEqual([expect.objectContaining({ amount: 10, currency: 'USD' })]);
    app().markTransactionReimbursed(id, { accountId: 'cash' });
    settle();
    const last = refundsOf(id).find((tx) => tx.currency === 'MYR');
    expect([last?.amount, last?.reportingAmount]).toEqual([90, 90]);
    expectSameAsReload();
  });

  it('moves what a payment put into its account with the expense', () => {
    const id = claim(100);
    app().recordReimbursements([{ id, amount: 100 }], { accountId: 'usd' });
    settle();
    const before = refundsOf(id)[0].accountAmount!;
    app().updateTransaction(id, { amount: 50 });
    settle();
    expect(refundsOf(id)[0].accountAmount).toBeCloseTo(before / 2, 2);
    expectSameAsReload();
  });

  it('keeps the share that came back when the expense moves to another currency', () => {
    const [part, whole] = [claim(100), claim(100)];
    pay([{ id: part, amount: 40 }]);
    app().recordReimbursements([{ id: whole, amount: 40 }], { accountId: 'cash' });
    settle();
    jest.setSystemTime(Date.now() + 1000);
    app().recordReimbursements([{ id: whole, amount: 60 }], { accountId: 'bank' });
    settle();
    // The same money in dollars: what is in each account stays, to the cent.
    for (const id of [part, whole]) app().updateTransaction(id, { amount: 23, currency: 'USD' });
    settle();
    expect(row(part)?.reimbursedAt).toBeNull();
    expect(refundsOf(part)).toEqual([
      expect.objectContaining({ amount: 9.2, currency: 'USD', accountAmount: 40 }),
    ]);
    expect(row(whole)?.reimbursedAt).toBeTruthy();
    expect(
      refundsOf(whole)
        .map((tx) => [tx.accountId, tx.amount, tx.accountAmount])
        .sort(),
    ).toEqual([
      ['bank', 13.8, 60],
      ['cash', 9.2, 40],
    ]);
    expectSameAsReload();
  });

  it('names the account of the payment it keeps when the expense shrinks', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    app().recordReimbursements([{ id, amount: 60 }], { accountId: 'bank' });
    settle();
    app().updateTransaction(id, { amount: 30 });
    settle();
    expect(row(id)?.reimbursementAccountId).toBe('cash');
    expectSameAsReload();
  });

  it('points at a payment only when it settled the claim alone', () => {
    // An app from before parts gives the row pointed at the expense's full
    // amount on every edit, so it must find nothing to overwrite.
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    expect(row(id)?.reimbursementTransactionId).toBeNull();
    pay([{ id, amount: 60 }]);
    expect(row(id)).toMatchObject({
      reimbursedAt: expect.any(String),
      reimbursementTransactionId: null,
    });
    const whole = claim(50);
    pay([{ id: whole, amount: 50 }]);
    expect(row(whole)?.reimbursementTransactionId).toBe(refundsOf(whole)[0].id);
    expectSameAsReload();
  });

  it('records nothing when a claim changed since the sheet opened', () => {
    const [a, b] = [claim(100), claim(100)];
    const parts = [
      { id: a, amount: 100, currency: 'MYR' },
      { id: b, amount: 100, currency: 'MYR' },
    ];
    pay([{ id: b, amount: 50 }]);
    expect(app().recordReimbursements(parts, { accountId: 'cash' })).toBe(false);
    // Raised since: what was typed was meant to settle it.
    app().updateTransaction(a, { amount: 120 });
    settle();
    expect(
      app().recordReimbursements([{ id: a, amount: 100, left: 100 }], { accountId: 'cash' }),
    ).toBe(false);
    expect(
      app().recordReimbursements([{ id: a, amount: 100, currency: 'EUR' }], { accountId: 'cash' }),
    ).toBe(false);
    expect(
      app().recordReimbursements([{ id: a, amount: 100 }], { accountId: 'deleted-account' }),
    ).toBe(false);
    settle();
    expect([paidOf(a), paidOf(b)]).toEqual([0, 50]);
    expectSameAsReload();
  });

  it('records a payment once when it is sent twice, and none for a claim just deleted', () => {
    const id = claim(100);
    app().recordReimbursements([{ id, amount: 40 }], { accountId: 'cash' });
    app().recordReimbursements([{ id, amount: 40 }], { accountId: 'cash' });
    settle();
    expect(paidOf(id)).toBe(40);
    expectSameAsReload();
    const gone = claim(100);
    transactionsRepository.softDelete(gone);
    app().recordReimbursements([{ id: gone, amount: 100 }], { accountId: 'cash' });
    settle();
    expect(refundsOf(gone)).toEqual([]);
    expectSameAsReload();
  });

  it('follows a payment that is itself edited', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    pay([{ id, amount: 60 }]);
    const last = refundsOf(id).find((tx) => tx.amount === 60)!.id;
    app().updateTransaction(last, { amount: 10 });
    settle();
    expect(row(id)?.reimbursedAt).toBeNull();
    expectSameAsReload();
    app().updateTransaction(last, { amount: 60, accountId: 'bank' });
    settle();
    expect(row(id)).toMatchObject({
      reimbursedAt: expect.any(String),
      reimbursementAccountId: 'bank',
    });
    // No longer money in, so it pays nothing back.
    app().updateTransaction(last, { type: 'expense', categoryId: 'food' });
    settle();
    expect(row(id)?.reimbursedAt).toBeNull();
    pay([{ id, amount: 60 }]);
    expect(row(id)?.reimbursedAt).toBeTruthy();
    expectSameAsReload();
  });

  it('keeps a claim paid back when only the note of its payment changes', () => {
    const id = claim(100);
    pay([{ id, amount: 100 }]);
    // Lowered on an app from before parts, which left the claim paid back.
    transactionsRepository.update(refundsOf(id)[0].id, { amount: 90 });
    app().refreshAll();
    settle();
    app().updateTransaction(refundsOf(id)[0].id, { note: 'From work', amount: 90 });
    settle();
    expect(row(id)?.reimbursedAt).toBeTruthy();
    expectSameAsReload();
  });

  it('forgets an account that is deleted, without owing a paid back claim again', () => {
    const [part, whole] = [claim(100), claim(50)];
    pay([
      { id: part, amount: 40 },
      { id: whole, amount: 50 },
    ]);
    app().deleteAccount('cash');
    settle();
    const cleared = { reimbursementAccountId: null, reimbursementTransactionId: null };
    expect(row(part)).toMatchObject({ reimbursedAt: null, ...cleared });
    expect(row(whole)).toMatchObject({ reimbursedAt: expect.any(String), ...cleared });
    expectSameAsReload();
  });

  it('does not make up for a payment that went with its account', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    app().recordReimbursements([{ id, amount: 60 }], { accountId: 'bank' });
    settle();
    app().deleteAccount('cash');
    settle();
    app().updateTransaction(id, { amount: 101 });
    settle();
    expect(paidOf(id)).toBe(60);
    expect(row(id)?.reimbursedAt).toBeTruthy();
    expectSameAsReload();
  });

  it('treats a claim covered by two phones as paid back when it changes', () => {
    const [id, other] = [claim(100), claim(100)];
    for (const each of [id, other]) {
      pay([{ id: each, amount: 40 }]);
      pay([{ id: each, amount: 60 }]);
      transactionsRepository.update(each, { reimbursedAt: null });
    }
    app().refreshAll();
    settle();
    app().updateTransaction(id, { amount: 120 });
    settle();
    expect([paidOf(id), !!row(id)?.reimbursedAt]).toEqual([120, true]);
    app().deleteAccount('cash');
    settle();
    expect(row(other)?.reimbursedAt).toBeTruthy();
    expectSameAsReload();
  });

  it('takes a payment recorded a moment ago with a deleted claim', () => {
    const id = claim(100);
    app().recordReimbursements([{ id, amount: 40 }], { accountId: 'cash' });
    app().deleteTransaction(id);
    settle();
    expect(rows()).toEqual([]);
    expectSameAsReload();
  });

  it('lets go of a payment turned into an expense', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    const part = refundsOf(id)[0].id;
    app().updateTransaction(part, { type: 'expense', categoryId: 'food' });
    settle();
    expect(row(part)?.reimbursementOfId).toBeNull();
    app().deleteTransaction(id);
    settle();
    expect(rows().map((tx) => tx.id)).toEqual([part]);
    expectSameAsReload();
  });

  it('tells a dashboard showing the earlier payments that there is a new one', () => {
    const id = claim(100);
    pay([{ id, amount: 20 }]);
    const shown = row(id)?.updatedAt;
    pay([{ id, amount: 30 }]);
    expect(row(id)?.updatedAt).not.toBe(shown);
  });

  it('keeps the payments worth their share when only the rate changes', () => {
    const id = claim(100, { reportingCurrency: 'MYR', reportingAmount: 400, fxRate: 4 });
    pay([{ id, amount: 40 }]);
    app().updateTransaction(id, { reportingAmount: 450, fxRate: 4.5 });
    settle();
    pay([{ id, amount: 60 }]);
    const worth = refundsOf(id).reduce((sum, tx) => sum + (tx.reportingAmount ?? 0), 0);
    expect(worth).toBeCloseTo(row(id)!.reportingAmount!, 5);
    expectSameAsReload();
  });

  it('leaves what came back alone when only the rate changes', () => {
    const worth = { currency: 'EUR', reportingCurrency: 'MYR', reportingAmount: 400, fxRate: 4 };
    const id = claim(100, worth);
    pay([{ id, amount: 40 }]);
    pay([{ id, amount: 60 }]);
    app().updateTransaction(refundsOf(id).find((tx) => tx.amount === 60)!.id, { amount: 70 });
    settle();
    app().updateTransaction(id, { reportingAmount: 450, fxRate: 4.5 });
    settle();
    expect(paidOf(id)).toBe(110);
    expectSameAsReload();
  });

  it('keeps the rate a payment was given', () => {
    const worth = { currency: 'EUR', reportingCurrency: 'MYR', reportingAmount: 4000, fxRate: 4 };
    const id = claim(1000, worth);
    pay([{ id, amount: 500 }]);
    const part = refundsOf(id)[0].id;
    app().updateTransaction(part, { reportingAmount: 2001.5, fxRate: 4.003 });
    settle();
    app().updateTransaction(id, { reportingAmount: 4500, fxRate: 4.5 });
    settle();
    expect(row(part)).toMatchObject({ amount: 500, reportingAmount: 2001.5, fxRate: 4.003 });
    expectSameAsReload();
  });

  it('undoes the payment named, or nothing once it is gone', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    pay([{ id, amount: 30 }]);
    const first = refundsOf(id).find((tx) => tx.amount === 40)!.id;
    app().unmarkTransactionReimbursed(id, first);
    settle();
    app().unmarkTransactionReimbursed(id, first);
    settle();
    expect(refundsOf(id).map((tx) => tx.amount)).toEqual([30]);
    expectSameAsReload();
  });

  it('keeps step when the expense changes', () => {
    const id = claim(100);
    pay([{ id, amount: 40 }]);
    app().updateTransaction(id, { amount: 120 });
    settle();
    expect([row(id)?.reimbursedAt, paidOf(id)]).toEqual([null, 40]);
    app().updateTransaction(id, { amount: 30 });
    settle();
    expect(row(id)?.reimbursedAt).toBeTruthy();
    expect(paidOf(id)).toBe(30);
    expectSameAsReload();
    app().updateTransaction(id, { reimbursable: false });
    settle();
    expect(refundsOf(id)).toEqual([]);
    expectSameAsReload();
  });
});

it('a delete too big to read back row by row holds when a sync reloads before its write', () => {
  const ids = Array.from({ length: 501 }, (_, index) => `plain-${index}`);
  ids.forEach((id) => transactionsRepository.createWithId(id, expense(1)));
  transactionsRepository.createWithId('kept', expense(5));
  app().refreshAll();
  settle();
  app().deleteTransactionsBulk(ids);
  render();
  app().refreshAll();
  settle();
  expect(rows().map((tx) => tx.id)).toEqual(['kept']);
  expectSameAsReload();
});

// A small generator, so a failing sequence can be run again by its seed.
function randomFrom(seed: number) {
  let state = seed;
  const next = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  return {
    chance: (odds: number) => next() < odds,
    pick: <T>(items: readonly T[]): T | undefined => items[Math.floor(next() * items.length)],
    amount: (max: number) => Math.max(0.01, Math.round(next() * max * 100) / 100),
  };
}

const SEEDS = Array.from({ length: 24 }, (_, index) => index + 1);
it.each(SEEDS)('any sequence of taps ends as a reload would show it (seed %i)', (seed) => {
  const { chance, pick, amount } = randomFrom(seed);
  const days = ['2026-12-08', '2026-12-10', '2026-12-10T09:30:00.000', '2026-12-25'];
  const account = () => pick(['bank', 'cash', 'usd', 'eur'])!;
  for (let index = 0; index < 12; index += 1) {
    transactionsRepository.create(
      expense(amount(50), {
        date: pick(days)!,
        accountId: account(),
        currency: pick(['MYR', 'USD'])!,
        reimbursable: chance(0.4),
      }),
    );
  }
  db.db.execSync('UPDATE transactions SET day_order = 30000 WHERE rowid % 5 = 0');
  app().refreshAll();
  settle();

  const bills = () => rows().filter((tx) => tx.splits?.length);
  const shares = (wanted: (split: TransactionSplit, bill: TransactionWithRelations) => boolean) =>
    bills().flatMap((bill) => bill.splits!.filter((split) => wanted(split, bill)));
  const owedToMe = () =>
    pick(shares((s, bill) => !s.isSelf && !s.paidAt && !bill.splits!.some((o) => o.isPayer)));
  const payer = (paid: boolean) => pick(shares((s) => s.isPayer && !!s.paidAt === paid));

  const actions: Record<string, () => void> = {
    bill: () => {
      const [ana, ben, mine] = [amount(60), amount(60), amount(60)];
      const paid = { paidAt: '2026-12-10T00:00:00.000Z', paidTransactionId: null };
      app().createTransactionWithSplits(
        expense(chance(0.3) ? mine + ben : mine + ana + ben, {
          date: pick(days)!,
          accountId: account(),
          currency: pick(['MYR', 'USD', 'EUR'])!,
        }),
        [
          me(mine),
          friend('Ana', ana, chance(0.3) ? { paid, paybackAccountId: account() } : {}),
          friend('Ben', ben),
        ],
      );
    },
    friendPaid: () => {
      const mine = amount(60);
      app().createTransactionWithSplits(
        expense(mine, { date: pick(days)!, accountId: null, currency: pick(['MYR', 'USD'])! }),
        [me(mine), friend('Ana', 0, { isPayer: true, shareAmount: amount(60) })],
      );
    },
    markPaid: () => {
      const split = owedToMe();
      if (split) app().markSplitPaid(split.id, { paybackAccountId: account() });
    },
    partPaid: () => {
      const split = owedToMe();
      if (split)
        app().recordSplitPayment(split.id, amount(split.amount), { paybackAccountId: account() });
    },
    unpaid: () => {
      const split = pick(
        shares((s) => !s.isSelf && !!s.paidAt && !s.isPayer && s.shareAmount == null),
      );
      if (split) app().markSplitUnpaid(split.id);
    },
    paybackAccount: () => {
      const split = owedToMe();
      if (split) app().updateSplitPaybackAccount(split.id, account());
    },
    removeShare: () => {
      const split = pick(shares((s) => !s.isSelf && !s.isPayer && s.shareAmount == null));
      if (split) app().deleteSplit(split.id);
    },
    editShares: () => {
      const bill = pick(bills().filter((tx) => !tx.splits!.some((s) => s.isPayer)));
      if (!bill) return;
      const kept = bill.splits!.filter((s) => s.isSelf || chance(0.8));
      app().updateTransactionSplits(bill.id, [
        ...kept.map((s) => ({
          ...draftOf(s),
          personName: s.isSelf ? null : pick(['Ana', 'Zed'])!,
        })),
        ...(chance(0.4) ? [friend('Cy', amount(20))] : []),
      ]);
      if (chance(0.5)) app().updateTransaction(bill.id, { note: 'Edited', amount: amount(90) });
    },
    payBack: () => {
      const split = payer(false);
      const owed = split && splitsOf(split.transactionId).find((s) => s.isSelf)!.amount;
      if (split && owed) app().recordPayBack(split.id, owed, { accountId: account() });
    },
    undoPayBack: () => {
      const split = payer(true);
      if (split) app().undoPayBackPayer(split.id);
    },
    payBackPart: () => {
      const split = payer(false);
      if (split) app().recordPayBack(split.id, amount(30), { accountId: account() });
    },
    undoPayBackPart: () => {
      const split = pick(shares((s) => !!s.partOfSplitId && s.shareAmount != null));
      if (split) app().undoPayBackPart(split.id);
    },
    fee: () => {
      const transfer = pick(rows().filter((tx) => tx.type === 'transfer'));
      if (transfer)
        app().saveTransferFee(transfer, { amount: 1, side: 'from', categoryId: 'food' });
    },
    refund: () => {
      const tx = pick(rows().filter((item) => item.reimbursable && !item.reimbursedAt));
      if (tx) app().markTransactionReimbursed(tx.id, { accountId: account() });
    },
    remove: () => {
      const ids = [pick(rows())?.id, chance(0.5) ? pick(rows())?.id : undefined];
      app().deleteTransactionsBulk(ids.filter((id) => id !== undefined));
    },
    removeLinked: () => {
      const tx = pick(rows().filter((item) => item.type === 'transfer' || item.reimbursementOfId));
      if (tx) app().deleteTransaction(tx.id);
    },
  };
  const names = [...Object.keys(actions), 'bill', 'markPaid', 'partPaid', 'markPaid'];
  for (let step = 0; step < 40; step += 1) {
    const name = pick(names)!;
    actions[name]!();
    // Sometimes the next tap comes before this one is drawn, written or read
    // back, and sometimes a sync reloads everything in between.
    if (chance(0.7)) render();
    if (chance(0.15)) app().refreshAll();
    if (chance(0.3)) jest.advanceTimersByTime(pick([0, 1])!);
    if (chance(0.6)) {
      settle();
      expectSameAsReload();
    }
  }
  settle();
  expectSameAsReload();
});

describe('a payback into an investment tracked by its worth', () => {
  /** TNG GO+, holding 1,000. */
  const addFund = () => {
    const accountId = accountsRepository.create({
      name: 'GO+',
      type: 'investment',
      currency: 'MYR',
      includeInTotals: true,
      startingBalance: 0,
    });
    getSQLite().withTransactionSync(() => {
      investmentsRepository.insertHolding(
        {
          accountId,
          kind: 'savings',
          name: 'GO+',
          symbol: null,
          logoId: null,
          unit: 'value',
          currency: 'MYR',
          assetId: null,
          priceSource: 'manual',
        },
        true,
        {
          trade: {
            type: 'buy',
            date: '2026-12-01',
            quantity: 1000,
            price: 1,
            fee: 0,
            cashAmount: null,
            transfer: null,
          },
          price: null,
          priceDate: '2026-12-01',
        },
      );
    });
    return accountId;
  };
  /** What the fund holds and the cash beside it, as stored; and what is on screen of it. */
  const fund = (accountId: string) => {
    const holding = investmentsRepository.listHoldings().find((h) => h.accountId === accountId)!;
    const stored = investmentsRepository.listEntries([holding]);
    const shown = app().investmentEntries.filter((entry) => entry.holdingId === holding.id);
    expect(shown.map(({ id }) => id).sort()).toEqual(stored.map(({ id }) => id).sort());
    const { balance } = accountsRepository.getBalances().find((b) => b.accountId === accountId)!;
    return {
      value: holdingPosition(holding, stored).value,
      cash: balance + investmentsRepository.cashDelta(accountId),
    };
  };

  it('adds the whole share, and takes it back out on undo', () => {
    const go = addFund();
    const bill = addBill();
    const { id } = friendRow(bill);
    app().markSplitPaid(id, { paybackAccountId: go });
    settle();
    expect(fund(go)).toEqual({ value: 1030, cash: 0 });
    app().markSplitUnpaid(id);
    settle();
    expect(fund(go)).toEqual({ value: 1000, cash: 0 });
    expectSameAsReload();
  });

  it('adds a part payment, and takes it out when the share is removed', () => {
    const go = addFund();
    const bill = addBill();
    app().recordSplitPayment(friendRow(bill).id, 12.5, { paybackAccountId: go });
    settle();
    expect(fund(go)).toEqual({ value: 1012.5, cash: 0 });
    app().deleteSplit(splitsOf(bill).find((split) => split.paidAt)!.id);
    settle();
    expect(fund(go)).toEqual({ value: 1000, cash: 0 });
  });

  it('adds what a friend had already paid when the bill was saved', () => {
    const go = addFund();
    addBill([
      friend('Ana', 30, {
        paybackAccountId: go,
        paid: { paidAt: '2026-12-10T00:00:00.000Z', paidTransactionId: null },
      }),
      friend('Ben', 30),
    ]);
    expect(fund(go)).toEqual({ value: 1030, cash: 0 });
  });

  it('keeps the payback when its money was taken out since, and says why', () => {
    const go = addFund();
    const bill = addBill();
    const { id } = friendRow(bill);
    app().markSplitPaid(id, { paybackAccountId: go });
    settle();
    app().createTransaction(
      expense(1020, {
        // The day the payback came in, after it.
        date: '2026-12-25',
        type: 'transfer',
        accountId: null,
        fromAccountId: go,
        toAccountId: 'cash',
      }),
    );
    settle();
    expect(fund(go)).toEqual({ value: 10, cash: 0 });
    // As saving a bill does: told of the refusal, it leaves the amount alone.
    expect(app().markSplitUnpaid(id)).toBe(false);
    settle();
    expect(row(bill)?.amount).toBe(60);
    expectSameAsReload();
    expect(fund(go)).toEqual({ value: 10, cash: 0 });
    expect(splitsOf(bill).find((split) => split.id === id)?.paidAt).toBeTruthy();
  });

  it('refuses the second of two paybacks undone together when only one still fits', () => {
    const go = addFund();
    const bill = addBill();
    for (const name of ['Ana', 'Ben']) {
      app().markSplitPaid(friendRow(bill, name).id, { paybackAccountId: go });
      settle();
    }
    app().createTransaction(
      expense(1030, {
        date: '2026-12-25',
        type: 'transfer',
        accountId: null,
        fromAccountId: go,
        toAccountId: 'cash',
      }),
    );
    settle();
    expect(fund(go)).toEqual({ value: 30, cash: 0 });
    // Before either is written, as saving the bill's editor undoes them.
    const paid = splitsOf(bill).filter((split) => split.paidAt);
    expect(paid.map(({ id }) => app().markSplitUnpaid(id))).toEqual([true, false]);
    settle();
    expect(row(bill)?.amount).toBe(60);
    expect(splitsOf(bill).filter((split) => split.paidAt)).toHaveLength(1);
    expect(fund(go)).toEqual({ value: 0, cash: 0 });
    expectSameAsReload();
  });
});
