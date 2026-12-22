import type { Account, InvestmentEntry, InvestmentHolding, Transaction } from '~/types';
import { balanceDelta, balanceMovements } from '~/utils/accountBalances';
import { dayKeyFromIsoLocal, normalizeMoneyAmount } from '~/utils/formatters';

import {
  type ConvertAmount,
  holdingPosition,
  investmentTotals,
  positionBefore,
  tradeTotal,
} from './investmentMath';
import { soloHoldingOf } from './soloInvestments';

/**
 * What a portfolio gained is what it is worth, cash and all, less the money put
 * into it. Money put in is what crossed the account's edge, each amount as it
 * arrived: a deposit is never converted again, so no exchange rate moves it.
 * Selling, buying and being paid out within the account change none of it.
 *
 * Units crossing the edge count at what they were worth that day, as brokers
 * count a stock transfer: the account they leave keeps what they had gained
 * there, and the one they reach starts from nothing gained.
 *
 * The Web Dashboard (apps/web/src/lib/backup/investments.ts) and the
 * assistant's tools (cloud-sync/src/mcp/investments.ts) count it the same way,
 * and all three are tested on __tests__/fixtures/moneyPutIn.json.
 */

type Entry = Pick<
  InvestmentEntry,
  | 'id'
  | 'type'
  | 'date'
  | 'quantity'
  | 'price'
  | 'fee'
  | 'cashAmount'
  | 'createdAt'
  | 'transactionId'
  | 'moveId'
  | 'moveIncome'
>;
type Holding = Pick<InvestmentHolding, 'id' | 'accountId' | 'currency' | 'unit'>;
type EntriesByHolding = ReadonlyMap<string, readonly Entry[]>;
export type PortfolioTransaction = Pick<
  Transaction,
  | 'id'
  | 'type'
  | 'amount'
  | 'currency'
  | 'date'
  | 'accountId'
  | 'fromAccountId'
  | 'toAccountId'
  | 'toAmount'
  | 'accountAmount'
>;

/** What the units of a move were worth, in their currency, and the account they left. */
export interface MovedUnits {
  worth: number;
  fromAccountId: string;
}

/** Every move of the ledger by its id, from the history the units left. */
export function movedUnits(
  holdings: readonly Holding[],
  entriesByHolding: EntriesByHolding,
): ReadonlyMap<string, MovedUnits> {
  const moves = new Map<string, MovedUnits>();
  for (const holding of holdings) {
    const entries = entriesByHolding.get(holding.id) ?? [];
    for (const entry of entries) {
      if (entry.type !== 'move' || !entry.moveId || entry.quantity >= 0) continue;
      const { price, priceDate } = positionBefore(holding, entries, entry.date, entry);
      // Without the history it left, what it cost is all there is to go by.
      const each = priceDate === null ? entry.price : price;
      moves.set(entry.moveId, {
        worth: -entry.quantity * each,
        fromAccountId: holding.accountId,
      });
    }
  }
  return moves;
}

/** What a move's units were worth when the account they left is gone: the price that came along. */
function worthOnArrival(holding: Holding, entry: Entry, entries: readonly Entry[]): number {
  const along = entries.find(({ type, moveId }) => type === 'price' && moveId === entry.moveId);
  const each = holding.unit === 'value' ? 1 : (along?.price ?? entry.price);
  return Math.abs(entry.quantity) * each;
}

/** Everything a portfolio's money put in is worked out from. */
export interface PortfolioSource {
  account: Pick<Account, 'id' | 'type' | 'currency' | 'startingBalance'>;
  /** At least the ones that touch the account, and the income its dividends were recorded as. */
  transactions: readonly PortfolioTransaction[];
  /** The account's own, or more. */
  holdings: readonly Holding[];
  entriesByHolding: EntriesByHolding;
  moves: ReadonlyMap<string, MovedUnits>;
  currencyOf: (accountId: string) => string | undefined;
  convert: ConvertAmount;
}

/** What a dividend took out of the portfolio: nothing when it was paid into its cash. */
function paidOutside(
  { account, currencyOf, convert }: PortfolioSource,
  holding: Holding,
  entry: Entry,
  income: PortfolioTransaction | undefined,
): number {
  if (income?.accountId === account.id) return 0;
  if (income?.accountId && currencyOf(income.accountId) === account.currency) {
    return income.accountAmount ?? income.amount;
  }
  if (income?.currency === account.currency) return income.amount;
  return convert(entry.price, holding.currency, account.currency);
}

/** The money put into a portfolio by the end of `untilDay` (all of it when left out). */
export function moneyPutIn(source: PortfolioSource, untilDay?: string): number {
  const { account, transactions, holdings, entriesByHolding, moves, convert } = source;
  let putIn = account.startingBalance;
  const byId = new Map<string, PortfolioTransaction>();
  for (const transaction of transactions) {
    byId.set(transaction.id, transaction);
    if (transaction.type !== 'transfer') continue;
    if (untilDay !== undefined && dayKeyFromIsoLocal(transaction.date) > untilDay) continue;
    for (const { accountId, bucket, amount } of balanceMovements(transaction)) {
      if (accountId === account.id) putIn += balanceDelta(account.type, bucket, amount);
    }
  }
  for (const holding of holdings) {
    if (holding.accountId !== account.id) continue;
    const here = (amount: number) => convert(amount, holding.currency, account.currency);
    const entries = entriesByHolding.get(holding.id) ?? [];
    for (const entry of entries) {
      if (untilDay !== undefined && entry.date > untilDay) continue;
      const { type } = entry;
      if ((type === 'buy' || type === 'sell') && entry.cashAmount === null) {
        const total = here(tradeTotal({ ...entry, type }));
        putIn += type === 'buy' ? total : -total;
      } else if (type === 'dividend') {
        putIn -= paidOutside(source, holding, entry, byId.get(entry.transactionId ?? ''));
      } else if (type === 'move') {
        const worth =
          moves.get(entry.moveId ?? '')?.worth ?? worthOnArrival(holding, entry, entries);
        putIn += Math.sign(entry.quantity) * here(worth);
      }
    }
  }
  return normalizeMoneyAmount(putIn);
}

/** A portfolio on a day: its cash and the money put in, in its currency. */
export function portfolioOn(
  source: PortfolioSource,
  untilDay?: string,
): { cash: number; balance: number; putIn: number } {
  const { account, transactions, holdings, entriesByHolding, convert } = source;
  let cash = account.startingBalance;
  for (const transaction of transactions) {
    if (untilDay !== undefined && dayKeyFromIsoLocal(transaction.date) > untilDay) continue;
    for (const { accountId, bucket, amount } of balanceMovements(transaction)) {
      if (accountId === account.id) cash += balanceDelta(account.type, bucket, amount);
    }
  }
  const { value, cashDelta } = investmentTotals(
    account,
    holdings,
    entriesByHolding,
    convert,
    untilDay,
  );
  cash = normalizeMoneyAmount(cash + cashDelta);
  return {
    cash,
    balance: normalizeMoneyAmount(cash + value),
    putIn: moneyPutIn(source, untilDay),
  };
}

/** What was put in, and what is there over it. */
export function gainOver(putIn: number, balance: number) {
  const gain = normalizeMoneyAmount(balance - putIn);
  return { invested: putIn, gain, gainRatio: putIn > 0 ? gain / putIn : null };
}

/**
 * A single investment's history as it counts beside portfolios. On its own it
 * keeps what its units first cost. But a portfolio they came from keeps the gain
 * they made there, so added to that one they count from what they were worth when
 * they arrived, or the same gain would be there twice.
 */
export function entriesBesidePortfolios<T extends Entry>(
  entries: readonly T[],
  holdings: readonly InvestmentHolding[],
  moves: ReadonlyMap<string, MovedUnits>,
): readonly T[] {
  const fromPortfolio = (entry: T) => {
    if (entry.type !== 'move' || entry.quantity <= 0) return null;
    const move = moves.get(entry.moveId ?? '');
    return move && soloHoldingOf(move.fromAccountId, holdings) === null ? move : null;
  };
  // The same list when nothing changes: positions are remembered by it.
  if (!entries.some(fromPortfolio)) return entries;
  return entries.map((entry) => {
    const move = fromPortfolio(entry);
    return move ? { ...entry, price: move.worth / entry.quantity, moveIncome: null } : entry;
  });
}

/** The position of one, in its account's currency: `invested` and `gain`. */
export function besidePortfolios(
  holding: Holding,
  entries: readonly Entry[],
  accountCurrency: string,
  convert: ConvertAmount,
  untilDay?: string,
) {
  const position = holdingPosition(holding, entries, untilDay);
  const here = (amount: number) => convert(amount, holding.currency, accountCurrency);
  const invested = here(position.invested);
  return {
    invested,
    gain: normalizeMoneyAmount(here(position.value) - invested + here(position.incomeHeld)),
  };
}
