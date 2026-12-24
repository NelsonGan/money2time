import assert from 'node:assert/strict';
import { test } from 'node:test';
import { schema } from '../src/mcp/schema.generated.ts';
import { sampleData } from '../scripts/review-account/sample-data.ts';

// The reviewers' sample account (scripts/review-account) must stay valid as
// the phone's schema changes: known tables and fields only, required values
// set, references that resolve, and dates that end today.
test('the reviewers’ sample data fits the synced schema and ends today', () => {
  const today = new Date('2027-03-09T08:00:00Z');
  const data = sampleData(today);
  for (const [table, rows] of Object.entries(data)) {
    const fields = (schema as Record<string, { fields: Record<string, readonly [string, boolean, unknown?]> }>)[table]?.fields;
    assert.ok(fields, `unknown table ${table}`);
    for (const row of rows) {
      for (const key of Object.keys(row)) assert.ok(Object.hasOwn(fields, key), `${table}.${key}`);
      for (const [key, [type, required]] of Object.entries(fields)) {
        if (required) assert.notEqual(row[key], null, `${table}.${key} on ${row.id}`);
        if (row[key] != null && type !== 'text') assert.equal(typeof row[key], 'number', `${table}.${key}`);
      }
    }
  }
  const ids = (table: string) => new Set(data[table].map((row) => row.id));
  const accounts = ids('accounts');
  const categories = ids('categories');
  for (const tx of data.transactions) {
    for (const key of ['account_id', 'from_account_id', 'to_account_id'])
      if (tx[key] != null) assert.ok(accounts.has(tx[key]), `${tx.id}.${key}`);
    if (tx.category_id != null) assert.ok(categories.has(tx.category_id), `${tx.id}.category_id`);
  }
  const transactions = ids('transactions');
  for (const split of data.transaction_splits) assert.ok(transactions.has(split.transaction_id));
  const latest = data.transactions.map((tx) => String(tx.date)).sort().at(-1)!;
  assert.equal(latest.slice(0, 10), '2027-03-09');
  assert.deepEqual(data.monthly_budgets.map((b) => b.month).sort(), ['2027-02', '2027-03']);
  assert.equal(JSON.stringify(sampleData(today)), JSON.stringify(data));
});
