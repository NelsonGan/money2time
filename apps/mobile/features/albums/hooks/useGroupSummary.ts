import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { countsTowardSpending } from '~/features/reimbursements/lib/reimbursementMath';
import { countsAsExpenseRow } from '~/utils/spending';

import { type GroupNet, groupNet } from '../lib/groupNet';
import { memberShare } from '../lib/memberShare';
import { selfNet } from '../lib/selfNet';
import { useAlbumGroup } from './useAlbumGroup';
import { useGroupDebts } from './useGroupDebts';

export interface GroupSummary {
  /**
   * What the user spent in the album, as a display value (money in the main
   * currency, or hours): their share of each split bill, their own entries
   * in full. The album's Breakdown for the user adds to the same.
   */
  spent: number;
  /** What the user is owed (above zero) or owes in a shared album; null when they are in no debt there. */
  net: GroupNet | null;
}

/**
 * An album's figures for the user at a glance: the top of a shared album's
 * Transactions tab and the active album's card on Home.
 */
export function useGroupSummary(albumId: string | null): GroupSummary | null {
  const { albums, settings, rateTable, getAlbumTransactions, getDisplayValueForTransaction } =
    useApp();
  const { transactions } = useTransactions();
  const album = albumId ? albums.find((item) => item.id === albumId) : undefined;
  const group = useAlbumGroup(album);
  const selfId = group.self?.id ?? null;
  const debts = useGroupDebts(group.share?.ledgerId ?? null, selfId);
  const isTimeMode = settings.displayMode === 'time';

  const spent = useMemo(() => {
    if (!albumId) return 0;
    let total = 0;
    for (const t of getAlbumTransactions(albumId)) {
      if (!countsAsExpenseRow(t) || !countsTowardSpending(t, settings.reimbursementsCountAsExpense))
        continue;
      const value = isTimeMode ? getDisplayValueForTransaction(t) : (t.reportingAmount ?? t.amount);
      // The user's share is in the bill's currency: scaled by the entry's own rate.
      const share = memberShare(t, { kind: 'self' });
      total += t.amount > 0 ? (value * share) / t.amount : value;
    }
    return total;
    // `transactions`: which entries are in it and their amounts (see AlbumDetailScreen).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    albumId,
    albums,
    transactions,
    getAlbumTransactions,
    getDisplayValueForTransaction,
    isTimeMode,
    settings.reimbursementsCountAsExpense,
  ]);

  const net = useMemo(() => {
    if (!debts || !selfId) return null;
    const own = selfNet(debts.debts, selfId, settings.currencyCode);
    return own.involved ? groupNet(own.byCurrency, settings.currencyCode, rateTable) : null;
  }, [debts, rateTable, selfId, settings.currencyCode]);

  return album ? { spent, net } : null;
}
