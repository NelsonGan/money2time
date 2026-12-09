import type { AccountBalance } from '~/types';
import { computeAccountBalance } from '~/utils/accountBalances';

import type { AssistantData } from '../engine/types';
import { buildDemoDataset, type DemoDataset, type DemoProfile } from './demoData';

/** A demo dataset as the assistant's tools see it, without the app around it. */
export function demoAssistantData(
  profileOrData: DemoProfile | DemoDataset,
  today: string,
): { data: AssistantData; demo: DemoDataset } {
  const demo =
    typeof profileOrData === 'string' ? buildDemoDataset(profileOrData, today) : profileOrData;
  const toReporting = (amount: number, currency: string) => amount * (demo.rates[currency] ?? 1);
  const buckets = new Map<
    string,
    {
      income: number;
      expense: number;
      transfersIn: number;
      transfersOut: number;
      adjustments: number;
    }
  >();
  const bucket = (id: string | null) => {
    if (!id) return null;
    let entry = buckets.get(id);
    if (!entry) {
      entry = { income: 0, expense: 0, transfersIn: 0, transfersOut: 0, adjustments: 0 };
      buckets.set(id, entry);
    }
    return entry;
  };
  for (const tx of demo.transactions) {
    const own = tx.accountAmount ?? tx.amount;
    if (tx.type === 'income') bucket(tx.accountId)!.income += own;
    if (tx.type === 'expense') bucket(tx.accountId)!.expense += own;
    if (tx.type === 'transfer') {
      const from = bucket(tx.fromAccountId);
      if (from) from.transfersOut += tx.amount;
      const to = bucket(tx.toAccountId);
      if (to) to.transfersIn += tx.toAmount ?? tx.amount;
    }
  }
  const accountBalances: AccountBalance[] = demo.accounts.map((account) => {
    const parts = buckets.get(account.id) ?? {
      income: 0,
      expense: 0,
      transfersIn: 0,
      transfersOut: 0,
      adjustments: 0,
    };
    const balance = computeAccountBalance({
      type: account.type,
      startingBalance: account.startingBalance,
      ...parts,
    });
    return {
      accountId: account.id,
      balance,
      income: parts.income,
      expense: parts.expense,
      transfersIn: parts.transfersIn,
      transfersOut: parts.transfersOut,
      currency: account.currency,
      convertedBalance: toReporting(balance, account.currency),
    };
  });
  const albumByTx = new Map<string, { id: string; name: string }>();
  for (const group of demo.groups) {
    for (const id of group.transactionIds) albumByTx.set(id, { id: group.id, name: group.name });
  }
  const data: AssistantData = {
    today,
    currency: demo.currency,
    currencySymbol: demo.currencySymbol,
    monthCycle: demo.monthOverrides
      ? { defaultDay: demo.firstDayOfMonth, overrides: demo.monthOverrides }
      : demo.firstDayOfMonth,
    weekStartsOn: demo.weekStartsOn,
    reimbursementsCountAsExpense: true,
    transactions: demo.transactions,
    accounts: demo.accounts,
    accountBalances,
    categories: demo.categories,
    periodBudgets: demo.periodBudgets,
    recurringRules: demo.recurringRules,
    toReporting,
    hourlyRateForDate: () => demo.hourlyRate,
    albumOf: (id) => albumByTx.get(id) ?? null,
    albums: demo.groups.map((group) => ({
      id: group.id,
      name: group.name,
      icon: null,
      kind: group.kind ?? 'album',
      archived: group.archived ?? false,
      autoAdd: false,
      startDate: null,
      endDate: null,
      placeName: null,
      transactionIds: group.transactionIds,
    })),
  };
  return { data, demo };
}
