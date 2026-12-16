import { albumCategoryIn, albumCategoryNameOf } from '~/features/albums/lib/albumCategories';
import { selfMember } from '~/features/albums/lib/albumPeople';
import { openShares, pairwiseDebts, simplifyDebts } from '~/features/albums/lib/groupDebts';
import { groupRecordings } from '~/features/albums/lib/groupRecordings';
import { isCurrentMember } from '~/features/albums/lib/groupRules';
import {
  groupSimplifiesDebts,
  listGroupBills,
  listGroupCategories,
  listGroupSettlements,
} from '~/features/albums/services/albumGroupStore';
import type { SharedLedger } from '~/features/cloudSync/services/sharedLedgerStore';
import { I18n } from '~/lib/i18n';
import { albumGroupsRepository } from '~/lib/repositories/albumGroupsRepository';
import { dayKeyFromIsoLocal } from '~/utils/formatters';

import type { AssistantGroup } from '../engine/types';

/** A bill's or payment's day: plain days stay, timestamps read in local time. */
function dayOf(date: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : dayKeyFromIsoLocal(date);
}

/**
 * A shared album's group as the Assistant reads it (get_group): read from the
 * group's own rows the way the album's page reads them, so its bills, who
 * owes whom and the user's part match what the page shows. The user's own
 * member reads as "You" in their language.
 */
export function assistantGroupOf(
  share: Pick<SharedLedger, 'ledgerId' | 'userId'>,
  name: string,
): AssistantGroup {
  const groupId = share.ledgerId;
  // Every member row, removed ones too: a bill keeps the name of someone who left.
  const all = albumGroupsRepository.listAllMembers(groupId);
  const self = selfMember(all, share.userId);
  const you = String(I18n.t('albums.activity.you'));
  // Deleted bills too, for the debts: payments made on one stand (`openShares`).
  const allBills = listGroupBills(groupId);
  const settlements = listGroupSettlements(groupId);
  const categories = listGroupCategories(groupId);
  const open = openShares(allBills, settlements);
  const simplified = groupSimplifiesDebts(groupId);
  const billNames = new Map(
    allBills.map((bill) => [
      bill.id,
      bill.note?.trim() || albumCategoryNameOf(albumCategoryIn(categories, bill.category)),
    ]),
  );
  return {
    id: groupId,
    name,
    members: all.map((member) => ({
      id: member.id,
      name:
        member.id === self?.id
          ? you
          : member.name.trim() || String(I18n.t('transactions.settleUp.someone')),
      self: member.id === self?.id,
      // Leaving takes the account off the row; the row stays for its bills.
      left: !isCurrentMember(member),
    })),
    bills: allBills
      .filter((bill) => !bill.deletedAt)
      .map((bill) => ({
        id: bill.id,
        date: dayOf(bill.date),
        title: bill.note?.trim() || null,
        category: albumCategoryNameOf(albumCategoryIn(categories, bill.category)),
        amount: bill.amount,
        currency: bill.currency,
        paidBy: bill.paidBy,
        shares: bill.shares.map((item) => ({ memberId: item.memberId, amount: item.amount })),
      })),
    // One per payment, as the album's Activity and Transactions tab list
    // them: a debt paid along several bills is one payment, not one per bill.
    payments: groupRecordings(settlements).map((payment) => {
      const bills = new Set(
        settlements
          .filter((item) => payment.settlementIds.includes(item.id))
          .map((item) => item.expenseId),
      );
      const [only] = bills;
      return {
        date: dayOf(payment.date),
        from: payment.from,
        to: payment.to,
        amount: payment.amount,
        currency: payment.currency,
        bill: bills.size === 1 && only ? (billNames.get(only) ?? null) : null,
      };
    }),
    debts: (simplified ? simplifyDebts(open) : pairwiseDebts(open)).map((debt) => ({
      from: debt.from,
      to: debt.to,
      amount: debt.amount,
      currency: debt.currency,
    })),
    simplified,
  };
}
