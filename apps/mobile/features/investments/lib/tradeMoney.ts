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
  /** Units bought with it at once, from the investment account's own cash; null when it was paid out. */
  reinvestedUnits: number | null;
}

/** The transfer between the investment account and the account that paid or was paid. */
export interface TradeTransfer {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  /** The sending account's currency, as every transfer's. */
  currency: string;
  /** What arrived, when the two accounts hold different currencies. */
  toAmount: number | null;
}

type MoneyAccount = Pick<Account, 'id' | 'currency'>;

/**
 * Converts for a trade being corrected at the rate its money moved at, not
 * today's: opening an old purchase to fix its date must not change what the
 * bank paid. `transfer` is the one made with it. A currency its money never
 * moved in converts with `convert`.
 */
export function convertAsTraded(
  entry: Pick<InvestmentEntry, 'type' | 'quantity' | 'price' | 'fee' | 'cashAmount'>,
  holdingCurrency: string,
  account: MoneyAccount,
  moneyAccount: MoneyAccount | null,
  transfer: Pick<Transaction, 'fromAccountId' | 'toAccountId' | 'amount' | 'toAmount'> | null,
  convert: ConvertAmount,
): ConvertAmount {
  const total =
    entry.type === 'buy' || entry.type === 'sell'
      ? Math.abs(tradeTotal({ ...entry, type: entry.type }))
      : 0;
  if (!entry.cashAmount || total === 0) return convert;
  const moved = new Map<string, number>();
  if (transfer && moneyAccount) {
    if (transfer.fromAccountId === moneyAccount.id) {
      moved.set(moneyAccount.currency, transfer.amount);
    } else if (transfer.toAccountId === moneyAccount.id) {
      moved.set(moneyAccount.currency, transfer.toAmount ?? transfer.amount);
    }
  }
  moved.set(account.currency, Math.abs(entry.cashAmount));
  return atSettledRate(total, holdingCurrency, moved, convert);
}

/**
 * Converts from `currency` at the rate `total` was settled at (`moved`: what it
 * came to, by currency), and anything else with `convert`.
 */
function atSettledRate(
  total: number,
  currency: string,
  moved: ReadonlyMap<string, number>,
  convert: ConvertAmount,
): ConvertAmount {
  return (amount, from, to) => {
    const settled = from === currency && from !== to ? moved.get(to) : undefined;
    return settled === undefined
      ? convert(amount, from, to)
      : normalizeMoneyAmount((amount * settled) / total);
  };
}

/**
 * What a payout comes to in the account that received it. One being corrected
 * (`current`, with the income it was recorded as) keeps the rate it was paid
 * at, as a trade does.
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
  const paid = current?.income?.accountId === account.id ? current.income : null;
  const converted =
    current && paid && current.amount > 0
      ? atSettledRate(
          current.amount,
          holdingCurrency,
          new Map([[account.currency, paid.accountAmount ?? paid.amount]]),
          convert,
        )
      : convert;
  return normalizeMoneyAmount(converted(draft.amount, draft.currency, account.currency));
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
  convert: ConvertAmount,
): { cashAmount: number | null; transfer: TradeTransfer | null } {
  if (!moneyAccount) return { cashAmount: null, transfer: null };
  // What the trade takes out of the account's cash; below zero, what it brings
  // in. A sale whose fee is more than it made takes money too.
  const total = draft.type === 'buy' ? tradeTotal(draft) : -tradeTotal(draft);
  const inAccount = convert(total, draft.currency, account.currency);
  // A trade worth nothing (a free share) moves no money.
  if (inAccount === 0) return { cashAmount: null, transfer: null };
  const cashAmount = -inAccount;
  if (moneyAccount.id === account.id) return { cashAmount, transfer: null };

  const [from, to] = inAccount > 0 ? [moneyAccount, account] : [account, moneyAccount];
  const inCurrency = (currency: string) => Math.abs(convert(total, draft.currency, currency));
  return {
    cashAmount,
    transfer: {
      fromAccountId: from.id,
      toAccountId: to.id,
      amount: inCurrency(from.currency),
      currency: from.currency,
      toAmount: from.currency === to.currency ? null : inCurrency(to.currency),
    },
  };
}
