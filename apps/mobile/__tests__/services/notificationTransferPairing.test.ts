// AI auto-review pairing two notifications into one transfer between the
// user's own accounts: MAE says RM250 left Maybank, CIMB OCTO says RM250
// arrived in CIMB a minute later.
import type { CreateTransactionMeta } from '~/context/AppContext';
import { paymentAlertCapturesRepository } from '~/lib/repositories/paymentAlertCapturesRepository';
import {
  type CreateTransactionInput,
  transactionsRepository,
} from '~/lib/repositories/transactionsRepository';
import type { NotificationAiResult } from '~/services/notificationAi.shared';
import {
  applyNotificationAiResults,
  type NotificationReviewDeps,
  undoNotificationAiReview,
} from '~/services/notificationReview';
import {
  type NotificationScanHistoryEntry,
  readNotificationScanHistory,
  recordNotificationScan,
} from '~/services/notificationScanHistory';
import type { NotificationAiLogTypes, PaymentAlertPrefs, QuickEntryPrefs } from '~/types';

import { account, category } from '../features/autoLog/helpers';

jest.mock('~/services/notificationScanHistory', () => ({
  readNotificationScanHistory: jest.fn(),
  recordNotificationScan: jest.fn(),
  getNotificationScanHistoryGeneration: jest.fn(() => 0),
}));
jest.mock('~/lib/repositories/paymentAlertCapturesRepository', () => ({
  paymentAlertCapturesRepository: { getById: jest.fn(), update: jest.fn(), listSince: jest.fn() },
}));
jest.mock('~/lib/repositories/transactionsRepository', () => ({
  transactionsRepository: { getById: jest.fn() },
}));

const NOW = new Date('2026-12-16T09:05:00.000Z');
const MAE = 'com.maybank2u.life';
const OCTO = 'com.cimb.cimbocto';

type Row = Record<string, unknown> & { id: string };
let history: Map<string, NotificationScanHistoryEntry>;
let captures: Map<string, Row>;
let transactions: Map<string, Row>;
let nextId = 0;

const create = jest.fn((input: CreateTransactionInput, meta?: CreateTransactionMeta) => {
  const id = `tx${++nextId}`;
  transactions.set(id, { id, ...input });
  meta?.onNotificationReviewPersisted?.(id);
  return id;
});
/** Resolves once the edit is stored, as the app's deferred write does. */
const saveEdit = async (id: string, input: Partial<CreateTransactionInput>) => {
  const row = transactions.get(id);
  if (row) Object.assign(row, input);
  return !!row;
};
const update = jest.fn(saveEdit);
const deleteTransaction = jest.fn((id: string) => void transactions.delete(id));

function prefs(aiReview: Partial<PaymentAlertPrefs['aiReview']> = {}): PaymentAlertPrefs {
  return {
    version: 1,
    alertsEnabled: true,
    sources: {},
    ignorePhrases: [],
    aiReview: {
      enabled: true,
      logTypes: 'both',
      skipDuplicates: true,
      pairTransfers: true,
      ...aiReview,
    },
  };
}

function deps(
  aiReview: Partial<PaymentAlertPrefs['aiReview']> = {},
  extra: Partial<ReturnType<NotificationReviewDeps['getCurrent']>> = {},
): NotificationReviewDeps {
  return {
    appUserId: 'user',
    generation: 0,
    getCurrent: () => ({
      appUserId: 'user',
      accounts: [
        account({ id: 'maybank', name: 'Maybank' }),
        account({ id: 'cimb', name: 'CIMB' }),
        account({ id: 'wise', name: 'Wise', currency: 'SGD' }),
      ],
      categories: [
        category(),
        category({ id: 'rent', name: 'Rent' }),
        category({ id: 'salary', name: 'Salary', type: 'income' }),
      ],
      quickEntryPrefs: {
        defaultExpenseCategoryId: 'c1',
        defaultIncomeCategoryId: 'salary',
      } as QuickEntryPrefs,
      paymentAlertPrefs: prefs(aiReview),
      createTransaction: create,
      saveTransactionEdit: update,
      ...extra,
    }),
  };
}

/** A notification waiting in To review, with its capture. */
function notification(
  id: string,
  options: {
    sourceKey: string;
    label: string | null;
    accountId: string;
    at: string;
    text: string;
  },
  overrides: Partial<NotificationScanHistoryEntry> = {},
) {
  history.set(id, {
    id,
    capturedAt: options.at,
    sourceLabel: options.label,
    text: options.text,
    result: 'pending',
    accountId: options.accountId,
    channel: 'android_notification',
    amounts: [{ amount: 250, currency: 'MYR' }],
    selectedAmount: null,
    ...overrides,
  });
  captures.set(id, {
    id,
    status: 'pending',
    reason: 'mode_review',
    transactionId: null,
    duplicateOf: null,
    channel: overrides.channel ?? 'android_notification',
    sourceKey: options.sourceKey,
    sourceLabel: options.label,
    capturedAt: options.at,
    dedupeKey: `key-${id}`,
    nativeKey: null,
  });
}
const sentAlert = (overrides: Partial<NotificationScanHistoryEntry> = {}) =>
  notification(
    'sent',
    {
      sourceKey: MAE,
      label: 'MAE',
      accountId: 'maybank',
      at: '2026-12-16T09:00:00.000Z',
      text: "You've transferred RM250.00 to NELSON GAN via DuitNow.",
    },
    overrides,
  );
const receivedAlert = (overrides: Partial<NotificationScanHistoryEntry> = {}) =>
  notification(
    'received',
    {
      sourceKey: OCTO,
      label: 'CIMB OCTO',
      accountId: 'cimb',
      at: '2026-12-16T09:01:00.000Z',
      text: "You've received RM250.00 from NELSON GAN.",
    },
    overrides,
  );
const SENT: NotificationAiResult = {
  id: 'sent',
  decision: 'expense',
  amount: 250,
  currency: 'MYR',
  note: 'NELSON GAN',
};
const RECEIVED: NotificationAiResult = {
  id: 'received',
  decision: 'income',
  amount: 250,
  currency: 'MYR',
  note: 'NELSON GAN',
};

const apply = (
  results: NotificationAiResult[],
  logTypes: NotificationAiLogTypes = 'both',
  reviewDeps = deps(),
) => applyNotificationAiResults(results, logTypes, reviewDeps, () => NOW);

beforeEach(() => {
  jest.clearAllMocks();
  update.mockImplementation(saveEdit);
  deleteTransaction.mockImplementation((id: string) => void transactions.delete(id));
  nextId = 0;
  history = new Map();
  captures = new Map();
  transactions = new Map();
  jest
    .mocked(readNotificationScanHistory)
    .mockImplementation(async () => [...history.values()].map((row) => ({ ...row })));
  jest.mocked(recordNotificationScan).mockImplementation(async (_user, entry) => {
    history.set(entry.id, entry);
  });
  jest
    .mocked(paymentAlertCapturesRepository.getById)
    .mockImplementation((id) => (captures.get(id) ? { ...captures.get(id) } : null) as never);
  jest
    .mocked(paymentAlertCapturesRepository.update)
    .mockImplementation((id, input) => void Object.assign(captures.get(id) ?? {}, input));
  jest
    .mocked(paymentAlertCapturesRepository.listSince)
    .mockImplementation(() => [...captures.values()].map((row) => ({ ...row })) as never);
  jest
    .mocked(transactionsRepository.getById)
    .mockImplementation(
      (id) => (transactions.get(id) ? { ...transactions.get(id) } : null) as never,
    );
});

const TRANSFER = {
  type: 'transfer',
  amount: 250,
  currency: 'MYR',
  fromAccountId: 'maybank',
  toAccountId: 'cimb',
  accountId: null,
  categoryId: null,
};

describe('applyNotificationAiResults: transfers between own accounts', () => {
  it('turns an expense and an income from two banks in one batch into one transfer', async () => {
    sentAlert();
    receivedAlert();

    const summary = await apply([RECEIVED, SENT]);

    expect(summary).toEqual({
      expense: 0,
      income: 0,
      ignored: 0,
      kept: 0,
      duplicates: 0,
      transfers: 1,
    });
    // The first half was logged as an expense, then became the transfer.
    expect(create).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith('tx1', expect.objectContaining(TRANSFER));
    expect(transactions.get('tx1')).toMatchObject(TRANSFER);
    expect(captures.get('sent')).toMatchObject({
      status: 'logged',
      reason: 'transfer',
      transactionId: 'tx1',
    });
    expect(captures.get('received')).toMatchObject({
      status: 'logged',
      reason: 'transfer',
      transactionId: 'tx1',
    });
    expect(history.get('received')).toMatchObject({
      result: 'income',
      transactionId: 'tx1',
      transfer: { withId: 'sent', pairedAt: NOW.toISOString() },
      ai: { decision: 'income', applied: true, seen: false },
    });
    expect(history.get('sent')).toMatchObject({
      result: 'expense',
      transactionId: 'tx1',
      transfer: { withId: 'received', pairedAt: NOW.toISOString() },
      ai: { decision: 'expense', applied: true, seen: false },
    });
  });

  it('converts an expense logged in an earlier run when the money arrives', async () => {
    sentAlert();
    await apply([SENT]);
    expect(transactions.get('tx1')).toMatchObject({ type: 'expense', accountId: 'maybank' });
    receivedAlert();

    const summary = await apply([RECEIVED]);

    expect(summary.transfers).toBe(1);
    expect(summary.income).toBe(0);
    expect(transactions.get('tx1')).toMatchObject(TRANSFER);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('turns an income into a transfer from the account the money then leaves', async () => {
    receivedAlert({ capturedAt: '2026-12-16T08:59:00.000Z' });
    captures.get('received')!.capturedAt = '2026-12-16T08:59:00.000Z';
    await apply([RECEIVED]);
    sentAlert();

    await apply([SENT]);

    // Dated when the money left Maybank, not when it reached CIMB.
    expect(transactions.get('tx1')).toMatchObject({
      ...TRANSFER,
      date: '2026-12-16T09:00:00.000Z',
    });
  });

  it('finishes an income left in To review (only expenses log) with a new transfer', async () => {
    receivedAlert();
    sentAlert();
    // Income alone is not set to log: it waits for the user.
    const first = await apply([RECEIVED], 'expense');
    expect(first.kept).toBe(1);
    expect(history.get('received')).toMatchObject({ result: 'pending' });

    const summary = await apply([SENT], 'expense');

    expect(summary.transfers).toBe(1);
    expect(update).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ ...TRANSFER, date: '2026-12-16T09:00:00.000Z' }),
      expect.objectContaining({ source: 'notification_review', decision: 'ai' }),
    );
    for (const id of ['sent', 'received']) {
      expect(captures.get(id)).toMatchObject({
        status: 'logged',
        reason: 'transfer',
        transactionId: 'tx1',
      });
    }
    expect(history.get('received')).toMatchObject({
      result: 'income',
      transactionId: 'tx1',
      transfer: { withId: 'sent' },
      ai: { applied: true, seen: false },
    });
  });

  it('finishes an expense waiting in the same batch when only income logs', async () => {
    sentAlert();
    receivedAlert();

    const summary = await apply([SENT, RECEIVED], 'income');

    // The expense waited (only income logs); the income completed it, so
    // nothing is left for the user.
    expect(summary).toMatchObject({ kept: 0, income: 0, transfers: 1 });
    expect(create).toHaveBeenCalledWith(expect.objectContaining(TRANSFER), expect.anything());
  });

  it('skips a repeat of either half once they are paired', async () => {
    sentAlert();
    receivedAlert();
    await apply([SENT, RECEIVED]);
    notification('received-again', {
      sourceKey: OCTO,
      label: 'CIMB OCTO',
      accountId: 'cimb',
      at: '2026-12-16T09:02:00.000Z',
      text: "You've received RM250.00 from NELSON GAN.",
    });

    const summary = await apply([{ ...RECEIVED, id: 'received-again' }]);

    expect(summary.duplicates).toBe(1);
    expect(captures.get('received-again')).toMatchObject({
      status: 'duplicate',
      duplicateOf: 'received',
    });
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('leaves the second half for the user when the transfer edit is not stored', async () => {
    sentAlert();
    receivedAlert();
    update.mockResolvedValue(false);

    const summary = await apply([SENT, RECEIVED]);

    // The expense stays as it was; nothing claims a transfer that was not saved.
    expect(summary).toMatchObject({ expense: 1, kept: 1, transfers: 0 });
    expect(captures.get('sent')).toMatchObject({ status: 'logged', reason: 'auto' });
    expect(captures.get('received')).toMatchObject({ status: 'pending' });
    expect(history.get('sent')?.transfer).toBeUndefined();
    expect(history.get('received')).toMatchObject({ result: 'pending' });
  });

  it('never completes a waiting half whose amount AI did not read', async () => {
    // The card picked RM250, the only amount in the text; AI said 300.
    receivedAlert({ selectedAmount: { amount: 250, currency: 'MYR' } });
    sentAlert();
    await apply([{ ...RECEIVED, amount: 300 }], 'expense');

    expect(await apply([SENT], 'expense')).toMatchObject({ expense: 1, transfers: 0 });
  });

  it('logs another payment of the same amount from the same account after a transfer', async () => {
    sentAlert();
    receivedAlert();
    await apply([SENT, RECEIVED]);
    notification('uniqlo', {
      sourceKey: MAE,
      label: 'MAE',
      accountId: 'maybank',
      at: '2026-12-16T09:05:00.000Z',
      text: 'You paid RM250.00 to UNIQLO.',
    });

    const summary = await apply([{ ...SENT, id: 'uniqlo', note: 'UNIQLO' }]);

    expect(summary).toMatchObject({ expense: 1, duplicates: 0 });
  });

  it('never rewrites a half the user edited after AI logged it', async () => {
    sentAlert();
    await apply([SENT]);
    Object.assign(transactions.get('tx1')!, {
      note: 'Rent share',
      createdAt: '2026-12-16T09:00:00.000Z',
      updatedAt: '2026-12-16T09:02:00.000Z',
    });
    receivedAlert();

    const summary = await apply([RECEIVED]);

    expect(summary.transfers).toBe(0);
    expect(update).not.toHaveBeenCalled();
    expect(transactions.get('tx1')).toMatchObject({ type: 'expense', note: 'Rent share' });
  });

  it('never rewrites a half the user confirmed by hand', async () => {
    // MAE's alert was saved from To review by the user: no AI result on it.
    sentAlert({ result: 'expense', transactionId: 'tx-manual' });
    Object.assign(captures.get('sent')!, { status: 'logged', transactionId: 'tx-manual' });
    transactions.set('tx-manual', {
      id: 'tx-manual',
      type: 'expense',
      amount: 250,
      currency: 'MYR',
      accountId: 'maybank',
      note: 'NELSON GAN',
    });
    receivedAlert();

    const summary = await apply([RECEIVED]);

    expect(summary).toMatchObject({ income: 1, transfers: 0 });
    expect(update).not.toHaveBeenCalled();
  });

  it('never rewrites a payment logged by another automation, such as an Apple Pay tap', async () => {
    captures.set('tap', {
      id: 'tap',
      channel: 'apple_pay',
      status: 'logged',
      reason: 'auto',
      transactionId: 'tx-tap',
      sourceKey: 'apple_pay',
      sourceLabel: 'Apple Pay',
      capturedAt: '2026-12-16T09:00:00.000Z',
      dedupeKey: null,
      nativeKey: null,
    });
    transactions.set('tx-tap', {
      id: 'tx-tap',
      type: 'expense',
      amount: 250,
      currency: 'MYR',
      accountId: 'maybank',
      note: 'IKEA',
    });
    receivedAlert();

    expect(await apply([RECEIVED])).toMatchObject({ income: 1, transfers: 0 });
    expect(transactions.get('tx-tap')).toMatchObject({ type: 'expense' });
  });

  it('keeps the payee of a half that waited, so another payment is not taken for it', async () => {
    receivedAlert();
    sentAlert();
    await apply([RECEIVED], 'expense');
    await apply([SENT], 'expense');
    expect(history.get('received')?.transfer).toMatchObject({ note: 'NELSON GAN' });
    notification('alice', {
      sourceKey: OCTO,
      label: 'CIMB OCTO',
      accountId: 'cimb',
      at: '2026-12-16T09:05:00.000Z',
      text: "You've received RM250.00 from ALICE TAN.",
    });

    const summary = await apply([{ ...RECEIVED, id: 'alice', note: 'ALICE TAN' }], 'expense');

    expect(summary).toMatchObject({ kept: 1, duplicates: 0 });
  });

  it('leaves a repeated income for the user when only expenses log', async () => {
    // Two friends paying back RM250 each, minutes apart: not one payment.
    receivedAlert({ result: 'income', transactionId: 'tx-manual' });
    Object.assign(captures.get('received')!, { status: 'logged', transactionId: 'tx-manual' });
    transactions.set('tx-manual', {
      id: 'tx-manual',
      type: 'income',
      amount: 250,
      currency: 'MYR',
      accountId: 'cimb',
      note: 'NELSON GAN',
    });
    notification('received-again', {
      sourceKey: OCTO,
      label: 'CIMB OCTO',
      accountId: 'cimb',
      at: '2026-12-16T09:03:00.000Z',
      text: "You've received RM250.00 from NELSON GAN.",
    });

    const summary = await apply([{ ...RECEIVED, id: 'received-again' }], 'expense');

    expect(summary).toMatchObject({ kept: 1, duplicates: 0 });
    expect(captures.get('received-again')).toMatchObject({ status: 'pending' });
  });

  it('logs only transfers when that is all the user chose', async () => {
    sentAlert();
    receivedAlert();
    notification('coffee', {
      sourceKey: MAE,
      label: 'MAE',
      accountId: 'maybank',
      at: '2026-12-16T08:58:00.000Z',
      text: 'You paid RM12.00 to ZUS COFFEE.',
    });
    history.get('coffee')!.amounts = [{ amount: 12, currency: 'MYR' }];

    const summary = await apply(
      [{ ...SENT, id: 'coffee', amount: 12, note: 'ZUS COFFEE' }, SENT, RECEIVED],
      'none',
    );

    // The coffee waits for the user; the two halves still become a transfer.
    expect(summary).toMatchObject({ expense: 0, income: 0, kept: 1, transfers: 1 });
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(expect.objectContaining(TRANSFER), expect.anything());
    expect(captures.get('coffee')).toMatchObject({ status: 'pending' });
  });

  it('leaves them apart when the user turned pairing off', async () => {
    sentAlert();
    receivedAlert();

    const summary = await apply([SENT, RECEIVED], 'both', deps({ pairTransfers: false }));

    expect(summary).toMatchObject({ expense: 1, income: 1, transfers: 0 });
    expect(update).not.toHaveBeenCalled();
  });

  it('leaves them apart when one app announced both', async () => {
    sentAlert();
    notification('refund', {
      sourceKey: MAE,
      label: 'MAE',
      accountId: 'cimb',
      at: '2026-12-16T09:01:00.000Z',
      text: 'You received RM250.00.',
    });

    const summary = await apply([SENT, { ...RECEIVED, id: 'refund' }]);

    expect(summary).toMatchObject({ expense: 1, income: 1, transfers: 0 });
  });

  it('leaves them apart when the money landed in the same account', async () => {
    sentAlert();
    receivedAlert();
    history.get('received')!.accountId = 'maybank';

    const summary = await apply([SENT, RECEIVED]);

    expect(summary).toMatchObject({ expense: 1, income: 1, transfers: 0 });
  });

  it('leaves them apart when the amounts differ or are too far apart in time', async () => {
    sentAlert();
    receivedAlert({ amounts: [{ amount: 25, currency: 'MYR' }] });
    expect(await apply([SENT, { ...RECEIVED, amount: 25 }])).toMatchObject({ transfers: 0 });

    history.clear();
    captures.clear();
    transactions.clear();
    sentAlert();
    receivedAlert({ capturedAt: '2026-12-16T09:30:00.000Z' });
    expect(await apply([SENT, RECEIVED])).toMatchObject({ transfers: 0 });
  });

  it('leaves them apart when an account is kept in another currency', async () => {
    sentAlert();
    receivedAlert();
    history.get('received')!.accountId = 'wise';

    expect(await apply([SENT, RECEIVED])).toMatchObject({ expense: 1, income: 1, transfers: 0 });
  });

  it('never rewrites a logged half without a way to edit transactions', async () => {
    sentAlert();
    receivedAlert();

    const summary = await apply(
      [SENT, RECEIVED],
      'both',
      deps({}, { saveTransactionEdit: undefined }),
    );

    expect(summary).toMatchObject({ expense: 1, income: 1, transfers: 0 });
  });
});

// iPhone notifications come through the Log Notification Shortcut action,
// which is never told the app that posted: both halves share one catch-all
// source. Each automation's account tells the two banks apart instead.
describe('applyNotificationAiResults: iPhone transfers', () => {
  const iosSent = () =>
    notification(
      'sent',
      {
        sourceKey: 'ios',
        label: null,
        accountId: 'maybank',
        at: '2026-12-16T09:00:00.000Z',
        text: "Nice! Transfer settled! You've sent RM250.00 to NELSON GAN.",
      },
      { channel: 'ios_alert' },
    );
  const iosReceived = () =>
    notification(
      'received',
      {
        sourceKey: 'ios',
        label: null,
        accountId: 'cimb',
        at: '2026-12-16T09:00:20.000Z',
        text: "You've received money! NELSON GAN has transferred RM 250.00 to you.",
      },
      { channel: 'ios_alert' },
    );

  it('pairs a logged expense with an income that arrives in a later run', async () => {
    iosSent();
    expect(await apply([SENT], 'expense')).toMatchObject({ expense: 1, transfers: 0 });
    iosReceived();

    const summary = await apply([RECEIVED], 'expense');

    expect(summary).toMatchObject({ expense: 0, income: 0, kept: 0, transfers: 1 });
    expect(transactions.get('tx1')).toMatchObject(TRANSFER);
    expect(captures.get('received')).toMatchObject({
      status: 'logged',
      reason: 'transfer',
      transactionId: 'tx1',
    });
    expect(history.get('received')).toMatchObject({
      result: 'income',
      transfer: { withId: 'sent' },
    });
  });

  it('pairs both halves in one batch', async () => {
    iosSent();
    iosReceived();
    expect(await apply([RECEIVED, SENT], 'expense')).toMatchObject({ transfers: 1 });
    expect(transactions.get('tx1')).toMatchObject(TRANSFER);
  });

  it('finishes an income left in To review when the expense arrives after it', async () => {
    // The receiving app was the faster one: the income comes first and, not a
    // type set to log, waits in To review for its other half.
    iosReceived();
    history.get('received')!.capturedAt = '2026-12-16T08:59:40.000Z';
    captures.get('received')!.capturedAt = '2026-12-16T08:59:40.000Z';
    expect(await apply([RECEIVED], 'expense')).toMatchObject({ kept: 1, transfers: 0 });
    iosSent();

    const summary = await apply([SENT], 'expense');

    expect(summary).toMatchObject({ expense: 0, kept: 0, transfers: 1 });
    expect(create).toHaveBeenCalledTimes(1);
    expect(transactions.get('tx1')).toMatchObject(TRANSFER);
    expect(captures.get('received')).toMatchObject({ status: 'logged', reason: 'transfer' });
  });

  it('still leaves them apart when both log into the same account', async () => {
    iosSent();
    iosReceived();
    history.get('received')!.accountId = 'maybank';

    expect(await apply([SENT, RECEIVED])).toMatchObject({ expense: 1, income: 1, transfers: 0 });
  });
});

describe('undoNotificationAiReview: paired transfers', () => {
  it('removes the transfer and puts both notifications back in To review', async () => {
    sentAlert();
    receivedAlert();
    await apply([SENT, RECEIVED]);
    const order: string[] = [];
    jest.mocked(paymentAlertCapturesRepository.update).mockImplementation((id, input) => {
      order.push(`detach:${id}`);
      Object.assign(captures.get(id) ?? {}, input);
    });
    deleteTransaction.mockImplementation((id) => {
      order.push(`delete:${id}`);
      transactions.delete(id);
    });

    const undone = await undoNotificationAiReview('received', { ...deps(), deleteTransaction });

    expect(undone).toBe(true);
    // Both halves let go of the transfer before it is deleted.
    expect(order).toEqual(['detach:received', 'detach:sent', 'delete:tx1']);
    for (const id of ['sent', 'received']) {
      expect(captures.get(id)).toMatchObject({ status: 'pending', transactionId: null });
      expect(history.get(id)).toMatchObject({
        result: 'pending',
        transactionId: null,
        ai: { applied: false, undone: true },
      });
    }
  });

  it('reopens a skipped copy of either half, even one that came before both', async () => {
    sentAlert();
    receivedAlert({ capturedAt: '2026-12-16T09:09:00.000Z' });
    captures.get('received')!.capturedAt = '2026-12-16T09:09:00.000Z';
    await apply([SENT, RECEIVED]);
    // An earlier copy of MAE's alert, skipped against it.
    sentAlert();
    history.set('sent-copy', {
      ...history.get('sent')!,
      id: 'sent-copy',
      capturedAt: '2026-12-16T08:35:00.000Z',
      result: 'none',
      transfer: undefined,
      ai: {
        decision: 'ignore',
        reason: 'duplicate',
        applied: true,
        seen: false,
        reviewedAt: NOW.toISOString(),
      },
    });
    captures.set('sent-copy', {
      id: 'sent-copy',
      status: 'duplicate',
      duplicateOf: 'sent',
      capturedAt: '2026-12-16T08:35:00.000Z',
    });
    // Re-apply the pairing state the re-seed above overwrote.
    history.set('sent', {
      ...history.get('sent')!,
      result: 'expense',
      transactionId: 'tx1',
      transfer: { withId: 'received', pairedAt: NOW.toISOString() },
      ai: { decision: 'expense', applied: true, seen: false, reviewedAt: NOW.toISOString() },
    });
    Object.assign(captures.get('sent')!, {
      status: 'logged',
      reason: 'transfer',
      transactionId: 'tx1',
    });
    jest
      .mocked(paymentAlertCapturesRepository.listSince)
      .mockImplementation(
        (since) =>
          [...captures.values()]
            .filter((row) => String(row.capturedAt) >= since)
            .map((row) => ({ ...row })) as never,
      );

    await undoNotificationAiReview('received', { ...deps(), deleteTransaction });

    expect(captures.get('sent-copy')).toMatchObject({ status: 'pending', duplicateOf: null });
    expect(history.get('sent-copy')).toMatchObject({ result: 'pending' });
  });

  it('turns the transfer back into the other half when that one has left history', async () => {
    sentAlert();
    receivedAlert();
    await apply([{ ...SENT, category: 'Rent' }, RECEIVED]);
    history.delete('sent');

    await undoNotificationAiReview('received', { ...deps(), deleteTransaction });

    expect(deleteTransaction).not.toHaveBeenCalled();
    // Back to MAE's expense, under the category it had before it was paired.
    expect(update).toHaveBeenLastCalledWith(
      'tx1',
      expect.objectContaining({ amount: 250, currency: 'MYR', toAmount: null }),
    );
    expect(transactions.get('tx1')).toMatchObject({
      type: 'expense',
      accountId: 'maybank',
      fromAccountId: null,
      toAccountId: null,
      categoryId: 'rent',
      note: 'MAE',
    });
    expect(captures.get('sent')).toMatchObject({ status: 'logged', transactionId: 'tx1' });
    expect(captures.get('received')).toMatchObject({ status: 'pending', transactionId: null });
  });

  it('removes the transfer rather than log a half of a type the user does not log', async () => {
    receivedAlert();
    sentAlert();
    // Incomes are not set to log: the received half waited in To review.
    await apply([RECEIVED], 'expense');
    await apply([SENT], 'expense');
    history.delete('received');

    await undoNotificationAiReview('sent', {
      ...deps({ logTypes: 'expense' }),
      deleteTransaction,
    });

    expect(update).not.toHaveBeenCalled();
    expect(deleteTransaction).toHaveBeenCalledWith('tx1');
  });

  it('leaves the other half alone once it no longer shares the transfer', async () => {
    sentAlert();
    receivedAlert();
    await apply([SENT, RECEIVED]);
    captures.get('sent')!.transactionId = 'tx-other';

    await undoNotificationAiReview('received', { ...deps(), deleteTransaction });

    expect(captures.get('sent')).toMatchObject({ status: 'logged', transactionId: 'tx-other' });
    expect(history.get('sent')).toMatchObject({ result: 'expense' });
  });
});

describe('applyNotificationAiResults: wallet top-ups AI calls an own transfer', () => {
  const OUT: NotificationAiResult = {
    id: 'sent',
    decision: 'ignore',
    reason: 'own_transfer',
    direction: 'out',
    amount: 250,
    currency: 'MYR',
    note: 'TNG-EWALLET',
  };
  const IN: NotificationAiResult = { ...OUT, id: 'received', direction: 'in', note: '' };

  it.each<[string, NotificationAiResult[]]>([
    ['both halves', [OUT, IN]],
    ['the bank read as an expense', [{ ...SENT, note: 'TNG-EWALLET ECOM' }, IN]],
    ['the wallet read as an income', [OUT, RECEIVED]],
  ])('logs one transfer from %s', async (_name, results) => {
    sentAlert();
    receivedAlert();
    expect(await apply(results, 'expense')).toEqual({
      expense: 0,
      income: 0,
      ignored: 0,
      kept: 0,
      duplicates: 0,
      transfers: 1,
    });
    expect(transactions.size).toBe(1);
    expect(transactions.get('tx1')).toMatchObject(TRANSFER);
  });

  it.each([
    ['money out first', OUT, IN],
    ['money in first', IN, OUT],
  ])('pairs halves that arrive in separate runs, %s', async (_name, first, second) => {
    sentAlert();
    receivedAlert();
    expect(await apply([first])).toMatchObject({ kept: 1, expense: 0, income: 0 });
    // Waits unlogged, even with every type set to log.
    expect(transactions.size).toBe(0);
    expect(history.get(first.id)).toMatchObject({
      result: 'pending',
      ai: { reason: 'own_transfer', applied: false, amountRead: true },
    });
    expect(await apply([second])).toMatchObject({ transfers: 1, kept: 0 });
    expect(transactions.get('tx1')).toMatchObject(TRANSFER);
  });

  it('pairs two iPhone notifications, which never name their app', async () => {
    const ios = { channel: 'ios_alert' as const };
    const base = { sourceKey: 'ios', label: null };
    notification(
      'sent',
      { ...base, accountId: 'maybank', at: '2026-12-16T09:00:00.000Z', text: 'RM250.00 TNG' },
      ios,
    );
    notification(
      'received',
      { ...base, accountId: 'cimb', at: '2026-12-16T09:01:00.000Z', text: 'Reloaded RM250.00' },
      ios,
    );
    expect(await apply([OUT, IN], 'expense')).toMatchObject({ transfers: 1, ignored: 0 });
  });

  it('puts both halves back in To review on undo, as own transfers', async () => {
    sentAlert();
    receivedAlert();
    await apply([OUT, IN]);
    await undoNotificationAiReview('received', { ...deps(), deleteTransaction });
    expect(transactions.size).toBe(0);
    for (const id of ['sent', 'received'])
      expect(history.get(id)).toMatchObject({
        result: 'pending',
        ai: { reason: 'own_transfer', undone: true },
      });
  });

  it.each<[string, Partial<NotificationAiResult>, Partial<PaymentAlertPrefs['aiReview']>]>([
    ['transfers are off', {}, { pairTransfers: false }],
    ['AI gave no side (a cash withdrawal)', { direction: undefined }, {}],
    ['the amount is not in the text', { amount: 300 }, {}],
  ])('still ignores it when %s', async (_name, result, aiReview) => {
    sentAlert();
    expect(await apply([{ ...OUT, ...result }], 'expense', deps(aiReview))).toMatchObject({
      ignored: 1,
      kept: 0,
    });
    expect(history.get('sent')).toMatchObject({
      result: 'none',
      ai: { decision: 'ignore', reason: 'own_transfer', applied: true },
    });
  });

  it('is not taken for a payment of the same amount when it names no one', async () => {
    sentAlert();
    await apply([{ ...SENT, note: 'IKEA' }]);
    notification('topup', {
      sourceKey: MAE,
      label: 'MAE',
      accountId: 'maybank',
      at: '2026-12-16T09:04:00.000Z',
      text: 'RM250.00 wallet reload.',
    });
    expect(await apply([{ ...OUT, id: 'topup', note: '' }])).toMatchObject({
      duplicates: 0,
      kept: 1,
    });
  });

  it.each(['MAE', '-'])('nor when the name AI gave is only %s', async (note) => {
    sentAlert();
    await apply([{ ...SENT, note: 'IKEA' }]);
    notification('topup', {
      sourceKey: MAE,
      label: 'MAE',
      accountId: 'maybank',
      at: '2026-12-16T09:04:00.000Z',
      text: 'RM250.00 wallet reload.',
    });
    expect(await apply([{ ...OUT, id: 'topup', note }])).toMatchObject({ duplicates: 0, kept: 1 });
  });

  it.each([true, false])(
    'settles both bank copies with one transfer (one batch: %s)',
    async (batch) => {
      sentAlert();
      notification('copy', {
        sourceKey: MAE,
        label: 'MAE',
        accountId: 'maybank',
        at: '2026-12-16T09:00:30.000Z',
        text: 'RM250.00 charged at TNG-EWALLET',
      });
      receivedAlert();
      const COPY = { ...OUT, id: 'copy' };
      if (batch) {
        expect(await apply([OUT, COPY, IN])).toMatchObject({
          transfers: 1,
          kept: 0,
          duplicates: 1,
        });
      } else {
        expect(await apply([OUT, COPY])).toMatchObject({ kept: 2 });
        expect(await apply([IN])).toMatchObject({ transfers: 1, kept: 0, duplicates: 1 });
      }
      expect(captures.get('sent')).toMatchObject({ status: 'duplicate', duplicateOf: 'copy' });
      // A friend's money is an income, not the leftover copy's other half.
      notification('alice', {
        sourceKey: OCTO,
        label: 'CIMB OCTO',
        accountId: 'cimb',
        at: '2026-12-16T09:05:00.000Z',
        text: 'RM250.00 from ALICE TAN',
      });
      expect(await apply([{ ...RECEIVED, id: 'alice', note: 'ALICE TAN' }])).toMatchObject({
        income: 1,
        transfers: 0,
      });
    },
  );

  it('changes nothing once the history was cleared', async () => {
    sentAlert();
    await apply([OUT]);
    const other = deps();
    const summary = await apply([IN], 'expense', { ...other, generation: 1 });
    expect(summary).toMatchObject({ transfers: 0, duplicates: 0 });
    expect(captures.get('sent')).toMatchObject({ status: 'pending' });
  });

  it('does not hide real payments of the same amount after an unnamed top-up', async () => {
    sentAlert();
    receivedAlert();
    await apply([{ ...OUT, note: '' }, IN]);
    const at = '2026-12-16T09:05:00.000Z';
    notification('shop', {
      sourceKey: MAE,
      label: 'MAE',
      accountId: 'maybank',
      at,
      text: 'RM250.00 at UNIQLO',
    });
    notification('alice', {
      sourceKey: OCTO,
      label: 'CIMB OCTO',
      accountId: 'cimb',
      at,
      text: 'RM250.00 from ALICE TAN',
    });
    expect(await apply([{ ...SENT, id: 'shop', note: 'UNIQLO' }])).toMatchObject({
      expense: 1,
      duplicates: 0,
    });
    expect(await apply([{ ...RECEIVED, id: 'alice', note: 'ALICE TAN' }], 'income')).toMatchObject({
      duplicates: 0,
    });
  });

  it.each([
    ['sent', 'received'],
    ['received', 'sent'],
  ])('undo never leaves %s logged alone once it left history', async (gone, left) => {
    sentAlert();
    receivedAlert();
    await apply([OUT, IN]);
    history.delete(gone);
    await undoNotificationAiReview(left, { ...deps(), deleteTransaction });
    expect(transactions.size).toBe(0);
    expect(history.get(left)).toMatchObject({ result: 'pending' });
  });

  it.each<[NotificationAiLogTypes]>([['none'], ['income'], ['both']])(
    'pairs with %s set to log',
    async (logTypes) => {
      sentAlert();
      receivedAlert();
      expect(await apply([OUT, IN], logTypes)).toMatchObject({ transfers: 1, kept: 0 });
    },
  );

  it.each([null, 'wise'])('waits for the user in account %s', async (accountId) => {
    sentAlert();
    receivedAlert({ accountId });
    expect(await apply([OUT, IN])).toMatchObject({ transfers: 0, kept: 2, ignored: 0 });
    expect(transactions.size).toBe(0);
  });

  it('skips the bank announcing a top-up twice once it is a transfer', async () => {
    sentAlert();
    receivedAlert();
    await apply([OUT, IN]);
    notification('again', {
      sourceKey: MAE,
      label: 'MAE',
      accountId: 'maybank',
      at: '2026-12-16T09:03:00.000Z',
      text: 'RM250.00 charged at TNG-EWALLET.',
    });
    expect(await apply([{ ...OUT, id: 'again' }])).toMatchObject({ duplicates: 1, kept: 0 });
  });
});
