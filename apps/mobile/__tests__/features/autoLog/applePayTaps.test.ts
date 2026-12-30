// One card purchase reported by the Log Card Payment action and by the bank's
// notification: it must be logged once, whichever is handled first. Captures
// are stored as processAlerts.ts stores them (no resolution on notifications).
import {
  applePayCaptureId,
  checkApplePayTap,
  recordApplePayTap,
} from '~/features/autoLog/applePayTaps';
import type { AutoLogPendingEntry } from '~/features/transactions/lib/autoLog';
import { paymentAlertCapturesRepository } from '~/lib/repositories/paymentAlertCapturesRepository';
import {
  type CreateTransactionInput,
  transactionsRepository,
} from '~/lib/repositories/transactionsRepository';
import { reportError } from '~/services/errorReporting';
import {
  applyNotificationAiResults,
  type NotificationReviewDeps,
  settleNotificationsOfCardTaps,
  undoNotificationAiReview,
} from '~/services/notificationReview';
import {
  type NotificationScanHistoryEntry,
  readNotificationScanHistory,
  recordNotificationScan,
} from '~/services/notificationScanHistory';
import type { PaymentAlertPrefs, QuickEntryPrefs } from '~/types';

import { account, category } from './helpers';

jest.mock('~/services/errorReporting', () => ({ reportError: jest.fn() }));
jest.mock('~/services/notificationScanHistory', () => ({
  readNotificationScanHistory: jest.fn(),
  recordNotificationScan: jest.fn(),
  getNotificationScanHistoryGeneration: jest.fn(() => 0),
}));
jest.mock('~/lib/repositories/paymentAlertCapturesRepository', () => ({
  paymentAlertCapturesRepository: {
    getById: jest.fn(),
    getStored: jest.fn(),
    update: jest.fn(),
    insert: jest.fn(),
    listSince: jest.fn(),
  },
}));
jest.mock('~/lib/repositories/transactionsRepository', () => ({
  transactionsRepository: { getById: jest.fn(), getStored: jest.fn() },
}));

type Row = Record<string, unknown> & { id: string };
let history: Map<string, NotificationScanHistoryEntry>;
let captures: Map<string, Row>;
let transactions: Map<string, Row>;
let skipDuplicates: boolean;
/** Accounts the tap's shop could be, beside the cards. */
let wallets: ReturnType<typeof account>[];
const accounts = [
  account({ id: 'maybank', name: 'Maybank' }),
  account({ id: 'amex', name: 'Maybank 2 Gold Amex' }),
];
const at = (minute: number) => new Date(Date.UTC(2026, 11, 22, 4, minute)).toISOString();

const save = (input: CreateTransactionInput) => {
  const id = `tx${transactions.size + 1}`;
  transactions.set(id, { createdAt: at(30), updatedAt: at(30), ...input, id });
  return id;
};
const deps = (): NotificationReviewDeps => ({
  appUserId: 'user',
  generation: 0,
  getCurrent: () => ({
    appUserId: 'user',
    accounts,
    categories: [category()],
    quickEntryPrefs: { defaultExpenseCategoryId: 'c1' } as QuickEntryPrefs,
    paymentAlertPrefs: {
      version: 1,
      alertsEnabled: true,
      sources: {},
      ignorePhrases: [],
      aiReview: { enabled: true, logTypes: 'both', skipDuplicates, pairTransfers: true },
    } as PaymentAlertPrefs,
    createTransaction: (input, meta) => {
      const id = save(input);
      meta?.onNotificationReviewPersisted?.(id);
      return id;
    },
  }),
});

/** A tap as AutoLogSync handles it. */
function tap(id: string, minute: number, overrides: Partial<AutoLogPendingEntry> = {}) {
  const entry: AutoLogPendingEntry = {
    id,
    createdAt: at(minute),
    amountRaw: 'RM22.00',
    merchant: 'Mcdonalds-Sungei Wang',
    cardName: 'Maybank 2 Gold Amex',
    accountId: 'amex',
    categoryId: null,
    provisional: false,
    ...overrides,
  };
  const input = {
    type: 'expense',
    amount: 22,
    currency: 'MYR',
    date: entry.createdAt,
    accountId: entry.accountId ?? 'amex',
    note: entry.merchant,
    categoryId: entry.categoryId,
  } as CreateTransactionInput;
  const check = checkApplePayTap(entry, input, {
    skipDuplicates,
    accounts: [...accounts, ...wallets],
    history: [...history.values()],
  });
  if (check.action === 'skip') {
    recordApplePayTap(entry, input, {
      status: 'duplicate',
      transactionId: check.transactionId,
      duplicateOf: check.twinCaptureId,
      loggedAccountId: check.loggedAccountId,
    });
    if (check.edit) Object.assign(transactions.get(check.transactionId!)!, check.edit);
  } else {
    recordApplePayTap(entry, input, { status: 'logged', transactionId: save(input) });
  }
  return check;
}

function notify(id: string, minute: number, text = "RM22.00 at MCDONALDS-MUTIARA D' GERBANG") {
  captures.set(id, {
    id,
    channel: 'ios_alert',
    sourceKey: 'ios',
    sourceLabel: null,
    capturedAt: at(minute),
    nativeKey: null,
    status: 'pending',
    reason: 'mode_review',
    resolution: null,
    transactionId: null,
    duplicateOf: null,
    dedupeKey: id,
  });
  history.set(id, {
    id,
    capturedAt: at(minute),
    sourceLabel: null,
    text,
    result: 'pending',
    accountId: 'maybank',
    channel: 'ios_alert',
    amounts: [{ amount: 22, currency: 'MYR' }],
    selectedAmount: { amount: 22, currency: 'MYR' },
  });
}
const review = (id: string, note = "MCDONALDS-MUTIARA D' GERBANG") =>
  applyNotificationAiResults(
    [{ id, decision: 'expense', amount: 22, currency: 'MYR', note }],
    'both',
    deps(),
  );
const settle = () =>
  settleNotificationsOfCardTaps(deps() as Parameters<typeof settleNotificationsOfCardTaps>[0]);

beforeEach(() => {
  history = new Map();
  captures = new Map();
  transactions = new Map();
  skipDuplicates = true;
  wallets = [];
  const repo = jest.mocked(paymentAlertCapturesRepository);
  const get = (id: string) => (captures.get(id) ?? null) as never;
  repo.getById.mockImplementation(get);
  repo.getStored.mockImplementation(get);
  repo.insert.mockImplementation((input) => !!captures.set(input.id, { ...input }));
  repo.update.mockImplementation((id, input) => void Object.assign(captures.get(id)!, input));
  repo.listSince.mockImplementation(
    (since) => [...captures.values()].filter((row) => String(row.capturedAt) >= since) as never,
  );
  jest
    .mocked(transactionsRepository.getById)
    .mockImplementation((id) => (transactions.get(id) ?? null) as never);
  jest
    .mocked(transactionsRepository.getStored)
    .mockImplementation((id) => (transactions.get(id) ?? null) as never);
  jest.mocked(readNotificationScanHistory).mockImplementation(async () => [...history.values()]);
  jest
    .mocked(recordNotificationScan)
    .mockImplementation(async (_user, entry) => void history.set(entry.id, entry));
});

describe('a card purchase the bank also notifies about', () => {
  it('logs once when the tap is handled first', async () => {
    tap('1', 0);
    notify('alert', 1);
    expect(await review('alert')).toMatchObject({ expense: 0, duplicates: 1 });
    expect([...transactions.values()]).toMatchObject([{ accountId: 'amex' }]);
    expect(captures.get('alert')).toMatchObject({
      status: 'duplicate',
      duplicateOf: 'apple_pay-1',
    });
  });

  it("logs once when the notification is handled first, and moves it to the card's account", async () => {
    notify('alert', 1);
    await review('alert');
    expect(tap('1', 0)).toMatchObject({ action: 'skip', edit: { accountId: 'amex' } });
    expect([...transactions.values()]).toMatchObject([{ accountId: 'amex' }]);
    // The bank's second alert for it is still recognized after the move.
    notify('again', 2);
    expect(await review('again')).toMatchObject({ expense: 0, duplicates: 1 });
    // So is one that names no shop, still filed under the bank's account.
    notify('unnamed', 3, 'RM22.00 charged to your card');
    expect(await review('unnamed', '')).toMatchObject({ expense: 0, duplicates: 1 });
  });

  it('leaves the account of an entry the user confirmed or edited', async () => {
    notify('alert', 1);
    await review('alert');
    transactions.get('tx1')!.accountId = 'cash';
    expect(tap('1', 0)).toMatchObject({ action: 'skip', edit: null });
  });

  it('moves an entry a location was added to, and takes the category picked for the card', async () => {
    notify('alert', 1);
    await review('alert');
    Object.assign(transactions.get('tx1')!, { updatedAt: at(40), placeName: 'KLCC' });
    tap('1', 0, { categoryId: 'client-meals' });
    expect(transactions.get('tx1')).toMatchObject({
      accountId: 'amex',
      categoryId: 'client-meals',
      placeName: 'KLCC',
    });
  });

  it('logs a second tap whose first one took the notification more than 15 minutes ago', async () => {
    notify('alert', 10);
    await review('alert');
    expect(tap('1', 0).action).toBe('skip');
    expect(tap('2', 20).action).toBe('log');
    expect(transactions.size).toBe(2);
  });

  it('still sees an older notification took the tap, for one that names another shop', async () => {
    tap('1', 14, { accountId: 'maybank' });
    notify('alert', 0);
    expect(await settle()).toBe(1);
    notify('other', 16, 'RM22.00 at PETRONAS');
    expect(await review('other', 'PETRONAS')).toMatchObject({ expense: 1, duplicates: 0 });
  });

  it('keeps the purchase when a friend pays the same amount back into another account', async () => {
    notify('alert', 1);
    await review('alert');
    tap('1', 0, { accountId: 'maybank' });
    notify('payback', 5, 'You received RM22.00 from ALI');
    history.get('payback')!.accountId = 'cimb';
    const live = deps();
    const result = await applyNotificationAiResults(
      [{ id: 'payback', decision: 'income', amount: 22, currency: 'MYR', note: 'ALI' }],
      'both',
      {
        ...live,
        getCurrent: () => ({
          ...live.getCurrent(),
          accounts: [...accounts, account({ id: 'cimb', name: 'CIMB' })],
          saveTransactionEdit: async (id, input) => !!Object.assign(transactions.get(id)!, input),
        }),
      },
    );
    expect(result).toMatchObject({ income: 1, transfers: 0 });
    expect([...transactions.values()]).toMatchObject([
      { type: 'expense', accountId: 'maybank' },
      { type: 'income', accountId: 'cimb' },
    ]);
  });

  it.each([
    ['still pairs a card top-up with the account it arrived in', "Touch 'n Go", 'Touch n Go', 1],
    ['reads the shop from the notification when the tap has none', null, 'Touch n Go', 1],
    ['does not pair a shop that only shares a word', 'Touch Cafe', 'Touch Cafe', 0],
  ])('%s', async (_, merchant, shop, transfers) => {
    notify('alert', 1, `RM22.00 at ${shop}`);
    await review('alert', shop);
    expect(tap('1', 0, { accountId: 'maybank', merchant }).action).toBe('skip');
    notify('arrived', 2, 'You received RM22.00');
    history.get('arrived')!.accountId = 'tng';
    const live = deps();
    const result = await applyNotificationAiResults(
      [{ id: 'arrived', decision: 'income', amount: 22, currency: 'MYR' }],
      'both',
      {
        ...live,
        getCurrent: () => ({
          ...live.getCurrent(),
          accounts: [...accounts, account({ id: 'tng', name: "Touch 'n Go eWallet" })],
          saveTransactionEdit: async (id, input) => !!Object.assign(transactions.get(id)!, input),
        }),
      },
    );
    expect(result).toMatchObject({ transfers });
    expect([...transactions.values()].map((saved) => saved.type)).toEqual(
      transfers ? ['transfer'] : ['expense', 'income'],
    );
  });

  it('logs once when the notification was logged in another ledger', async () => {
    notify('alert', 1);
    await review('alert');
    jest.mocked(transactionsRepository.getById).mockReturnValue(null);
    expect(tap('1', 0).action).toBe('skip');
  });

  it('keeps two purchases of one amount as two, in either order', async () => {
    tap('1', 0);
    tap('2', 5);
    notify('a', 1);
    notify('b', 6);
    await review('a');
    await review('b');
    expect(transactions.size).toBe(2);

    captures.clear();
    history.clear();
    transactions.clear();
    notify('a', 1);
    await review('a');
    tap('1', 0);
    tap('2', 5);
    expect(transactions.size).toBe(2);
  });

  it('does not log the same tap again after the queue failed to clear', () => {
    tap('1', 0);
    expect(tap('1', 0)).toMatchObject({ action: 'skip', twinCaptureId: applePayCaptureId('1') });
    expect(transactions.size).toBe(1);
  });

  it('logs both when Skip duplicates is off', async () => {
    skipDuplicates = false;
    notify('alert', 1);
    await review('alert');
    expect(tap('1', 0).action).toBe('log');
    notify('late', 2);
    expect(await settle()).toBe(0);
  });

  it('logs the tap when the stored captures cannot be read', () => {
    jest.mocked(paymentAlertCapturesRepository.listSince).mockImplementation(() => {
      throw new Error('db closed');
    });
    expect(tap('1', 0).action).toBe('log');
    expect(reportError).toHaveBeenCalled();
  });
});

describe('a wallet topped up with a card tap', () => {
  const live = (): NotificationReviewDeps => ({
    ...deps(),
    getCurrent: () => ({
      ...deps().getCurrent(),
      accounts: [...accounts, account({ id: 'tng', name: 'TnG' })],
      saveTransactionEdit: async (id, input) => !!Object.assign(transactions.get(id)!, input),
    }),
  });
  const own = (id: string, direction: 'out' | 'in', note = '') =>
    applyNotificationAiResults(
      [
        {
          id,
          decision: 'ignore',
          reason: 'own_transfer',
          direction,
          amount: 22,
          currency: 'MYR',
          note,
        },
      ],
      'expense',
      live(),
    );
  const bank = (minute: number) => notify('bank', minute, 'RM22.00 charged at TNG-EWALLET');
  const wallet = (minute: number) => {
    notify('wallet', minute, "Reloaded RM22.00 to your Touch 'n Go eWallet");
    history.get('wallet')!.accountId = 'tng';
  };
  const topUp = () => tap('1', 0, { accountId: 'maybank', merchant: "Touch 'n Go" });
  const types = () => [...transactions.values()].map((saved) => saved.type);

  it('logs once when the bank is reviewed before the tap', async () => {
    bank(1);
    expect(await own('bank', 'out', 'TNG-EWALLET')).toMatchObject({ kept: 1 });
    expect(topUp().action).toBe('log');
    wallet(2);
    expect(await own('wallet', 'in')).toMatchObject({ transfers: 0, duplicates: 1, kept: 1 });
    expect(types()).toEqual(['expense']);
    expect(captures.get('bank')).toMatchObject({
      status: 'duplicate',
      duplicateOf: 'apple_pay-1',
    });
  });

  it('logs once when the tap comes first and the bank names no one', async () => {
    topUp();
    bank(1);
    expect(await own('bank', 'out')).toMatchObject({ duplicates: 1, kept: 0 });
    wallet(2);
    expect(await own('wallet', 'in')).toMatchObject({ transfers: 0, kept: 1 });
    expect(types()).toEqual(['expense']);
  });

  it('keeps an unnamed top-up apart from a tap minutes earlier', async () => {
    tap('1', 0, { accountId: 'maybank' });
    bank(8);
    expect(await own('bank', 'out')).toMatchObject({ duplicates: 0, kept: 1 });
  });

  it('skips a tap whose two notifications are already a transfer', async () => {
    bank(1);
    wallet(2);
    await own('bank', 'out', 'TNG-EWALLET');
    expect(await own('wallet', 'in')).toMatchObject({ transfers: 1 });
    expect(topUp()).toMatchObject({ action: 'skip', loggedAccountId: 'maybank', edit: null });
    expect(types()).toEqual(['transfer']);
    // A shop neither notification names is another payment.
    expect(tap('2', 3, { accountId: 'maybank' }).action).toBe('log');
  });

  it.each([
    ["Touch 'n Go eWallet", "Touch 'n Go"],
    ['TNG', 'TNG-EWALLET'],
  ])('skips a tap only the account %s names, on the same card just then', async (name, shop) => {
    wallets = [account({ id: 'tng', name })];
    notify('bank', 1, 'RM22.00 was charged to your card');
    wallet(2);
    history.get('wallet')!.text = 'Reload of RM22.00 successful';
    await own('bank', 'out');
    expect(await own('wallet', 'in')).toMatchObject({ transfers: 1 });
    // Another card, a later purchase, and another shop are payments of their own.
    for (const [id, minute, accountId, merchant] of [
      ['1', 0, 'amex', shop],
      ['2', 9, 'maybank', shop],
      ['3', 0, 'maybank', 'Touch Cafe'],
    ] as const)
      expect(tap(id, minute, { accountId, merchant }).action).toBe('log');
    expect(tap('4', 0, { accountId: 'maybank', merchant: shop })).toMatchObject({
      action: 'skip',
      loggedAccountId: 'maybank',
    });
  });

  it.each(['Touch Cafe', 'Auto Wash', 'Card Factory', 'You & Me Cafe'])(
    'logs a tap at %s, which only shares a word with the notifications',
    async (merchant) => {
      notify('bank', 1, 'RM22.00 was charged to your card at TNG-EWALLET');
      wallet(2);
      history.get('wallet')!.text = "Auto-reload of RM22.00 to your Touch 'n Go eWallet";
      await own('bank', 'out', 'TNG-EWALLET');
      expect(await own('wallet', 'in')).toMatchObject({ transfers: 1 });
      expect(tap('1', 5, { accountId: 'maybank', merchant }).action).toBe('log');
      expect(types()).toEqual(['transfer', 'expense']);
    },
  );
});

describe('settleNotificationsOfCardTaps', () => {
  it('settles a waiting notification for a logged tap, and Undo keeps it waiting', async () => {
    notify('alert', 1);
    tap('1', 0);
    expect(await settle()).toBe(1);
    expect(history.get('alert')).toMatchObject({
      result: 'none',
      ai: { reason: 'duplicate', applied: true, seen: false },
    });
    const undone = await undoNotificationAiReview('alert', {
      ...deps(),
      deleteTransaction: jest.fn(),
    });
    expect(undone).toBe(true);
    expect(await settle()).toBe(0);
    expect(history.get('alert')?.result).toBe('pending');
    expect(transactions.size).toBe(1);
  });

  it('leaves one that names another shop, or a refund', async () => {
    tap('1', 0);
    notify('other', 1, 'RM22.00 at PETRONAS');
    notify('refund', 1, 'Refund of RM22.00 from MCDONALDS');
    notify('zwrot', 1, 'Zwrot 22,00 MCDONALDS');
    notify('iade', 1, 'MCDONALDS 22,00 iade edildi');
    expect(await settle()).toBe(0);
  });
});
