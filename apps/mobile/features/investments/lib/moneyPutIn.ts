import type { Account, InvestmentEntry, InvestmentHolding, Transaction } from '~/types';
import { balanceDelta, balanceMovements } from '~/utils/accountBalances';
import { dayKeyFromIsoLocal, normalizeMoneyAmount } from '~/utils/formatters';

import { isJoinedPrice } from './autoPrice';
import {
  type ConvertAmount,
  investmentTotals,
  isKeptIn,
  positionBefore,
  tradeTotal,
} from './investmentMath';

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
 * A single investment's own page keeps what its units cost. Added to others it
 * counts like a portfolio, or a gain that moved with units would be there twice.
 * Income recorded in its account is money put in as well, as an employer's EPF
 * contribution is, unless it is a dividend of its own; a balance adjustment
 * corrects what was put in, and an expense, such as a fee, is a loss. Only the
 * app adds single investments up this way: the other two show them at cost.
 *
 * The Web Dashboard (apps/web/src/lib/backup/investments.ts) and the
 * assistant's tools (cloud-sync/src/mcp/investments.ts) count a portfolio the same way,
 * and all three are tested on apps/cloudflare/workers/cloud-sync/test/moneyPutIn.json.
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
  | 'reportingAmount'
  | 'reportingCurrency'
>;

/** What the units of every move were worth when they left, in their currency, by the move's id. */
export function movedUnits(
  holdings: readonly Holding[],
  entriesByHolding: EntriesByHolding,
): ReadonlyMap<string, number> {
  const moves = new Map<string, number>();
  for (const holding of holdings) {
    const entries = entriesByHolding.get(holding.id) ?? [];
    for (const entry of entries) {
      if (entry.type !== 'move' || !entry.moveId || entry.quantity >= 0) continue;
      // The market's price of a day is put after everything on it, but it is what
      // the units were worth. One typed counts only when it was there by then.
      const quoted = entries.find((other) => isJoinedPrice(other) && other.date === entry.date);
      const { price, priceDate } = positionBefore(holding, entries, entry.date, entry);
      // Without the history they left, what they cost is all there is to go by.
      const each = quoted?.price ?? (priceDate === null ? entry.price : price);
      // To the cent first, as the holding's own worth is.
      moves.set(entry.moveId, normalizeMoneyAmount(-entry.quantity * each));
    }
  }
  return moves;
}

/**
 * What a move's units were worth when the account they left is gone: the market's
 * price that day, or the one that came along. With neither they joined more of the
 * same, whose own price was the fresher one. What they cost is the last resort.
 */
export function worthOnArrival(holding: Holding, entry: Entry, entries: readonly Entry[]): number {
  const units = Math.abs(entry.quantity);
  if (holding.unit === 'value') return normalizeMoneyAmount(units);
  const known =
    entries.find((other) => isJoinedPrice(other) && other.date === entry.date) ??
    entries.find(
      ({ type, moveId }) => type === 'price' && moveId !== null && moveId === entry.moveId,
    );
  const { price, priceDate } = positionBefore(holding, entries, entry.date, entry);
  const each = known?.price ?? (priceDate === null ? entry.price : price);
  return normalizeMoneyAmount(units * each);
}

/** Everything an account's cash and money put in are worked out from. */
export interface MoneySource {
  account: Pick<Account, 'id' | 'type' | 'currency' | 'startingBalance'>;
  /** The account is one investment on its own. */
  solo: boolean;
  /** The ones that touch the account. */
  transactions: readonly PortfolioTransaction[];
  /** The income dividends were recorded as, by id, wherever it was paid. */
  incomes: ReadonlyMap<string, PortfolioTransaction>;
  /** The account's own, or more. */
  holdings: readonly Holding[];
  entriesByHolding: EntriesByHolding;
  /** `movedUnits` of the whole ledger. */
  moves: ReadonlyMap<string, number>;
  currencyOf: (accountId: string) => string | undefined;
  convert: ConvertAmount;
}

/** The income an account's own dividends were paid into its cash as. */
export function dividendsPaidIn({
  account,
  holdings,
  entriesByHolding,
  incomes,
}: MoneySource): PortfolioTransaction[] {
  return holdings
    .filter(({ accountId }) => accountId === account.id)
    .flatMap(({ id }) => entriesByHolding.get(id) ?? [])
    .flatMap(({ type, transactionId }) => {
      const income = type === 'dividend' ? incomes.get(transactionId ?? '') : undefined;
      return income?.accountId === account.id ? [income] : [];
    });
}

/** What a dividend took out of the account: nothing when it was paid into its cash. */
function paidOutside(source: MoneySource, holding: Holding, entry: Entry): number {
  const { account, incomes, currencyOf, convert } = source;
  const income = incomes.get(entry.transactionId ?? '');
  if (income?.accountId === account.id) return 0;
  // What was saved of it in this currency then, before today's rate.
  if (income?.accountId && currencyOf(income.accountId) === account.currency) {
    return income.accountAmount ?? income.amount;
  }
  if (income?.currency === account.currency) return income.amount;
  if (income?.reportingCurrency === account.currency && income.reportingAmount !== null) {
    return income.reportingAmount;
  }
  return convert(entry.price, holding.currency, account.currency);
}

/**
 * The money put into an account by the end of `untilDay` (all of it when left
 * out). `transferred` is its starting balance and transfers, in less out, by
 * then; for a single investment, its other income and adjustments too.
 */
export function moneyPutIn(source: MoneySource, transferred: number, untilDay?: string): number {
  const { account, holdings, entriesByHolding, moves, convert } = source;
  let putIn = transferred;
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
        // Kept in, it never left.
        if (!isKeptIn(entry)) putIn -= paidOutside(source, holding, entry);
      } else if (type === 'move') {
        const worth = moves.get(entry.moveId ?? '') ?? worthOnArrival(holding, entry, entries);
        putIn += Math.sign(entry.quantity) * here(worth);
      }
    }
  }
  return normalizeMoneyAmount(putIn);
}

/** An account at the end of a day: its cash, all it is worth and the money put in. */
export function moneyOn(
  source: MoneySource,
  day: string,
): { cash: number; balance: number; putIn: number } {
  const { account, solo, transactions, holdings, entriesByHolding, convert } = source;
  let cash = account.startingBalance;
  let transferred = account.startingBalance;
  const paidIn = new Set(solo ? dividendsPaidIn(source).map(({ id }) => id) : []);
  for (const transaction of transactions) {
    const { id, type } = transaction;
    const putsIn = type === 'transfer' || (solo && type !== 'expense' && !paidIn.has(id));
    if (dayKeyFromIsoLocal(transaction.date) > day) continue;
    for (const { accountId, bucket, amount } of balanceMovements(transaction)) {
      if (accountId !== account.id) continue;
      const delta = balanceDelta(account.type, bucket, amount);
      cash += delta;
      if (putsIn) transferred += delta;
    }
  }
  const totals = investmentTotals(account, holdings, entriesByHolding, convert, day);
  cash = normalizeMoneyAmount(cash + totals.cashDelta);
  return {
    cash,
    balance: normalizeMoneyAmount(cash + totals.value),
    putIn: moneyPutIn(source, transferred, day),
  };
}

/** What was put in, and what is there over it. */
export function gainOver(putIn: number, balance: number) {
  const gain = normalizeMoneyAmount(balance - putIn);
  return { invested: putIn, gain, gainRatio: putIn > 0 ? gain / putIn : null };
}
