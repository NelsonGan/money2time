import {
  type AlbumSettlement,
  NO_TRANSACTION_LOCATION,
  type TransactionWithRelations,
} from '~/types';

import { paidFrom } from './groupDebts';

/** Record a payment's batches start so (`rec-<id>.<n>`): what made the act. */
export const RECORDING_BATCH_PREFIX = 'rec-';

/** One payment between two members, as its row in the group's Transactions tab shows it. */
export interface GroupRecording {
  /** Its first row, which names the Transactions tab's row. */
  settlementId: string;
  /** All its rows: changing or deleting the payment changes or deletes them all. */
  settlementIds: string[];
  from: string;
  to: string;
  currency: string;
  /** All of it, the part paid on bills included. */
  amount: number;
  date: string;
  createdAt: string;
}

/**
 * The act a payment row belongs to. Payments written together as one debt
 * share a batch (`<batch>.<n>`: Settle up from Balances, Record a payment);
 * one without a dot (a bill marked paid, each bill of a Settle up with a
 * person, and every payment of older apps) belongs to the change that wrote
 * it, which stamped all its rows with one maker and one time.
 */
function actOf(item: AlbumSettlement): string {
  const dot = item.id.indexOf('.');
  return dot >= 0
    ? `batch:${item.id.slice(0, dot)}`
    : `write:${item.createdBy ?? ''}|${item.createdAt}`;
}

/**
 * Every live payment between members, newest first, as the group's Activity
 * reads them: one per act and currency, from whoever gave to whoever got
 * ("Ben paid Ann RM150", however many bills it ran along), or one per pair
 * when an act comes down to more than one payer or receiver. Each is listed
 * in the group's Transactions tab, to be changed or deleted there, whoever
 * recorded it and however (Record a payment, Settle up, a bill marked paid,
 * an older app). Only the rows the app writes by itself to close an even
 * group (`even-…`) are left out: nobody recorded them.
 */
export function groupRecordings(settlements: readonly AlbumSettlement[]): GroupRecording[] {
  const byAct = new Map<string, AlbumSettlement[]>();
  for (const item of settlements) {
    if (item.deletedAt || item.id.startsWith('even-')) continue;
    const key = `${actOf(item)}\u0000${item.currency}`;
    const list = byAct.get(key);
    if (list) list.push(item);
    else byAct.set(key, [item]);
  }
  const recordings: GroupRecording[] = [];
  const add = (rows: readonly AlbumSettlement[], from: string, to: string) => {
    const first = rows[0];
    recordings.push({
      settlementId: first.id,
      settlementIds: rows.map((item) => item.id),
      from,
      to,
      currency: first.currency,
      amount: paidFrom(
        rows.map((item) => ({ from: item.fromMember, to: item.toMember, amount: item.amount })),
        from,
      ),
      date: first.date,
      createdAt: first.createdAt,
    });
  };
  for (const rows of byAct.values()) {
    const net = new Map<string, number>();
    for (const item of rows) {
      const cents = Math.round(item.amount * 100);
      net.set(item.fromMember, (net.get(item.fromMember) ?? 0) - cents);
      net.set(item.toMember, (net.get(item.toMember) ?? 0) + cents);
    }
    const payers = [...net].filter(([, amount]) => amount < 0);
    const payees = [...net].filter(([, amount]) => amount > 0);
    if (payers.length === 1 && payees.length === 1) {
      add(rows, payers[0][0], payees[0][0]);
      continue;
    }
    const pairs = new Map<string, AlbumSettlement[]>();
    for (const item of rows) {
      const key = `${item.fromMember}\u0000${item.toMember}`;
      const list = pairs.get(key);
      if (list) list.push(item);
      else pairs.set(key, [item]);
    }
    for (const pair of pairs.values()) add(pair, pair[0].fromMember, pair[0].toMember);
  }
  return recordings.sort((a, b) =>
    a.createdAt !== b.createdAt
      ? a.createdAt < b.createdAt
        ? 1
        : -1
      : a.settlementId < b.settlementId
        ? 1
        : -1,
  );
}

const ROW_PREFIX = 'group-payment:';
/** Marker on a `groupPaymentRows` endpoint (`fromAccountId`/`toAccountId`) when it is the current user. */
const GROUP_PAYMENT_SELF_ID = '__group_payment_self__';

/** Whether a Transactions tab row is a recording's (`groupPaymentRows`). */
export function isGroupPaymentRow(transaction: Pick<TransactionWithRelations, 'id'>): boolean {
  return transaction.id.startsWith(ROW_PREFIX);
}

/** Whether a `groupPaymentRows` endpoint id marks the current user (so their avatar renders). */
export function isGroupPaymentSelf(accountId: string | null | undefined): boolean {
  return accountId === GROUP_PAYMENT_SELF_ID;
}

/** The recording a `groupPaymentRows` row stands for: one of its settlement ids. */
export function groupPaymentSettlementId(rowId: string): string | null {
  return rowId.startsWith(ROW_PREFIX) ? rowId.slice(ROW_PREFIX.length) : null;
}

/**
 * The recordings as rows for the group's Transactions tab, so they are found,
 * changed and deleted where the bills are: a payment from one member to the
 * other ("Mei → Ali"), the whole amount, on no account of the user's. A
 * transfer that counts as nobody's spending, so day totals leave it out.
 */
export function groupPaymentRows(
  recordings: readonly GroupRecording[],
  nameOf: (memberId: string) => string,
  groupId: string,
  title: string,
  selfId: string | null = null,
): TransactionWithRelations[] {
  return recordings.map((item) => ({
    id: `${ROW_PREFIX}${item.settlementId}`,
    type: 'transfer',
    amount: item.amount,
    currency: item.currency,
    reportingCurrency: null,
    reportingAmount: item.amount,
    fxRate: null,
    toAmount: null,
    accountAmount: null,
    date: item.date,
    accountId: null,
    fromAccountId: selfId && item.from === selfId ? GROUP_PAYMENT_SELF_ID : null,
    toAccountId: selfId && item.to === selfId ? GROUP_PAYMENT_SELF_ID : null,
    categoryId: null,
    note: title,
    details: null,
    receiptUri: null,
    recurrencePattern: 'none',
    recurrenceInterval: 1,
    recurrenceEndDate: null,
    recurrenceParentId: null,
    sentiment: 'neutral',
    reimbursable: false,
    reimbursedAt: null,
    reimbursementAccountId: null,
    reimbursementTransactionId: null,
    reimbursementOfId: null,
    countsAsExpense: false,
    feeOfId: null,
    dayOrder: null,
    instalmentRuleId: null,
    instalmentNumber: null,
    createdBy: null,
    memberId: null,
    albumGroupId: groupId,
    albumCategory: null,
    albumCategoryName: null,
    albumCategoryIcon: null,
    ...NO_TRANSACTION_LOCATION,
    createdAt: item.createdAt,
    updatedAt: item.createdAt,
    deletedAt: null,
    fromAccountName: nameOf(item.from),
    toAccountName: nameOf(item.to),
    categoryName: null,
    categoryIcon: null,
    categoryParentId: null,
    categoryParentName: null,
  }));
}
