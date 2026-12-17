// Recognizing the same payment twice: a notification re-posted or updated,
// the bank app and the wallet both announcing one purchase, an Apple Pay tap
// that the bank also alerts, or a payment the user already typed in. Pure;
// covered by __tests__/features/autoLog/decisions.test.ts.

import type {
  PaymentAlertCapture,
  PaymentAlertChannel,
  PaymentAlertKind,
  PaymentAlertStatus,
} from '~/types';
import { timeFromDateLocal } from '~/utils/formatters';

/** A previously stored capture, as much as dedupe needs. */
export interface CaptureRef {
  id: string;
  channel: PaymentAlertChannel;
  sourceKey: string;
  capturedAt: string;
  nativeKey: string | null;
  dedupeKey: string | null;
  status: PaymentAlertStatus;
  kind: PaymentAlertKind | null;
  amount: number | null;
  currency: string | null;
  transactionId: string | null;
  accountId: string | null;
  counterparty: string | null;
}

/** A stored capture as dedupe sees it. */
export function captureRefOf(capture: PaymentAlertCapture): CaptureRef {
  return {
    id: capture.id,
    channel: capture.channel,
    sourceKey: capture.sourceKey,
    capturedAt: capture.capturedAt,
    nativeKey: capture.nativeKey,
    dedupeKey: capture.dedupeKey,
    status: capture.status,
    kind: capture.resolution?.parse.kind ?? null,
    amount: capture.resolution?.parse.amount ?? null,
    currency: capture.resolution?.currency ?? capture.resolution?.parse.currency ?? null,
    transactionId: capture.transactionId,
    accountId: capture.resolution?.accountId ?? null,
    counterparty: capture.resolution?.parse.counterparty ?? null,
  };
}

/** A transaction already in the ledger. */
export interface TransactionRef {
  id: string;
  type: string;
  amount: number;
  currency: string;
  /** Day key or full ISO string, as stored. */
  date: string;
  note: string | null;
  recurrenceParentId: string | null;
  accountId: string | null;
}

export interface IncomingCapture {
  id: string;
  channel: PaymentAlertChannel;
  sourceKey: string;
  capturedAt: string;
  nativeKey: string | null;
  dedupeKey: string;
  kind: PaymentAlertKind;
  amount: number | null;
  currency: string | null;
  counterparty: string | null;
  accountId: string | null;
}

export type DuplicateVerdict =
  | { kind: 'none'; supersedesCaptureId: string | null }
  | { kind: 'certain'; ofCaptureId: string | null; ofTransactionId: string | null }
  | { kind: 'possible'; ofCaptureId: string | null; ofTransactionId: string | null }
  | { kind: 'reversal'; ofCaptureId: string; ofTransactionId: string | null };

const MINUTE = 60 * 1000;
const EXACT_REPEAT_WINDOW = 2 * MINUTE;
const UPDATE_WINDOW = 30 * MINUTE;
const CROSS_SOURCE_WINDOW = 10 * MINUTE;
const APPLE_PAY_WINDOW = 15 * MINUTE;
const MANUAL_WINDOW = 2 * 60 * MINUTE;
const RECURRING_WINDOW = 3 * 24 * 60 * MINUTE;

/** FNV-1a: a stable, dependency-free fingerprint of an alert's text. */
export function alertDedupeKey(
  channel: PaymentAlertChannel,
  sourceKey: string,
  normalizedLowerText: string,
): string {
  const input = `${channel}|${sourceKey}|${normalizedLowerText}`;
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

function timeOf(iso: string): number {
  const value = new Date(iso).getTime();
  return Number.isNaN(value) ? 0 : value;
}

function sameMoney(
  a: { amount: number | null; currency: string | null },
  b: { amount: number | null; currency: string | null },
): boolean {
  if (a.amount === null || b.amount === null) return false;
  const roundingTolerance = Number.EPSILON * Math.max(1, a.amount, b.amount) * 4;
  if (Math.abs(a.amount - b.amount) > roundingTolerance) return false;
  return !!a.currency && a.currency === b.currency;
}

const LIVE_STATUSES: ReadonlySet<PaymentAlertStatus> = new Set(['pending', 'logged']);

function normalizedName(text: string | null): string {
  return (text ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function similarNames(a: string | null, b: string | null): boolean {
  const left = normalizedName(a);
  const right = normalizedName(b);
  if (!left || !right) return false;
  // Require the merchant itself, rather than a shared word such as "cafe".
  return left === right || left.startsWith(`${right} `) || right.startsWith(`${left} `);
}

function sameAccount(a: { accountId: string | null }, b: { accountId: string | null }): boolean {
  return !!a.accountId && a.accountId === b.accountId;
}

/** Whether a stored date carries a time of day (the editor and alerts store full ISO). */
function hasTimeOfDay(date: string): boolean {
  return /T\d{2}:\d{2}/.test(date);
}

export function findDuplicate(
  incoming: IncomingCapture,
  recentCaptures: readonly CaptureRef[],
  recentTransactions: readonly TransactionRef[],
  transactionIdsFromCaptures: ReadonlySet<string>,
): DuplicateVerdict {
  const at = timeOf(incoming.capturedAt);
  const others = recentCaptures.filter((capture) => capture.id !== incoming.id);

  // 1. The very same alert again (a re-post, or the queue read twice).
  const repeat = others.find(
    (capture) =>
      LIVE_STATUSES.has(capture.status) &&
      capture.channel === incoming.channel &&
      capture.sourceKey === incoming.sourceKey &&
      sameAccount(capture, incoming) &&
      sameMoney(capture, incoming) &&
      capture.dedupeKey === incoming.dedupeKey &&
      (!capture.nativeKey || !incoming.nativeKey || capture.nativeKey === incoming.nativeKey) &&
      Math.abs(timeOf(capture.capturedAt) - at) <= EXACT_REPEAT_WINDOW,
  );
  if (repeat)
    return { kind: 'certain', ofCaptureId: repeat.id, ofTransactionId: repeat.transactionId };

  // 2. An update to a notification already seen.
  if (incoming.nativeKey) {
    const earlier = others
      .filter(
        (capture) =>
          capture.nativeKey === incoming.nativeKey &&
          capture.channel === incoming.channel &&
          capture.sourceKey === incoming.sourceKey &&
          sameAccount(capture, incoming) &&
          Math.abs(timeOf(capture.capturedAt) - at) <= UPDATE_WINDOW,
      )
      .sort((a, b) => timeOf(b.capturedAt) - timeOf(a.capturedAt))[0];
    if (earlier) {
      if (earlier.status === 'logged') {
        if (incoming.kind === 'declined' || incoming.kind === 'refund') {
          return {
            kind: 'reversal',
            ofCaptureId: earlier.id,
            ofTransactionId: earlier.transactionId,
          };
        }
        if (
          earlier.kind === incoming.kind &&
          sameMoney(earlier, incoming) &&
          (!earlier.counterparty ||
            !incoming.counterparty ||
            similarNames(earlier.counterparty, incoming.counterparty))
        ) {
          return {
            kind: 'certain',
            ofCaptureId: earlier.id,
            ofTransactionId: earlier.transactionId,
          };
        }
      } else if (earlier.status === 'pending') {
        return { kind: 'none', supersedesCaptureId: earlier.id };
      }
    }
  }

  // 3. The same payment announced by another source (bank app and wallet,
  //    or the Apple Pay automation and the bank).
  if (incoming.kind === 'spend' || incoming.kind === 'income' || incoming.kind === 'refund') {
    const twin = others.find((capture) => {
      if (!LIVE_STATUSES.has(capture.status)) return false;
      if (
        !sameAccount(capture, incoming) ||
        !similarNames(capture.counterparty, incoming.counterparty)
      )
        return false;
      if (capture.sourceKey === incoming.sourceKey && capture.channel === incoming.channel) {
        return false;
      }
      if (capture.kind && capture.kind !== incoming.kind) return false;
      const window =
        capture.channel === 'apple_pay' || incoming.channel === 'apple_pay'
          ? APPLE_PAY_WINDOW
          : CROSS_SOURCE_WINDOW;
      return Math.abs(timeOf(capture.capturedAt) - at) <= window && sameMoney(capture, incoming);
    });
    if (twin) return { kind: 'certain', ofCaptureId: twin.id, ofTransactionId: twin.transactionId };
  }

  // 4. The user already entered it, or a recurring rule did.
  if ((incoming.kind === 'spend' || incoming.kind === 'income') && incoming.amount !== null) {
    for (const transaction of recentTransactions) {
      if (transaction.type !== (incoming.kind === 'income' ? 'income' : 'expense')) continue;
      if (
        !sameAccount(transaction, incoming) ||
        !similarNames(transaction.note, incoming.counterparty)
      )
        continue;
      if (transactionIdsFromCaptures.has(transaction.id)) continue;
      if (!sameMoney(transaction, incoming)) {
        const recurringClose =
          transaction.currency === incoming.currency &&
          transaction.recurrenceParentId !== null &&
          Math.abs(transaction.amount - incoming.amount) <= Math.max(0.01, incoming.amount * 0.01);
        if (!recurringClose) continue;
      }
      const when = timeFromDateLocal(transaction.date);
      if (transaction.recurrenceParentId !== null) {
        if (
          Math.abs(when - at) <= RECURRING_WINDOW &&
          similarNames(transaction.note, incoming.counterparty)
        ) {
          return { kind: 'possible', ofCaptureId: null, ofTransactionId: transaction.id };
        }
        continue;
      }
      if (hasTimeOfDay(transaction.date)) {
        if (Math.abs(when - at) <= MANUAL_WINDOW) {
          return { kind: 'possible', ofCaptureId: null, ofTransactionId: transaction.id };
        }
        continue;
      }
      const sameDay = new Date(when).toDateString() === new Date(at).toDateString();
      if (sameDay && similarNames(transaction.note, incoming.counterparty)) {
        return { kind: 'possible', ofCaptureId: null, ofTransactionId: transaction.id };
      }
    }
  }

  return { kind: 'none', supersedesCaptureId: null };
}

// ---------------------------------------------------------------------------
// Auto-review: a notification about to be logged, against the ones already
// logged. Banks often announce one payment twice (MAE posts a second alert, or
// posts the same one again minutes later), and each copy reaches review.

/**
 * The same notification (same Android key) with the same text this close
 * together is the alert posted again. Two purchases each get their own alert,
 * so identical text alone (a fare, a top-up) never counts past the twin window.
 */
export const NOTIFICATION_REPOST_WINDOW = 30 * MINUTE;
/** A second, differently worded alert for one payment arrives within minutes. */
export const NOTIFICATION_TWIN_WINDOW = 10 * MINUTE;

export interface NotificationLogRef {
  captureId: string;
  sourceKey: string;
  /** The app's name, which stands in for the merchant when none was read. */
  sourceLabel: string | null;
  capturedAt: string;
  dedupeKey: string | null;
  /** The notification's own key on Android; null on iOS. */
  nativeKey: string | null;
  type: 'expense' | 'income';
  amount: number;
  currency: string;
  accountId: string;
  /** The saved note: the merchant, or the app's name when none was read. */
  note: string | null;
}

/** A merchant name that says something: not empty, and not just the app's name. */
function merchantOf(ref: NotificationLogRef): string {
  const note = normalizedName(ref.note);
  return note && note !== normalizedName(ref.sourceLabel) ? note : '';
}

/** One name inside the other as whole words ("xcz mala hotpot" in "xcz mala hotpot kd"). */
function relatedMerchants(a: string, b: string): boolean {
  if (!a || !b) return true;
  return ` ${a} `.includes(` ${b} `) || ` ${b} `.includes(` ${a} `);
}

/**
 * The logged notification `incoming` repeats, if any: same account, type and
 * amount, and either the same notification posted again with the same text
 * within half an hour, or a matching merchant (or none read) within minutes. Two separate purchases of
 * one amount at one shop minutes apart also match; the setting that skips
 * duplicates can be turned off for that, and each skip can be undone.
 */
export function findLoggedNotificationTwin(
  incoming: NotificationLogRef,
  logged: readonly NotificationLogRef[],
): NotificationLogRef | null {
  const at = timeOf(incoming.capturedAt);
  const merchant = merchantOf(incoming);
  let best: { ref: NotificationLogRef; gap: number } | null = null;
  for (const ref of logged) {
    if (ref.captureId === incoming.captureId) continue;
    if (ref.type !== incoming.type || ref.accountId !== incoming.accountId) continue;
    if (!sameMoney(ref, incoming)) continue;
    const gap = Math.abs(timeOf(ref.capturedAt) - at);
    const repost =
      ref.sourceKey === incoming.sourceKey &&
      !!ref.dedupeKey &&
      ref.dedupeKey === incoming.dedupeKey &&
      !!ref.nativeKey &&
      ref.nativeKey === incoming.nativeKey &&
      gap <= NOTIFICATION_REPOST_WINDOW;
    const twin = gap <= NOTIFICATION_TWIN_WINDOW && relatedMerchants(merchant, merchantOf(ref));
    if ((repost || twin) && (!best || gap < best.gap)) best = { ref, gap };
  }
  return best?.ref ?? null;
}

// ---------------------------------------------------------------------------
// Transfers between the user's own accounts. Moving money from one bank to
// another posts two notifications from two apps: the sending bank says money
// left ("You transferred RM100"), the receiving one says it arrived ("You
// received RM100"). Each alone reads as an expense and an income; together
// they are one transfer from the first account to the second.

/** Both halves of a transfer between the user's own banks arrive within minutes. */
export const NOTIFICATION_TRANSFER_WINDOW = 10 * MINUTE;

/** One half of a possible transfer: a notification read as an expense or an income. */
export interface TransferSideRef {
  captureId: string;
  /** The app that posted it; null when unknown (see `transferSourceOf`). */
  sourceKey: string | null;
  capturedAt: string;
  type: 'expense' | 'income';
  amount: number;
  currency: string;
  accountId: string;
  /** The transaction it was logged as; null while it waits in To review. */
  transactionId: string | null;
}

/**
 * The app a notification came from, as transfer pairing tells its two halves
 * apart; null when the notification does not say. The iPhone's Log
 * Notification action is never told which app posted, so every iPhone
 * notification shares one catch-all source: there each automation's account
 * stands in for its app.
 */
export function transferSourceOf(capture: {
  channel?: PaymentAlertChannel | null;
  sourceKey: string;
  sourceLabel: string | null;
}): string | null {
  // Keyed by the From typed in an older Shortcut ("iOS" folds to the
  // catch-all key too), so only a missing From is unknown.
  return capture.channel === 'ios_alert' && !capture.sourceLabel?.trim() ? null : capture.sourceKey;
}

/**
 * The other half of the transfer `incoming` belongs to, if any: the opposite
 * direction, the same amount and currency, another account, another app (when
 * both apps are known), and within minutes. The closest in time wins. Two
 * people paying the user and
 * the user paying out the same amount minutes apart also match; the setting
 * that pairs transfers can be turned off for that, and each pairing undone.
 */
export function findTransferCounterpart<T extends TransferSideRef>(
  incoming: TransferSideRef,
  candidates: readonly T[],
): T | null {
  const at = timeOf(incoming.capturedAt);
  let best: { ref: T; gap: number } | null = null;
  for (const ref of candidates) {
    if (ref.captureId === incoming.captureId) continue;
    if (ref.type === incoming.type) continue;
    if (ref.accountId === incoming.accountId) continue;
    // One app announcing both sides is a payment and its refund, or a
    // transfer to someone else and money back: never the user's own move.
    if (ref.sourceKey !== null && ref.sourceKey === incoming.sourceKey) continue;
    if (!sameMoney(ref, incoming)) continue;
    const gap = Math.abs(timeOf(ref.capturedAt) - at);
    if (gap > NOTIFICATION_TRANSFER_WINDOW) continue;
    if (!best || gap < best.gap) best = { ref, gap };
  }
  return best?.ref ?? null;
}
