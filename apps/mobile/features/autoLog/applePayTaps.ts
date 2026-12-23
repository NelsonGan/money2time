// Apple Pay taps (the Log Card Payment action) are logged by AutoLogSync in
// App.tsx, outside the notification pipeline. When the bank also notifies about
// the purchase, it must log once, whichever of the two is handled first. So a
// tap is checked against notifications already logged before it is logged, and
// recorded as an `apple_pay` capture after: that row is what notification
// review matches a later notification against (services/notificationReview.ts).
//
// A logged tap and its capture record commit in the same transaction. A failed
// save stays queued for retry.

import type { AutoLogPendingEntry } from '~/features/transactions/lib/autoLog';
import { paymentAlertCapturesRepository } from '~/lib/repositories/paymentAlertCapturesRepository';
import {
  type CreateTransactionInput,
  transactionsRepository,
} from '~/lib/repositories/transactionsRepository';
import { reportError } from '~/services/errorReporting';
import type {
  Account,
  PaymentAlertCapture,
  PaymentAlertParse,
  PaymentAlertResolution,
} from '~/types';

import {
  alertDedupeKey,
  CARD_PAYMENT_WINDOW,
  type CardPaymentRef,
  findCardPaymentMatch,
} from './lib/dedupe';
import { NOTIFICATION_PARSER_VERSION } from './lib/notification';

const APPLE_PAY_SOURCE = 'apple_pay';

export type ApplePayTapCheck =
  | { action: 'log' }
  /** Already logged, by a bank notification or by this same tap. */
  | {
      action: 'skip';
      twinCaptureId: string;
      transactionId: string | null;
      /** The card's own account, for an entry auto-review filed under the bank's. */
      moveToAccountId: string | null;
    };

export function applePayCaptureId(entryId: string): string {
  return `apple_pay-${entryId}`;
}

function capturedAtOf(entry: AutoLogPendingEntry): string {
  const time = new Date(entry.createdAt).getTime();
  return Number.isNaN(time) ? new Date().toISOString() : new Date(time).toISOString();
}

function parseOf(entry: AutoLogPendingEntry, input: CreateTransactionInput): PaymentAlertParse {
  return {
    kind: 'spend',
    amount: input.amount,
    currency: input.currency ?? null,
    currencyToken: null,
    secondary: null,
    counterparty: entry.merchant?.trim() || null,
    counterpartyLeadIn: null,
    confidence: 'high',
    signals: ['apple_pay'],
    parserVersion: NOTIFICATION_PARSER_VERSION,
  };
}

/** Ids of the notifications a tap was already skipped for: each covers one tap. */
function matchedNotificationIds(captures: readonly PaymentAlertCapture[]): Set<string> {
  return new Set(
    captures.flatMap((capture) =>
      capture.channel === 'apple_pay' && capture.status === 'duplicate' && capture.duplicateOf
        ? [capture.duplicateOf]
        : [],
    ),
  );
}

/** Notifications logged as expenses, as their transactions now read. */
function loggedNotificationPayments(captures: readonly PaymentAlertCapture[]) {
  const matched = matchedNotificationIds(captures);
  return captures.flatMap((capture) => {
    if (capture.channel === 'apple_pay' || capture.status !== 'logged' || !capture.transactionId) {
      return [];
    }
    const saved = transactionsRepository.getById(capture.transactionId);
    if (saved?.type !== 'expense') return [];
    return [
      {
        captureId: capture.id,
        capturedAt: capture.capturedAt,
        amount: saved.amount,
        currency: saved.currency,
        accountId: saved.accountId,
        // The app's own name stands in when no shop was read.
        merchant: saved.note === capture.sourceLabel ? null : saved.note,
        taken: matched.has(capture.id),
        capture,
        saved,
      },
    ];
  });
}

/** Card taps that are in the ledger, logged themselves or through a notification. */
export function cardTapPayments(captures: readonly PaymentAlertCapture[]): CardPaymentRef[] {
  const matched = new Set(captures.map((capture) => capture.duplicateOf));
  return captures.flatMap((capture) =>
    capture.channel === 'apple_pay' &&
    capture.transactionId &&
    (capture.status === 'logged' || capture.status === 'duplicate')
      ? [
          {
            captureId: capture.id,
            capturedAt: capture.capturedAt,
            amount: capture.resolution?.parse.amount ?? null,
            currency: capture.resolution?.currency ?? null,
            accountId: capture.resolution?.accountId ?? null,
            merchant: capture.resolution?.parse.counterparty ?? null,
            taken: capture.status === 'duplicate' || matched.has(capture.id),
          },
        ]
      : [],
  );
}

/** Before logging a tap: did a notification already log this payment? */
export function checkApplePayTap(
  entry: AutoLogPendingEntry,
  input: CreateTransactionInput,
  options: { skipDuplicates: boolean; accounts: readonly Account[] },
): ApplePayTapCheck {
  try {
    const id = applePayCaptureId(entry.id);
    const stored = paymentAlertCapturesRepository.getStored(id);
    if (stored?.status === 'logged' || stored?.status === 'duplicate') {
      return {
        action: 'skip',
        twinCaptureId: stored.id,
        transactionId: stored.transactionId,
        moveToAccountId: null,
      };
    }
    if (!options.skipDuplicates) return { action: 'log' };
    const capturedAt = capturedAtOf(entry);
    const since = new Date(Date.parse(capturedAt) - CARD_PAYMENT_WINDOW).toISOString();
    const twin = findCardPaymentMatch(
      {
        captureId: id,
        capturedAt,
        amount: input.amount,
        currency: input.currency ?? null,
        accountId: input.accountId ?? null,
        merchant: entry.merchant?.trim() || null,
      },
      loggedNotificationPayments(paymentAlertCapturesRepository.listSince(since)),
      { reuseTaken: false },
    );
    if (!twin) return { action: 'log' };
    // The tap names the card; the notification only its app's account. One the
    // user confirmed or edited keeps the account they left it with.
    const { capture, saved } = twin;
    const currencyOf = (accountId: string | null | undefined) =>
      options.accounts.find((account) => account.id === accountId)?.currency;
    const untouched =
      capture.reason === 'auto' &&
      Date.parse(saved.updatedAt) - Date.parse(saved.createdAt) <= 2000;
    const moves =
      untouched &&
      !!entry.accountId &&
      entry.accountId === input.accountId &&
      entry.accountId !== saved.accountId &&
      !!currencyOf(entry.accountId) &&
      currencyOf(entry.accountId) === currencyOf(saved.accountId);
    return {
      action: 'skip',
      twinCaptureId: capture.id,
      transactionId: saved.id,
      moveToAccountId: moves ? entry.accountId : null,
    };
  } catch (error) {
    reportError(error, { scope: 'apple_pay_dedupe' });
    return { action: 'log' };
  }
}

/** After the drain decided: store the tap so a later notification recognizes it. */
export function recordApplePayTap(
  entry: AutoLogPendingEntry,
  input: CreateTransactionInput,
  outcome:
    | { status: 'logged'; transactionId: string }
    | { status: 'duplicate'; transactionId: string | null; duplicateOf: string },
): void {
  const id = applePayCaptureId(entry.id);
  const merchant = entry.merchant?.trim() || null;
  const resolution: PaymentAlertResolution = {
    parse: parseOf(entry, input),
    currency: input.currency,
    accountId: input.accountId ?? null,
    certainty: entry.accountId ? 'certain' : 'guess',
    bindingReason: entry.accountId ? 'preset' : 'default',
    identifier: null,
    candidateAccountIds: [],
    categoryId: input.categoryId ?? null,
    categoryOrigin: entry.categoryId ? 'preset' : null,
    draftType: 'expense',
    transferFromAccountId: null,
    transferToAccountId: null,
  };
  paymentAlertCapturesRepository.insert({
    id,
    channel: 'apple_pay',
    sourceKey: APPLE_PAY_SOURCE,
    sourceLabel: entry.cardName?.trim() || null,
    capturedAt: capturedAtOf(entry),
    nativeKey: null,
    title: entry.cardName?.trim() || null,
    body: [entry.amountRaw, merchant].filter(Boolean).join(' · '),
    status: outcome.status,
    reason: outcome.status === 'logged' ? 'auto' : 'duplicate',
    resolution,
    parserVersion: NOTIFICATION_PARSER_VERSION,
    transactionId: outcome.transactionId,
    duplicateOf: outcome.status === 'duplicate' ? outcome.duplicateOf : null,
    dedupeKey: alertDedupeKey('apple_pay', APPLE_PAY_SOURCE, entry.id),
  });
}
