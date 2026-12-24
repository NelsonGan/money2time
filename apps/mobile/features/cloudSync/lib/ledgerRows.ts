// Which synced rows belong to a ledger, for shared ledgers: their rows sync
// with the ledger's own cloud database instead of the user's. Pure, shared by
// the engine and the tests.
//
// Root tables carry `ledger_id`. Child tables carry no ledger of their own and
// follow their parent row (as lib/repositories/ledgersRepository.ts deletes
// them), and the `ledgers` row is the ledger itself. Every other synced table
// (settings, wage months, exchange rates) is the user's own. Tax Relief's
// profiles and claims are a ledger's like its entries: in a shared ledger,
// everyone in it sees and edits the same returns (a return kept to oneself
// belongs in one's own ledger).

import { GROUP_SYNC_TABLES, type SyncTable } from './syncTables';

export const PERSONAL_CHANNEL = 'personal';

/**
 * The route of a joined ledger whose sharing ended while it was open (it is
 * deleted once the user is back on the main screens): no channel at all, so
 * an edit made meanwhile reaches neither the share nor the user's own copy.
 */
export const NO_CHANNEL = 'none';

/**
 * Synced tables whose `ledger_id` routes them: `LEDGER_TABLES` minus the
 * unsynced captures, and the tables of a shared album's group.
 */
export const LEDGER_ROOT_SYNC_TABLES: ReadonlySet<SyncTable> = new Set<SyncTable>([
  'account_groups',
  'accounts',
  'categories',
  'recurring_rules',
  'transactions',
  'albums',
  'items',
  'budget_templates',
  'monthly_budgets',
  'ledger_profiles',
  'tax_profiles',
  'investment_holdings',
  // A shared album's group: `ledger_id` holds the group's id (the album's
  // id), so its rows route to the group's own database. No ledger has that id.
  ...GROUP_SYNC_TABLES,
]);

/** Child table → [its parent-id column, the parent table]. */
export const LEDGER_CHILD_SYNC_TABLES: Readonly<Partial<Record<SyncTable, [string, SyncTable]>>> = {
  transaction_splits: ['transaction_id', 'transactions'],
  receipt_splits: ['transaction_id', 'transactions'],
  album_transactions: ['album_id', 'albums'],
  budget_template_categories: ['template_id', 'budget_templates'],
  monthly_budget_categories: ['budget_id', 'monthly_budgets'],
  receipt_split_items: ['receipt_split_id', 'receipt_splits'],
  receipt_split_item_shares: ['receipt_split_id', 'receipt_splits'],
  tax_claims: ['profile_id', 'tax_profiles'],
  investment_entries: ['holding_id', 'investment_holdings'],
};

/**
 * Ledger tables that once synced on the personal channel whatever their
 * ledger (Tax Relief's, until profiles could be kept in a shared ledger). A
 * phone updated from then sends their shared ledgers' rows to those ledgers
 * once (`catchUpLedgerRoutes` in services/syncEngine.ts).
 */
export const LEDGER_TABLES_ONCE_PERSONAL: readonly SyncTable[] = ['tax_profiles', 'tax_claims'];

/** Whether rows of `table` can belong to a ledger (and so to a shared one). */
export function isLedgerScoped(table: string): boolean {
  return (
    table === 'ledgers' ||
    LEDGER_ROOT_SYNC_TABLES.has(table as SyncTable) ||
    table in LEDGER_CHILD_SYNC_TABLES
  );
}

const SAFE_ID = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * SQL condition, on `table`'s rows, for "belongs to one of `ledgerIds`".
 * Ledger ids are inlined (subqueries nest, so bound parameters would need
 * counting); anything but a plain id is refused.
 */
export function inLedgersSql(table: string, ledgerIds: readonly string[]): string {
  const ids = ledgerIds.filter((id) => SAFE_ID.test(id));
  if (!ids.length) return '0';
  const list = ids.map((id) => `'${id}'`).join(', ');
  if (table === 'ledgers') return `id IN (${list})`;
  if (LEDGER_ROOT_SYNC_TABLES.has(table as SyncTable)) return `ledger_id IN (${list})`;
  const child = LEDGER_CHILD_SYNC_TABLES[table as SyncTable];
  if (child) {
    const [column, parent] = child;
    return `${column} IN (SELECT id FROM "${parent}" WHERE ${inLedgersSql(parent, ids)})`;
  }
  return '0';
}
