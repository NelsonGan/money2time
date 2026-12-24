import type { GroupDb } from '../albumGroups';
import {
  check,
  naming,
  recordOf,
  type Change,
  type Row,
  type Table,
  type Value,
  type Input,
} from './input';

// The phone sums account_amount and reporting_amount independently, falling
// back to the face value when absent. Resolve the currencies before approval
// and bind the sources to their revisions so a concurrent change rolls back.
export function affectsAmounts({ table, op, before, after }: Change) {
  if (table !== 'transactions' || !after || (op !== 'create' && op !== 'update')) return false;
  return (
    op === 'create' ||
    [
      'type',
      'amount',
      'currency',
      'account_id',
      'from_account_id',
      'to_account_id',
      'account_amount',
      'to_amount',
      'reporting_currency',
      'reporting_amount',
      'fx_rate',
      'counts_as_expense',
      'counts_as_income',
    ].some((key) => before?.[key] !== after[key])
  );
}

/** Whether a converted figure goes the way of the amount: the phone can hold a negative one, or 0. */
const follows = (converted: Value, amount: number) =>
  Math.sign(Number(converted)) === Math.sign(amount);

export async function prepareAmounts(db: GroupDb, changes: Change[], inputs: Input[]) {
  const transactions = changes.filter(affectsAmounts);
  if (!transactions.length) return [];
  const sources = new Map<string, { table: Table; id: string; data?: Row; rev?: string }>();
  const need = (table: Table, id: Value) => {
    if (typeof id !== 'string') return;
    const proposed = changes.find((c) => c.table === table && c.id === id);
    sources.set(table + ':' + id, { table, id, data: proposed?.after ?? undefined });
  };
  need('settings', 'primary');
  for (const { after } of transactions) {
    if (!after) continue;
    if (after.ledger_id !== 'default') need('ledgers', after.ledger_id);
    for (const key of ['account_id', 'from_account_id', 'to_account_id'])
      need('accounts', after[key]);
  }
  const missing = Array.from(sources.values()).filter((s) => !s.data);
  const rows = await db.queryAll(
    missing.map(({ table, id }) => ({
      sql: 'SELECT data,rev FROM sync_rows WHERE table_name=? AND row_id=?',
      args: [table, id],
    })),
  );
  missing.forEach((source, index) => {
    const row = rows[index][0];
    check(row, 'Missing ' + source.table + ' row: ' + source.id);
    source.data = JSON.parse(String(row.data));
    source.rev = String(row.rev);
  });
  const prepare = (change: Change) => {
    const row = change.after!;
    const values = inputs[changes.indexOf(change)];
    const account = (id: Value) => sources.get('accounts:' + id)?.data?.currency;
    const reporting =
      sources.get('ledgers:' + row.ledger_id)?.data?.currency_code ??
      sources.get('settings:primary')?.data?.currency_code;
    check(typeof reporting === 'string', 'Missing ledger currency');
    const amount = Number(row.amount);
    const transfer = row.type === 'transfer';
    const currency = transfer ? undefined : account(row.account_id);
    if (change.before) adjustAmounts(change.before, row, values, currency === reporting);
    if (values.fx_rate != null) {
      check(Number(row.fx_rate) > 0, 'Expected a positive fx_rate');
      const converted = Math.round(amount * Number(row.fx_rate) * 100) / 100;
      check(
        Number.isFinite(converted) &&
          (row.reporting_amount == null || row.reporting_amount === converted),
        'Check reporting_amount against fx_rate',
      );
      row.reporting_amount = converted;
    }
    if (transfer) {
      check(account(row.from_account_id) === row.currency, 'Use the currency of from_account_id');
      const destination = account(row.to_account_id);
      if (destination !== row.currency)
        check(follows(row.to_amount, amount), 'Supply to_amount in ' + destination);
      else
        check(row.to_amount == null || row.to_amount === amount, 'Check same-currency to_amount');
      if (!row.counts_as_expense && !row.counts_as_income) return;
    }
    if (!transfer && currency) {
      if (currency === row.currency)
        check(
          row.account_amount == null || row.account_amount === amount,
          'Check same-currency account_amount',
        );
      else {
        if (currency === reporting && row.account_amount == null && row.reporting_amount != null)
          row.account_amount = row.reporting_amount;
        check(follows(row.account_amount, amount), 'Supply account_amount in ' + currency);
      }
    }
    if (row.type === 'balance_adjustment') return;
    check(
      !row.reporting_currency || row.reporting_currency === reporting,
      'Check reporting_currency against the ledger',
    );
    if (row.currency === reporting) {
      check(
        row.reporting_amount == null || row.reporting_amount === amount,
        'Check same-currency reporting_amount',
      );
      row.reporting_amount = amount;
    } else {
      if (currency === reporting && row.account_amount != null) {
        check(
          row.reporting_amount == null || row.reporting_amount === row.account_amount,
          'Check reporting_amount against account_amount',
        );
        row.reporting_amount = row.account_amount;
      }
      check(follows(row.reporting_amount, amount), 'Supply reporting_amount in ' + reporting);
    }
    row.reporting_currency = reporting;
    // Nothing to work a rate out from: the one it has stays.
    if (amount === 0) return;
    if (
      row.fx_rate == null ||
      Math.round(Number(row.fx_rate) * amount * 100) / 100 !== row.reporting_amount
    )
      row.fx_rate = Number(row.reporting_amount) / amount;
    check(Number.isFinite(row.fx_rate), 'Invalid FX rate');
  };
  for (const change of transactions) naming(recordOf(change), () => prepare(change));
  // Rows created or edited by this batch already have their own guards.
  return missing.flatMap(({ table, id, rev }) => (rev ? [{ table, id, rev }] : []));
}

// Keep the frozen conversion on an amount-only correction. A new currency
// or account needs a fresh conversion. Never reuse a different pair's rate.
function adjustAmounts(before: Row, row: Row, values: Input, sameAccountAndReporting: boolean) {
  const changed = before.currency !== row.currency || before.type !== row.type;
  const newReporting = changed || before.reporting_currency !== row.reporting_currency;
  if (newReporting && !Object.hasOwn(values, 'fx_rate')) row.fx_rate = null;
  const suppliedReport =
    Object.hasOwn(values, 'fx_rate') || Object.hasOwn(values, 'reporting_amount');
  const suppliedAccount = Object.hasOwn(values, 'account_amount');
  const amountChanged = row.amount !== before.amount;
  function update(field: string, reset: boolean, rate?: Value) {
    if (Object.hasOwn(values, field) || before[field] == null) return;
    if (reset) {
      row[field] = null;
    } else if (amountChanged) {
      check(before.amount !== 0, 'Supply ' + field);
      const conversion = rate ?? Number(before[field]) / Number(before.amount);
      row[field] = Math.round(Number(row.amount) * Number(conversion) * 100) / 100;
      check(Number.isFinite(row[field]), 'Invalid ' + field);
    }
  }
  update(
    'reporting_amount',
    newReporting ||
      Object.hasOwn(values, 'fx_rate') ||
      (sameAccountAndReporting && suppliedAccount),
    before.fx_rate,
  );
  update(
    'account_amount',
    changed || before.account_id !== row.account_id || (sameAccountAndReporting && suppliedReport),
    sameAccountAndReporting ? before.fx_rate : null,
  );
  update('to_amount', changed || before.to_account_id !== row.to_account_id);
}
