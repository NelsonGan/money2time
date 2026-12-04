#!/usr/bin/env node
/**
 * Fills a freshly onboarded app's database with a long history for the
 * measurement scripts in this folder: `--count` transactions (default 20,000)
 * spread over `--years` years (default 6) up to today, across the accounts
 * and categories onboarding created, plus a monthly wage so every amount also
 * shows in hours. Deterministic: the same arguments give the same rows.
 *
 * Stop the app first, then point it at the app's `money2time.db`:
 *
 *   node scripts/perf/seed-transactions.mjs --db <container>/Documents/SQLite/money2time.db
 *
 * Roughly 86% expenses, 9% income, 5% transfers; a third carry a note drawn
 * from a small pool (so note suggestions have repeats to group).
 */
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';

import { option } from './lib.mjs';

const db = option('db');
const count = Number(option('count', '20000'));
const years = Number(option('years', '6'));
if (!db) {
  console.error('usage: seed-transactions.mjs --db <money2time.db> [--count N] [--years N]');
  process.exit(1);
}

const sql = (query) =>
  execFileSync('sqlite3', ['-separator', '\t', db, query], { encoding: 'utf8' });
const rows = (query) =>
  sql(query)
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split('\t'));

let seed = 42;
const random = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = (list) => list[Math.floor(random() * list.length)];

const ledgerId =
  rows('SELECT id FROM ledgers WHERE deleted_at IS NULL LIMIT 1')[0]?.[0] ?? 'default';
const accounts = rows(
  `SELECT id, currency FROM accounts WHERE deleted_at IS NULL AND ledger_id = '${ledgerId}'`,
);
const expenseCategories = rows(
  "SELECT id FROM categories WHERE type = 'expense' AND deleted_at IS NULL",
).map(([id]) => id);
const incomeCategories = rows(
  "SELECT id FROM categories WHERE type = 'income' AND deleted_at IS NULL",
).map(([id]) => id);
const currency = rows('SELECT currency_code FROM settings LIMIT 1')[0]?.[0] ?? 'MYR';
if (accounts.length < 2 || expenseCategories.length === 0 || incomeCategories.length === 0) {
  console.error('Onboard the app first: it needs accounts and categories to seed against.');
  process.exit(1);
}

const NOTES = [
  'Coffee',
  'Lunch',
  'Dinner',
  'Groceries',
  'Grab ride',
  'Parking',
  'Petrol',
  'Netflix',
  'Phone bill',
  'Electricity',
  'Water bill',
  'Movie',
  'Books',
  'Gym',
  'Pharmacy',
  'Snacks',
  'Breakfast',
  'Taxi',
  'Bubble tea',
  'Haircut',
];
const quote = (value) => (value === null ? 'NULL' : `'${String(value).replace(/'/g, "''")}'`);
const now = Date.now();
const span = years * 365 * 24 * 3600 * 1000;
const statements = ['BEGIN;'];
for (let index = 0; index < count; index += 1) {
  const roll = random();
  const type = roll < 0.86 ? 'expense' : roll < 0.95 ? 'income' : 'transfer';
  const at = new Date(now - Math.floor(random() * span));
  const date = at.toISOString();
  const amount =
    type === 'income'
      ? Math.round(500 + random() * 6000)
      : Math.round((2 + random() ** 3 * 600) * 100) / 100;
  const account = pick(accounts);
  let toAccount = pick(accounts);
  while (toAccount[0] === account[0]) toAccount = pick(accounts);
  const note = random() < 0.33 ? pick(NOTES) : null;
  const created = new Date(at.getTime() + Math.floor(random() * 60000)).toISOString();
  const columns = {
    id: randomUUID(),
    ledger_id: ledgerId,
    type,
    amount,
    currency,
    reporting_currency: type === 'transfer' ? null : currency,
    reporting_amount: type === 'transfer' ? null : amount,
    fx_rate: type === 'transfer' ? null : 1,
    date,
    account_id: type === 'transfer' ? null : account[0],
    from_account_id: type === 'transfer' ? account[0] : null,
    to_account_id: type === 'transfer' ? toAccount[0] : null,
    category_id:
      type === 'expense'
        ? pick(expenseCategories)
        : type === 'income'
          ? pick(incomeCategories)
          : null,
    note,
    created_at: created,
    updated_at: created,
  };
  statements.push(
    `INSERT INTO transactions (${Object.keys(columns).join(',')}) VALUES (${Object.values(columns)
      .map((value) => (typeof value === 'number' ? value : quote(value)))
      .join(',')});`,
  );
}
const start = new Date(now - span);
const month = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`;
const stamp = new Date(now).toISOString();
statements.push(
  `INSERT INTO monthly_wage_settings (id, month, wage_type, wage_amount, hours_worked_per_week, workdays_per_week, commute_minutes_per_workday, base_hourly_rate, true_hourly_rate, created_at, updated_at) VALUES (${quote(randomUUID())}, '${month}', 'monthly', 6000, 40, 5, 0, 34.62, 34.62, '${stamp}', '${stamp}');`,
);
statements.push('COMMIT;', 'PRAGMA wal_checkpoint(TRUNCATE);');
execFileSync('sqlite3', [db], { input: statements.join('\n') });
console.log(`seeded ${count} transactions over ${years} years into ledger ${ledgerId}`);
