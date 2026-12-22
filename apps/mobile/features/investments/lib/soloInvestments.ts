import type { Account, InvestmentHolding } from '~/types';

/**
 * An investment can stand on its own: an account that is one thing (gold, EPF,
 * a coin) instead of a broker holding several. It is stored as any other
 * holding, marked `solo`, in an account made for it alone.
 */

/** The one thing an account is, or null for an account that holds things. */
export function soloHoldingOf(
  accountId: string,
  holdings: readonly InvestmentHolding[],
): InvestmentHolding | null {
  const own = holdings.filter((holding) => holding.accountId === accountId);
  // With anything else in it the account is a broker, whatever a row says.
  return own.length === 1 && own[0]!.solo ? own[0]! : null;
}

/** The accounts that are one investment each. */
export function soloAccountIds(holdings: readonly InvestmentHolding[]): ReadonlySet<string> {
  return new Set(
    holdings
      .filter((holding) => soloHoldingOf(holding.accountId, holdings) === holding)
      .map((holding) => holding.accountId),
  );
}

/** A solo investment goes by its account's name and logo, so there is one of each to change. */
export function withAccountNames(
  holdings: InvestmentHolding[],
  accounts: readonly Pick<Account, 'id' | 'name' | 'logoId'>[],
): InvestmentHolding[] {
  const solo = soloAccountIds(holdings);
  if (solo.size === 0) return holdings;
  return holdings.map((holding) => {
    const account =
      solo.has(holding.accountId) && accounts.find((item) => item.id === holding.accountId);
    return account ? { ...holding, name: account.name, logoId: account.logoId ?? null } : holding;
  });
}
