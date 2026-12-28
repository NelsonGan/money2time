/**
 * Paybacks in the activity list. Mark paid (or a part payment) into another
 * account than the bill's writes a transfer, and the split row points at it
 * (`paidTransactionId`). A payback into the bill's own account (or on a bill
 * with no account) writes nothing but the paid split, so the list shows a
 * payback row built from that split (`buildPaybackRows`). The list tints both,
 * and folds them per day: a person's lump-sum payback across two or more bills
 * (such as settling a shared album / group debt or settling up with a friend)
 * folds into one settlement card per person/batch; remaining single-bill
 * paybacks fold per bill as before. Pure, so the list and the tests share it.
 */

import {
  type OwnPayment,
  setOffReceipts,
  settlementBatchOf,
} from '~/features/albums/lib/albumGroup';
import { foldableRefunds } from '~/features/reimbursements/lib/reimbursementMath';
import { debtPartyKey, UNNAMED_PERSON_KEY } from '~/features/transactions/lib/debtParty';
import { buildPaybackTransferNote } from '~/features/transactions/lib/settleUp';
import { isPayBackPart } from '~/features/transactions/lib/splitPayer';
import {
  frozenAccountRate,
  paybackTransferAmounts,
} from '~/features/transactions/lib/splitPayments';
import {
  NO_TRANSACTION_LOCATION,
  type RateTable,
  type TransactionSplit,
  type TransactionWithRelations,
} from '~/types';
import { normalizeMoneyAmount } from '~/utils/formatters';
import { compareTransactionsByDateDesc } from '~/utils/transactionSorting';

/** The bill a payback transfer paid back, who paid it, and its group/settlement context. */
export interface PaybackLink {
  billId: string;
  /** The bill's note, else its category name. */
  billTitle: string | null;
  personName: string | null;
  /** Canonical person key for folding lump sums across bills; null when unnamed. */
  personKey: string | null;
  /** Shared album group id when the bill belongs to a shared album, else null. */
  albumGroupId: string | null;
  /** Shared album display name when known, else null. */
  albumName: string | null;
  /**
   * Settlement batch prefix (`<batch>.<n>` -> `<batch>`) when written by a
   * multi-bill group settlement act, else null.
   */
  settlementBatch: string | null;
}

const PAYBACK_ROW_ID_PREFIX = 'payback-row:';

/** The id of the payback row shown for a split paid back without a transfer. */
export function paybackRowId(splitId: string): string {
  return `${PAYBACK_ROW_ID_PREFIX}${splitId}`;
}

/**
 * Whether a list row is a payback row (`buildPaybackRows`): built from a split
 * for display, not a stored transaction, so it cannot be edited, selected,
 * reordered or deleted as one.
 */
export function isPaybackRow(transaction: Pick<TransactionWithRelations, 'id'>): boolean {
  return transaction.id.startsWith(PAYBACK_ROW_ID_PREFIX);
}

/**
 * A friend's payback that wrote no transfer: Mark paid or a part payment into
 * the bill's own account, or on a bill with no account. The expense dropped by
 * it and nothing else was written.
 */
function paidWithoutTransfer(split: TransactionSplit): boolean {
  return !split.isSelf && !!split.paidAt && !split.paidTransactionId && split.amount > 0;
}

function billTitleOf(bill: Pick<TransactionWithRelations, 'note' | 'categoryName'>) {
  return bill.note?.trim() || bill.categoryName || null;
}

/**
 * The shared album payments to the user that only set off what they paid in
 * the same act (`setOffReceipts`): a debt between two other members paid
 * along the user's bills, a debt paid both ways between two members, or
 * circles closed in an even group. Their shares read as settled, but that
 * money never reached the user, so none of it is a payback. Read from the
 * entries alone, act by act: what was paid to the user on the bills they
 * paid, and what they paid on the bills others paid.
 */
export function setOffSettlements(transactions: readonly TransactionWithRelations[]): Set<string> {
  const payments: OwnPayment[] = [];
  for (const tx of transactions) {
    if (!tx.albumGroupId || !tx.splits?.length) continue;
    const selfAmount = tx.splits.find((split) => split.isSelf)?.amount ?? 0;
    for (const split of tx.splits) {
      if (split.isSelf || !split.settlementId || !split.paidAt) continue;
      const out = split.isPayer || isPayBackPart(split);
      payments.push({
        settlementId: split.settlementId,
        currency: tx.currency,
        // The last payment of the user's share is the Me row's amount; a part
        // before it is its own row's share.
        amount: split.isPayer ? selfAmount : out ? (split.shareAmount ?? 0) : split.amount,
        direction: out ? 'out' : 'in',
      });
    }
  }
  return setOffReceipts(payments);
}

function paybackPersonKey(
  split: Pick<TransactionSplit, 'personName' | 'memberId' | 'albumMemberId'>,
): string | null {
  if (split.albumMemberId) return `album-member:${split.albumMemberId}`;
  const key = debtPartyKey(split.personName, split.memberId);
  return key === UNNAMED_PERSON_KEY ? null : key;
}

/** Lookup for a shared album's display name by its group id. */
export type AlbumNameLookup = (albumGroupId: string) => string | null | undefined;

/** Every live payback by its row's id: transfers, and payback rows. */
export function indexPaybacks(
  transactions: readonly TransactionWithRelations[],
  albumNameOf?: AlbumNameLookup,
): Map<string, PaybackLink> {
  const index = new Map<string, PaybackLink>();
  const setOff = setOffSettlements(transactions);
  for (const tx of transactions) {
    if (!tx.splits?.length) continue;
    const albumGroupId = tx.albumGroupId ?? null;
    const albumName = albumGroupId ? albumNameOf?.(albumGroupId)?.trim() || null : null;
    for (const split of tx.splits) {
      // A part the user paid a friend back is an expense of its own, not a
      // payback to the user: it reads as the plain expense it is.
      if (isPayBackPart(split)) continue;
      // Money that only set off what the user paid in the same act: nobody paid them.
      if (split.settlementId && setOff.has(split.settlementId)) continue;
      const rowId = !split.paidAt
        ? null
        : split.paidTransactionId
          ? split.paidTransactionId
          : paidWithoutTransfer(split)
            ? paybackRowId(split.id)
            : null;
      if (!rowId) continue;
      index.set(rowId, {
        billId: tx.id,
        billTitle: billTitleOf(tx),
        personName: split.personName?.trim() || null,
        personKey: paybackPersonKey(split),
        albumGroupId,
        albumName,
        settlementBatch: settlementBatchOf(split.settlementId),
      });
    }
  }
  return index;
}

/** An account's currency by id. */
export type AccountCurrencyLookup = (accountId: string) => string | undefined;

/**
 * The amount a payback row shows: what a payback transfer out of the bill's
 * account would carry (`paybackTransferAmounts`), in that account's currency
 * as its balance counts the bill. A bill with no account shows the share.
 */
function paybackRowAmount(
  bill: TransactionWithRelations,
  share: number,
  currencyOf: AccountCurrencyLookup,
  rateTable: RateTable,
): { amount: number; currency: string } {
  const accountCurrency = (bill.accountId ? currencyOf(bill.accountId) : null) || bill.currency;
  // Every share paid back leaves the bill at 0, with no amount to read its
  // account's rate from. Its frozen rate keeps the rows where they were instead
  // of moving with today's rates (the rate undoing a payback restores it at).
  const frozenRate =
    bill.amount === 0 && bill.accountAmount != null && bill.currency !== accountCurrency
      ? frozenAccountRate(bill, accountCurrency)
      : null;
  if (frozenRate != null) {
    return { amount: normalizeMoneyAmount(share * frozenRate), currency: accountCurrency };
  }
  const { amount, currency } = paybackTransferAmounts({
    share,
    billCurrency: bill.currency,
    billAmount: bill.amount,
    billAccountAmount: bill.accountAmount ?? null,
    fromCurrency: accountCurrency,
    toCurrency: accountCurrency,
    rateTable,
  });
  return { amount, currency };
}

/**
 * A row for each payback that wrote no transfer, so it shows in the activity
 * list like a payback transfer does: on the day it was paid (`paidAt`), shaped
 * as a transfer that stays in the bill's account, which no total counts.
 * Newest first. Nothing is stored: older app versions, the Web Dashboard and
 * Cloud Sync see the same paid split they always did, and paybacks recorded
 * before these rows existed show too.
 */
export function buildPaybackRows(
  transactions: readonly TransactionWithRelations[],
  currencyOf: AccountCurrencyLookup,
  rateTable: RateTable,
): TransactionWithRelations[] {
  const rows: TransactionWithRelations[] = [];
  const setOff = setOffSettlements(transactions);
  for (const bill of transactions) {
    if (!bill.splits?.length) continue;
    for (const split of bill.splits) {
      if (!paidWithoutTransfer(split)) continue;
      if (split.settlementId && setOff.has(split.settlementId)) continue;
      const paidAt = split.paidAt!;
      rows.push({
        id: paybackRowId(split.id),
        instalmentRuleId: null,
        instalmentNumber: null,
        dayOrder: null,
        albumCategory: null,
        albumCategoryName: null,
        albumCategoryIcon: null,
        ...NO_TRANSACTION_LOCATION,
        type: 'transfer',
        ...paybackRowAmount(bill, split.amount, currencyOf, rateTable),
        reportingCurrency: null,
        reportingAmount: null,
        fxRate: null,
        toAmount: null,
        accountAmount: null,
        date: paidAt,
        accountId: null,
        fromAccountId: bill.accountId,
        toAccountId: bill.accountId,
        fromAccountName: bill.accountName ?? null,
        toAccountName: bill.accountName ?? null,
        categoryId: null,
        // Named as a payback transfer is ("Aisha: Dinner"). A transfer keeps
        // the bill's note from when it was paid; this row follows the bill.
        note: buildPaybackTransferNote(split.personName, bill.note),
        details: null,
        receiptUri: null,
        extraReceiptUris: [],
        sentiment: 'neutral',
        reimbursable: false,
        reimbursedAt: null,
        reimbursementAccountId: null,
        reimbursementTransactionId: null,
        reimbursementOfId: null,
        countsAsExpense: false,
        feeOfId: null,
        createdBy: bill.createdBy,
        memberId: bill.memberId,
        albumGroupId: null,
        recurrencePattern: 'none',
        recurrenceInterval: 1,
        recurrenceEndDate: null,
        recurrenceParentId: null,
        createdAt: paidAt,
        // The row shows the bill's note and account too, and list rows redraw
        // when `updatedAt` moves, so it moves with either.
        updatedAt: split.updatedAt > bill.updatedAt ? split.updatedAt : bill.updatedAt,
        deletedAt: null,
      });
    }
  }
  return rows.sort((a, b) => compareTransactionsByDateDesc(a, b));
}

/** What a payback row shows, to tell whether a rebuilt row changed. */
function paybackRowSignature(row: TransactionWithRelations): string {
  return [
    row.amount,
    row.currency,
    row.date,
    row.note,
    row.fromAccountId,
    row.fromAccountName,
    row.memberId,
    row.updatedAt,
  ].join('\u0000');
}

/**
 * `next`, keeping `previous` (and each unchanged row object) where nothing
 * changed, so lists given the rows do not redraw on every unrelated write.
 */
export function reusePaybackRows(
  previous: readonly TransactionWithRelations[],
  next: TransactionWithRelations[],
): readonly TransactionWithRelations[] {
  const previousById = new Map(previous.map((row) => [row.id, row]));
  let changed = previous.length !== next.length;
  const merged = next.map((row, index) => {
    const old = previousById.get(row.id);
    if (old && paybackRowSignature(old) === paybackRowSignature(row)) {
      if (previous[index] !== old) changed = true;
      return old;
    }
    changed = true;
    return row;
  });
  return changed ? merged : previous;
}

/** Whether two indexes say the same thing (keeps the list's input stable). */
export function samePaybackIndex(
  a: ReadonlyMap<string, PaybackLink>,
  b: ReadonlyMap<string, PaybackLink>,
): boolean {
  if (a.size !== b.size) return false;
  for (const [id, link] of a) {
    const other = b.get(id);
    if (
      !other ||
      other.billId !== link.billId ||
      other.billTitle !== link.billTitle ||
      other.personName !== link.personName ||
      other.personKey !== link.personKey ||
      other.albumGroupId !== link.albumGroupId ||
      other.albumName !== link.albumName ||
      other.settlementBatch !== link.settlementBatch
    ) {
      return false;
    }
  }
  return true;
}

export type PaybackDayEntry<T> =
  | { kind: 'row'; transaction: T }
  | {
      kind: 'paybacks';
      /** Stable within a day: the bill's id. */
      billId: string;
      billTitle: string | null;
      /** The day's paybacks for the bill, in the day's order. */
      transactions: T[];
      /** Their names, first appearance first, without repeats. */
      personNames: string[];
    }
  | {
      kind: 'settlement';
      /** Stable within a day: the batch or scope+person key. */
      groupKey: string;
      /** Who it came from, first appearance first, without repeats. */
      personNames: string[];
      /** The one person it came from; null when a batch went along several. */
      personKey: string | null;
      albumGroupId: string | null;
      albumName: string | null;
      /** Distinct bills covered by this lump-sum payback. */
      billCount: number;
      /** The day's paybacks in this lump sum, in the day's order. */
      transactions: T[];
    }
  | {
      kind: 'reimbursements';
      /** Stable within a day: the account it went into. */
      groupKey: string;
      /** The money back for each claim, in the day's order. */
      transactions: T[];
    };

/**
 * One day's rows with paybacks folded:
 * 1. A lump-sum payback across two or more bills that day becomes one
 *    `settlement` entry where its first row was: one group settlement batch,
 *    whoever's bills it went along (with "Simplify group debts" on, one
 *    payment is spread over several members' shares), or multiple bills from
 *    the same person in the same group / outside groups.
 * 2. Remaining paybacks for the same bill (two or more that day) become one
 *    `paybacks` entry where its first payback was.
 * 3. Reimbursements of two or more claims into one account become one
 *    `reimbursements` entry where the first was (`foldableRefunds`).
 * 4. A lone payback and everything else keep their place as rows.
 */
export function foldPaybackRows<
  T extends {
    id: string;
    accountId?: string | null;
    memberId?: string | null;
    reimbursementOfId?: string | null;
  },
>(transactions: readonly T[], index: ReadonlyMap<string, PaybackLink>): PaybackDayEntry<T>[] {
  // Pass 1A: batched multi-bill settlements (e.g. shared album Settle up / Record a payment).
  const batchBills = new Map<string, Set<string>>();
  const batchTxs = new Map<string, string[]>();
  for (const tx of transactions) {
    const link = index.get(tx.id);
    if (!link?.settlementBatch) continue;
    const key = `batch:${link.settlementBatch}`;
    let bills = batchBills.get(key);
    if (!bills) {
      bills = new Set();
      batchBills.set(key, bills);
    }
    bills.add(link.billId);
    let ids = batchTxs.get(key);
    if (!ids) {
      ids = [];
      batchTxs.set(key, ids);
    }
    ids.push(tx.id);
  }
  const settlementKeyByTxId = new Map<string, string>();
  const settlementBillCount = new Map<string, number>();
  for (const [key, bills] of batchBills) {
    if (bills.size < 2) continue;
    settlementBillCount.set(key, bills.size);
    for (const id of batchTxs.get(key)!) settlementKeyByTxId.set(id, key);
  }

  // Pass 1B: same person paying back two or more distinct bills in the same
  // scope (same shared album, or outside shared albums) on the same day.
  const personBills = new Map<string, Set<string>>();
  const personTxs = new Map<string, string[]>();
  for (const tx of transactions) {
    if (settlementKeyByTxId.has(tx.id)) continue;
    const link = index.get(tx.id);
    if (!link?.personKey) continue;
    const key = `person:${link.albumGroupId ?? ''}\u0000${link.personKey}`;
    let bills = personBills.get(key);
    if (!bills) {
      bills = new Set();
      personBills.set(key, bills);
    }
    bills.add(link.billId);
    let ids = personTxs.get(key);
    if (!ids) {
      ids = [];
      personTxs.set(key, ids);
    }
    ids.push(tx.id);
  }
  for (const [key, bills] of personBills) {
    if (bills.size < 2) continue;
    settlementBillCount.set(key, bills.size);
    for (const id of personTxs.get(key)!) settlementKeyByTxId.set(id, key);
  }

  // Pass 2: remaining single-bill paybacks (two or more for one bill).
  const countByBill = new Map<string, number>();
  for (const tx of transactions) {
    if (settlementKeyByTxId.has(tx.id)) continue;
    const link = index.get(tx.id);
    if (link) countByBill.set(link.billId, (countByBill.get(link.billId) ?? 0) + 1);
  }

  const settlements = new Map<string, Extract<PaybackDayEntry<T>, { kind: 'settlement' }>>();
  const groups = new Map<string, Extract<PaybackDayEntry<T>, { kind: 'paybacks' }>>();
  const refundKeyById = foldableRefunds(transactions);
  const refundGroups = new Map<string, T[]>();
  const entries: PaybackDayEntry<T>[] = [];
  for (const tx of transactions) {
    const refundKey = refundKeyById.get(tx.id);
    if (refundKey) {
      const group = refundGroups.get(refundKey);
      if (group) {
        group.push(tx);
      } else {
        const first = [tx];
        refundGroups.set(refundKey, first);
        entries.push({ kind: 'reimbursements', groupKey: refundKey, transactions: first });
      }
      continue;
    }
    const link = index.get(tx.id);
    const settlementKey = settlementKeyByTxId.get(tx.id);
    if (link && settlementKey) {
      let settlement = settlements.get(settlementKey);
      if (!settlement) {
        settlement = {
          kind: 'settlement',
          groupKey: settlementKey,
          personNames: link.personName ? [link.personName] : [],
          personKey: link.personKey,
          albumGroupId: link.albumGroupId,
          albumName: link.albumName,
          billCount: settlementBillCount.get(settlementKey) ?? 1,
          transactions: [],
        };
        settlements.set(settlementKey, settlement);
        entries.push(settlement);
      } else {
        if (settlement.personKey !== link.personKey) settlement.personKey = null;
        if (link.personName && !settlement.personNames.includes(link.personName)) {
          settlement.personNames.push(link.personName);
        }
        if (!settlement.albumName && link.albumName) settlement.albumName = link.albumName;
      }
      settlement.transactions.push(tx);
      continue;
    }
    if (!link || (countByBill.get(link.billId) ?? 0) < 2) {
      entries.push({ kind: 'row', transaction: tx });
      continue;
    }
    let group = groups.get(link.billId);
    if (!group) {
      group = {
        kind: 'paybacks',
        billId: link.billId,
        billTitle: link.billTitle,
        transactions: [],
        personNames: [],
      };
      groups.set(link.billId, group);
      entries.push(group);
    }
    group.transactions.push(tx);
    if (link.personName && !group.personNames.includes(link.personName)) {
      group.personNames.push(link.personName);
    }
  }
  return entries;
}
