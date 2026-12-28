import { useMemo } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { useAlbumLines } from '~/features/albums/hooks/useAlbumLines';
import {
  countsTowardSpending,
  filterSpendingTransactions,
} from '~/features/reimbursements/lib/reimbursementMath';
import { useOpenLedgerPeople } from '~/features/sharedLedgers/lib/ledgerPeople';
import type { TransactionWithRelations } from '~/types';
import { dateFromDayKeyLocal, dayKeyFromDateLocal } from '~/utils/formatters';
import { toSpendingRows } from '~/utils/spending';
import { transactionsForDays } from '~/utils/transactionRange';

import { wrappedPeriod, wrappedYearOn } from '../lib/wrappedSeason';
import { buildWrappedYear, hasWrapped, type WrappedYear } from '../lib/wrappedStats';

/**
 * Wrapped says "you", so in a shared ledger it only reads the user's own
 * entries. Every other ledger is theirs whole.
 */
function useOwnTransactions(): TransactionWithRelations[] {
  const { transactions } = useTransactions();
  const people = useOpenLedgerPeople();
  return useMemo(
    () =>
      people ? transactions.filter((row) => people.personFor(row.memberId).isSelf) : transactions,
    [people, transactions],
  );
}

/** The year's rows as every spending report reads them (see ReviewScreen). */
function wrappedRows(
  transactions: TransactionWithRelations[],
  year: number,
  today: Date,
  reimbursementsCountAsExpense: boolean,
): TransactionWithRelations[] {
  return toSpendingRows(
    filterSpendingTransactions(
      transactionsForDays(transactions, wrappedPeriod(year, today)),
      reimbursementsCountAsExpense,
    ),
  );
}

/** The year whose Wrapped can be played now, or null: out of season, or too little to tell. */
export function useWrappedYear(): number | null {
  const { settings } = useApp();
  const transactions = useOwnTransactions();
  const countReimbursements = settings.reimbursementsCountAsExpense;
  // Read on every render, so an app left open overnight notices the season.
  const todayKey = dayKeyFromDateLocal(new Date());
  return useMemo(() => {
    const today = dateFromDayKeyLocal(todayKey);
    const year = wrappedYearOn(today);
    if (year === null) return null;
    const counts = (row: TransactionWithRelations) =>
      countsTowardSpending(row, countReimbursements);
    return hasWrapped(transactions, year, today, counts) ? year : null;
  }, [countReimbursements, todayKey, transactions]);
}

export function useWrappedTelling(year: number): WrappedYear {
  const { settings, categories, getTrueHourlyRateForDate } = useApp();
  const transactions = useOwnTransactions();
  const { albumOf } = useAlbumLines();
  return useMemo(() => {
    const today = new Date();
    return buildWrappedYear({
      year,
      today,
      transactions: wrappedRows(transactions, year, today, settings.reimbursementsCountAsExpense),
      categories,
      albumOf,
      rateForDate: getTrueHourlyRateForDate,
    });
  }, [albumOf, categories, getTrueHourlyRateForDate, settings, transactions, year]);
}
