// Month-end balances for every account, summed in the database so an
// assistant gets the whole history in one call instead of paging through
// every transaction. The sums follow the app (and the Web Dashboard's
// backup/model.ts): income, expenses and adjustments use the account's own
// amount, a transfer leaves its source at face value and reaches its
// destination at to_amount, and a liability owes more as money leaves it.
import type { GroupDb } from '../albumGroups';
import { check, type Input, type Row } from './input';

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const MAX_MONTHS = 360;
const live = "json_extract(data,'$.deleted_at') IS NULL";

// One row per account and calendar month: `flow` in the asset sense
// (income and incoming transfers positive) and `adj` for adjustments, which
// carry their own sign for assets and liabilities alike.
const MOVEMENTS = `
WITH t AS (
  SELECT json_extract(data,'$.type') AS type,
    substr(json_extract(data,'$.date'),1,7) AS month,
    json_extract(data,'$.account_id') AS account,
    json_extract(data,'$.from_account_id') AS source,
    json_extract(data,'$.to_account_id') AS target,
    COALESCE(json_extract(data,'$.amount'),0) AS amount,
    COALESCE(json_extract(data,'$.account_amount'),json_extract(data,'$.amount'),0) AS own,
    COALESCE(json_extract(data,'$.to_amount'),json_extract(data,'$.amount'),0) AS received
  FROM sync_rows WHERE table_name='transactions' AND ${live}
    AND substr(json_extract(data,'$.date'),1,7)<=?
)
SELECT account,month,SUM(flow) AS flow,SUM(adj) AS adj FROM (
  SELECT account,month,CASE type WHEN 'income' THEN own ELSE -own END AS flow,0 AS adj
    FROM t WHERE type IN ('income','expense') AND account IS NOT NULL
  UNION ALL SELECT account,month,0,own FROM t WHERE type='balance_adjustment' AND account IS NOT NULL
  UNION ALL SELECT source,month,-amount,0 FROM t WHERE type='transfer' AND source IS NOT NULL
  UNION ALL SELECT target,month,received,0 FROM t WHERE type='transfer' AND target IS NOT NULL
) GROUP BY account,month`;

function nextMonth(month: string) {
  const [year, index] = month.split('-').map(Number);
  return index === 12 ? `${year + 1}-01` : `${year}-${String(index + 1).padStart(2, '0')}`;
}

const cents = (value: number) => Math.round(value * 100) / 100 || 0;

function chargesInterest(account: Row) {
  if (account.type !== 'loan') return false;
  if (Number(account.loan_interest_rate) > 0) return true;
  if (Number(account.loan_total_repayable) > Number(account.loan_original_principal)) return true;
  try {
    const changes = JSON.parse(String(account.loan_rate_changes_json ?? '[]'));
    return Array.isArray(changes) && changes.length > 0;
  } catch {
    return false;
  }
}

export async function balanceHistory(db: GroupDb, input: Input, now = new Date()) {
  const { fromMonth, toMonth = now.toISOString().slice(0, 7), ledgerId } = input;
  check(
    (fromMonth === undefined || (typeof fromMonth === 'string' && MONTH.test(fromMonth))) &&
      typeof toMonth === 'string' &&
      MONTH.test(toMonth),
    'Use YYYY-MM for fromMonth and toMonth',
  );
  check(ledgerId === undefined || typeof ledgerId === 'string', 'Invalid ledgerId');
  check(fromMonth === undefined || fromMonth <= toMonth, 'fromMonth must be on or before toMonth');
  const [accountRows, movementRows] = await db.queryAll([
    { sql: `SELECT data FROM sync_rows WHERE table_name='accounts' AND ${live}`, args: [] },
    { sql: MOVEMENTS, args: [toMonth] },
  ]);
  const accounts = accountRows
    .map((row) => JSON.parse(String(row.data)) as Row)
    .filter((account) => ledgerId === undefined || (account.ledger_id ?? 'default') === ledgerId)
    .sort(
      (a, b) =>
        String(a.ledger_id).localeCompare(String(b.ledger_id)) ||
        Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0) ||
        String(a.name).localeCompare(String(b.name)),
    );
  const known = new Set(accounts.map((account) => String(account.id)));
  // Movements per account, keyed by month, for accounts that still exist.
  const moves = new Map<string, Map<string, { flow: number; adj: number }>>();
  let first: string | undefined;
  for (const row of movementRows) {
    const id = String(row.account);
    const month = String(row.month);
    if (!known.has(id) || !MONTH.test(month)) continue;
    if (!first || month < first) first = month;
    let byMonth = moves.get(id);
    if (!byMonth) moves.set(id, (byMonth = new Map()));
    byMonth.set(month, { flow: Number(row.flow) || 0, adj: Number(row.adj) || 0 });
  }
  const start = (fromMonth as string | undefined) ?? (first && first < toMonth ? first : toMonth);
  const months: string[] = [];
  for (let month = start; month <= toMonth; month = nextMonth(month)) months.push(month);
  check(
    months.length <= MAX_MONTHS,
    `Ask for up to ${MAX_MONTHS} months at a time. Use fromMonth and toMonth.`,
  );

  const totals = new Map<string, { currency: string; assets: number[]; liabilities: number[] }>();
  const result = accounts.map((account) => {
    const id = String(account.id);
    const liability = account.type === 'credit' || account.type === 'loan';
    const opening = Number(account.starting_balance) || 0;
    // Everything before the first month shown carries into it.
    let flow = 0;
    let adj = 0;
    const byMonth = [...(moves.get(id) ?? new Map()).entries()].sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0,
    );
    let index = 0;
    const balances = months.map((month) => {
      while (index < byMonth.length && byMonth[index][0] <= month) {
        flow += byMonth[index][1].flow;
        adj += byMonth[index][1].adj;
        index += 1;
      }
      return cents(opening + (liability ? -flow : flow) + adj);
    });
    const currency = String(account.currency);
    const counted = account.include_in_totals !== 0;
    if (counted) {
      let total = totals.get(currency);
      if (!total) {
        total = {
          currency,
          assets: months.map(() => 0),
          liabilities: months.map(() => 0),
        };
        totals.set(currency, total);
      }
      const into = liability ? total.liabilities : total.assets;
      balances.forEach((balance, i) => (into[i] = cents(into[i] + balance)));
    }
    return {
      id,
      name: account.name,
      type: account.type,
      currency,
      ledger_id: account.ledger_id ?? 'default',
      liability,
      include_in_totals: counted ? 1 : 0,
      archived:
        account.archived_at != null ||
        account.loan_archived_at != null ||
        account.goal_archived_at != null,
      ...(chargesInterest(account) ? { excludes_interest: true } : {}),
      balances,
    };
  });
  return {
    months,
    accounts: result,
    totals: [...totals.values()],
    notes:
      'balances[i] is the balance at the end of months[i] in the account currency, as the app shows it: a credit card or loan lists what is owed as a positive amount. totals add up the accounts with include_in_totals=1 by currency, without conversion. Accounts marked excludes_interest charge loan interest that is not included between payments.',
  };
}
