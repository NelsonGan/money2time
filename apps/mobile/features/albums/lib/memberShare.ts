/**
 * Whose spending an album's Breakdown shows. Pure, so the screen and the
 * tests share one set of rules.
 *
 * "Everyone" is the album's entries as they stand. A person is their share of
 * each bill: the user's own entries in full and the Me row of a split bill,
 * or for anyone else their row of each split bill. Shares are in the bill's
 * currency. Group bills use the album or app rate for every viewer. Other
 * entries keep their own rate. A shared album's card counts the user's share
 * by the same rules, so it shows what the Breakdown shows for them.
 */

import {
  countsTowardSpending,
  type ReimbursementFields,
} from '~/features/reimbursements/lib/reimbursementMath';
import { friendShare, isFriendPaidBill } from '~/features/transactions/lib/splitPayer';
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

/**
 * A display-only row for the chart and its category list. Convert the actual
 * share once. The viewer's saved amount can be the whole bill, a different
 * person's rounded share, or zero on a bill they aren't on.
 */
export function breakdownBillRow<
  T extends Pick<
    TransactionWithRelations,
    'amount' | 'currency' | 'reportingCurrency' | 'reportingAmount' | 'fxRate'
  >,
>(
  entry: T,
  bill: ShareEntry,
  member: BreakdownMember | null,
  base: string,
  table: RateTable,
): T | null {
  // A group can have several parts for one person. Sum them for self
  // exactly as for another member, even when the viewer paid the bill.
  const amount = member
    ? normalizeMoneyAmount(
        (bill.splits ?? []).reduce((sum, split) => {
          const selected = member.kind === 'self' ? split.isSelf : isPerson(split, member);
          return selected ? sum + split.amount : sum;
        }, 0),
      )
    : bill.amount;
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
export function personalBreakdownRow<
  T extends ShareEntry & {
    reportingAmount: number | null;
    fxRate?: number | null;
    currency?: string;
    reportingCurrency?: string | null;
  },
>(entry: T, member: BreakdownMember | null): T | null {
  if (!member) return entry;
  const amount = memberShare(entry, member);
  if (!(amount > 0)) return null;
  if (entry.amount > 0) {
    if (amount === entry.amount) return entry;
    return {
      ...entry,
      amount,
      reportingAmount:
        entry.reportingAmount === null ? null : (entry.reportingAmount * amount) / entry.amount,
    };
  }
  // A paid-for-others-only bill drops to 0 once everyone has paid back; the
  // friend's share is still in `splits`, converted by the entry's frozen rate.
  // Without one, a foreign share is left out: callers read `reportingAmount ??
  // amount`, which would count the foreign figure as main currency.
  if (entry.fxRate != null && Number.isFinite(entry.fxRate) && entry.fxRate > 0) {
    return { ...entry, amount, reportingAmount: normalizeMoneyAmount(amount * entry.fxRate) };
  }
  if (entry.reportingCurrency == null || entry.reportingCurrency === entry.currency) {
    return { ...entry, amount, reportingAmount: amount };
  }
  return null;
}

/**
 * An entry's row in an album's Breakdown: a shared album's bill (`bill`, its
 * shares as the group keeps them) at the album's or the app's rate, any other
 * entry by its own splits and frozen rate. Null when none of it is `member`'s.
 */
export function albumBreakdownRow<
  T extends ShareEntry &
    Pick<
      TransactionWithRelations,
      'amount' | 'currency' | 'reportingCurrency' | 'reportingAmount' | 'fxRate'
    >,
>(
  entry: T,
  bill: ShareEntry | undefined,
  member: BreakdownMember | null,
  base: string,
  table: RateTable,
): T | null {
  return bill
    ? breakdownBillRow(entry, bill, member, base, table)
    : personalBreakdownRow(entry, member);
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
  hasOtherPayer = false,
): BreakdownMemberOption[] {
  const split = entries.filter(isSplitWithOthers);
  if (split.length === 0 && !hasOtherPayer) return [];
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
