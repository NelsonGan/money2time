// Recognizing the same payment twice: a notification re-posted or updated, or
// a card tap (the Log Card Payment action) the bank also announces. Pure;
// covered by __tests__/features/autoLog/{cardPaymentMatch,notificationTwin}.test.ts.

import type { PaymentAlertChannel } from '~/types';

export type DuplicateVerdict =
  | { kind: 'none'; supersedesCaptureId: string | null }
  | { kind: 'certain'; ofCaptureId: string | null; ofTransactionId: string | null }
  | { kind: 'possible'; ofCaptureId: string | null; ofTransactionId: string | null }
  | { kind: 'reversal'; ofCaptureId: string; ofTransactionId: string | null };

const MINUTE = 60 * 1000;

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

function normalizedName(text: string | null): string {
  return (
    (text ?? '')
      .normalize('NFKC')
      .toLowerCase()
      // "McDonald's" is one word, and vowel signs (Thai, Hindi) are part of theirs.
      .replace(/['’‘`]/g, '')
      .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
      .trim()
  );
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
  /** AI read it as half of the user's own transfer (a wallet top-up). */
  ownTransfer?: boolean;
}

/** A merchant name that says something: not empty, and not just the app's name. */
export function merchantOf(ref: Pick<NotificationLogRef, 'note' | 'sourceLabel'>): string {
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
    // A top-up that names no one is not the payment to a shop minutes later,
    // unless that is the very same text again.
    const unrelated =
      !!ref.ownTransfer &&
      !incoming.ownTransfer &&
      !!merchant &&
      !merchantOf(ref) &&
      !(ref.dedupeKey && ref.dedupeKey === incoming.dedupeKey);
    const twin =
      gap <= NOTIFICATION_TWIN_WINDOW && !unrelated && relatedMerchants(merchant, merchantOf(ref));
    if ((repost || twin) && (!best || gap < best.gap)) best = { ref, gap };
  }
  return best?.ref ?? null;
}

// ---------------------------------------------------------------------------
// Card taps: the Log Card Payment action and the bank's notification both
// report one purchase. The tap knows the card; the notification's automation is
// often linked to one account for the whole bank, and each words the shop its
// own way ("Mcdonalds-Sungei Wang", "MCDONALDS-MUTIARA D' GERBANG").

/** A bank's notification about a card tap arrives within this long. */
export const CARD_PAYMENT_WINDOW = 15 * MINUTE;
/** Closer still when the shop names differ and only account and amount agree. */
export const CARD_PAYMENT_CLOSE_WINDOW = 3 * MINUTE;

/** One report of a card purchase: a tap, or a notification logged as an expense. */
export interface CardPaymentRef {
  captureId: string;
  capturedAt: string;
  amount: number | null;
  currency: string | null;
  accountId: string | null;
  /** The account the matched report was first logged to, when that differs. */
  otherAccountId?: string | null;
  /** The shop, or null when none was read. */
  merchant: string | null;
  /** Already matched to another report of the same purchase. */
  taken?: boolean;
}

/** First words that say what a shop is, not which one. */
const GENERIC_SHOP_WORDS = new Set(['the', 'cafe', 'kedai', 'restoran', 'restaurant']);

/** The words that name the shop's brand: the first, or two when it says too little. */
function brandOf(merchant: string | null): string {
  const [first = '', second = ''] = normalizedName(merchant).split(' ');
  if (first.length >= 3 && !GENERIC_SHOP_WORDS.has(first)) return first;
  // Too short to tell shops apart alone, unless written without spaces (星巴克).
  return second ? `${first} ${second}` : /^[a-z0-9]?$/.test(first) ? '' : first;
}

function sameShop(a: string | null, b: string | null): boolean {
  const left = normalizedName(a);
  const right = normalizedName(b);
  if (!left || !right) return false;
  return relatedMerchants(left, right) || (!!brandOf(a) && brandOf(a) === brandOf(b));
}

/**
 * Whether a shop is one of the user's own accounts, such as an e-wallet topped
 * up by card. A shared first word is not enough: Hong Kong Cafe is no Hong Leong.
 */
export function shopIsAccount(shop: string | null, accountName: string): boolean {
  const left = normalizedName(shop);
  const right = normalizedName(accountName);
  return !!left && !!right && relatedMerchants(left, right);
}

/** Scripts written without spaces, or that join endings to a name (Korean). */
const UNSPACED_SCRIPT =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}]/u;

/** Whether a notification's text names the shop of a card tap. */
function textNamesShop(text: string, merchant: string | null): boolean {
  const brand = brandOf(merchant);
  if (!brand) return false;
  const words = normalizedName(text);
  return UNSPACED_SCRIPT.test(brand) ? words.includes(brand) : ` ${words} `.includes(` ${brand} `);
}

/**
 * Whether a text holds a shop's whole name, not only its first word: "Auto
 * Wash" is not in "Auto-reload of RM50 to your Touch 'n Go eWallet".
 */
export function textHoldsShopName(text: string, merchant: string | null): boolean {
  const name = normalizedName(merchant);
  if (name.length < 2) return false;
  const words = normalizedName(text);
  return UNSPACED_SCRIPT.test(name) ? words.includes(name) : ` ${words} `.includes(` ${name} `);
}

/**
 * The other report of the purchase `incoming` describes, if any: the same
 * amount, minutes apart, and the same shop (whichever account each one uses)
 * or the same account. A bank may send two notifications for one tap, so a
 * notification can match a tap already matched; two taps are two payments. A
 * skipped notification can be undone and a skipped tap cannot, so only a
 * notification matches on account and amount when the shops read differently.
 * `text` is a notification no shop was read from: it must name the other's.
 */
export function findCardPaymentMatch<T extends CardPaymentRef>(
  incoming: CardPaymentRef,
  candidates: readonly T[],
  { incomingIs, text }: { incomingIs: 'tap' | 'notification'; text?: string },
): T | null {
  const at = timeOf(incoming.capturedAt);
  let best: { ref: T; rank: number; gap: number } | null = null;
  for (const ref of candidates) {
    if (ref.captureId === incoming.captureId || !sameMoney(ref, incoming)) continue;
    const gap = Math.abs(timeOf(ref.capturedAt) - at);
    if (gap > CARD_PAYMENT_WINDOW) continue;
    const sameAccount =
      !!incoming.accountId &&
      (ref.accountId === incoming.accountId || ref.otherAccountId === incoming.accountId);
    const unnamed = !normalizedName(ref.merchant) || !normalizedName(incoming.merchant);
    const shopMatches =
      text === undefined
        ? sameShop(ref.merchant, incoming.merchant)
        : textNamesShop(text, ref.merchant);
    let rank: number;
    if (shopMatches) rank = 0;
    else if (sameAccount && unnamed) rank = 1;
    else if (incomingIs === 'notification' && sameAccount && gap <= CARD_PAYMENT_CLOSE_WINDOW)
      rank = 2;
    else continue;
    if (ref.taken) {
      if (incomingIs === 'tap' || rank === 2) continue;
      rank += 3;
    }
    if (!best || rank < best.rank || (rank === best.rank && gap < best.gap)) {
      best = { ref, rank, gap };
    }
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
  /** The shop, when a card tap reported it too; absent when none did. */
  cardShop?: string | null;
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
