import { PRO_LIMITS } from '~/constants/proLimits';
import type { CreateTransactionMeta } from '~/context/AppContext';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { paymentAlertCapturesRepository } from '~/lib/repositories/paymentAlertCapturesRepository';
import { transactionsRepository } from '~/lib/repositories/transactionsRepository';
import { resolveNotificationReviews, reviewAccountFor } from '~/services/notificationReview';
import {
  getNotificationScanHistoryGeneration,
  readNotificationScanHistory,
  recordNotificationScan,
} from '~/services/notificationScanHistory';
import type { PaymentAlertPrefs, QuickEntryPrefs } from '~/types';
import { toStoredDate, withStoredDay } from '~/utils/transactionDate';

import { account, category } from '../features/autoLog/helpers';

jest.mock('~/services/notificationScanHistory', () => ({
  readNotificationScanHistory: jest.fn(),
  recordNotificationScan: jest.fn(async () => undefined),
  getNotificationScanHistoryGeneration: jest.fn(() => 0),
}));
jest.mock('~/lib/repositories/paymentAlertCapturesRepository', () => ({
  paymentAlertCapturesRepository: { getStored: jest.fn(), update: jest.fn() },
}));
jest.mock('~/lib/repositories/transactionsRepository', () => ({
  transactionsRepository: { getById: jest.fn(() => null) },
}));
const rows = [
  {
    id: 'one',
    capturedAt: '2026-10-08T10:57:31.298Z',
    text: 'RM0.20 sent',
    sourceLabel: 'QA Bank',
    result: 'pending' as const,
    accountId: 'a1',
    channel: 'ios_alert' as const,
    selectedAmount: { amount: 0.2, currency: 'MYR' },
  },
];
const setup = () => ({
  appUserId: 'user',
  generation: 0,
  getCurrent: () => ({
    appUserId: 'user',
    accounts: [account()],
    categories: [category(), category({ id: 'income', type: 'income' })],
    quickEntryPrefs: {
      defaultExpenseCategoryId: 'c1',
      defaultIncomeCategoryId: 'income',
    } as QuickEntryPrefs,
    createTransaction: create,
  }),
});
const create = jest.fn((_: unknown, meta?: CreateTransactionMeta) => {
  meta?.onNotificationReviewPersisted?.('tx');
  return 'tx';
});
beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(transactionsRepository.getById).mockReturnValue(null);
  jest.mocked(readNotificationScanHistory).mockResolvedValue(rows);
  jest.mocked(getNotificationScanHistoryGeneration).mockReturnValue(0);
  jest
    .mocked(paymentAlertCapturesRepository.getStored)
    .mockReturnValue({ id: 'one', status: 'pending' } as never);
});
it('creates exactly the user-selected type with the captured date and correct type category', async () => {
  await resolveNotificationReviews(['one'], 'income', setup());
  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'income',
      amount: 0.2,
      currency: 'MYR',
      accountId: 'a1',
      categoryId: 'income',
      date: rows[0].capturedAt,
    }),
    expect.objectContaining({ source: 'notification_review', decision: 'confirm' }),
  );
  expect(paymentAlertCapturesRepository.update).toHaveBeenCalledWith(
    'one',
    expect.objectContaining({ status: 'logged', transactionId: 'tx' }),
  );
  expect(recordNotificationScan).toHaveBeenCalledWith(
    'user',
    expect.objectContaining({ result: 'income', transactionId: 'tx' }),
    0,
  );
});
it("saves a wallet notification with its merchant as the note, else the app's name", async () => {
  jest
    .mocked(readNotificationScanHistory)
    .mockResolvedValue([
      { ...rows[0], sourceLabel: 'Samsung Wallet', merchant: 'SHAANXI MIAN GUAN' },
    ]);
  await resolveNotificationReviews(['one'], 'expense', setup());
  expect(create).toHaveBeenLastCalledWith(
    expect.objectContaining({ note: 'SHAANXI MIAN GUAN' }),
    expect.anything(),
  );
  jest.mocked(readNotificationScanHistory).mockResolvedValue(rows);
  await resolveNotificationReviews(['one'], 'expense', setup());
  expect(create).toHaveBeenLastCalledWith(
    expect.objectContaining({ note: 'QA Bank' }),
    expect.anything(),
  );
});
it('ignores a notification without needing an amount or account', async () => {
  jest
    .mocked(readNotificationScanHistory)
    .mockResolvedValue([{ ...rows[0], accountId: null, selectedAmount: null }]);
  await resolveNotificationReviews(['one'], 'none', setup());
  expect(create).not.toHaveBeenCalled();
  expect(recordNotificationScan).toHaveBeenCalledWith(
    'user',
    expect.objectContaining({ result: 'none' }),
    0,
  );
});
it('ignores a notification whose capture is gone (a deleted or left ledger)', async () => {
  jest.mocked(paymentAlertCapturesRepository.getStored).mockReturnValue(null);
  await expect(resolveNotificationReviews(['one'], 'none', setup())).resolves.toEqual({
    completed: 1,
    unfinished: [],
  });
  expect(paymentAlertCapturesRepository.update).not.toHaveBeenCalled();
  expect(recordNotificationScan).toHaveBeenCalledWith(
    'user',
    expect.objectContaining({ result: 'none' }),
    0,
  );
});
it('does not save money without a durable capture after an interrupted queue write', async () => {
  jest.mocked(paymentAlertCapturesRepository.getStored).mockReturnValue(null);
  await expect(resolveNotificationReviews(['one'], 'expense', setup())).rejects.toThrow(
    'notification_review_capture_missing',
  );
  expect(create).not.toHaveBeenCalled();
  expect(recordNotificationScan).not.toHaveBeenCalled();
});
it('does not guess an ambiguous amount or missing account', async () => {
  jest
    .mocked(readNotificationScanHistory)
    .mockResolvedValue([{ ...rows[0], selectedAmount: null }]);
  expect(await resolveNotificationReviews(['one'], 'expense', setup())).toMatchObject({
    completed: 0,
    unfinished: ['one'],
  });
  expect(create).not.toHaveBeenCalled();
});
it('keeps a failed transaction pending and allows a later retry', async () => {
  create.mockImplementationOnce(() => {
    throw new Error('disk full');
  });
  await expect(resolveNotificationReviews(['one'], 'expense', setup())).rejects.toThrow(
    'disk full',
  );
  expect(recordNotificationScan).not.toHaveBeenCalled();
  await resolveNotificationReviews(['one'], 'expense', setup());
  expect(recordNotificationScan).toHaveBeenCalled();
});
it('repairs history after a committed save without creating another transaction', async () => {
  jest
    .mocked(paymentAlertCapturesRepository.getStored)
    .mockReturnValue({ status: 'logged', transactionId: 'tx', reason: 'income' } as never);
  await resolveNotificationReviews(['one'], 'expense', setup());
  expect(create).not.toHaveBeenCalled();
  expect(recordNotificationScan).toHaveBeenCalledWith(
    'user',
    expect.objectContaining({ result: 'income', transactionId: 'tx' }),
    0,
  );
});
it('cancels an old user/reset generation before any save or ignore', async () => {
  jest.mocked(getNotificationScanHistoryGeneration).mockReturnValue(1);
  await resolveNotificationReviews(['one'], 'expense', setup());
  expect(create).not.toHaveBeenCalled();
  expect(recordNotificationScan).not.toHaveBeenCalled();
});
it('bulk actions touch only the selected pending snapshot', async () => {
  jest.mocked(readNotificationScanHistory).mockResolvedValue([...rows, { ...rows[0], id: 'new' }]);
  await resolveNotificationReviews(['one'], 'none', setup());
  expect(recordNotificationScan).toHaveBeenCalledTimes(1);
  expect(recordNotificationScan).toHaveBeenCalledWith(
    'user',
    expect.objectContaining({ id: 'one' }),
    0,
  );
});
it('preserves three decimal money and rejects unsupported precision', async () => {
  const deps = setup();
  await resolveNotificationReviews(['one'], 'expense', deps, {
    one: { accountId: 'a1', amount: { amount: 0.001, currency: 'KWD' } },
  });
  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({ amount: 0.001, currency: 'KWD' }),
    expect.anything(),
  );
  create.mockClear();
  expect(
    await resolveNotificationReviews(['one'], 'expense', deps, {
      one: { accountId: 'a1', amount: { amount: 0.001, currency: 'MYR' } },
    }),
  ).toMatchObject({ unfinished: ['one'] });
  expect(create).not.toHaveBeenCalled();
});
it('requires a currently payable account even when a captured account has been deleted', async () => {
  const deps = setup();
  deps.getCurrent = () => ({ ...setup().getCurrent(), accounts: [] });
  expect(await resolveNotificationReviews(['one'], 'income', deps)).toMatchObject({
    completed: 0,
    unfinished: ['one'],
  });
  expect(create).not.toHaveBeenCalled();
});
it('serializes repeated concurrent taps and repairs a history failure after the commit', async () => {
  let committed = false;
  jest
    .mocked(paymentAlertCapturesRepository.getStored)
    .mockImplementation(
      () =>
        (committed
          ? { status: 'logged', transactionId: 'tx', reason: 'user' }
          : { status: 'pending' }) as never,
    );
  jest.mocked(paymentAlertCapturesRepository.update).mockImplementation(() => {
    committed = true;
  });
  jest.mocked(recordNotificationScan).mockRejectedValueOnce(new Error('history unavailable'));
  const first = resolveNotificationReviews(['one'], 'expense', setup());
  const second = resolveNotificationReviews(['one'], 'income', setup());
  await expect(first).rejects.toThrow('history unavailable');
  await expect(second).resolves.toMatchObject({ completed: 1 });
  expect(create).toHaveBeenCalledTimes(1);
  expect(recordNotificationScan).toHaveBeenLastCalledWith(
    'user',
    expect.objectContaining({ result: 'expense' }),
    0,
  );
});
it('does not write after the user changes while history is loading', async () => {
  const deps = setup();
  let user = 'user';
  deps.getCurrent = () => ({ ...setup().getCurrent(), appUserId: user });
  jest.mocked(readNotificationScanHistory).mockImplementationOnce(async () => {
    user = 'other';
    return rows;
  });
  await resolveNotificationReviews(['one'], 'none', deps);
  expect(recordNotificationScan).not.toHaveBeenCalled();
  expect(paymentAlertCapturesRepository.update).not.toHaveBeenCalled();
});
it('saves for a free user over the account limit, without any free-tier gate', async () => {
  const deps = setup();
  deps.getCurrent = () => ({
    ...setup().getCurrent(),
    accounts: Array.from({ length: PRO_LIMITS.FREE_MAX_ACCOUNTS + 1 }, (_, i) =>
      account({ id: i === 0 ? 'a1' : `a${i + 1}` }),
    ),
    quickEntryPrefs: {
      ...setup().getCurrent().quickEntryPrefs,
      autoLogUsageCount: PRO_LIMITS.FREE_MAX_AUTO_LOGS,
    },
  });
  await expect(resolveNotificationReviews(['one'], 'expense', deps)).resolves.toEqual({
    completed: 1,
    unfinished: [],
  });
  expect(create).toHaveBeenCalledTimes(1);
});

it('bulk income and expense save every valid item but leave invalid entries pending', async () => {
  jest
    .mocked(readNotificationScanHistory)
    .mockResolvedValue([
      ...rows,
      { ...rows[0], id: 'two' },
      { ...rows[0], id: 'missing', selectedAmount: null },
    ]);
  const result = await resolveNotificationReviews(['one', 'two', 'missing'], 'income', setup());
  expect(result).toEqual({ completed: 2, unfinished: ['missing'] });
  expect(create).toHaveBeenCalledTimes(2);
  expect(create.mock.calls.every(([input]) => (input as { type: string }).type === 'income')).toBe(
    true,
  );
});

it('repairs the saved amount and account after a history failure instead of showing stale edits', async () => {
  jest
    .mocked(paymentAlertCapturesRepository.getStored)
    .mockReturnValue({ status: 'logged', transactionId: 'tx', reason: 'income' } as never);
  jest.mocked(transactionsRepository.getById).mockReturnValue({
    type: 'income',
    amount: 15.75,
    currency: 'MYR',
    accountId: 'corrected',
  } as never);
  await resolveNotificationReviews(['one'], 'none', setup());
  expect(create).not.toHaveBeenCalled();
  expect(recordNotificationScan).toHaveBeenCalledWith(
    'user',
    expect.objectContaining({
      result: 'income',
      selectedAmount: { amount: 15.75, currency: 'MYR' },
      accountId: 'corrected',
    }),
    0,
  );
});
it('uses the shared keyword categories before defaults, with explicit presets winning', async () => {
  const deps = setup();
  const live = deps.getCurrent();
  live.categories.push(category({ id: 'other', name: 'Others' }));
  live.quickEntryPrefs.defaultExpenseCategoryId = 'other';
  jest
    .mocked(readNotificationScanHistory)
    .mockResolvedValue([{ ...rows[0], text: 'Paid RM0.20 at Starbucks coffee' }]);
  await resolveNotificationReviews(['one'], 'expense', { ...deps, getCurrent: () => live });
  expect(create).toHaveBeenLastCalledWith(
    expect.objectContaining({ categoryId: 'c1' }),
    expect.anything(),
  );
  jest
    .mocked(readNotificationScanHistory)
    .mockResolvedValue([{ ...rows[0], text: 'Starbucks coffee', categoryId: 'other' }]);
  await resolveNotificationReviews(['one'], 'expense', { ...deps, getCurrent: () => live });
  expect(create).toHaveBeenLastCalledWith(
    expect.objectContaining({ categoryId: 'other' }),
    expect.anything(),
  );
});
it('preserves full editor fields while committing the same capture link', async () => {
  await resolveNotificationReviews(['one'], 'income', setup(), {
    one: {
      amount: { amount: 1.25, currency: 'MYR' },
      accountId: 'a1',
      editedInput: {
        type: 'income',
        amount: 1.25,
        currency: 'MYR',
        accountId: 'a1',
        categoryId: 'income',
        date: '2026-10-07T00:00:00.000Z',
        note: 'Corrected payer',
        sentiment: 'happy',
        receiptUri: 'receipts/qa.jpg',
      },
    },
  });
  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'income',
      amount: 1.25,
      categoryId: 'income',
      date: toStoredDate('2026-10-07T00:00:00.000Z'),
      note: 'Corrected payer',
      sentiment: 'happy',
      receiptUri: 'receipts/qa.jpg',
    }),
    expect.objectContaining({ source: 'notification_review' }),
  );
});
it("keeps the alert's own time on the day the editor sends, unless a time was picked", async () => {
  const captured = toStoredDate(rows[0].capturedAt);
  const save = async (date: string) => {
    create.mockClear();
    await resolveNotificationReviews(['one'], 'expense', setup(), {
      one: {
        amount: { amount: 0.2, currency: 'MYR' },
        accountId: 'a1',
        editedInput: { type: 'expense', amount: 0.2, currency: 'MYR', categoryId: 'c1', date },
      },
    });
    return (create.mock.calls[0]?.[0] as { date: string }).date;
  };
  const capturedDay = captured.slice(0, 10);
  expect(await save(capturedDay)).toBe(captured);
  expect(await save('2026-10-01')).toBe(withStoredDay(captured, '2026-10-01'));
  expect(await save(`${capturedDay}T07:15:00.000`)).toBe(`${capturedDay}T07:15:00.000`);
});
it('rejects an edited type or deleted category instead of saving a different transaction', async () => {
  const editedInput = {
    type: 'income' as const,
    amount: 1,
    currency: 'MYR',
    accountId: 'a1',
    categoryId: 'income',
    date: rows[0].capturedAt,
  };
  expect(
    await resolveNotificationReviews(['one'], 'expense', setup(), {
      one: {
        amount: { amount: 1, currency: 'MYR' },
        accountId: 'a1',
        editedInput,
      },
    }),
  ).toEqual({ completed: 0, unfinished: ['one'] });
  expect(
    await resolveNotificationReviews(['one'], 'income', setup(), {
      one: {
        amount: { amount: 1, currency: 'MYR' },
        accountId: 'a1',
        editedInput: { ...editedInput, categoryId: 'deleted' },
      },
    }),
  ).toEqual({ completed: 0, unfinished: ['one'] });
  expect(create).not.toHaveBeenCalled();
});
it('suggests an income category without choosing an expense category with matching keywords', async () => {
  const deps = setup();
  const live = deps.getCurrent();
  live.categories = live.categories.map((item) =>
    item.type === 'income' ? { ...item, name: 'Others' } : item,
  );
  live.categories.push(category({ id: 'salary', name: 'Salary', type: 'income' }));
  jest
    .mocked(readNotificationScanHistory)
    .mockResolvedValue([
      { ...rows[0], text: 'Your salary RM0.20 has been credited. Coffee promotion inside.' },
    ]);
  await resolveNotificationReviews(['one'], 'income', { ...deps, getCurrent: () => live });
  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({ type: 'income', categoryId: 'salary' }),
    expect.anything(),
  );
});

const alertPrefs = (accountId: string | null) =>
  ({
    alertsEnabled: true,
    sources: {
      'android_notification:com.bank': {
        channel: 'android_notification',
        key: 'com.bank',
        enabled: true,
        accountId,
      },
    },
  }) as unknown as PaymentAlertPrefs;
const androidRow = { ...rows[0], channel: 'android_notification' as const, accountId: null };

it('logs a notification captured with no account into the account its app is set to now', async () => {
  jest.mocked(readNotificationScanHistory).mockResolvedValue([androidRow]);
  jest
    .mocked(paymentAlertCapturesRepository.getStored)
    .mockReturnValue({ id: 'one', status: 'pending', sourceKey: 'com.bank' } as never);
  const deps = setup();
  deps.getCurrent = () => ({ ...setup().getCurrent(), paymentAlertPrefs: alertPrefs('a1') });
  setActiveLedgerId('ledger-b');
  try {
    await expect(resolveNotificationReviews(['one'], 'expense', deps)).resolves.toEqual({
      completed: 1,
      unfinished: [],
    });
  } finally {
    setActiveLedgerId(null);
  }
  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({ type: 'expense', accountId: 'a1' }),
    expect.anything(),
  );
  // The capture moves to the ledger its transaction was saved in.
  expect(paymentAlertCapturesRepository.update).toHaveBeenCalledWith(
    'one',
    expect.objectContaining({ status: 'logged', ledgerId: 'ledger-b' }),
  );
});
describe('reviewAccountFor', () => {
  const accounts = [account(), account({ id: 'a2' })];
  it('keeps the captured account while it is payable in the open ledger', () => {
    expect(
      reviewAccountFor({ ...androidRow, accountId: 'a2' }, 'com.bank', accounts, alertPrefs('a1'))
        ?.id,
    ).toBe('a2');
  });
  it("falls back to the Android app's current account", () => {
    expect(reviewAccountFor(androidRow, 'com.bank', accounts, alertPrefs('a1'))?.id).toBe('a1');
    expect(
      reviewAccountFor(
        { ...androidRow, accountId: 'other-ledger' },
        'com.bank',
        accounts,
        alertPrefs('a1'),
      )?.id,
    ).toBe('a1');
  });
  it('finds nothing when the app has no account, or for an iOS Shortcut', () => {
    expect(reviewAccountFor(androidRow, 'com.bank', accounts, alertPrefs(null))).toBeNull();
    expect(reviewAccountFor(androidRow, 'com.other', accounts, alertPrefs('a1'))).toBeNull();
    expect(
      reviewAccountFor({ ...rows[0], accountId: null }, 'com.bank', accounts, alertPrefs('a1')),
    ).toBeNull();
  });
});
