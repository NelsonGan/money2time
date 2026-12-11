import type { CreateTransactionMeta } from '~/context/AppContext';
import { isPayableAccount } from '~/features/autoLog/lib/binding';
import { resolveAlertCategory } from '~/features/autoLog/lib/categorize';
import {
  findLoggedNotificationTwin,
  NOTIFICATION_REPOST_WINDOW,
  type NotificationLogRef,
} from '~/features/autoLog/lib/dedupe';
import { findAlertSource } from '~/features/autoLog/lib/prefs';
import { matchCategoryByKeywords } from '~/features/transactions/utils/categoryKeywords';
import { getActiveLedgerId } from '~/lib/db/ledgerScope';
import { paymentAlertCapturesRepository } from '~/lib/repositories/paymentAlertCapturesRepository';
import {
  type CreateTransactionInput,
  transactionsRepository,
} from '~/lib/repositories/transactionsRepository';
import type {
  Account,
  Category,
  NotificationAiLogTypes,
  PaymentAlertPrefs,
  QuickEntryPrefs,
} from '~/types';
import { dateKeepingTimeOfDay } from '~/utils/formatters';
import type { NotificationAmount } from '~/utils/notificationAmounts';
import { isValidNotificationAmount } from '~/utils/notificationAmounts';

import type { NotificationAiResult } from './notificationAi.shared';
import {
  getNotificationScanHistoryGeneration,
  type NotificationScanHistoryEntry,
  readNotificationScanHistory,
  recordNotificationScan,
} from './notificationScanHistory';

export interface NotificationReviewSelection {
  amount: NotificationAmount | null;
  accountId: string | null;
  editedInput?: CreateTransactionInput;
}
export interface NotificationReviewDeps {
  appUserId: string;
  generation: number;
  getCurrent: () => {
    appUserId: string;
    accounts: readonly Account[];
    categories: readonly Category[];
    quickEntryPrefs: QuickEntryPrefs;
    /** The open ledger's watched apps, for the account each one logs into now. */
    paymentAlertPrefs?: PaymentAlertPrefs;
    createTransaction: (input: CreateTransactionInput, meta?: CreateTransactionMeta) => string;
  };
}

/**
 * The account a pending notification logs into, in the open ledger: the one
 * bound when it was captured, else the one its Android app logs into now. A
 * notification captured with no account, or in another ledger (To review
 * lists every ledger's), takes the app's account once one is set, as the
 * card's warning promises. An iOS notification's account came from its
 * Shortcut and has no setting to fall back on.
 */
export function reviewAccountFor(
  entry: Pick<NotificationScanHistoryEntry, 'accountId' | 'channel'>,
  sourceKey: string | null | undefined,
  accounts: readonly Account[],
  prefs: PaymentAlertPrefs | null | undefined,
): Account | null {
  const payable = (id: string | null | undefined) =>
    id ? (accounts.find((item) => item.id === id && isPayableAccount(item)) ?? null) : null;
  const captured = payable(entry.accountId);
  if (captured || entry.channel !== 'android_notification' || !sourceKey || !prefs) {
    return captured;
  }
  return payable(findAlertSource(prefs, 'android_notification', sourceKey)?.accountId);
}

let decisions: Promise<unknown> = Promise.resolve();

/** Serialize decisions; a committed capture is the durable idempotency guard. */
export function resolveNotificationReviews(
  ids: readonly string[],
  action: 'income' | 'expense' | 'none',
  deps: NotificationReviewDeps,
  selections: Readonly<Record<string, NotificationReviewSelection>> = {},
): Promise<{ completed: number; unfinished: string[] }> {
  const work = decisions.then(async () => {
    const current = () => deps.getCurrent();
    const isCurrent = () =>
      current().appUserId === deps.appUserId &&
      getNotificationScanHistoryGeneration(deps.appUserId) === deps.generation;
    const result = { completed: 0, unfinished: [] as string[] };
    if (!isCurrent()) return result;
    const rows = await readNotificationScanHistory(deps.appUserId);
    if (!isCurrent()) return result;
    for (const id of new Set(ids)) {
      if (!isCurrent()) break;
      const entry = rows.find((row) => row.id === id && row.result === 'pending');
      if (!entry) continue;
      // To review lists every ledger's notifications, so look in every ledger:
      // one captured while another ledger was open is still decided here.
      const stored = paymentAlertCapturesRepository.getStored(id);
      if (!stored) {
        // Ignoring writes no money, so it needs no capture: one lost with a
        // deleted or left ledger can still be cleared. A queue retry never
        // reopens a finished review.
        if (action === 'none') {
          await recordNotificationScan(
            deps.appUserId,
            { ...entry, result: 'none' },
            deps.generation,
          );
          result.completed++;
          continue;
        }
        // History is written before acknowledging the native queue. If the DB
        // write was interrupted, let the queue retry before saving this item:
        // a missing capture cannot provide the durable guard against duplicates.
        throw new Error('notification_review_capture_missing');
      }
      // The expense and capture link are committed together before history.
      // Repair a storage failure/relaunch without writing the money twice.
      if (stored?.status === 'logged' && stored.transactionId) {
        const saved = transactionsRepository.getById(stored.transactionId);
        await recordNotificationScan(
          deps.appUserId,
          {
            ...entry,
            result:
              saved?.type === 'income' || (!saved && stored.reason === 'income')
                ? 'income'
                : 'expense',
            ...(saved
              ? {
                  selectedAmount: { amount: saved.amount, currency: saved.currency },
                  accountId: saved.accountId,
                }
              : {}),
            transactionId: stored.transactionId,
          },
          deps.generation,
        );
        result.completed++;
        continue;
      }
      if (
        stored?.status === 'ignored' ||
        stored?.status === 'dismissed' ||
        stored?.status === 'duplicate'
      ) {
        await recordNotificationScan(deps.appUserId, { ...entry, result: 'none' }, deps.generation);
        result.completed++;
        continue;
      }
      if (action === 'none') {
        paymentAlertCapturesRepository.update(id, {
          status: 'ignored',
          reason: 'user',
          title: null,
          body: null,
        });
        await recordNotificationScan(deps.appUserId, { ...entry, result: 'none' }, deps.generation);
        result.completed++;
        continue;
      }
      const selected = selections[id];
      const amount = selected
        ? selected.amount
        : (entry.selectedAmount ?? (entry.amounts?.length === 1 ? entry.amounts[0] : null));
      const live = current();
      const account = selected
        ? live.accounts.find((item) => item.id === selected.accountId && isPayableAccount(item))
        : reviewAccountFor(entry, stored.sourceKey, live.accounts, live.paymentAlertPrefs);
      if (!isValidNotificationAmount(amount) || !account) {
        result.unfinished.push(id);
        continue;
      }
      const edited = selected?.editedInput;
      if (
        edited &&
        (edited.type !== action ||
          (edited.categoryId != null &&
            !live.categories.some(
              (item) => item.id === edited.categoryId && item.type === action && !item.deletedAt,
            )))
      ) {
        result.unfinished.push(id);
        continue;
      }
      const categoryId = edited
        ? edited.categoryId
        : suggestNotificationCategory(entry, action, live.categories, live.quickEntryPrefs);
      const transactionId = live.createTransaction(
        {
          ...(edited ?? {}),
          type: action,
          amount: amount.amount,
          currency: amount.currency,
          // The editor sends the day (and a time only when one was picked):
          // the alert's own time stays on it, as it does with no edit.
          date: edited?.date
            ? dateKeepingTimeOfDay(edited.date, entry.capturedAt)
            : entry.capturedAt,
          accountId: account.id,
          categoryId,
          note: edited ? edited.note : notificationNote(entry),
          sentiment: edited?.sentiment ?? 'neutral',
        },
        {
          source: 'notification_review',
          channel: entry.channel,
          decision: 'confirm',
          automationOccurredAt: entry.capturedAt,
          onNotificationReviewPersisted: (persistedId) =>
            paymentAlertCapturesRepository.update(id, {
              status: 'logged',
              reason: action === 'income' ? 'income' : 'user',
              transactionId: persistedId,
              // It now belongs with its transaction, in the open ledger.
              ledgerId: getActiveLedgerId(),
              title: null,
              body: null,
            }),
        },
      );
      await recordNotificationScan(
        deps.appUserId,
        { ...entry, result: action, selectedAmount: amount, accountId: account.id, transactionId },
        deps.generation,
      );
      result.completed++;
    }
    return result;
  });
  decisions = work.catch(() => undefined);
  return work;
}

/** Same keyword mapping as Apple Pay; only category suggestions, never money/direction inference. */
/** The note a reviewed notification saves with: the merchant when known, else the app. */
export function notificationNote(
  entry: Pick<NotificationScanHistoryEntry, 'merchant' | 'sourceLabel'>,
): string | null {
  return entry.merchant ?? entry.sourceLabel;
}

export function suggestNotificationCategory(
  entry: NotificationScanHistoryEntry,
  type: 'income' | 'expense',
  categories: readonly Category[],
  prefs: QuickEntryPrefs,
): string | null {
  const candidates = categories.filter((item) => item.type === type && !item.deletedAt);
  const explicit = candidates.find((item) => item.id === entry.categoryId);
  if (explicit) return explicit.id;
  const keyword = matchCategoryByKeywords(entry.text, candidates, prefs.categoryMap ?? {});
  return resolveAlertCategory({
    kind: type === 'income' ? 'income' : 'spend',
    scannedCategory: null,
    presetCategoryId: keyword?.categoryId ?? null,
    categories: candidates,
    defaultExpenseCategoryId: prefs.defaultExpenseCategoryId,
    defaultIncomeCategoryId: prefs.defaultIncomeCategoryId,
  }).categoryId;
}

export interface NotificationAiApplySummary {
  expense: number;
  income: number;
  ignored: number;
  /** Left for the user: AI was unsure, or the type is not set to log automatically. */
  kept: number;
  /** Not logged: the payment was already logged from another notification. */
  duplicates: number;
}

/**
 * Payments already logged from notifications (or another automation) around
 * `capturedAt`, as their transactions now read: an edited amount counts, a
 * deleted one is gone.
 */
function loggedNotificationsNear(capturedAt: string): NotificationLogRef[] {
  const at = Date.parse(capturedAt);
  if (Number.isNaN(at)) return [];
  const since = new Date(at - NOTIFICATION_REPOST_WINDOW).toISOString();
  return paymentAlertCapturesRepository.listSince(since).flatMap((capture) => {
    if (capture.status !== 'logged' || !capture.transactionId) return [];
    // listSince has no upper bound: skip later captures before reading their transactions.
    if (Date.parse(capture.capturedAt) - at > NOTIFICATION_REPOST_WINDOW) return [];
    const saved = transactionsRepository.getById(capture.transactionId);
    if (!saved?.accountId || (saved.type !== 'expense' && saved.type !== 'income')) return [];
    return [
      {
        captureId: capture.id,
        sourceKey: capture.sourceKey,
        sourceLabel: capture.sourceLabel,
        capturedAt: capture.capturedAt,
        dedupeKey: capture.dedupeKey,
        nativeKey: capture.nativeKey,
        type: saved.type,
        amount: saved.amount,
        currency: saved.currency,
        accountId: saved.accountId,
        note: saved.note,
      },
    ];
  });
}

/** The local amount candidate matching AI's amount; AI may only pick, never invent, money. */
export function matchAiAmount(
  entry: NotificationScanHistoryEntry,
  result: Pick<NotificationAiResult, 'amount' | 'currency'>,
): NotificationAmount | null {
  if (typeof result.amount !== 'number') return null;
  const matches = (entry.amounts ?? []).filter(
    (candidate) => Math.abs(candidate.amount - (result.amount as number)) < 0.0005,
  );
  return matches.find((candidate) => candidate.currency === result.currency) ?? matches[0] ?? null;
}

/**
 * Carry out AI auto-review results: log the clear expenses and incomes the user
 * allows, ignore the clear non-payments, and leave the rest pending with AI's
 * opinion attached so they are never sent again. Shares the decision queue and
 * capture guard with manual review.
 */
export function applyNotificationAiResults(
  results: readonly NotificationAiResult[],
  logTypes: NotificationAiLogTypes,
  deps: NotificationReviewDeps,
  now: () => Date = () => new Date(),
): Promise<NotificationAiApplySummary> {
  const work = decisions.then(async () => {
    const summary: NotificationAiApplySummary = {
      expense: 0,
      income: 0,
      ignored: 0,
      kept: 0,
      duplicates: 0,
    };
    const isCurrent = () =>
      deps.getCurrent().appUserId === deps.appUserId &&
      getNotificationScanHistoryGeneration(deps.appUserId) === deps.generation;
    if (!isCurrent()) return summary;
    const rows = await readNotificationScanHistory(deps.appUserId);
    // Oldest first, so of two alerts for one payment in this batch the first is
    // the one logged. Across batches (sent newest first) the later one may be.
    const capturedAt = new Map(rows.map((row) => [row.id, Date.parse(row.capturedAt)]));
    const ordered = [...results].sort(
      (a, b) => (capturedAt.get(a.id) ?? 0) - (capturedAt.get(b.id) ?? 0),
    );
    for (const result of ordered) {
      if (!isCurrent()) break;
      const entry = rows.find((row) => row.id === result.id && row.result === 'pending');
      if (!entry || entry.ai) continue;
      const reviewedAt = now().toISOString();
      const stored = paymentAlertCapturesRepository.getById(entry.id);
      const keep = async (amount: NotificationAmount | null, categoryId?: string) => {
        summary.kept++;
        await recordNotificationScan(
          deps.appUserId,
          {
            ...entry,
            ...(amount ? { selectedAmount: amount } : {}),
            ...(categoryId && !entry.categoryId ? { categoryId } : {}),
            ai: { decision: result.decision, applied: false, seen: true, reviewedAt },
          },
          deps.generation,
        );
      };
      // Settled elsewhere (an interrupted save, a sweep): bring history in line
      // with the capture, as manual review does, so it is never sent again.
      if (stored && stored.status !== 'pending') {
        const saved = stored.transactionId
          ? transactionsRepository.getById(stored.transactionId)
          : null;
        await recordNotificationScan(
          deps.appUserId,
          stored.status === 'logged'
            ? {
                ...entry,
                result:
                  saved?.type === 'income' || stored.reason === 'income' ? 'income' : 'expense',
                transactionId: stored.transactionId,
              }
            : { ...entry, result: 'none' },
          deps.generation,
        );
        continue;
      }
      if (!stored) {
        await keep(null);
        continue;
      }
      if (result.decision === 'ignore') {
        paymentAlertCapturesRepository.update(entry.id, {
          status: 'ignored',
          reason: 'auto',
          title: null,
          body: null,
        });
        await recordNotificationScan(
          deps.appUserId,
          {
            ...entry,
            result: 'none',
            ai: {
              decision: 'ignore',
              ...(result.reason ? { reason: result.reason } : {}),
              applied: true,
              seen: false,
              reviewedAt,
            },
          },
          deps.generation,
        );
        summary.ignored++;
        continue;
      }
      const amount = result.decision === 'unsure' ? null : matchAiAmount(entry, result);
      const type = result.decision;
      const live = deps.getCurrent();
      const named = result.category
        ? live.categories.find(
            (item) => item.name === result.category && item.type === type && !item.deletedAt,
          )
        : undefined;
      if (type === 'unsure' || (logTypes !== 'both' && logTypes !== type)) {
        await keep(amount, named?.id);
        continue;
      }
      const account = reviewAccountFor(
        entry,
        stored.sourceKey,
        live.accounts,
        live.paymentAlertPrefs,
      );
      if (!amount || !account) {
        // No linked account (or no amount to trust): never guessed. The user
        // finishes it, starting from AI's amount and category.
        await keep(amount, named?.id);
        continue;
      }
      const categoryId =
        named?.id ??
        suggestNotificationCategory(entry, type, live.categories, live.quickEntryPrefs);
      const note = result.note?.trim() || notificationNote(entry);
      const twin =
        live.paymentAlertPrefs?.aiReview.skipDuplicates === false
          ? null
          : findLoggedNotificationTwin(
              {
                captureId: entry.id,
                sourceKey: stored.sourceKey,
                sourceLabel: stored.sourceLabel ?? entry.sourceLabel,
                capturedAt: entry.capturedAt,
                dedupeKey: stored.dedupeKey,
                nativeKey: stored.nativeKey,
                type,
                amount: amount.amount,
                currency: amount.currency,
                accountId: account.id,
                note,
              },
              loggedNotificationsNear(entry.capturedAt),
            );
      if (twin) {
        // Shown under "Sorted for you" as a duplicate; Undo brings it back to review.
        paymentAlertCapturesRepository.update(entry.id, {
          status: 'duplicate',
          reason: 'duplicate',
          duplicateOf: twin.captureId,
          title: null,
          body: null,
        });
        await recordNotificationScan(
          deps.appUserId,
          {
            ...entry,
            result: 'none',
            selectedAmount: amount,
            accountId: account.id,
            ai: { decision: 'ignore', reason: 'duplicate', applied: true, seen: false, reviewedAt },
          },
          deps.generation,
        );
        summary.duplicates++;
        continue;
      }
      const transactionId = live.createTransaction(
        {
          type,
          amount: amount.amount,
          currency: amount.currency,
          date: entry.capturedAt,
          accountId: account.id,
          categoryId,
          note,
          sentiment: 'neutral',
        },
        {
          source: 'notification_review',
          channel: entry.channel,
          decision: 'ai',
          automationOccurredAt: entry.capturedAt,
          onNotificationReviewPersisted: (persistedId) =>
            paymentAlertCapturesRepository.update(entry.id, {
              status: 'logged',
              reason: type === 'income' ? 'income' : 'auto',
              transactionId: persistedId,
              title: null,
              body: null,
            }),
        },
      );
      await recordNotificationScan(
        deps.appUserId,
        {
          ...entry,
          result: type,
          selectedAmount: amount,
          accountId: account.id,
          categoryId,
          transactionId,
          ai: { decision: type, applied: true, seen: false, reviewedAt },
        },
        deps.generation,
      );
      summary[type]++;
    }
    return summary;
  });
  decisions = work.catch(() => undefined);
  return work;
}

/**
 * Undo an AI auto-review: remove the transaction it logged (if any) and put the
 * notification back in To review. AI is not asked again; the user decides.
 */
export function undoNotificationAiReview(
  id: string,
  deps: NotificationReviewDeps & { deleteTransaction: (id: string) => void },
): Promise<boolean> {
  const work = decisions.then(async () => {
    const isCurrent = () =>
      deps.getCurrent().appUserId === deps.appUserId &&
      getNotificationScanHistoryGeneration(deps.appUserId) === deps.generation;
    if (!isCurrent()) return false;
    const rows = await readNotificationScanHistory(deps.appUserId);
    const entry = rows.find((row) => row.id === id);
    if (!entry || entry.result === 'pending' || !entry.ai?.applied) return false;
    const stored = paymentAlertCapturesRepository.getById(id);
    if (!stored) throw new Error('notification_review_capture_missing');
    // Detach first: the delete's deferred cleanup only dismisses captures
    // still linked to the deleted transaction.
    paymentAlertCapturesRepository.update(id, {
      status: 'pending',
      reason: 'mode_review',
      transactionId: null,
      duplicateOf: null,
    });
    const transactionId = entry.transactionId ?? stored.transactionId;
    if (transactionId && transactionsRepository.getById(transactionId)) {
      deps.deleteTransaction(transactionId);
    }
    await recordNotificationScan(
      deps.appUserId,
      {
        ...entry,
        result: 'pending',
        transactionId: null,
        ai: { ...entry.ai, applied: false, seen: true, undone: true },
      },
      deps.generation,
      true,
    );
    // Alerts skipped as copies of this payment go back to review with it: with
    // the original undone, one of them may be the payment to keep.
    const since = Date.parse(stored.capturedAt) - NOTIFICATION_REPOST_WINDOW;
    if (!Number.isNaN(since)) {
      for (const twin of paymentAlertCapturesRepository.listSince(new Date(since).toISOString())) {
        if (twin.status !== 'duplicate' || twin.duplicateOf !== id) continue;
        const twinEntry = rows.find((row) => row.id === twin.id);
        // Without its history row it could not be shown in To review: leave it.
        if (!twinEntry) continue;
        paymentAlertCapturesRepository.update(twin.id, {
          status: 'pending',
          reason: 'mode_review',
          duplicateOf: null,
        });
        await recordNotificationScan(
          deps.appUserId,
          {
            ...twinEntry,
            result: 'pending',
            transactionId: null,
            ...(twinEntry.ai
              ? { ai: { ...twinEntry.ai, applied: false, seen: true, undone: true } }
              : {}),
          },
          deps.generation,
          true,
        );
      }
    }
    return true;
  });
  decisions = work.catch(() => undefined);
  return work;
}
