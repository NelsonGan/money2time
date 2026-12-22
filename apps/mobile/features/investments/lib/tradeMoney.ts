import type { Account } from '~/types';

import { type ConvertAmount, tradeTotal } from './investmentMath';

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
