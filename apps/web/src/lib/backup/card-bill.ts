/** A credit card's bill, reckoned as the app does (utils/statementPeriods.ts). */

type CardTx = {
  type: string;
  date: Date;
  accountId: string | null;
  fromAccountId: string | null;
  toAccountId: string | null;
  originalAmount: number;
  /** The value saved in the account's own currency; absent when the row is already in it. */
  accountAmount?: number | null;
  payback?: "transfer" | "row";
  /** The day of the bill a friend's payback out of this card is for: when the bank charged it. */
  billedDate?: Date;
};

/** What the card's last statement still bills, in the card's currency. */
export function creditPayable(card: { id: string; balance: number; statementDay: number | null }, txs: readonly CardTx[], now: Date): number {
  const { statementDay } = card;
  if (!statementDay || card.balance <= 0) return 0;
  const clamp = (year: number, month: number) => new Date(year, month, Math.min(statementDay, new Date(year, month + 1, 0).getDate()));
  const thisMonth = clamp(now.getFullYear(), now.getMonth());
  const statement = thisMonth.getTime() <= now.getTime() ? thisMonth : clamp(now.getFullYear(), now.getMonth() - 1);
  // A statement has its own day's entries on it, so new spending starts the day after.
  const cycleStart = new Date(statement.getFullYear(), statement.getMonth(), statement.getDate() + 1);
  let spent = 0;
  for (const tx of txs) {
    if ((tx.billedDate ?? tx.date) < cycleStart) continue;
    // Money paid in (a transfer, or a refund or cashback logged as income) settles the statement first, so only what was spent counts.
    if ((tx.type === "expense" || tx.type === "balance_adjustment") && tx.accountId === card.id) spent += tx.accountAmount ?? tx.originalAmount;
    else if (tx.type === "transfer" && tx.fromAccountId === card.id && tx.toAccountId !== card.id) spent += tx.originalAmount;
  }
  return Math.max(0, card.balance - Math.max(0, spent));
}

/** The account that last paid this card or loan. A friend's payback into it is not a payment of the bill. `txs` run newest first. */
export function lastPaidFrom(accountId: string, txs: readonly CardTx[]): string | null {
  return txs.find((tx) => tx.type === "transfer" && !tx.payback && tx.toAccountId === accountId && tx.fromAccountId)?.fromAccountId ?? null;
}
