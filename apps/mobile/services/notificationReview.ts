import type { CreateTransactionMeta } from '~/context/AppContext';
import { cardTapPayments, matchedNotifications } from '~/features/autoLog/applePayTaps';
import { isPayableAccount } from '~/features/autoLog/lib/binding';
import { resolveAlertCategory } from '~/features/autoLog/lib/categorize';
import {
  CARD_PAYMENT_CLOSE_WINDOW,
  CARD_PAYMENT_WINDOW,
  type CardPaymentRef,
  findCardPaymentMatch,
  findLoggedNotificationTwin,
  findTransferCounterpart,
  merchantOf,
  NOTIFICATION_REPOST_WINDOW,
  type NotificationLogRef,
  shopIsAccount,
  type TransferSideRef,
  transferSourceOf,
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
    /**
     * Edits a transaction and resolves once the edit is stored (true) or
     * failed (false): auto-review turns a logged half into a transfer with it,
     * and marks the notifications only after. See `storedTransactionEditor`.
     */
    saveTransactionEdit?: (id: string, input: Partial<CreateTransactionInput>) => Promise<boolean>;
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

/**
 * `saveTransactionEdit` from the app's bulk update, whose edits are written a
 * moment later: it resolves when the write has landed.
 */
export function storedTransactionEditor(
  updateTransactionsBulk: (
    updates: { id: string; input: Partial<CreateTransactionInput> }[],
    options?: { afterWrite?: (stored: boolean) => void },
  ) => void,
): (id: string, input: Partial<CreateTransactionInput>) => Promise<boolean> {
  return (id, input) =>
    new Promise((resolve) => updateTransactionsBulk([{ id, input }], { afterWrite: resolve }));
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
  /** Pairs of notifications logged as one transfer between the user's own accounts. */
  transfers: number;
}

/** Which half of a paired transfer a notification was, and the payee it named. */
interface TransferHalf {
  type: 'expense' | 'income';
  note: string | null;
  ownTransfer: boolean;
}

/**
 * Payments already logged from notifications (or another automation) around
 * `capturedAt`, as their transactions now read: an edited amount counts, a
 * deleted one is gone. `twins` are what a repeated alert would match;
 * `transferTwins` are the ones that are a half of a paired transfer: money out
 * of one account, or into the other, as that notification announced it.
 * `sides` are the expenses and incomes a transfer's other half could still
 * turn into a transfer.
 */
function loggedNotificationsNear(
  capturedAt: string,
  halfOf: (captureId: string) => TransferHalf | null = () => null,
): { twins: NotificationLogRef[]; transferTwins: NotificationLogRef[]; sides: TransferSideRef[] } {
  const twins: NotificationLogRef[] = [];
  const transferTwins: NotificationLogRef[] = [];
  const sides: TransferSideRef[] = [];
  const at = Date.parse(capturedAt);
  if (Number.isNaN(at)) return { twins, transferTwins, sides };
  const since = new Date(at - NOTIFICATION_REPOST_WINDOW).toISOString();
  const captures = paymentAlertCapturesRepository.listSince(since);
  const cardShops = matchedNotifications(captures);
  for (const capture of captures) {
    if (capture.status !== 'logged' || !capture.transactionId) continue;
    // listSince has no upper bound: skip later captures before reading their transactions.
    if (Date.parse(capture.capturedAt) - at > NOTIFICATION_REPOST_WINDOW) continue;
    const saved = transactionsRepository.getById(capture.transactionId);
    if (!saved) continue;
    const base = {
      captureId: capture.id,
      sourceKey: capture.sourceKey,
      sourceLabel: capture.sourceLabel,
      capturedAt: capture.capturedAt,
      dedupeKey: capture.dedupeKey,
      nativeKey: capture.nativeKey,
    };
    const transfer =
      capture.reason === 'transfer' &&
      saved.type === 'transfer' &&
      saved.fromAccountId &&
      saved.toAccountId
        ? {
            fromAccountId: saved.fromAccountId,
            toAccountId: saved.toAccountId,
            amount: saved.amount,
            currency: saved.currency,
          }
        : null;
    if (transfer) {
      const money = { amount: transfer.amount, currency: transfer.currency };
      const out = {
        ...base,
        ...money,
        type: 'expense' as const,
        accountId: transfer.fromAccountId,
      };
      const into = { ...base, ...money, type: 'income' as const, accountId: transfer.toAccountId };
      const half = halfOf(capture.id);
      // Each notification repeats only its own half, with the payee it named.
      // One no longer in history could be either: it stands for both.
      const halves = half
        ? [
            {
              ...(half.type === 'expense' ? out : into),
              note: half.note,
              ownTransfer: half.ownTransfer,
            },
          ]
        : [
            { ...out, note: null },
            { ...into, note: null },
          ];
      twins.push(...halves);
      transferTwins.push(...halves);
      continue;
    }
    if (!saved.accountId || (saved.type !== 'expense' && saved.type !== 'income')) continue;
    twins.push({
      ...base,
      type: saved.type,
      amount: saved.amount,
      currency: saved.currency,
      accountId: saved.accountId,
      note: saved.note,
    });
    sides.push({
      captureId: capture.id,
      sourceKey: transferSourceOf(capture),
      capturedAt: capture.capturedAt,
      type: saved.type,
      amount: saved.amount,
      currency: saved.currency,
      accountId: saved.accountId,
      transactionId: capture.transactionId,
      cardShop: cardShops.has(capture.id) ? (cardShops.get(capture.id) ?? saved.note) : undefined,
    });
  }
  return { twins, transferTwins, sides };
}

function cardTapsNear(capturedAt: string) {
  const at = Date.parse(capturedAt);
  if (Number.isNaN(at)) return [];
  // Twice the window: what a tap near its edge was matched to can be older still.
  return cardTapPayments(
    paymentAlertCapturesRepository.listSince(new Date(at - 2 * CARD_PAYMENT_WINDOW).toISOString()),
  );
}

/**
 * The card tap that already logged the payment a notification announces. One
 * read as an own transfer that names no one could match any tap of its amount,
 * so it only matches one made just then.
 */
function cardTapOf(
  payment: Omit<CardPaymentRef, 'merchant'> & { note: string | null; sourceLabel: string | null },
  ownTransfer: boolean,
) {
  const merchant = merchantOf(payment) ? payment.note : null;
  const at = Date.parse(payment.capturedAt);
  return findCardPaymentMatch(
    { ...payment, merchant },
    cardTapsNear(payment.capturedAt).filter(
      (tap) =>
        !ownTransfer ||
        !!merchant ||
        Math.abs(Date.parse(tap.capturedAt) - at) <= CARD_PAYMENT_CLOSE_WINDOW,
    ),
    { incomingIs: 'notification' },
  );
}

/** Money coming back from the shop, in the app's languages: not the payment itself. */
const REFUND_WORDS = new RegExp(
  [
    'refund|revers|\\bvoid|cancel|cashback|dikembalikan|bayaran balik|pulangan|pengembalian|ibinalik|isinauli',
    'reembols|devolu|devuelt|reintegr|estorn|rembours|annul|rimbors|storn|erstatt|rückzahl|gutschrift',
    'terugbetal|terugboek|teruggave|återbetal|tilbagebetal|tilbakebetal|refusjon|zwrot|\\biade',
    'возврат|возвращ|отмен|повернен|скасован|退款|退回|退货|退貨|撤销|撤銷|返金|払戻|払い戻し|取消|キャンセル',
    '환불|취소|คืนเงิน|hoàn tiền|hoàn trả|रिफंड|रिफ़ंड|वापस',
  ].join('|'),
  'iu',
);

/**
 * Settle notifications waiting in To review for a payment a card tap already
 * logged: the text holds the tap's amount and names its shop. It needs no AI,
 * so the user is not asked to log the payment a second time when auto-review is
 * off. They show as "Already logged", with Undo; one undone stays waiting.
 */
export function settleNotificationsOfCardTaps(
  deps: Pick<NotificationReviewDeps, 'appUserId' | 'generation'> & {
    getCurrent: () => { appUserId: string; paymentAlertPrefs: PaymentAlertPrefs };
  },
  now: () => Date = () => new Date(),
): Promise<number> {
  const work = decisions.then(async () => {
    let settled = 0;
    const isCurrent = () =>
      deps.getCurrent().appUserId === deps.appUserId &&
      getNotificationScanHistoryGeneration(deps.appUserId) === deps.generation;
    const waiting = (await readNotificationScanHistory(deps.appUserId)).filter(
      (entry) => entry.result === 'pending' && !entry.ai?.undone && !REFUND_WORDS.test(entry.text),
    );
    if (waiting.length === 0) return settled;
    // Read once, from the oldest one waiting: each match checks its own times.
    const taps = cardTapsNear(
      waiting.reduce((a, b) => (Date.parse(b.capturedAt) < Date.parse(a.capturedAt) ? b : a))
        .capturedAt,
    );
    if (taps.length === 0) return settled;
    for (const entry of waiting) {
      if (!isCurrent() || !deps.getCurrent().paymentAlertPrefs.aiReview.skipDuplicates) break;
      if (paymentAlertCapturesRepository.getById(entry.id)?.status !== 'pending') continue;
      for (const amount of entry.amounts ?? []) {
        const tap = findCardPaymentMatch(
          {
            captureId: entry.id,
            capturedAt: entry.capturedAt,
            ...amount,
            accountId: null,
            merchant: null,
          },
          taps,
          { incomingIs: 'notification', text: entry.text },
        );
        if (!tap) continue;
        paymentAlertCapturesRepository.update(entry.id, {
          status: 'duplicate',
          reason: 'duplicate',
          duplicateOf: tap.captureId,
          title: null,
          body: null,
        });
        await recordNotificationScan(
          deps.appUserId,
          {
            ...entry,
            result: 'none',
            selectedAmount: amount,
            ai: {
              decision: 'ignore',
              reason: 'duplicate',
              applied: true,
              seen: false,
              reviewedAt: now().toISOString(),
            },
          },
          deps.generation,
        );
        settled++;
        break;
      }
    }
    return settled;
  });
  decisions = work.catch(() => undefined);
  return work;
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
 * The half of a transfer between the user's own accounts (a wallet top-up, a
 * move to their other bank) that AI read in a notification it would otherwise
 * ignore; null when it is not one, or AI could not tell which side it is.
 */
function ownTransferHalf(result: NotificationAiResult): 'expense' | 'income' | null {
  if (result.decision !== 'ignore' || result.reason !== 'own_transfer' || !result.direction)
    return null;
  return result.direction === 'out' ? 'expense' : 'income';
}

/**
 * Carry out AI auto-review results: log the clear expenses and incomes the user
 * allows, ignore the clear non-payments, and leave the rest pending with AI's
 * opinion attached so they are never sent again. An expense and an income of
 * the same amount, from two apps into two accounts minutes apart, are logged
 * as one transfer between those accounts. A notification that names its own
 * transfer (a wallet top-up) is one half of such a pair: never logged alone, it
 * waits in To review for the other half. Shares the decision queue and capture
 * guard with manual review.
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
      transfers: 0,
    };
    const isCurrent = () =>
      deps.getCurrent().appUserId === deps.appUserId &&
      getNotificationScanHistoryGeneration(deps.appUserId) === deps.generation;
    if (!isCurrent()) return summary;
    const rows = await readNotificationScanHistory(deps.appUserId);
    // History as this run leaves it: a pairing rewrites the other half's row,
    // which may have been written a moment ago in this same loop.
    const latest = new Map(rows.map((row) => [row.id, row]));
    const save = async (next: NotificationScanHistoryEntry) => {
      latest.set(next.id, next);
      await recordNotificationScan(deps.appUserId, next, deps.generation);
    };
    /** Shown under "Sorted for you" as already logged; Undo brings it back to review. */
    const skipDuplicate = async (
      entry: NotificationScanHistoryEntry,
      amount: NotificationAmount,
      accountId: string,
      duplicateOf: string,
    ) => {
      paymentAlertCapturesRepository.update(entry.id, {
        status: 'duplicate',
        reason: 'duplicate',
        duplicateOf,
        title: null,
        body: null,
      });
      await save({
        ...entry,
        result: 'none',
        selectedAmount: amount,
        accountId,
        ai: {
          decision: 'ignore',
          reason: 'duplicate',
          applied: true,
          seen: false,
          reviewedAt: now().toISOString(),
        },
      });
    };
    const pairing = deps.getCurrent().paymentAlertPrefs?.aiReview.pairTransfers !== false;
    // Halves still in To review that AI read as an expense or income but did
    // not log (the type is not set to log): a transfer's other half finishes them.
    const open = new Map<string, TransferSideRef>();
    // Logged or left for the user in this run: a half that became a transfer
    // stops counting as either.
    const loggedNow = new Set<string>();
    const keptNow = new Set<string>();
    // The half of a paired transfer a notification in history was.
    const halfOf = (id: string): TransferHalf | null => {
      const row = latest.get(id);
      return row?.transfer && (row.result === 'expense' || row.result === 'income')
        ? {
            type: row.result,
            note: row.transfer.note ?? null,
            ownTransfer: row.ai?.reason === 'own_transfer',
          }
        : null;
    };
    // Only a half AI logged itself, still in history, is rewritten into a
    // transfer: Undo can then put it back in To review. One the user confirmed
    // by hand, an Apple Pay tap or one gone from history stays as it is.
    const loggedByAi = (id: string, transactionId: string | null) => {
      const row = latest.get(id);
      if (
        !row?.ai?.applied ||
        row.ai.undone ||
        row.transfer ||
        (row.result !== 'expense' && row.result !== 'income')
      )
        return false;
      // One the user has edited since (a note, a category) is theirs now:
      // rewriting it into a transfer would drop what they changed.
      const saved = transactionId ? transactionsRepository.getById(transactionId) : null;
      return !saved || !(Date.parse(saved.updatedAt) - Date.parse(saved.createdAt) > 2000);
    };
    if (pairing) {
      const live = deps.getCurrent();
      for (const row of rows) {
        if (!isCurrent()) return summary;
        const decision = row.ai?.decision;
        if (
          row.result !== 'pending' ||
          !row.ai ||
          row.ai.undone ||
          (decision !== 'expense' && decision !== 'income') ||
          // Only an amount AI read in the text, not one picked for the card.
          !row.ai.amountRead ||
          !isValidNotificationAmount(row.selectedAmount)
        )
          continue;
        const stored = paymentAlertCapturesRepository.getById(row.id);
        if (stored?.status !== 'pending') continue;
        const account = reviewAccountFor(
          row,
          stored.sourceKey,
          live.accounts,
          live.paymentAlertPrefs,
        );
        if (!account) continue;
        // A card tap logged this payment while it waited: pairing it now would
        // take the money out twice.
        const tap =
          decision === 'expense' && live.paymentAlertPrefs?.aiReview.skipDuplicates !== false
            ? cardTapOf(
                {
                  captureId: row.id,
                  capturedAt: row.capturedAt,
                  ...row.selectedAmount,
                  accountId: account.id,
                  note: row.ai.note ?? notificationNote(row),
                  sourceLabel: stored.sourceLabel ?? row.sourceLabel,
                },
                row.ai.reason === 'own_transfer',
              )
            : null;
        if (tap) {
          await skipDuplicate(row, row.selectedAmount, account.id, tap.captureId);
          summary.duplicates++;
          continue;
        }
        open.set(row.id, {
          captureId: row.id,
          sourceKey: transferSourceOf(stored),
          capturedAt: row.capturedAt,
          type: decision,
          amount: row.selectedAmount.amount,
          currency: row.selectedAmount.currency,
          accountId: account.id,
          transactionId: null,
        });
      }
    }
    // A bank may announce one transfer twice before its other half arrives. Once
    // one copy is paired, the copies still waiting are done too: left open, the
    // next payment of that amount would complete them as a second transfer.
    const settleRepeats = async () => {
      if (deps.getCurrent().paymentAlertPrefs?.aiReview.skipDuplicates === false) return;
      for (const [id, side] of [...open]) {
        if (!isCurrent()) return;
        const row = latest.get(id);
        const stored = paymentAlertCapturesRepository.getById(id);
        if (!row || stored?.status !== 'pending') continue;
        const twin = findLoggedNotificationTwin(
          {
            captureId: id,
            sourceKey: stored.sourceKey,
            sourceLabel: stored.sourceLabel ?? row.sourceLabel,
            capturedAt: row.capturedAt,
            dedupeKey: stored.dedupeKey,
            nativeKey: stored.nativeKey,
            type: side.type,
            amount: side.amount,
            currency: side.currency,
            accountId: side.accountId,
            note: row.ai?.note ?? notificationNote(row),
            ownTransfer: row.ai?.reason === 'own_transfer',
          },
          loggedNotificationsNear(row.capturedAt, halfOf).transferTwins,
        );
        if (!twin) continue;
        open.delete(id);
        if (keptNow.delete(id)) summary.kept--;
        summary.duplicates++;
        await skipDuplicate(
          row,
          { amount: side.amount, currency: side.currency },
          side.accountId,
          twin.captureId,
        );
      }
    };
    // Oldest first, so of two alerts for one payment in this batch the first is
    // the one logged. Across batches (sent newest first) the later one may be.
    const capturedAt = new Map(rows.map((row) => [row.id, Date.parse(row.capturedAt)]));
    const ordered = [...results].sort(
      (a, b) => (capturedAt.get(a.id) ?? 0) - (capturedAt.get(b.id) ?? 0),
    );
    for (const result of ordered) {
      if (!isCurrent()) break;
      const entry = latest.get(result.id);
      if (!entry || entry.result !== 'pending' || entry.ai) continue;
      const reviewedAt = now().toISOString();
      const stored = paymentAlertCapturesRepository.getById(entry.id);
      const matched = result.decision === 'unsure' ? null : matchAiAmount(entry, result);
      // With transfers off, or no amount to pair on, it is ignored as before.
      const ownHalf = pairing && matched ? ownTransferHalf(result) : null;
      const ownReason = ownHalf ? { reason: 'own_transfer' as const } : {};
      const keep = async (amount: NotificationAmount | null, categoryId?: string) => {
        summary.kept++;
        keptNow.add(entry.id);
        await save({
          ...entry,
          ...(amount ? { selectedAmount: amount } : {}),
          ...(categoryId && !entry.categoryId ? { categoryId } : {}),
          ai: {
            decision: ownHalf ?? result.decision,
            ...ownReason,
            applied: false,
            seen: true,
            ...(amount ? { amountRead: true } : {}),
            ...(result.decision !== 'unsure' && result.note?.trim()
              ? { note: result.note.trim() }
              : {}),
            reviewedAt,
          },
        });
      };
      // Settled elsewhere (an interrupted save, a sweep): bring history in line
      // with the capture, as manual review does, so it is never sent again.
      if (stored && stored.status !== 'pending') {
        const saved = stored.transactionId
          ? transactionsRepository.getById(stored.transactionId)
          : null;
        await save(
          stored.status === 'logged'
            ? {
                ...entry,
                result:
                  saved?.type === 'income' || stored.reason === 'income' ? 'income' : 'expense',
                transactionId: stored.transactionId,
              }
            : { ...entry, result: 'none' },
        );
        continue;
      }
      if (!stored) {
        await keep(null);
        continue;
      }
      if (result.decision === 'ignore' && !ownHalf) {
        paymentAlertCapturesRepository.update(entry.id, {
          status: 'ignored',
          reason: 'auto',
          title: null,
          body: null,
        });
        await save({
          ...entry,
          result: 'none',
          ai: {
            decision: 'ignore',
            ...(result.reason ? { reason: result.reason } : {}),
            applied: true,
            seen: false,
            reviewedAt,
          },
        });
        summary.ignored++;
        continue;
      }
      const amount = matched;
      const type = ownHalf ?? (result.decision === 'ignore' ? 'unsure' : result.decision);
      const live = deps.getCurrent();
      const named =
        result.category && type !== 'unsure'
          ? live.categories.find(
              (item) => item.name === result.category && item.type === type && !item.deletedAt,
            )
          : undefined;
      // Only a transfer's other half can finish a type the user has not set to log.
      const logsType = logTypes === 'both' || logTypes === type;
      if (type === 'unsure' || (!logsType && !pairing)) {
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
      const near = loggedNotificationsNear(entry.capturedAt, halfOf);
      const skipsDuplicates = live.paymentAlertPrefs?.aiReview.skipDuplicates !== false;
      const sourceLabel = stored.sourceLabel ?? entry.sourceLabel;
      // An own transfer that names no one could match any payment of its amount,
      // and would then vanish: it is only checked against transfer halves.
      const namedHalf = !ownHalf || !!merchantOf({ note, sourceLabel });
      const cardTap =
        skipsDuplicates && type === 'expense'
          ? cardTapOf(
              {
                captureId: entry.id,
                capturedAt: entry.capturedAt,
                amount: amount.amount,
                currency: amount.currency,
                accountId: account.id,
                note,
                sourceLabel,
              },
              !!ownHalf,
            )
          : null;
      const twin = !skipsDuplicates
        ? null
        : (cardTap ??
          findLoggedNotificationTwin(
            {
              captureId: entry.id,
              sourceKey: stored.sourceKey,
              sourceLabel,
              capturedAt: entry.capturedAt,
              dedupeKey: stored.dedupeKey,
              nativeKey: stored.nativeKey,
              type,
              amount: amount.amount,
              currency: amount.currency,
              accountId: account.id,
              note,
              ownTransfer: !!ownHalf,
            },
            // A type the user has not set to log is only checked against
            // transfer halves; any other repeat stays theirs to decide.
            logsType && namedHalf ? near.twins : near.transferTwins,
          ));
      if (twin) {
        await skipDuplicate(entry, amount, account.id, twin.captureId);
        summary.duplicates++;
        continue;
      }
      const side: TransferSideRef = {
        captureId: entry.id,
        sourceKey: transferSourceOf(stored),
        capturedAt: entry.capturedAt,
        type,
        amount: amount.amount,
        currency: amount.currency,
        accountId: account.id,
        transactionId: null,
      };
      // A transfer moves one amount between two accounts kept in that
      // currency; anything else stays an expense and an income.
      const holdsMoney = (accountId: string) => {
        const held = live.accounts.find((item) => item.id === accountId);
        return !!held && isPayableAccount(held) && held.currency === amount.currency;
      };
      const counterpart =
        pairing && holdsMoney(account.id)
          ? findTransferCounterpart(
              side,
              [
                ...near.sides.filter((logged) =>
                  loggedByAi(logged.captureId, logged.transactionId),
                ),
                ...open.values(),
              ].filter(
                (candidate) =>
                  holdsMoney(candidate.accountId) &&
                  // Paid by card: a purchase, unless the shop is the account the
                  // money arrived in (an e-wallet topped up with a tap).
                  (candidate.cardShop === undefined ||
                    shopIsAccount(candidate.cardShop, account.name)) &&
                  (!candidate.transactionId || !!live.saveTransactionEdit),
              ),
            )
          : null;
      if (counterpart) {
        const fromAccountId = type === 'expense' ? account.id : counterpart.accountId;
        const toAccountId = type === 'expense' ? counterpart.accountId : account.id;
        const transfer = {
          type: 'transfer' as const,
          amount: amount.amount,
          currency: amount.currency,
          fromAccountId,
          toAccountId,
          accountId: null,
          categoryId: null,
          note: null,
          toAmount: null,
          accountAmount: null,
        };
        const other = latest.get(counterpart.captureId);
        // The payee and category each half had, so a repeat of it is still told
        // apart from another payment, and Undo can give a half back as it was.
        let otherNote = other ? (other.ai?.note ?? notificationNote(other)) : null;
        let otherCategoryId = other?.categoryId ?? null;
        // Dated when the money left: the expense's notification.
        const date = type === 'expense' ? entry.capturedAt : counterpart.capturedAt;
        let transactionId: string;
        if (counterpart.transactionId && live.saveTransactionEdit) {
          // The first half was logged already: it becomes the transfer, keeping
          // its id and anything attached to it.
          transactionId = counterpart.transactionId;
          const before = transactionsRepository.getById(transactionId);
          otherNote = before?.note ?? otherNote;
          otherCategoryId = before?.categoryId ?? otherCategoryId;
          // Marked first: harmless while the row is still that half, and once
          // it is the transfer it says so to a later run.
          paymentAlertCapturesRepository.update(counterpart.captureId, { reason: 'transfer' });
          const savedEdit = await live.saveTransactionEdit(transactionId, { ...transfer, date });
          if (!savedEdit || !isCurrent()) {
            paymentAlertCapturesRepository.update(counterpart.captureId, {
              reason: counterpart.type === 'income' ? 'income' : 'auto',
            });
            if (!isCurrent()) break;
            // The edit did not land: this one waits for the user instead.
            await keep(amount, named?.id);
            continue;
          }
          if (loggedNow.delete(counterpart.captureId)) summary[counterpart.type]--;
          paymentAlertCapturesRepository.update(entry.id, {
            status: 'logged',
            reason: 'transfer',
            transactionId,
            title: null,
            body: null,
          });
        } else {
          // Both halves were waiting: one new transfer, saved with both.
          transactionId = live.createTransaction(
            { ...transfer, date, sentiment: 'neutral' },
            {
              source: 'notification_review',
              channel: entry.channel,
              decision: 'ai',
              automationOccurredAt: date,
              onNotificationReviewPersisted: (persistedId) => {
                for (const id of [entry.id, counterpart.captureId]) {
                  paymentAlertCapturesRepository.update(id, {
                    status: 'logged',
                    reason: 'transfer',
                    transactionId: persistedId,
                    title: null,
                    body: null,
                  });
                }
              },
            },
          );
          open.delete(counterpart.captureId);
          if (keptNow.delete(counterpart.captureId)) summary.kept--;
        }
        await save({
          ...entry,
          result: type,
          selectedAmount: amount,
          accountId: account.id,
          transactionId,
          transfer: {
            withId: counterpart.captureId,
            pairedAt: reviewedAt,
            note,
            otherCategoryId,
            ...(other?.ai?.reason === 'own_transfer' ? { otherOwnTransfer: true } : {}),
          },
          ai: { decision: type, ...ownReason, applied: true, seen: false, reviewedAt },
        });
        if (other) {
          await save({
            ...other,
            result: counterpart.type,
            selectedAmount: { amount: counterpart.amount, currency: counterpart.currency },
            accountId: counterpart.accountId,
            transactionId,
            transfer: {
              withId: entry.id,
              pairedAt: reviewedAt,
              note: otherNote,
              otherCategoryId: categoryId,
              ...(ownHalf ? { otherOwnTransfer: true } : {}),
            },
            // Back under "Sorted for you", beside the half that completed it.
            ...(other.ai ? { ai: { ...other.ai, applied: true, seen: false, reviewedAt } } : {}),
          });
        }
        summary.transfers++;
        await settleRepeats();
        continue;
      }
      // A top-up alone is not spending: it waits for its other half, or the user.
      if (!logsType || ownHalf) {
        await keep(amount, named?.id);
        if (pairing) open.set(entry.id, side);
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
      await save({
        ...entry,
        result: type,
        selectedAmount: amount,
        accountId: account.id,
        categoryId,
        transactionId,
        ai: { decision: type, applied: true, seen: false, reviewedAt },
      });
      loggedNow.add(entry.id);
      summary[type]++;
    }
    return summary;
  });
  decisions = work.catch(() => undefined);
  return work;
}

/**
 * Undo an AI auto-review: remove the transaction it logged (if any) and put the
 * notification back in To review. AI is not asked again; the user decides. A
 * transfer paired from two notifications goes as a whole, and both go back.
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
    const transactionId = entry.transactionId ?? stored.transactionId;
    // The other half of a paired transfer, while it still shares the transaction.
    const partner = entry.transfer
      ? paymentAlertCapturesRepository.getById(entry.transfer.withId)
      : null;
    const partnerLinked =
      !!partner &&
      !!transactionId &&
      partner.status === 'logged' &&
      partner.transactionId === transactionId;
    const partnerEntry = partnerLinked
      ? rows.find((row) => row.id === partner.id && row.result !== 'pending')
      : undefined;
    const saved = transactionId ? transactionsRepository.getById(transactionId) : null;
    const saveTransactionEdit = deps.getCurrent().saveTransactionEdit;
    // A half no longer in history could not be shown in To review: the
    // transfer goes back to being that half alone, rather than deleted.
    const partnerType = entry.result === 'income' ? 'expense' : 'income';
    const partnerAccountId = partnerType === 'expense' ? saved?.fromAccountId : saved?.toAccountId;
    // Only a type auto-review logs on its own: a half that waited in To review
    // (incomes not set to log) was never the user's to keep alone.
    const logTypes = deps.getCurrent().paymentAlertPrefs?.aiReview.logTypes;
    const keepPartner =
      !entry.transfer?.otherOwnTransfer &&
      (logTypes === undefined || logTypes === 'both' || logTypes === partnerType) &&
      partnerLinked &&
      !partnerEntry &&
      !!saved &&
      saved.type === 'transfer' &&
      !!partnerAccountId &&
      !!saveTransactionEdit &&
      (entry.result === 'expense' || entry.result === 'income');
    if (keepPartner && saved && transactionId && saveTransactionEdit && partner) {
      const live = deps.getCurrent();
      const fits = (categoryId: string | null | undefined) =>
        !!categoryId &&
        live.categories.some(
          (item) => item.id === categoryId && item.type === partnerType && !item.deletedAt,
        );
      const kept = entry.transfer?.otherCategoryId;
      const fallback =
        partnerType === 'expense'
          ? live.quickEntryPrefs.defaultExpenseCategoryId
          : live.quickEntryPrefs.defaultIncomeCategoryId;
      // Stored before anything else changes: if it fails, nothing has.
      const restored = await saveTransactionEdit(transactionId, {
        type: partnerType,
        // Named again so its reporting value is worked out for the new type.
        amount: saved.amount,
        currency: saved.currency,
        toAmount: null,
        accountId: partnerAccountId,
        fromAccountId: null,
        toAccountId: null,
        categoryId: fits(kept) ? kept : fits(fallback) ? fallback : null,
        note: saved.note ?? partner.sourceLabel,
      });
      if (!restored) throw new Error('notification_review_transfer_restore_failed');
      paymentAlertCapturesRepository.update(id, {
        status: 'pending',
        reason: 'mode_review',
        transactionId: null,
        duplicateOf: null,
      });
      paymentAlertCapturesRepository.update(partner.id, {
        reason: partnerType === 'income' ? 'income' : 'auto',
      });
    } else {
      // Detach first: the delete's deferred cleanup only dismisses captures
      // still linked to the deleted transaction.
      for (const detachId of partnerEntry ? [id, partnerEntry.id] : [id]) {
        paymentAlertCapturesRepository.update(detachId, {
          status: 'pending',
          reason: 'mode_review',
          transactionId: null,
          duplicateOf: null,
        });
      }
      if (saved && transactionId) deps.deleteTransaction(transactionId);
    }
    // The other half first, so the pair leaves "Sorted for you" together.
    if (partnerEntry) {
      await recordNotificationScan(
        deps.appUserId,
        {
          ...partnerEntry,
          result: 'pending',
          transactionId: null,
          ...(partnerEntry.ai
            ? { ai: { ...partnerEntry.ai, applied: false, seen: true, undone: true } }
            : {}),
        },
        deps.generation,
        true,
      );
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
    const originals = new Set(partnerEntry ? [id, partnerEntry.id] : [id]);
    // From the earlier half: a copy of either may have come before it.
    const since =
      Math.min(
        Date.parse(stored.capturedAt),
        partnerEntry ? Date.parse(partnerEntry.capturedAt) : Infinity,
      ) - NOTIFICATION_REPOST_WINDOW;
    if (!Number.isNaN(since)) {
      for (const twin of paymentAlertCapturesRepository.listSince(new Date(since).toISOString())) {
        if (twin.status !== 'duplicate' || !twin.duplicateOf || !originals.has(twin.duplicateOf))
          continue;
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
