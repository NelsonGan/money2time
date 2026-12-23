import type { AccountType, Transaction, UserSettings } from '~/types';

/**
 * Account types that represent money owed rather than money held. Their
 * balance is a positive debt figure, so it subtracts from net worth and the
 * balance formula flips (spending raises it, paying it down lowers it).
 *
 * Note this is deliberately *not* the same predicate as `type === 'credit'`:
 * that one gates credit-card-only machinery (statement cycles, payable vs
 * outstanding, "pay this card"), which a loan has no equivalent of.
 */
export function isLiabilityAccountType(accountType: AccountType): boolean {
  return accountType === 'credit' || accountType === 'loan';
}

/**
 * An account money is spent from day to day. Goals, loans and investments are
 * fed by transfers, so they are never where an entry lands unless picked.
 */
export function isEverydayAccount(account: { type: AccountType }): boolean {
  return account.type !== 'goal' && account.type !== 'loan' && account.type !== 'investment';
}

/**
 * The accounts as Net Assets counts them: every investment is left out of the
 * totals unless the setting has them in. The same list when nothing changes.
 */
export function accountsForNetAssets<T extends { type: AccountType; includeInTotals: boolean }>(
  accounts: T[],
  settings: Pick<UserSettings, 'includeInvestmentsInTotals'>,
): T[] {
  if (settings.includeInvestmentsInTotals) return accounts;
  const leftOut = (account: T) => account.type === 'investment' && account.includeInTotals;
  if (!accounts.some(leftOut)) return accounts;
  return accounts.map((account) =>
    leftOut(account) ? { ...account, includeInTotals: false } : account,
  );
}

/**
 * Whether a balance correction records as income or as spending. On a
 * liability a rising balance is more debt, so it records as spending.
 */
export function flowTypeForBalanceDelta(
  accountType: AccountType,
  delta: number,
): 'income' | 'expense' {
  if (isLiabilityAccountType(accountType)) return delta >= 0 ? 'expense' : 'income';
  return delta >= 0 ? 'income' : 'expense';
}

export function getNetAssetContribution(accountType: AccountType, balance: number) {
  return isLiabilityAccountType(accountType) ? -balance : balance;
}

export interface AccountBalanceParts {
  type: AccountType;
  startingBalance: number;
  income: number;
  expense: number;
  transfersIn: number;
  transfersOut: number;
  adjustments: number;
}

/**
 * An account's balance from its bucketed transaction totals.
 *
 * Assets hold what you have; liabilities (credit cards, loans) hold a positive
 * figure for what you owe, so the signs flip: spending on the account raises
 * the debt and money paid into it lowers the debt. That single flip is what
 * lets a loan reuse the credit card's arithmetic unchanged, with a repayment
 * modelled as an ordinary transfer into the account.
 */
export function computeAccountBalance(parts: AccountBalanceParts): number {
  const { startingBalance, income, expense, transfersIn, transfersOut, adjustments } = parts;
  return isLiabilityAccountType(parts.type)
    ? startingBalance + expense + transfersOut - income - transfersIn + adjustments
    : startingBalance + income + transfersIn - expense - transfersOut + adjustments;
}

type BalanceBucket = 'income' | 'expense' | 'transfersIn' | 'transfersOut' | 'adjustments';

/** The part of a transaction that moves balances. */
export type BalanceTransaction = Pick<
  Transaction,
  'type' | 'amount' | 'accountId' | 'fromAccountId' | 'toAccountId' | 'toAmount' | 'accountAmount'
>;

/**
 * What one transaction adds to each account's `AccountBalanceParts`, in that
 * account's currency: the rows `accountsRepository.getBalances` sums in SQL.
 */
export function balanceMovements(
  transaction: BalanceTransaction,
): { accountId: string; bucket: BalanceBucket; amount: number }[] {
  const { type, accountId, fromAccountId, toAccountId, amount } = transaction;
  const own = transaction.accountAmount ?? amount;
  const moves: { accountId: string | null; bucket: BalanceBucket; amount: number }[] =
    type === 'transfer'
      ? [
          { accountId: toAccountId, bucket: 'transfersIn', amount: transaction.toAmount ?? amount },
          { accountId: fromAccountId, bucket: 'transfersOut', amount },
        ]
      : [
          {
            accountId,
            bucket: type === 'balance_adjustment' ? 'adjustments' : type,
            amount: own,
          },
        ];
  return moves.flatMap((move) =>
    move.accountId && move.amount ? [{ ...move, accountId: move.accountId }] : [],
  );
}

/** What one movement does to the balance of an account of this type. */
export function balanceDelta(type: AccountType, bucket: BalanceBucket, amount: number): number {
  const none = { income: 0, expense: 0, transfersIn: 0, transfersOut: 0, adjustments: 0 };
  return computeAccountBalance({ type, startingBalance: 0, ...none, [bucket]: amount });
}
