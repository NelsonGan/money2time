import type { Account } from "./model";

/**
 * The account a new entry starts on, as the app picks it (`pickDefaultAccountId`):
 * the first everyday account in use. A goal, a loan, an investment or an
 * archived account is only ever where an entry goes because someone picked it,
 * so there may be none.
 */
export function firstAccount<T extends Pick<Account, "type" | "archived">>(accounts: readonly T[]): T | null {
  return accounts.find(({ type, archived }) => type !== "goal" && type !== "loan" && type !== "investment" && !archived) ?? null;
}
