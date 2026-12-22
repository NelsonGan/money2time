// A credit card's bill, reckoned as the app does (computeCreditCycleSummary in
// apps/mobile/utils/statementPeriods.ts) and the Web Dashboard ports it
// (apps/web/src/lib/backup/card-bill.ts).
import type { GroupDb } from '../albumGroups';
import { cents, type Account, type Book, type Tx } from './book';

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

type Bills = ReadonlyMap<string, Pick<Tx, 'accountId' | 'day'>>;

/**
 * The bill each friend's payback transfer is for, by the transfer's id. The bank
 * charged the whole bill on the bill's day, so that is when the card spent it.
 */
export async function paybackBills(db: GroupDb, book: Book): Promise<Bills> {
  const [rows] = await db.queryAll([
    {
      sql: `SELECT json_extract(data,'$.paid_transaction_id') AS payment,
          json_extract(data,'$.transaction_id') AS bill
        FROM sync_rows WHERE table_name='transaction_splits'
          AND json_extract(data,'$.deleted_at') IS NULL
          AND json_extract(data,'$.paid_at') IS NOT NULL
          AND json_extract(data,'$.paid_transaction_id') IS NOT NULL`,
      args: [],
    },
  ]);
  const payments = new Map(rows.map((row) => [String(row.bill), [] as string[]]));
  for (const row of rows) payments.get(String(row.bill))!.push(String(row.payment));
  return new Map(
    book.txs.flatMap((tx) => (payments.get(tx.id) ?? []).map((payment) => [payment, tx] as const)),
  );
}

/** What the last statement still bills of `balance`, and what was spent since. */
export function cardBill(book: Book, account: Account, balance: number, bills: Bills) {
  const statementDay = Number(account.raw.credit_statement_day) || 0;
  if (!statementDay) return { last_statement_date: null, payable: 0, outstanding: balance };
  const statement = latestStatement(statementDay, book.today);
  if (balance <= 0) return { last_statement_date: statement, payable: 0, outstanding: balance };
  let spent = 0;
  for (const tx of book.txs) {
    // Money paid in settles the statement first, so only what was spent counts.
    if (tx.type === 'transfer') {
      if (tx.fromAccountId !== account.id || tx.toAccountId === account.id) continue;
      const bill = bills.get(tx.id);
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
  const outstanding = cents(Math.min(Math.max(0, spent), balance));
  return {
    last_statement_date: statement,
    payable: cents(balance - outstanding),
    outstanding,
  };
}
