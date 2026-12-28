import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import { albumGroupsRepository } from '~/lib/repositories/albumGroupsRepository';
import type { Album, TransactionWithRelations } from '~/types';
import { amountToHoursByRate } from '~/utils/formatters';

import type { AlbumBillPreview } from '../components/AlbumBillPreviewSheet';
import {
  albumBillSides,
  billShareFraction,
  billToMain,
  isBillPaymentEntry,
  openByBill,
} from '../lib/albumBillSides';
import type { AlbumCategoryDef } from '../lib/albumCategories';
import { albumRatesInto, rateTableWithAlbumRates } from '../lib/albumRates';
import { ownBillIds } from '../lib/billEffect';
import { openShares } from '../lib/groupDebts';
import {
  albumBreakdownRow,
  breakdownBillRow,
  type BreakdownMember,
  groupBillShareEntry,
  memberShare,
} from '../lib/memberShare';
import { othersBillRows, withBillAmounts } from '../lib/othersBills';
import {
  listGroupBills,
  listGroupExpenses,
  listGroupSettlements,
  subscribeAlbumGroups,
} from '../services/albumGroupStore';
import type { AlbumGroup } from './useAlbumGroup';

const NO_BILLS: ReadonlySet<string> = new Set();

/**
 * A shared album's bills as its lists and Breakdown read them: each bill's
 * side for the user's rows (who paid, what is owed, their share), the bills
 * the user is not on as read-only rows, and every bill's shares as the group
 * keeps them. The album's page and a Breakdown category's list share it, so
 * both read a bill the same way. All empty outside a shared album the user is
 * on.
 */
export function useSharedAlbumBills(
  album: Album | null | undefined,
  group: AlbumGroup,
  entries: ReadonlyMap<string, TransactionWithRelations>,
  groupCategories: readonly AlbumCategoryDef[],
) {
  const { rateTable, settings, getTrueHourlyRateForDate } = useApp();
  const groupId = group.share ? group.share.ledgerId : null;
  const bills = useSyncExternalStore(subscribeAlbumGroups, () => listGroupExpenses(groupId));
  // Deleted ones too, for the debts: payments made on one stand (`openShares`).
  const allBills = useSyncExternalStore(subscribeAlbumGroups, () => listGroupBills(groupId));
  // What is still owed on each bill, payments made on it set off.
  const settlements = useSyncExternalStore(subscribeAlbumGroups, () =>
    listGroupSettlements(groupId),
  );
  const selfId = group.share ? (group.self?.id ?? null) : null;
  // Names come from every member row, so a bill keeps the name of someone
  // who left.
  const names = useMemo(
    () =>
      groupId
        ? new Map(
            albumGroupsRepository
              .listAllMembers(groupId)
              .map((member) => [member.id, member.name.trim()]),
          )
        : new Map<string, string>(),
    // The members: a rename or a new member changes the names.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [groupId, group.members],
  );
  // Only once the user is on its list: before that every bill would read "Not
  // involved".
  const billSides = useMemo(
    () =>
      groupId && selfId
        ? albumBillSides(
            bills,
            albumGroupsRepository.listAllMembers(groupId),
            selfId,
            openByBill(openShares(bills, settlements), bills, selfId),
          )
        : null,
    // The members and the language: the rows are written out in it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [groupId, group.members, selfId, bills, settlements, I18n.locale],
  );
  // The bills the user is not on, read-only ("Not involved"), so the whole
  // trip shows.
  const othersBills = useMemo(
    () =>
      groupId && selfId ? othersBillRows(bills, entries, selfId, groupId, groupCategories) : [],
    [bills, entries, groupCategories, groupId, selfId],
  );
  const othersBillById = useMemo(
    () => new Map(othersBills.map((row) => [row.id, row])),
    [othersBills],
  );
  // The user's own bills, while they keep them out of the album's page.
  const hideOwn = album?.hideOwnSpending ?? false;
  const hiddenBillIds = useMemo(
    () => (hideOwn && selfId ? ownBillIds(bills, selfId) : NO_BILLS),
    [bills, hideOwn, selfId],
  );
  // All phones use the same shares in the bill's original currency.
  const billShares = useMemo(
    () =>
      groupId && selfId
        ? new Map(
            bills.map((bill) => [
              bill.id,
              groupBillShareEntry(
                bill,
                selfId,
                (memberId) =>
                  names.get(memberId) || String(I18n.t('transactions.settleUp.someone')),
              ),
            ]),
          )
        : null,
    // The language: a nameless member reads "Someone" in it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bills, groupId, names, selfId, I18n.locale],
  );
  // The bills the user is not on, at their whole amount in the main currency
  // by the album's own rates (else the app's), for the Breakdown.
  const base = settings.currencyCode;
  const table = useMemo(
    () =>
      rateTableWithAlbumRates(rateTable, {
        base,
        rates: albumRatesInto(album?.fxRates, base),
      }),
    [album?.fxRates, base, rateTable],
  );
  const othersBillsCounted = useMemo(
    () => (othersBills.length ? withBillAmounts(othersBills, bills, base, table) : othersBills),
    [base, bills, othersBills, table],
  );
  const breakdownRow = useCallback(
    (entry: TransactionWithRelations, member: BreakdownMember | null) =>
      albumBreakdownRow(entry, billShares?.get(entry.id), member, base, table, entries),
    [base, billShares, entries, table],
  );
  // Convert the selected share using the wage on the bill's date.
  const breakdownValue = useCallback(
    (row: TransactionWithRelations) => {
      const money = row.reportingAmount ?? row.amount;
      return settings.displayMode === 'time'
        ? amountToHoursByRate(money, getTrueHourlyRateForDate(row.date))
        : money;
    },
    [getTrueHourlyRateForDate, settings.displayMode],
  );

  // Paid versus share compares every member on the same basis. A private
  // exchange-rate difference must never look like money owed to the group.
  const comparisonValue = useCallback(
    (entry: TransactionWithRelations, member: BreakdownMember | null) => {
      const bill = billShares?.get(entry.id);
      const row = bill && breakdownBillRow(entry, bill, member, base, table);
      return row ? breakdownValue(row) : null;
    },
    [base, billShares, breakdownValue, table],
  );

  // In the "Your share" view each day adds up the user's share of its bills
  // (what they spent that day), from the group's bill; a payment on a bill is
  // already in its share, and an entry that is no group bill counts by its own
  // splits.
  const ownShareOf = useCallback(
    (t: TransactionWithRelations) => {
      if (isBillPaymentEntry(t.id)) return 0;
      const side = billSides?.(t.id);
      if (side) return billShareFraction(t, side.share, base);
      if (t.amount === 0) return 1;
      return memberShare(t, { kind: 'self' }) / t.amount;
    },
    [base, billSides],
  );
  // The default view: each day nets what is still owed on its bills, in the
  // main currency by each entry's rate as its row shows it.
  const subtotalNet = useMemo(
    () =>
      billSides
        ? {
            of: (t: TransactionWithRelations) => {
              if (isBillPaymentEntry(t.id)) return 0;
              const open = billSides(t.id)?.open;
              return open ? open * billToMain(t).rate : 0;
            },
            positiveLabel: I18n.t('albums.bill.lent_line'),
            negativeLabel: I18n.t('albums.bill.owe_line'),
          }
        : undefined,
    // The labels follow the language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [billSides, I18n.locale],
  );

  return {
    bills,
    allBills,
    settlements,
    names,
    billSides,
    othersBills,
    othersBillById,
    hiddenBillIds,
    billShares,
    othersBillsCounted,
    breakdownRow,
    breakdownValue,
    comparisonValue,
    ownShareOf,
    subtotalNet,
    /** The app's rates with the album's own over them, as its entries are priced. */
    rateTable: table,
  };
}

/**
 * The read-only preview of a bill the user is not on: who paid it and how it
 * was split. It reads the bill as it is now, so a sync that changes it shows
 * at once; one deleted, or one the user was added to, closes it.
 */
export function useAlbumBillPreview(
  group: AlbumGroup,
  { bills, names, othersBillById }: ReturnType<typeof useSharedAlbumBills>,
) {
  const [billPreviewId, setBillPreviewId] = useState<string | null>(null);
  const [showBillPreview, setShowBillPreview] = useState(false);
  const liveBillPreview = useMemo<AlbumBillPreview | null>(() => {
    if (!billPreviewId || !group.share) return null;
    const bill = bills.find((item) => item.id === billPreviewId);
    const row = othersBillById.get(billPreviewId);
    // Gone, or the user is on it now (it has an entry of theirs).
    if (!bill || !row) return null;
    return {
      bill,
      title: bill.note?.trim() || row.categoryName || '',
      categoryIcon: row.categoryIcon ?? null,
      names,
      selfId: group.self?.id ?? null,
    };
  }, [billPreviewId, bills, group.self, group.share, names, othersBillById]);
  // The last preview stays drawn while the sheet slides closed.
  const lastBillPreview = useRef<AlbumBillPreview | null>(null);
  if (liveBillPreview) lastBillPreview.current = liveBillPreview;
  const billPreview = liveBillPreview ?? lastBillPreview.current;
  useEffect(() => {
    if (showBillPreview && !liveBillPreview) setShowBillPreview(false);
  }, [liveBillPreview, showBillPreview]);
  const showOthersBill = useCallback((billId: string) => {
    setBillPreviewId(billId);
    setShowBillPreview(true);
  }, []);
  const closeBillPreview = useCallback(() => setShowBillPreview(false), []);
  return { billPreview, showBillPreview, showOthersBill, closeBillPreview };
}
