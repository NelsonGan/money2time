// A credit card's bill, reckoned as the app does (computeCreditCycleSummary in
// apps/mobile/utils/statementPeriods.ts) and the Web Dashboard ports it
// (apps/web/src/lib/backup/card-bill.ts).
import type { GroupDb } from '../albumGroups';
import { cents, type Account, type Book } from './book';

/** The latest statement date on or before `today`, on the month's last day when it is shorter. */
function latestStatement(statementDay: number, today: string) {
  const [year, month] = today.split('-').map(Number);
  const inMonth = (index: number) => {
    const last = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
    const date = new Date(Date.UTC(year, index, Math.min(Math.max(statementDay, 1), last)));
    return date.toISOString().slice(0, 10);
  };
  const thisMonth = inMonth(month - 1);
  return thisMonth <= today ? thisMonth : inMonth(month - 2);
}

/**
 * The bill each friend's payback transfer is for, by the transfer's id. The bank
 * charged the whole bill on the bill's day, so that is when the card spent it.
 */
export async function paybackBills(db: GroupDb): Promise<Map<string, string>> {
  const [rows] = await db.queryAll([
    {
      sql: `SELECT json_extract(data,'$.paid_transaction_id') AS payment,
          json_extract(data,'$.transaction_id') AS bill
        FROM sync_rows WHERE table_name='transaction_splits'
          AND json_extract(data,'$.deleted_at') IS NULL
          AND json_extract(data,'$.paid_transaction_id') IS NOT NULL`,
      args: [],
    },
  ]);
  return new Map(rows.map((row) => [String(row.payment), String(row.bill)]));
}

/** What the last statement still bills of `balance`, and what was spent since. */
export function cardBill(
  book: Book,
  account: Account,
  balance: number,
  bills: ReadonlyMap<string, string>,
) {
  const statementDay = Number(account.raw.credit_statement_day) || 0;
  if (!statementDay) return { last_statement_date: null, payable: 0, outstanding: balance };
  const statement = latestStatement(statementDay, book.today);
  if (balance < 0) return { last_statement_date: statement, payable: 0, outstanding: balance };
  const byId = new Map(book.txs.map((tx) => [tx.id, tx]));
  let spent = 0;
  for (const tx of book.txs) {
    // Money paid in settles the statement first, so only what was spent counts.
    if (tx.type === 'transfer' && tx.fromAccountId === account.id) {
      const bill = byId.get(bills.get(tx.id) ?? '');
      const day = bill?.accountId === account.id ? bill.day : tx.day;
      // A statement has its own day's entries on it.
      if (day > statement) spent += tx.amount;
    } else if (
      (tx.type === 'expense' || tx.type === 'balance_adjustment') &&
      tx.accountId === account.id &&
      tx.day > statement
    )
      spent += tx.own;
  }
  const outstanding = Math.min(Math.max(0, spent), balance);
  return {
    last_statement_date: statement,
    payable: cents(balance - outstanding),
    outstanding: cents(outstanding),
  };
}
