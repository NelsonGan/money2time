// Generated from apps/mobile/features/albums/lib/albumGroup.ts by
// `pnpm run sync:group-plan` in apps/mobile. Do not edit: change the app file.

/**
 * A shared album's group, as numbers. Pure: no database, no clock.
 *
 * The group holds whole bills (`AlbumExpense`: who paid and each member's
 * share) and the payments between members (`AlbumSettlement`). Each phone
 * keeps only its own side of a bill in its own ledger, as the split bill the
 * app always had (features/transactions/lib/splitPayer.ts):
 *
 * - **A bill the user paid** is an expense for the whole bill on their
 *   account, with each other member's share as a row that owes the user. A
 *   settlement from that member is a payback: the expense drops by it and the
 *   row, or a part of it, is paid.
 * - **A bill another member paid** is an expense for the user's own share,
 *   owed to that member, on no account until it is paid back. A settlement
 *   from the user is a pay-back: a part of it is its own expense on the
 *   account it left, and the last of it puts the bill on its account.
 * - **A bill the user has no part in** is not in their ledger at all.
 *
 * `localBill` turns one bill and its settlements into exactly those rows, so
 * every phone of every member derives the same thing from the same group, and
 * running it twice changes nothing.
 */

import type { AlbumExpense, AlbumSettlement, AlbumShare } from './groupTypes';
import { normalizeMoneyAmount } from './groupTypes';

type Bill = Pick<AlbumExpense, 'id' | 'amount' | 'paidBy' | 'shares'> &
  Partial<Pick<AlbumExpense, 'currency'>>;
type Payment = Pick<
  AlbumSettlement,
  'id' | 'expenseId' | 'fromMember' | 'toMember' | 'amount' | 'date' | 'createdAt' | 'deletedAt'
> &
  Partial<Pick<AlbumSettlement, 'currency' | 'createdBy'>>;

/** An amount in whole cents, which is what the sums are done in. */
export const cents = (value: number) => Math.round(value * 100);

// ---------------------------------------------------------------------------
// From the split editor to the group's bill

/** A row of the split editor as far as the group goes: a member and their share of the whole bill. */
export interface GroupBillRow {
  /** The member the row is for; the user's own member on the Me row. */
  memberId: string;
  amount: number;
  /** The friend who paid the bill, when the user did not. */
  isPayer?: boolean;
}

/**
 * The group's bill for the editor's rows: who paid (`selfId` unless a row is
 * the payer) and each member's share, a member with several rows (a share
 * paid in parts) folded into one. Null when nothing is shared out.
 */
export function billFromRows(
  rows: readonly GroupBillRow[],
  selfId: string,
): { paidBy: string; shares: AlbumShare[]; amount: number } | null {
  const byMember = new Map<string, number>();
  for (const row of rows) {
    const amount = Math.max(0, cents(row.amount));
    byMember.set(row.memberId, (byMember.get(row.memberId) ?? 0) + amount);
  }
  const shares = [...byMember]
    .filter(([, amount]) => amount > 0)
    .map(([memberId, amount]) => ({ memberId, amount: amount / 100 }));
  if (!shares.length) return null;
  const paidBy = rows.find((row) => row.isPayer && row.memberId !== selfId)?.memberId ?? selfId;
  return {
    paidBy,
    shares,
    amount: shares.reduce((sum, share) => sum + cents(share.amount), 0) / 100,
  };
}

// ---------------------------------------------------------------------------
// One member's own side of a bill

/** What a bill is to one member. */
type OwnSide =
  | { kind: 'none' }
  /** They paid it: the others owe them their shares. */
  | { kind: 'paid'; total: number; selfShare: number; others: AlbumShare[] }
  /** Someone else paid it: they owe that member their own share. */
  | { kind: 'owes'; selfShare: number; payer: AlbumShare; others: AlbumShare[] };

export function ownSide(bill: Bill, selfId: string | null): OwnSide {
  if (!selfId) return { kind: 'none' };
  const shareOf = (memberId: string) =>
    normalizeMoneyAmount(
      bill.shares
        .filter((share) => share.memberId === memberId)
        .reduce((sum, share) => sum + share.amount, 0),
    );
  const selfShare = shareOf(selfId);
  const members = [...new Set(bill.shares.map((share) => share.memberId))];
  if (bill.paidBy === selfId) {
    return {
      kind: 'paid',
      total: normalizeMoneyAmount(bill.amount),
      selfShare,
      others: members
        .filter((memberId) => memberId !== selfId)
        .map((memberId) => ({ memberId, amount: shareOf(memberId) }))
        .filter((share) => share.amount > 0),
    };
  }
  if (!(selfShare > 0)) return { kind: 'none' };
  return {
    kind: 'owes',
    selfShare,
    payer: { memberId: bill.paidBy, amount: shareOf(bill.paidBy) },
    others: members
      .filter((memberId) => memberId !== selfId && memberId !== bill.paidBy)
      .map((memberId) => ({ memberId, amount: shareOf(memberId) }))
      .filter((share) => share.amount > 0),
  };
}

/** A settlement as it counts toward a share: never more than was still owed. */
interface CountedPayment {
  settlementId: string;
  amount: number;
  /** When it was recorded, which is when the share was paid. */
  paidAt: string;
  /** The day the money moved. */
  date: string;
  /** The account that recorded it. */
  recordedBy: string | null;
}

/**
 * The live settlements for `bill` from `fromMember` to `toMember`, oldest
 * first, each cut to what the share still owed when it came: a payment past
 * the share (an edit lowered it since) counts for nothing.
 */
function countedPayments(
  bill: Bill,
  settlements: readonly Payment[],
  fromMember: string,
  toMember: string,
  share: number,
): { payments: CountedPayment[]; left: number } {
  let left = cents(share);
  const payments: CountedPayment[] = [];
  const mine = settlements
    .filter(
      (item) =>
        !item.deletedAt &&
        item.expenseId === bill.id &&
        item.fromMember === fromMember &&
        item.toMember === toMember &&
        // A payment in another currency than its bill's is not a payment on it.
        (!item.currency || !bill.currency || item.currency === bill.currency),
    )
    .sort((a, b) =>
      a.createdAt !== b.createdAt ? (a.createdAt < b.createdAt ? -1 : 1) : a.id < b.id ? -1 : 1,
    );
  for (const item of mine) {
    const amount = Math.min(left, Math.max(0, cents(item.amount)));
    if (amount <= 0) continue;
    left -= amount;
    payments.push({
      settlementId: item.id,
      amount: amount / 100,
      paidAt: item.createdAt,
      date: item.date,
      recordedBy: item.createdBy ?? null,
    });
  }
  return { payments, left: left / 100 };
}

/**
 * The act a group payment was recorded in: payments recorded together have
 * ids `<batch>.<n>` (`batchPaymentIds`), and share `<batch>`. Null for a
 * payment recorded on its own.
 */
export function settlementBatchOf(settlementId: string | null | undefined): string | null {
  if (!settlementId) return null;
  const dot = settlementId.indexOf('.');
  return dot > 0 ? settlementId.slice(0, dot) : null;
}

/** One of a member's own payments in the group: paid to them (`in`) or by them (`out`). */
export interface OwnPayment {
  settlementId: string;
  currency: string;
  amount: number;
  direction: 'in' | 'out';
}

/**
 * One act's own payments in one currency, both ways: the member was paid and
 * paid in the same act. A debt paid with "Simplify group debts" on goes
 * along the group's bills, through the members in between (`settleDebt`);
 * a debt paid between two members sets off what they owe each other on
 * their bills; closing an even group pays circles nobody owes on
 * (`evenPayments`). Only the difference, `net`, is money that reached the
 * member or left them: the rest of what came in only set off what went out.
 */
export interface SetOffAct {
  in: OwnPayment[];
  out: OwnPayment[];
  /** What came in less what went out, in cents: above zero, money reached the member. */
  net: number;
}

/**
 * The acts in which the member was both paid and paid (`SetOffAct`), act by
 * act (`settlementBatchOf`) and currency. A payment recorded on its own is
 * never one.
 */
export function setOffActs(payments: readonly OwnPayment[]): SetOffAct[] {
  const acts = new Map<string, SetOffAct>();
  for (const payment of payments) {
    const batch = settlementBatchOf(payment.settlementId);
    if (!batch) continue;
    const key = `${batch}|${payment.currency}`;
    const act = acts.get(key) ?? { in: [], out: [], net: 0 };
    const amount = Math.max(0, cents(payment.amount));
    if (payment.direction === 'in') act.in.push(payment);
    else act.out.push(payment);
    act.net += payment.direction === 'in' ? amount : -amount;
    acts.set(key, act);
  }
  return [...acts.values()].filter((act) => act.in.length > 0 && act.out.length > 0);
}

/**
 * What the member was paid in acts where they paid at least as much
 * (`SetOffAct.net` not above zero): all of it only set off what they paid,
 * so none of it is a payback that reached them. In an act that paid them
 * more than they paid, what came in still reads as paybacks in full: a
 * payment is one row, and which part of it was set off is nobody's to say.
 * The accounts are right either way, since what went out leaves the account
 * it landed in.
 */
export function setOffReceipts(payments: readonly OwnPayment[]): Set<string> {
  const ids = new Set<string>();
  for (const act of setOffActs(payments)) {
    if (act.net <= 0) for (const payment of act.in) ids.add(payment.settlementId);
  }
  return ids;
}

/** The member's own payments on one bill, from their side of it (`localBill`). */
export function ownPaymentsOf(bill: Pick<LocalBill, 'payments'>, currency: string): OwnPayment[] {
  return bill.payments.map((payment) => ({
    settlementId: payment.settlementId,
    currency,
    amount: payment.amount,
    direction: payment.kind === 'received' ? 'in' : 'out',
  }));
}

/**
 * A group's live settlements by the bill they are for. Whoever goes through
 * every bill of a group asks each one for its own payments, instead of
 * searching all of them once per bill and member.
 */
export function settlementsByBill<T extends Payment>(settlements: readonly T[]): Map<string, T[]> {
  const byBill = new Map<string, T[]>();
  for (const item of settlements) {
    if (item.deletedAt || !item.expenseId) continue;
    const list = byBill.get(item.expenseId);
    if (list) list.push(item);
    else byBill.set(item.expenseId, [item]);
  }
  return byBill;
}

/** A split row of the user's own side of a bill, before the phone's own choices (accounts). */
interface LocalSplitRow {
  /** What the row is, for finding the row a phone already has. */
  role: 'self' | 'member' | 'payment';
  /** The member the row is with; null on the Me row. */
  memberId: string | null;
  /** `payment` rows: the member row they are a part of. */
  partOf: string | null;
  amount: number;
  isPayer: boolean;
  shareAmount: number | null;
  paidAt: string | null;
  settlementId: string | null;
}

/** A payment as the user's ledger has to show it. */
export interface LocalPayment {
  settlementId: string;
  memberId: string;
  amount: number;
  paidAt: string;
  date: string;
  /** The account that recorded it: a payment the user sent lands on no account when it was not them. */
  recordedBy: string | null;
  /**
   * `received`: a member paid the user back (a transfer when it went to
   * another account than the bill's). `sent_part`: the user paid part of
   * their share (its own expense). `sent_final`: the user paid the last of it
   * (the bill itself takes the account).
   */
  kind: 'received' | 'sent_part' | 'sent_final';
}

/** The user's own side of a bill, as rows. */
export interface LocalBill {
  kind: 'paid' | 'owes';
  /** The expense's amount now: what is left of it after the payments. */
  amount: number;
  splits: LocalSplitRow[];
  payments: LocalPayment[];
}

/**
 * The user's own side of `bill` after `settlements`, or null when they have
 * no part in it. See the file comment for what each kind looks like.
 */
export function localBill(
  bill: Bill,
  settlements: readonly Payment[],
  selfId: string | null,
): LocalBill | null {
  const side = ownSide(bill, selfId);
  if (side.kind === 'none' || !selfId) return null;

  if (side.kind === 'paid') {
    const splits: LocalSplitRow[] = [
      {
        role: 'self',
        memberId: null,
        partOf: null,
        amount: side.selfShare,
        isPayer: false,
        shareAmount: null,
        paidAt: null,
        settlementId: null,
      },
    ];
    const payments: LocalPayment[] = [];
    let received = 0;
    for (const other of side.others) {
      const counted = countedPayments(bill, settlements, other.memberId, selfId, other.amount);
      // The last payment of a share paid in full is the share's own row, as
      // Mark paid leaves it; every payment before it is a part beside it.
      const final = counted.left > 0 ? null : (counted.payments.at(-1) ?? null);
      splits.push({
        role: 'member',
        memberId: other.memberId,
        partOf: null,
        amount: final ? final.amount : counted.left,
        isPayer: false,
        shareAmount: null,
        paidAt: final?.paidAt ?? null,
        settlementId: final?.settlementId ?? null,
      });
      for (const payment of counted.payments) {
        received += cents(payment.amount);
        payments.push({ ...payment, memberId: other.memberId, kind: 'received' });
        if (payment === final) continue;
        splits.push({
          role: 'payment',
          memberId: other.memberId,
          partOf: other.memberId,
          amount: payment.amount,
          isPayer: false,
          shareAmount: null,
          paidAt: payment.paidAt,
          settlementId: payment.settlementId,
        });
      }
    }
    return {
      kind: 'paid',
      amount: Math.max(0, cents(side.total) - received) / 100,
      splits,
      payments,
    };
  }

  const counted = countedPayments(bill, settlements, selfId, side.payer.memberId, side.selfShare);
  const final = counted.left > 0 ? null : (counted.payments.at(-1) ?? null);
  // What is left on the bill: still owed, or the last payment once it is paid.
  const amount = final ? final.amount : counted.left;
  const splits: LocalSplitRow[] = [
    {
      role: 'self',
      memberId: null,
      partOf: null,
      amount,
      isPayer: false,
      shareAmount: null,
      paidAt: null,
      settlementId: null,
    },
    {
      role: 'member',
      memberId: side.payer.memberId,
      partOf: null,
      amount: 0,
      isPayer: true,
      shareAmount: side.payer.amount,
      paidAt: final?.paidAt ?? null,
      settlementId: final?.settlementId ?? null,
    },
    ...side.others.map(
      (other): LocalSplitRow => ({
        role: 'member',
        memberId: other.memberId,
        partOf: null,
        amount: 0,
        isPayer: false,
        shareAmount: other.amount,
        paidAt: null,
        settlementId: null,
      }),
    ),
  ];
  const payments: LocalPayment[] = [];
  for (const payment of counted.payments) {
    payments.push({
      ...payment,
      memberId: side.payer.memberId,
      kind: payment === final ? 'sent_final' : 'sent_part',
    });
    if (payment === final) continue;
    splits.push({
      role: 'payment',
      memberId: side.payer.memberId,
      partOf: side.payer.memberId,
      amount: 0,
      isPayer: false,
      shareAmount: payment.amount,
      paidAt: payment.paidAt,
      settlementId: payment.settlementId,
    });
  }
  return { kind: 'owes', amount, splits, payments };
}

// ---------------------------------------------------------------------------
// The whole group

type LiveBill = Pick<
  AlbumExpense,
  'id' | 'amount' | 'currency' | 'paidBy' | 'shares' | 'deletedAt'
>;
/** A group's spending in one currency, and one member's part in it. */
export interface GroupSpending {
  total: number;
  /** What the member paid for the group's bills. */
  selfPaid: number;
  /** What the bills cost the member: their own shares. */
  selfShare: number;
}

/** What the group spent, and what one member paid and their share of it, per currency. */
export function groupTotals(
  expenses: readonly LiveBill[],
  selfId: string | null,
): Map<string, GroupSpending> {
  const totals = new Map<string, GroupSpending>();
  for (const bill of expenses) {
    if (bill.deletedAt) continue;
    const entry = totals.get(bill.currency) ?? { total: 0, selfPaid: 0, selfShare: 0 };
    entry.total = normalizeMoneyAmount(entry.total + bill.amount);
    if (bill.paidBy === selfId) entry.selfPaid = normalizeMoneyAmount(entry.selfPaid + bill.amount);
    for (const share of bill.shares) {
      if (share.memberId === selfId) {
        entry.selfShare = normalizeMoneyAmount(entry.selfShare + share.amount);
      }
    }
    totals.set(bill.currency, entry);
  }
  return totals;
}
