// Only user rows cross the MCP boundary. Sync metadata, device preferences,
// other people's databases, media storage and credentials stay private.
import type { GroupDb } from '../albumGroups';
import { schema } from './schema.generated';

export type Input = Record<string, unknown>;
type Value = string | number | null;
type Row = Record<string, Value>;
type Table = keyof typeof schema;
type Statement = Parameters<GroupDb['transaction']>[0][number];
type Fields = Record<string, readonly [string, boolean, Value?]>;
export class InputError extends Error {}

export function check(valid: unknown, message = 'Invalid arguments'): asserts valid {
  if (!valid) throw new InputError(message);
}

export function object(value: unknown): value is Input {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
export function tableOf(value: unknown): Table {
  check(typeof value === 'string' && Object.hasOwn(schema, value), 'Unknown personal table');
  return value as Table;
}
const fieldsOf = (table: Table): Fields => schema[table].fields;
function visible(table: Table, data: Row): Row {
  return Object.fromEntries(
    Object.entries(data).filter(([k]) => Object.hasOwn(fieldsOf(table), k)),
  );
}

export async function readRows(db: GroupDb, input: Input) {
  const table = tableOf(input.table);
  const { limit = 50, after = '', where = {}, fromDate, toDate, includeDeleted = false } = input;
  check(typeof limit === 'number' && Number.isInteger(limit) && limit >= 1 && limit <= 100);
  check(typeof after === 'string' && object(where) && typeof includeDeleted === 'boolean');
  check(Object.keys(where).length <= 32, 'Supply up to 32 filters');
  let sql = 'SELECT row_id,data,rev FROM sync_rows WHERE table_name=? AND row_id>?';
  const args: Value[] = [table, after];
  if (!includeDeleted) sql += " AND json_extract(data,'$.deleted_at') IS NULL";
  for (const [column, value] of Object.entries(where)) {
    check(
      Object.hasOwn(fieldsOf(table), column) &&
        (value === null || typeof value === 'string' || typeof value === 'number'),
      'Invalid filter',
    );
    sql += ' AND json_extract(data,?) IS ?';
    args.push('$.' + column, value);
  }
  for (const [op, date] of [
    ['>=', fromDate],
    ['<=', toDate],
  ]) {
    if (date === undefined) continue;
    check(
      table === 'transactions' && typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date),
      'Date filters require transactions and YYYY-MM-DD',
    );
    sql += " AND substr(json_extract(data,'$.date'),1,10) " + op + ' ?';
    args.push(date);
  }
  const [page] = await db.queryAll([
    { sql: sql + ' ORDER BY row_id LIMIT ?', args: [...args, limit + 1] },
  ]);
  const rows = page
    .slice(0, limit)
    .map((row) => ({ rev: row.rev, data: visible(table, JSON.parse(String(row.data))) }));
  return { rows, next: page.length > limit ? page[limit - 1].row_id : null };
}

const reserved = new Set([
  'id',
  'created_at',
  'updated_at',
  'deleted_at',
  'created_by',
  'member_id',
  'album_group_id',
  'album_member_id',
  'settlement_id',
]);
const operations = ['create', 'update', 'delete', 'restore'];
// Keep the values advertised to clients and accepted on writes together.
const choices: Record<string, readonly Value[]> = {
  'accounts.type': ['debit', 'credit', 'goal', 'loan'],
  'categories.type': ['expense', 'income'],
  'transactions.type': ['income', 'expense', 'transfer', 'balance_adjustment'],
  'recurring_rules.type': ['income', 'expense', 'transfer'],
  recurrence_pattern: ['none', 'daily', 'weekly', 'monthly', 'yearly'],
  sentiment: ['happy', 'neutral', 'sad'],
  loan_interest_model: ['flat', 'reducing'],
  period: ['week', 'month', 'year'],
  wage_type: ['hourly', 'monthly', 'yearly'],
  display_mode: ['money', 'time'],
  theme_mode: ['system', 'light', 'dark'],
  icon_style: ['clay', 'flat'],
  week_starts_on: [0, 1, 2, 3, 4, 5, 6],
  'exchange_rates.source': ['manual'],
};
function options(table: Table, field: string) {
  return choices[table + '.' + field] ?? choices[field];
}
export function describe(table: Table) {
  const fields = fieldsOf(table);
  return {
    operations:
      table === 'settings'
        ? ['update']
        : operations.filter((op) => op !== 'restore' || fields.deleted_at),
    fields: Object.fromEntries(
      Object.entries(fields).map(([name, [type, required, fallback]]) => [
        name,
        {
          type,
          required,
          default: table === 'exchange_rates' && name === 'source' ? 'manual' : fallback,
          managed: reserved.has(name),
          choices: options(table, name),
          references: references[name],
        },
      ]),
    ),
    unique: schema[table].unique,
  };
}

export interface Change {
  table: Table;
  id: string;
  op: string;
  rev: string | null;
  before: Row | null;
  after: Row | null;
}

function validImage(value: unknown) {
  return (
    typeof value === 'string' &&
    /^(?:avatars|receipts|album-covers|payment-qr|goal-covers)\/[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(
      value,
    )
  );
}

function validateValue(table: Table, field: string, value: unknown, columns: Fields) {
  check(
    Object.hasOwn(columns, field) && !reserved.has(field),
    'Unknown or managed field: ' + field,
  );
  const [type, required] = columns[field];
  if (value === null && !required) return;
  const allowed = options(table, field);
  if (allowed)
    check(allowed.includes(value as Value), 'Invalid ' + field + '. Choose ' + allowed.join(', '));
  if (type === 'text') {
    check(
      typeof value === 'string' && value.length <= 16384 && !value.includes('\0'),
      'Expected text for ' + field,
    );
    if (field.endsWith('_uri')) check(validImage(value), 'Use an existing Money2Time image path');
    if (field === 'name') check(value.trim(), 'Missing name');
    if (field.endsWith('_json') || field === 'extra_receipt_uris') {
      try {
        const parsed = JSON.parse(value);
        check(parsed && typeof parsed === 'object');
        if (field === 'extra_receipt_uris')
          check(Array.isArray(parsed) && parsed.every(validImage));
      } catch {
        throw new InputError('Invalid JSON for ' + field);
      }
    }
    if (field === 'currency' || field.endsWith('_currency') || field === 'currency_code')
      check(/^[A-Z]{3}$/.test(value), 'Use a three-letter currency');
    if (field === 'date' || field.endsWith('_date')) {
      const day = value.slice(0, 10);
      check(
        /^\d{4}-\d\d-\d\d(?:T\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?)?$/.test(value) &&
          Number.isFinite(Date.parse(value)) &&
          new Date(day).toISOString().startsWith(day),
        'Use a valid local date',
      );
    }
  } else
    check(
      typeof value === 'number' &&
        Number.isFinite(value) &&
        (type !== 'integer' || Number.isSafeInteger(value)),
      'Expected ' + type + ' for ' + field,
    );
}

function validateRow(table: Table, row: Row) {
  if (table === 'settings') {
    if (row.first_day_of_month != null)
      check(
        Number(row.first_day_of_month) >= 1 && Number(row.first_day_of_month) <= 31,
        'Invalid first day',
      );
    if (row.working_hours_per_day != null)
      check(
        Number(row.working_hours_per_day) > 0 && Number(row.working_hours_per_day) <= 24,
        'Invalid working hours',
      );
  }
  if (table === 'categories')
    check(row.parent_id !== row.id, 'A category cannot be its own parent');
  if (table === 'monthly_wage_settings')
    check(/^\d{4}-(0[1-9]|1[0-2])$/.test(String(row.month)), 'Use YYYY-MM');
  if (table === 'exchange_rates')
    check(row.source === 'manual' && Number(row.rate) > 0, 'Only positive manual rates sync');
  if (table === 'transactions' || table === 'recurring_rules') {
    check(
      Number(row.amount) > 0 || (row.type === 'balance_adjustment' && table === 'transactions'),
      'Invalid amount',
    );
    if (row.type === 'transfer')
      check(
        row.from_account_id && row.to_account_id && row.from_account_id !== row.to_account_id,
        'Select two different accounts',
      );
    else check(row.account_id, 'Select an account');
    check(Number(row.recurrence_interval) > 0, 'Invalid recurrence');
  }
}

export async function plan(db: GroupDb, input: unknown): Promise<Change[]> {
  check(
    Array.isArray(input) && input.length > 0 && input.length <= 20,
    'Propose between 1 and 20 changes',
  );
  const seen = new Set<string>();
  const items = input.map((item) => {
    check(
      object(item) &&
        Object.keys(item).every((k) => ['id', 'table', 'op', 'rev', 'values'].includes(k)),
      'Unknown change property',
    );
    const table = tableOf(item.table);
    const { op, values = {}, rev = null } = item;
    check(
      typeof op === 'string' && describe(table).operations.includes(op) && object(values),
      'Unsupported operation',
    );
    const id = item.id ?? (op === 'create' ? crypto.randomUUID() : null);
    check(
      typeof id === 'string' && id.length > 0 && id.length <= 256 && !id.includes('\0'),
      'Missing id',
    );
    if (op === 'create') check(/^[a-zA-Z0-9_-]{1,64}$/.test(id) && rev === null, 'Invalid new id');
    else check(typeof rev === 'string' && rev, 'Read the row and supply its current rev');
    check(!seen.has(table + ':' + id), 'Duplicate target');
    seen.add(table + ':' + id);
    check(!(table === 'ledgers' && id === 'default' && op === 'delete'), 'Keep the default ledger');
    if (op === 'delete' || op === 'restore')
      check(!Object.keys(values).length, 'Unexpected values');
    if (op === 'update') check(Object.keys(values).length, 'Supply changed fields');
    return { op, table, id, values, rev };
  });
  const current = await db.queryAll(
    items.map(({ table, id }) => ({
      sql: 'SELECT data,rev FROM sync_rows WHERE table_name=? AND row_id=?',
      args: [table, id],
    })),
  );
  return items.map(({ op, table, id, values, rev }, index) => {
    const existing = current[index][0];
    check((existing?.rev ?? null) === rev, 'Stale revision. Read again.');
    const before: Row | null = existing ? JSON.parse(String(existing.data)) : null;
    check(!before || before.id === id, 'Invalid stored row');
    check((before?.deleted_at != null) === (op === 'restore'), 'Check whether the row was deleted');
    const columns = fieldsOf(table);
    let after: Row | null = { ...before, id };
    if (!before) {
      for (const [field, [, required, fallback]] of Object.entries(columns)) {
        if (fallback !== undefined) after[field] = fallback;
        else if (required && !reserved.has(field))
          check(Object.hasOwn(values, field), 'Missing ' + field);
      }
      if (table === 'exchange_rates') after.source = 'manual';
    }
    for (const [field, value] of Object.entries(values)) {
      validateValue(table, field, value, columns);
      check(
        !before || field !== 'ledger_id' || value === before.ledger_id,
        'Cannot move a row between ledgers',
      );
      after[field] = value as Value;
    }
    if (op === 'delete') {
      if (columns.deleted_at) after.deleted_at = 'on approval';
      else after = null;
    } else {
      if (op === 'restore') after.deleted_at = null;
      if (
        table === 'transactions' &&
        before &&
        values.amount !== undefined &&
        values.amount !== before.amount
      ) {
        for (const field of ['account_amount', 'reporting_amount', 'to_amount']) {
          if (before[field] != null && !Object.hasOwn(values, field)) {
            check(before.amount !== 0, 'Supply ' + field);
            const converted =
              (Number(before[field]) * Number(after.amount)) / Number(before.amount);
            check(Number.isFinite(converted), 'Invalid ' + field);
            after[field] = converted;
          }
        }
      }
      validateRow(table, after);
    }
    return { table, id, op, rev, before, after };
  });
}

export function preview(changes: Change[]) {
  return changes.map(({ table, id, op, before, after }) => ({
    table,
    id,
    op,
    before: before && visible(table, before),
    after: after && visible(table, after),
  }));
}

// Run consistency checks inside the same Turso write transaction, after
// all rows, so a batch can create related rows or remove dependencies.
const references: Record<string, Table> = {
  ledger_id: 'ledgers',
  account_id: 'accounts',
  from_account_id: 'accounts',
  to_account_id: 'accounts',
  reimbursement_account_id: 'accounts',
  default_payback_account_id: 'accounts',
  recurrence_parent_id: 'transactions',
  reimbursement_transaction_id: 'transactions',
  reimbursement_of_id: 'transactions',
  instalment_rule_id: 'recurring_rules',
  paid_transaction_id: 'transactions',
  part_of_split_id: 'transaction_splits',
  payback_account_id: 'accounts',
  category_id: 'categories',
  parent_id: 'categories',
  fee_category_id: 'categories',
  loan_payment_category_id: 'categories',
  transaction_id: 'transactions',
  fee_of_id: 'transactions',
  album_id: 'albums',
  template_id: 'budget_templates',
  budget_id: 'monthly_budgets',
  receipt_split_id: 'receipt_splits',
  item_id: 'receipt_split_items',
  profile_id: 'tax_profiles',
};
const live = "json_extract(data,'$.deleted_at') IS NULL";

function constraints({ table, id, after, op, before }: Change): Statement[] {
  const checks: Statement[] = [];
  if (!after || op === 'delete') {
    for (const [column, target] of Object.entries(references)) {
      if (target !== table) continue;
      const sources = Object.keys(schema).filter((t) =>
        Object.hasOwn(fieldsOf(tableOf(t)), column),
      );
      if (!sources.length) continue;
      checks.push({
        sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name IN (${sources.map(() => '?').join(',')}) AND json_extract(data,?)=? AND ${live})`,
        args: [...sources, '$.' + column, id],
      });
    }
    return checks;
  }
  for (const [column, target] of Object.entries(references)) {
    const value = after[column];
    if (value == null || !Object.hasOwn(fieldsOf(table), column)) continue;
    if (before && before[column] === value && op === 'update' && column !== 'ledger_id') continue;
    const sameLedger = after.ledger_id && fieldsOf(target).ledger_id;
    checks.push({
      sql: `EXISTS (SELECT 1 FROM sync_rows WHERE table_name=? AND row_id=? AND ${live}${sameLedger ? " AND json_extract(data,'$.ledger_id')=?" : ''})`,
      args: [target, value, ...(sameLedger ? [after.ledger_id] : [])],
    });
  }
  for (const index of schema[table].unique) {
    if (index.columns.some((c) => after[c] == null)) continue;
    checks.push({
      sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name=? AND row_id<>? AND ${index.live ? live : '1'} AND ${index.columns.map(() => 'json_extract(data,?)=?').join(' AND ')})`,
      args: [table, id, ...index.columns.flatMap((c) => ['$.' + c, after[c]])],
    });
  }
  return checks;
}

// Same rollback signal as albumGroups.writeGroup and hranaDb.transaction.
function guard({ sql, args }: Statement): Statement {
  return { sql: `SELECT CASE WHEN ${sql} THEN 1 ELSE abs(-9223372036854775807 - 1) END`, args };
}

export async function apply(db: GroupDb, changes: Change[]) {
  const now = Date.now(),
    stamp = new Date(now).toISOString();
  const statements: Statement[] = [];
  for (const { table, id, rev, after, op } of changes) {
    statements.push(
      guard({
        sql: '(SELECT rev FROM sync_rows WHERE table_name=? AND row_id=?) IS ?',
        args: [table, id, rev],
      }),
    );
    if (after) {
      const row: Row = { ...after, updated_at: stamp };
      if (op === 'create' && fieldsOf(table).created_at) row.created_at = stamp;
      if (op === 'delete') row.deleted_at = stamp;
      const values = [
        JSON.stringify(row),
        now.toString(36) + '.' + crypto.randomUUID() + '.mcp',
        'mcp',
        now,
        table,
        id,
      ];
      statements.push({
        sql:
          op === 'create'
            ? 'INSERT INTO sync_rows(data,rev,origin,updated_at,table_name,row_id) VALUES (?,?,?,?,?,?)'
            : 'UPDATE sync_rows SET data=?,rev=?,origin=?,updated_at=? WHERE table_name=? AND row_id=?',
        args: values,
      });
    } else
      statements.push({
        sql: 'DELETE FROM sync_rows WHERE table_name=? AND row_id=?',
        args: [table, id],
      });
  }
  return db.transaction([...statements, ...changes.flatMap(constraints).map(guard)]);
}
