import type { Account, InvestmentEntry, InvestmentHolding, RateTable, Transaction } from '~/types';
import { normalizeMoneyAmount } from '~/utils/formatters';

import { type ConvertAmount, tradeTotal } from './investmentMath';
import { figureInHolding } from './priceCurrency';

/** A buy or a sale as the form has it. */
export interface InvestmentTradeDraft {
  type: 'buy' | 'sell';
  /** Local day, YYYY-MM-DD. */
  date: string;
  quantity: number;
  price: number;
  fee: number;
  /** What the price and fee are in; it need not be what the holding is priced in. */
  currency: string;
  /**
   * Where the money came from or went: the investment account itself (its
   * cash), another account (a transfer is made), or null when it is not
   * tracked, as for something owned since before the app.
   */
  moneyAccountId: string | null;
}

/**
 * A trade's figures in the currency its holding is counted in; null without a
 * rate. Something tracked by its worth is counted in money at a price of 1, so
 * there it is the amount that converts.
 */
export function tradeInHoldingCurrency(
  draft: Pick<InvestmentTradeDraft, 'quantity' | 'price' | 'fee' | 'currency'>,
  holding: Pick<InvestmentHolding, 'unit' | 'currency'>,
  rateTable: RateTable,
): { quantity: number; price: number; fee: number } | null {
  const inHolding = (amount: number) => figureInHolding(amount, draft.currency, holding, rateTable);
  const byValue = holding.unit === 'value';
  const quantity = byValue ? inHolding(draft.quantity) : draft.quantity;
  const price = byValue ? draft.price : inHolding(draft.price);
  const fee = inHolding(draft.fee);
  if (quantity === null || price === null || fee === null) return null;
  return { quantity, price, fee: normalizeMoneyAmount(fee) };
}

/** Money a holding paid out, as the form has it. */
export interface InvestmentPayoutDraft {
  /** Local day, YYYY-MM-DD. */
  date: string;
  /** All of it, in `currency`. */
  amount: number;
  currency: string;
  /** The account that received it, as income; null when it is not tracked. */
  moneyAccountId: string | null;
  categoryId: string | null;
  /** It stayed in the investment, as EPF credits its dividend: no income, and worth more. */
  keptIn: boolean;
  /** When it counts as recorded: a worth typed for its day already has it. Now, when left out. */
  recordedAt?: string;
  /** It is what the bank paid in place of interest worked out for that day. */
  standsIn: boolean;
  /** Units bought with it at once, from the investment account's own cash; null when it was paid out. */
  reinvestedUnits: number | null;
}

/** The transfer between the investment account and the account that paid or was paid. */
interface TradeTransfer {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  /** The sending account's currency, as every transfer's. */
  currency: string;
  /** What arrived, when the two accounts hold different currencies. */
  toAmount: number | null;
}

type MoneyAccount = Pick<Account, 'id' | 'currency'>;

/** What a trade's total comes to. */
interface TradeConversion {
  /** In the investment account's cash. */
  account: (total: number) => number;
  /** On the investment account's side of the transfer: the same, unless it was corrected by hand. */
  arrived: (total: number) => number;
  /** In the account that pays or is paid. */
  money: (total: number) => number;
}

/** Converts a trade's total, typed in `currency`, at today's rates. */
export function convertToday(
  currency: string,
  account: MoneyAccount,
  moneyAccount: MoneyAccount | null,
  convert: ConvertAmount,
): TradeConversion {
  const inAccount = (total: number) => convert(total, currency, account.currency);
  return {
    account: inAccount,
    arrived: inAccount,
    money: (total) => convert(total, currency, (moneyAccount ?? account).currency),
  };
}

/** Scales a total to what `total` was settled as. */
const inProportion = (settled: number, total: number) => (amount: number) =>
  normalizeMoneyAmount((amount * settled) / total);

/**
 * Converts for a trade being corrected in proportion to what its money came to
 * then, not at `today`'s rates: opening an old purchase to fix its date must
 * not change what the bank paid. `transfer` is the one made with it. An account
 * its money never moved in has only today's rate.
 */
export function convertAsTraded(
  entry: Pick<InvestmentEntry, 'type' | 'quantity' | 'price' | 'fee' | 'cashAmount'>,
  account: MoneyAccount,
  moneyAccount: MoneyAccount | null,
  transfer: Pick<Transaction, 'fromAccountId' | 'toAccountId' | 'amount' | 'toAmount'> | null,
  today: TradeConversion,
): TradeConversion {
  const total =
    entry.type === 'buy' || entry.type === 'sell'
      ? Math.abs(tradeTotal({ ...entry, type: entry.type }))
      : 0;
  if (!entry.cashAmount || total === 0) return today;
  const inAccount = inProportion(Math.abs(entry.cashAmount), total);
  const paid = transfer?.fromAccountId === moneyAccount?.id && transfer?.toAccountId === account.id;
  const received =
    transfer?.toAccountId === moneyAccount?.id && transfer?.fromAccountId === account.id;
  if (transfer && (paid || received)) {
    const sent = inProportion(transfer.amount, total);
    const got = inProportion(transfer.toAmount ?? transfer.amount, total);
    return { account: inAccount, arrived: paid ? got : sent, money: paid ? sent : got };
  }
  return {
    account: inAccount,
    arrived: inAccount,
    // Both sides of a transfer in one currency are the same amount.
    money: moneyAccount?.currency === account.currency ? inAccount : today.money,
  };
}

/**
 * What a payout comes to in the account that received it. One being corrected
 * (`current`, with the income it was recorded as) stays in proportion to what
 * arrived then, as a trade does.
 */
export function payoutReceived(
  draft: Pick<InvestmentPayoutDraft, 'amount' | 'currency'>,
  holdingCurrency: string,
  account: MoneyAccount,
  current: {
    amount: number;
    income: Pick<Transaction, 'accountId' | 'amount' | 'accountAmount'> | null;
  } | null,
  convert: ConvertAmount,
): number {
  const income = current?.income;
  if (
    current &&
    income?.accountId === account.id &&
    current.amount > 0 &&
    draft.currency === holdingCurrency
  ) {
    return inProportion(income.accountAmount ?? income.amount, current.amount)(draft.amount);
  }
  return normalizeMoneyAmount(convert(draft.amount, draft.currency, account.currency));
}

/**
 * What a trade does to money. Paying from another account brings the money in
 * with a transfer and spends it on the units at once, so the investment
 * account's cash ends where it began and the other account's balance falls by
 * what was paid. Worked out from the figures as they were typed, in their own
 * currency, so an amount paid in ringgit leaves the bank as that amount.
 */
export function planTradeMoney(
  draft: InvestmentTradeDraft,
  account: MoneyAccount,
  moneyAccount: MoneyAccount | null,
  into: TradeConversion,
): { cashAmount: number | null; transfer: TradeTransfer | null } {
  if (!moneyAccount) return { cashAmount: null, transfer: null };
  // What the trade takes out of the account's cash; below zero, what it brings
  // in. A sale whose fee is more than it made takes money too.
  const total = draft.type === 'buy' ? tradeTotal(draft) : -tradeTotal(draft);
  const inAccount = into.account(total);
  // A trade worth nothing (a free share) moves no money.
  if (inAccount === 0) return { cashAmount: null, transfer: null };
  const cashAmount = -inAccount;
  if (moneyAccount.id === account.id) return { cashAmount, transfer: null };

  const here = { ...account, amount: Math.abs(into.arrived(total)) };
  const there = { ...moneyAccount, amount: Math.abs(into.money(total)) };
  const [from, to] = inAccount > 0 ? [there, here] : [here, there];
  return {
    cashAmount,
    transfer: {
      fromAccountId: from.id,
      toAccountId: to.id,
      amount: from.amount,
      currency: from.currency,
      // Two sides in one currency can still differ: one account was in another
      // currency when the money moved.
      toAmount: from.currency === to.currency && from.amount === to.amount ? null : to.amount,
    },
  };
}
