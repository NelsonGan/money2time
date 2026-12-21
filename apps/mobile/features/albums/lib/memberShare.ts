/**
 * Whose spending an album's Breakdown shows. Pure, so the screen and the
 * tests share one set of rules.
 *
 * "Everyone" is the album's entries as they stand. A person is their share of
 * each bill: the user's own entries in full and the Me row of a split bill,
 * or for anyone else their row of each split bill. Shares are in the bill's
 * currency. My share keeps its saved value when the ledger records exactly
 * that share. Group comparisons use one common rate for all members.
 */

import {
  countsTowardSpending,
  type ReimbursementFields,
} from '~/features/reimbursements/lib/reimbursementMath';
import {
  friendShare,
  isFriendPaidBill,
  isPayBackPart,
} from '~/features/transactions/lib/splitPayer';
import type { AlbumExpense, RateTable, TransactionSplit, TransactionWithRelations } from '~/types';
import { resolveRate } from '~/utils/currency';
import { normalizeMoneyAmount } from '~/utils/formatters';
import { type CountedSpendingRow, countsAsExpenseRow } from '~/utils/spending';

import { isBillPaymentEntry } from './albumBillSides';
import { type AlbumGroupPerson, personNameKey } from './albumPeople';

/** Who a Breakdown is for: the user, or someone the album's bills are split with. */
export type BreakdownMember =
  | { kind: 'self' }
  /** `id` is the person's `AlbumPerson` or `AlbumMember` id; null for a name only typed on a bill. */
  | { kind: 'person'; id: string | null; name: string };

export interface BreakdownMemberOption {
  key: string;
  name: string;
  member: BreakdownMember;
}

type ShareRow = Pick<
  TransactionSplit,
  'isSelf' | 'amount' | 'shareAmount' | 'personName' | 'albumMemberId' | 'partOfSplitId' | 'isPayer'
>;

interface ShareEntry {
  amount: number;
  splits?: readonly ShareRow[] | null;
}

/** Whether a bill is split with anyone but the user. */
function isSplitWithOthers(entry: ShareEntry): boolean {
  return !!entry.splits?.some((split) => !split.isSelf);
}

function isPerson(split: ShareRow, member: Extract<BreakdownMember, { kind: 'person' }>): boolean {
  if (split.isSelf) return false;
  // A row written for an album's person carries their id; an older or typed
  // one only their name.
  if (member.id && split.albumMemberId) return split.albumMemberId === member.id;
  return personNameKey(split.personName) === personNameKey(member.name);
}

/** A member's share of one entry, in its currency: 0 when it is not theirs. */
export function memberShare(entry: ShareEntry, member: BreakdownMember): number {
  const splits = entry.splits ?? [];
  if (member.kind === 'self') {
    if (!isSplitWithOthers(entry)) return entry.amount;
    const self = splits.find((split) => split.isSelf);
    if (self) return self.amount;
    // On a bill a friend paid the expense is the user's share, even with the
    // Me row gone (an older app can remove it), as `selfShare` reads it.
    return isFriendPaidBill(splits) ? entry.amount : 0;
  }
  // On a bill a friend paid, the rows under the payer's are the user's own
  // payments to them, not anyone's share.
  const friendPaid = isFriendPaidBill(splits);
  let total = 0;
  for (const split of splits) {
    if (!isPerson(split, member)) continue;
    if (split.partOfSplitId) {
      // A part of a share they paid the user back, cut out of their row.
      if (!friendPaid) total += split.amount;
      continue;
    }
    total += friendShare(split);
  }
  return total;
}

/**
 * A shared album's bill as its Breakdown reads it: every member's share as
 * the group keeps it, so the Breakdown is the same on every phone, whoever
 * looks and whether or not they are on the bill.
 */
export function groupBillShareEntry(
  bill: Pick<AlbumExpense, 'amount' | 'shares'>,
  selfId: string | null,
  nameOf: (memberId: string) => string,
): ShareEntry {
  return {
    amount: bill.amount,
    splits: bill.shares.map((share) => ({
      isSelf: share.memberId === selfId,
      amount: share.amount,
      shareAmount: null,
      personName: nameOf(share.memberId),
      albumMemberId: share.memberId,
      partOfSplitId: null,
      isPayer: false,
    })),
  };
}

function groupShareAmount(bill: ShareEntry, member: BreakdownMember | null): number {
  // A group can have several parts for one person. Sum them for self
  // exactly as for another member, even when the viewer paid the bill.
  return member
    ? normalizeMoneyAmount(
        (bill.splits ?? []).reduce((sum, split) => {
          const selected = member.kind === 'self' ? split.isSelf : isPerson(split, member);
          return selected ? sum + split.amount : sum;
        }, 0),
      )
    : bill.amount;
}

type BillAmounts = Pick<
  TransactionWithRelations,
  'amount' | 'currency' | 'reportingCurrency' | 'reportingAmount' | 'fxRate'
>;

/** A group comparison uses the same quote for the whole bill and every member. */
export function breakdownBillRow<T extends BillAmounts>(
  entry: T,
  bill: ShareEntry,
  member: BreakdownMember | null,
  base: string,
  table: RateTable,
): T | null {
  const amount = groupShareAmount(bill, member);
  if (!(amount > 0)) return null;
  // Divide minor units by the quote before rounding. Multiplying by the
  // reciprocal can move an exact half-cent just below the rounding boundary.
  const quote = resolveRate(base, entry.currency, table);
  // An older entry may still have a frozen rate after a currency was removed.
  const fxRate = quote ? 1 / quote : entry.reportingCurrency === base ? entry.fxRate : null;
  if (!fxRate || !Number.isFinite(fxRate) || fxRate <= 0) return null;
  return {
    ...entry,
    amount,
    reportingCurrency: base,
    fxRate,
    reportingAmount: quote
      ? Math.round(Math.round(amount * 100) / quote) / 100
      : normalizeMoneyAmount(amount * fxRate),
  };
}

/** Project an offline split without losing the entry's frozen conversion. */
export function personalBreakdownRow<T extends ShareEntry & { reportingAmount: number | null }>(
  entry: T,
  member: BreakdownMember | null,
): T | null {
  if (!member) return entry;
  const amount = memberShare(entry, member);
  if (!(amount > 0 && entry.amount > 0)) return null;
  if (amount === entry.amount) return entry;
  return {
    ...entry,
    amount,
    reportingAmount:
      entry.reportingAmount === null ? null : (entry.reportingAmount * amount) / entry.amount,
  };
}

function hasSavedConversion(
  row: BillAmounts,
  base: string,
): row is BillAmounts & { reportingAmount: number } {
  // With no quote, convert() stored the foreign amount unchanged and a null rate.
  return (
    row.reportingCurrency === base &&
    row.fxRate != null &&
    row.fxRate > 0 &&
    Number.isFinite(row.fxRate) &&
    row.reportingAmount != null &&
    Number.isFinite(row.reportingAmount)
  );
}

/**
 * Monthly Breakdown adds the saved amounts, including any parts paid as
 * separate expenses. Reuse them only if they cover exactly my group share.
 * A payer's entry can still include money owed by others.
 */
function savedShareRow<T extends BillAmounts & Pick<TransactionWithRelations, 'splits'>>(
  entry: T,
  share: number,
  base: string,
  entries?: ReadonlyMap<string, TransactionWithRelations>,
): T | null {
  if (!(share > 0) || !hasSavedConversion(entry, base)) return null;
  if (entry.amount === share) return entry;
  if (entry.amount > share || !entries) return null;
  let amount = entry.amount;
  let reportingAmount = entry.reportingAmount;
  for (const split of entry.splits ?? []) {
    if (!isPayBackPart(split) || !split.paidTransactionId) continue;
    const part = entries.get(split.paidTransactionId);
    if (
      part?.type !== 'expense' ||
      part.currency !== entry.currency ||
      !hasSavedConversion(part, base)
    ) {
      return null;
    }
    amount += part.amount;
    reportingAmount += part.reportingAmount;
  }
  if (normalizeMoneyAmount(amount) !== share) return null;
  return {
    ...entry,
    amount: share,
    reportingAmount: normalizeMoneyAmount(reportingAmount),
    fxRate: reportingAmount / share,
  };
}

/** The same personal amounts for the card, chart and category drilldown. */
export function albumBreakdownRow<T extends BillAmounts & Pick<TransactionWithRelations, 'splits'>>(
  entry: T,
  bill: ShareEntry | undefined,
  member: BreakdownMember | null,
  base: string,
  table: RateTable,
  entries?: ReadonlyMap<string, TransactionWithRelations>,
): T | null {
  if (!bill) return personalBreakdownRow(entry, member);
  if (member?.kind === 'self' && entry.currency !== base) {
    const saved = savedShareRow(entry, groupShareAmount(bill, member), base, entries);
    if (saved) return saved;
  }
  return breakdownBillRow(entry, bill, member, base, table);
}

/**
 * Whether an entry counts in an album's Breakdown, and so in the total its
 * card shows. `group`: the shared album the user is on, with whether the
 * entry is one of its bills; null for any other album. A group bill counts
 * whether or not it is reimbursable, as the other members' phones count it;
 * the entry a payment on a bill made never does, its money being in the
 * bill's shares already.
 */
export function countsInAlbumBreakdown(
  entry: CountedSpendingRow & ReimbursementFields & { id: string },
  group: { isBill: boolean } | null,
  reimbursementsCountAsExpense: boolean,
): boolean {
  if (!countsAsExpenseRow(entry)) return false;
  if (group?.isBill) return true;
  if (group && isBillPaymentEntry(entry.id)) return false;
  return countsTowardSpending(entry, reimbursementsCountAsExpense);
}

/**
 * The people a Breakdown can be shown for: the user, the album's people, then
 * any other name its split bills carry. Empty while no bill is split, since
 * there is nobody's share to tell apart.
 */
export function breakdownMemberOptions(
  people: readonly AlbumGroupPerson[],
  entries: readonly ShareEntry[],
  selfName: string,
): BreakdownMemberOption[] {
  const split = entries.filter(isSplitWithOthers);
  if (split.length === 0) return [];
  const options: BreakdownMemberOption[] = [
    { key: 'self', name: selfName, member: { kind: 'self' } },
  ];
  const ids = new Set<string>();
  const names = new Set<string>();
  for (const person of people) {
    if (person.isSelf) continue;
    if (person.id) ids.add(person.id);
    names.add(personNameKey(person.name));
    options.push({
      key: person.id ?? `name:${personNameKey(person.name)}`,
      name: person.name,
      member: { kind: 'person', id: person.id, name: person.name },
    });
  }
  for (const entry of split) {
    for (const row of entry.splits ?? []) {
      if (row.isSelf || row.partOfSplitId || (row.albumMemberId && ids.has(row.albumMemberId))) {
        continue;
      }
      const name = row.personName?.trim();
      const key = personNameKey(name);
      if (!name || names.has(key)) continue;
      names.add(key);
      options.push({ key: `name:${key}`, name, member: { kind: 'person', id: null, name } });
    }
  }
  return options;
}
