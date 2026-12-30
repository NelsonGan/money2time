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
import type { NotificationScanHistoryEntry } from '~/services/notificationScanHistory';
import type {
  Account,
  PaymentAlertCapture,
  PaymentAlertParse,
  PaymentAlertResolution,
} from '~/types';

import {
  alertDedupeKey,
  CARD_PAYMENT_CLOSE_WINDOW,
  CARD_PAYMENT_WINDOW,
  type CardPaymentRef,
  findCardPaymentMatch,
  shopIsAccount,
  textHoldsShopName,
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
      /** The account the notification was logged to. */
      loggedAccountId: string | null;
      /** The card's account and picked category, for an entry auto-review logged. */
      edit: Partial<CreateTransactionInput> | null;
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

/**
 * The notifications a tap was already skipped for, by id, with the shop the tap
 * named: each covers one tap.
 */
export function matchedNotifications(
  captures: readonly PaymentAlertCapture[],
): Map<string, string | null> {
  return new Map(
    captures.flatMap((capture): [string, string | null][] =>
      capture.channel === 'apple_pay' && capture.status === 'duplicate' && capture.duplicateOf
        ? [[capture.duplicateOf, capture.resolution?.parse.counterparty ?? null]]
        : [],
    ),
  );
}

/**
 * Notifications logged as expenses, as their transactions now read, and the
 * sending half of a transfer (a wallet topped up with the tapped card). The
 * bank and the wallet word its name their own way, so a transfer counts as the
 * tap's shop when either notification names it, or when the money left the
 * tapped card just then for an account of that name.
 */
function loggedNotificationPayments(
  captures: readonly PaymentAlertCapture[],
  tap: Pick<CardPaymentRef, 'capturedAt' | 'accountId' | 'merchant'>,
  history: readonly NotificationScanHistoryEntry[],
  accounts: readonly Account[],
) {
  const tapShop = tap.merchant;
  const matched = matchedNotifications(captures);
  return captures.flatMap((capture) => {
    if (capture.channel === 'apple_pay' || capture.status !== 'logged' || !capture.transactionId) {
      return [];
    }
    const saved = transactionsRepository.getStored(capture.transactionId);
    const half =
      saved?.type === 'transfer' && capture.reason === 'transfer'
        ? history.find((row) => row.id === capture.id && row.result === 'expense' && row.transfer)
        : undefined;
    if (saved && half) {
      const texts = [half.text, history.find((row) => row.id === half.transfer?.withId)?.text];
      const wallet = accounts.find((account) => account.id === saved.toAccountId);
      const gap = Math.abs(Date.parse(capture.capturedAt) - Date.parse(tap.capturedAt));
      // Only on its whole name: a skipped tap has no Undo. An account's name
      // says less than a notification (a ride with Grab is no top-up of Grab).
      if (
        !texts.some((text) => !!text && textHoldsShopName(text, tapShop)) &&
        !(
          wallet &&
          shopIsAccount(tapShop, wallet.name) &&
          tap.accountId === saved.fromAccountId &&
          gap <= CARD_PAYMENT_CLOSE_WINDOW
        )
      )
        return [];
      return [
        {
          captureId: capture.id,
          capturedAt: capture.capturedAt,
          amount: saved.amount,
          currency: saved.currency,
          accountId: saved.fromAccountId,
          merchant: tapShop,
          taken: matched.has(capture.id),
          capture,
          saved,
        },
      ];
    }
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
            otherAccountId: capture.resolution?.candidateAccountIds[0] ?? null,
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
  options: {
    skipDuplicates: boolean;
    accounts: readonly Account[];
    history: readonly NotificationScanHistoryEntry[];
  },
): ApplePayTapCheck {
  try {
    const id = applePayCaptureId(entry.id);
    const stored = paymentAlertCapturesRepository.getStored(id);
    if (stored?.status === 'logged' || stored?.status === 'duplicate') {
      return {
        action: 'skip',
        twinCaptureId: stored.id,
        transactionId: stored.transactionId,
        loggedAccountId: null,
        edit: null,
      };
    }
    if (!options.skipDuplicates) return { action: 'log' };
    const capturedAt = capturedAtOf(entry);
    // Twice the window: a notification near its edge may already be matched to
    // an earlier tap, and only that tap's record says so.
    const since = new Date(Date.parse(capturedAt) - 2 * CARD_PAYMENT_WINDOW).toISOString();
    const tap: CardPaymentRef = {
      captureId: id,
      capturedAt,
      amount: input.amount,
      currency: input.currency ?? null,
      accountId: input.accountId ?? null,
      merchant: entry.merchant?.trim() || null,
    };
    const twin = findCardPaymentMatch(
      tap,
      loggedNotificationPayments(
        paymentAlertCapturesRepository.listSince(since),
        tap,
        options.history,
        options.accounts,
      ),
      { incomingIs: 'tap' },
    );
    if (!twin) return { action: 'log' };
    // The tap knows the card, and any category picked for it; auto-review only
    // had the bank app's account and a guess. What the user confirmed or has
    // changed since stays theirs.
    const { capture, saved } = twin;
    if (saved.type === 'transfer') {
      return {
        action: 'skip',
        twinCaptureId: capture.id,
        transactionId: saved.id,
        loggedAccountId: saved.fromAccountId,
        edit: null,
      };
    }
    const reviewed = options.history.find((row) => row.id === capture.id && row.ai?.applied);
    const currencyOf = (accountId: string | null | undefined) =>
      options.accounts.find((account) => account.id === accountId)?.currency;
    const edit: Partial<CreateTransactionInput> = {};
    if (
      reviewed &&
      entry.accountId &&
      entry.accountId === input.accountId &&
      entry.accountId !== saved.accountId &&
      reviewed.accountId === saved.accountId &&
      !!currencyOf(entry.accountId) &&
      currencyOf(entry.accountId) === currencyOf(saved.accountId)
    ) {
      edit.accountId = entry.accountId;
    }
    if (
      reviewed &&
      entry.categoryId &&
      entry.categoryId === input.categoryId &&
      entry.categoryId !== saved.categoryId &&
      (reviewed.categoryId ?? null) === saved.categoryId &&
      // Only in the ledger the card's account and category belong to.
      !!currencyOf(saved.accountId)
    ) {
      edit.categoryId = entry.categoryId;
    }
    return {
      action: 'skip',
      twinCaptureId: capture.id,
      transactionId: saved.id,
      loggedAccountId: saved.accountId,
      edit: Object.keys(edit).length > 0 ? edit : null,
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
    | {
        status: 'duplicate';
        transactionId: string | null;
        duplicateOf: string;
        /** Where the notification had logged it: its next copy still says so. */
        loggedAccountId: string | null;
      },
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
    candidateAccountIds:
      outcome.status === 'duplicate' && outcome.loggedAccountId ? [outcome.loggedAccountId] : [],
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
