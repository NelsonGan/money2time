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
const update = jest.fn((id: string, input: Partial<CreateTransactionInput>) => {
  const row = transactions.get(id);
  if (row) Object.assign(row, input);
});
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
      categories: [category(), category({ id: 'salary', name: 'Salary', type: 'income' })],
      quickEntryPrefs: {
        defaultExpenseCategoryId: 'c1',
        defaultIncomeCategoryId: 'salary',
      } as QuickEntryPrefs,
      paymentAlertPrefs: prefs(aiReview),
      createTransaction: create,
      updateTransaction: update,
      ...extra,
    }),
  };
}

/** A notification waiting in To review, with its capture. */
function notification(
  id: string,
  options: { sourceKey: string; label: string; accountId: string; at: string; text: string },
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

    expect(transactions.get('tx1')).toMatchObject(TRANSFER);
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

    // The expense waited (only income logs); the income completed it.
    expect(summary).toMatchObject({ kept: 1, income: 0, transfers: 1 });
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
      deps({}, { updateTransaction: undefined }),
    );

    expect(summary).toMatchObject({ expense: 1, income: 1, transfers: 0 });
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
