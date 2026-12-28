// What Cloud Sync copies. Pure data, shared by the engine and the tests.
//
// The synced tables are exactly the tables a backup holds (services/
// dataManagementService.ts `buildBackupData`): the user's data, and nothing a
// phone only keeps for itself. Payment-alert captures and learned merchant
// categories stay on the phone that saw the notifications.

import { DEFAULT_LEDGER_ID } from '~/lib/db/ledgerScope';

import type { Row } from './rowCodec';

export const SYNC_TABLES = [
  'settings',
  'ledgers',
  'account_groups',
  'accounts',
  'categories',
  'monthly_wage_settings',
  'exchange_rates',
  'recurring_rules',
  'transactions',
  'transaction_splits',
  'albums',
  'album_transactions',
  'items',
  'budget_templates',
  'budget_template_categories',
  'monthly_budgets',
  'monthly_budget_categories',
  'receipt_splits',
  'receipt_split_items',
  'receipt_split_item_shares',
  'ledger_profiles',
  'tax_profiles',
  'tax_claims',
  'investment_holdings',
  'investment_entries',
  'album_members',
  'album_expenses',
  'album_settlements',
  'album_groups',
  'album_activity',
  'album_categories',
] as const;

export type SyncTable = (typeof SYNC_TABLES)[number];

/**
 * A shared album's group (migrations 090, 091, 093 and 097): its members,
 * bills, settlements, settings, activity log and categories. They sync both ways with the
 * group's own cloud database (every phone in the album writes it, and the
 * Worker for joins, leaves and the website), but are not the user's data:
 * a backup leaves them out, and what the user keeps of a group is their own
 * side of its bills, in their own ledger.
 */
export const GROUP_SYNC_TABLES: readonly SyncTable[] = [
  'album_members',
  'album_expenses',
  'album_settlements',
  'album_groups',
  'album_activity',
  'album_categories',
];

const GROUP_TABLES: ReadonlySet<string> = new Set(GROUP_SYNC_TABLES);

/** Whether `table` is one of a shared album's group tables. */
export function isGroupTable(table: string): boolean {
  return GROUP_TABLES.has(table);
}

export function isSyncTable(name: string): name is SyncTable {
  return (SYNC_TABLES as readonly string[]).includes(name);
}

/**
 * Settings that belong to one phone, never copied either way:
 * - app_user_id: the install's RevenueCat identity.
 * - app lock, app icon, notification and payment-alert setup, backup target:
 *   tied to this device's hardware, OS permissions or files.
 * - widgets: each phone has its own on its home screen.
 * - onboarding, first open, FX fetch status, timestamps: this install's history.
 * - active_ledger_id: the ledger open on this phone (each phone opens its own).
 */
export const DEVICE_LOCAL_SETTINGS_COLUMNS: ReadonlySet<string> = new Set([
  'app_user_id',
  'app_icon',
  'biometric_lock_enabled',
  'biometric_lock_delay_seconds',
  // Location needs this phone's own permission, so each phone opts in.
  'transaction_locations_enabled',
  'transaction_location_auto_tag',
  'notification_prefs_json',
  'auto_log_prefs_json',
  'widget_prefs_json',
  'auto_backup_enabled',
  'auto_backup_target',
  'last_auto_backup_at',
  'last_auto_backup_error',
  'last_rate_fetch_at',
  'last_rate_fetch_error',
  'onboarding_completed',
  'active_ledger_id',
  'first_app_open',
  'created_at',
]);

/**
 * Whether a column stays on the phone. In a shared ledger (`shared`) the
 * ledger's own preferences do too: payment-alert accounts, quick-entry picks,
 * the payback account and Insights choices name one person's accounts and
 * habits, so each member keeps theirs.
 */
export function isDeviceLocalColumn(table: string, column: string, shared = false): boolean {
  if (table === 'settings') return DEVICE_LOCAL_SETTINGS_COLUMNS.has(column);
  return shared && table === 'ledgers' && column === 'prefs_json';
}

/**
 * Tables where only some rows sync; the others stay on the phone. Exchange
 * rates downloaded from the feed (`source` `api`) are refreshed by each phone
 * from the same daily feed, so sending them only rewrote about 160 rows a day
 * per account in the cloud copy, for every phone to download. Rates the user
 * typed (`manual`) sync. A phone never overwrites or deletes its own
 * downloaded rates for a pulled row, except to make way for a typed one.
 */
const SYNCED_ROWS: Readonly<
  Partial<
    Record<
      SyncTable,
      { sql: (col: (name: string) => string) => string; test: (row: Row) => boolean }
    >
  >
> = {
  exchange_rates: {
    sql: (col) => `${col('source')} IS 'manual'`,
    test: (row) => row.source === 'manual',
  },
};

/**
 * SQL that is true for the rows of `table` that sync (`alias`: a trigger's
 * `NEW` or `OLD`). `1` for a table whose rows all sync.
 */
export function syncedRowSql(table: string, alias?: string): string {
  const rule = SYNCED_ROWS[table as SyncTable];
  if (!rule) return '1';
  return `(${rule.sql((name) => (alias ? `${alias}."${name}"` : `"${name}"`))})`;
}

/** Whether a row of `table` syncs, or stays on the phone (`SYNCED_ROWS`). */
export function isSyncedRow(table: string, row: Row): boolean {
  return SYNCED_ROWS[table as SyncTable]?.test(row) ?? true;
}

/**
 * The managed folders under `user-assets/` (keep in step with
 * `services/userAssets.ts` and the cloud-sync Worker's `KNOWN_MEDIA_FOLDERS`).
 * Bundled bank/subscription logos (`malaysia/maybank`, `global/netflix`) and
 * card designs (`mascot/chick`) also contain a slash, so Cloud Sync must check
 * this set instead of `rel.includes('/')` or every phone asks R2 for them and
 * gets 404.
 */
export const USER_ASSET_KINDS: ReadonlySet<string> = new Set([
  'account-logos',
  'album-covers',
  'avatars',
  'card-designs',
  'goal-covers',
  'category-icons',
  'item-icons',
  'payment-qr',
  'receipts',
  'subscription-logos',
]);

/** Whether a normalized asset relative path belongs to one of the managed user-asset folders. */
export function isUserAssetRelativePath(rel: string): boolean {
  const slash = rel.indexOf('/');
  if (slash <= 0 || slash === rel.length - 1) return false;
  if (rel.includes('/', slash + 1)) return false;
  return USER_ASSET_KINDS.has(rel.slice(0, slash));
}

/**
 * Columns holding a user image (`receipts/x.jpg`, `custom:account-logos/x.png`),
 * or a JSON array of them (the `extra_receipt_uris` lists).
 * Keep in step with `collectReferencedAssetPaths` in services/userAssetGc.ts.
 */
export const ASSET_COLUMNS: Readonly<Partial<Record<SyncTable, readonly string[]>>> = {
  // An entry's first receipt, and a JSON array of the rest (migration 109).
  transactions: ['receipt_uri', 'extra_receipt_uris'],
  // A tax claim's first receipt (migration 104) and a JSON array of the rest (109).
  tax_claims: ['receipt_uri', 'extra_receipt_uris'],
  receipt_splits: ['receipt_image_uri'],
  albums: ['cover_photo_uri', 'icon'],
  accounts: ['logo_id', 'card_design', 'goal_cover_uri', 'goal_emoji'],
  categories: ['icon'],
  ledgers: ['emoji'],
  budget_templates: ['emoji'],
  monthly_budgets: ['template_emoji'],
  items: ['icon_id'],
  recurring_rules: ['logo_id'],
  investment_holdings: ['logo_id'],
  settings: ['profile_avatar_uri', 'payment_qr_uri'],
  ledger_profiles: ['avatar_uri'],
  // A shared album's cover, in the group's image space (migration 092).
  album_groups: ['cover_photo_uri'],
};

/**
 * Rows that mean the user has recorded something, by table: `true` for any
 * live row, else a test on the row. A side with none (only the settings,
 * starter accounts, categories and wage set up during onboarding) is replaced
 * by the other without asking, so anything worth keeping must count here.
 */
export const MEANINGFUL_ROWS: Readonly<Partial<Record<SyncTable, true | ((row: Row) => boolean)>>> =
  {
    transactions: true,
    recurring_rules: true,
    albums: true,
    items: true,
    budget_templates: true,
    tax_profiles: true,
    investment_holdings: true,
    // A balance, a savings goal or a loan; a starter account at zero is not,
    // nor an investment account with nothing in it (its holdings count above).
    accounts: (row) =>
      ['goal', 'loan'].includes(String(row.type)) || Number(row.starting_balance ?? 0) !== 0,
    // Any ledger the user made; the default one is on every install.
    ledgers: (row) => row.id !== DEFAULT_LEDGER_ID,
  };

/** One side's live rows (this phone's, or the cloud copy's), by table. */
export interface LiveRows {
  count(table: SyncTable): number;
  /** Read only for the tables whose rows need a test (small ones). */
  rows(table: SyncTable): readonly Row[];
}

/** Whether a side holds anything the user recorded. */
export function hasMeaningfulRows(side: LiveRows): boolean {
  return Object.entries(MEANINGFUL_ROWS).some(([table, test]) =>
    test === true ? side.count(table as SyncTable) > 0 : side.rows(table as SyncTable).some(test),
  );
}

/** What this app version syncs, saved on the phone to spot additions after an update. */
export interface SyncedShape {
  tables: readonly string[];
  assets: Readonly<Record<string, readonly string[]>>;
}

export const CURRENT_SYNCED_SHAPE: SyncedShape = { tables: SYNC_TABLES, assets: ASSET_COLUMNS };

/**
 * What an app update added to sync since `saved`: tables whose existing rows
 * must be uploaded, and tables with a new image column (existing images must
 * be queued too). Nothing for a phone that never saved a shape.
 */
export function shapeAdditions(
  saved: SyncedShape | null,
  current: SyncedShape = CURRENT_SYNCED_SHAPE,
): { newTables: string[]; newAssetTables: string[] } {
  if (!saved) return { newTables: [], newAssetTables: [] };
  const known = new Set(saved.tables);
  const newTables = current.tables.filter((table) => !known.has(table));
  const newAssetTables = Object.entries(current.assets)
    .filter(([table, columns]) =>
      columns.some((column) => !(saved.assets[table] ?? []).includes(column)),
    )
    .map(([table]) => table);
  return { newTables, newAssetTables };
}
