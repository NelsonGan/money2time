import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system/next';
import * as Sharing from 'expo-sharing';

import { oneLinkPerEntry } from '~/features/albums/lib/albumLines';
import {
  inLedgersSql,
  isLedgerScoped,
  LEDGER_CHILD_SYNC_TABLES,
} from '~/features/cloudSync/lib/ledgerRows';
import { SYNC_TABLES, type SyncTable } from '~/features/cloudSync/lib/syncTables';
import { sharedLedgerIds } from '~/features/cloudSync/services/ledgerChannels';
import { listSharedLedgers } from '~/features/cloudSync/services/sharedLedgerStore';
import { isTracked } from '~/features/investments/lib/autoPrice';
import { getSQLite, withReadSnapshot } from '~/lib/db/client';
import { DEFAULT_LEDGER_ID, getActiveLedgerId } from '~/lib/db/ledgerScope';
import { rewriteLegacyDates } from '~/lib/db/legacyDates';
import { normalizeCurrencyColumns } from '~/lib/db/normalizeCurrencies';
import { normalizeIconColumns } from '~/lib/db/normalizeIcons';
import { retireSimpleMode } from '~/lib/db/retireSimpleMode';
import {
  monthCycleForLedger,
  parseLedgerPrefs,
  paymentAlertsJsonForLedger,
  quickEntryJsonForLedger,
} from '~/lib/repositories/ledgerPrefs';
import { type BackupPhotoRef, decodeBackupFile, encodeBackupFile } from '~/services/backupFile';
import { readBackupFile } from '~/services/backupFileRead';
import { shrinkStoredPhotos } from '~/services/imageShrink';
import { withReportedOverlay } from '~/services/overlayPresence';
import { resetAutomationCaptureData } from '~/services/resetAutomationCaptureData';
import { runUserAssetGc } from '~/services/userAssetGc';
import {
  assetRelativePathFromRef,
  collectUserAssetsForBackup,
  listUserAssetFilesForBackup,
  restoreUserAssetsFromBackup,
  type UserAssetBackupEntry,
  type UserAssetFileEntry,
  type UserAssetReadCache,
} from '~/services/userAssets';
import type { ExchangeRate, LedgerPrefs } from '~/types';
import {
  type BackupSharedLedger,
  filterBackupLedgers,
  restoreLedgerChoices,
} from '~/utils/backupLedgerPolicy';
import { buildRateTable, wageRate } from '~/utils/currency';
import { getErrorMessage } from '~/utils/errorHandling';
import { newAppUserId, nowIso } from '~/utils/id';
import { assetRefsInColumnValue } from '~/utils/receiptList';

// Version 4 is a backup holding more than one ledger. It is written only then,
// so an app from before ledgers refuses it instead of restoring every ledger's
// rows into one book. A backup of the default ledger alone stays version 3.
// Every file is now written in the compact format (version 6, services/
// backupFile.ts), which carries this number as its `dataVersion`.
const BACKUP_VERSION = 3;
const MULTI_LEDGER_BACKUP_VERSION = 4;

interface BackupTables extends Record<string, Record<string, unknown>[] | undefined> {
  accounts: Record<string, unknown>[];
  account_groups: Record<string, unknown>[];
  categories: Record<string, unknown>[];
  transactions: Record<string, unknown>[];
  transaction_splits: Record<string, unknown>[];
  exchange_rates?: Record<string, unknown>[];
  recurring_rules: Record<string, unknown>[];
  settings: Record<string, unknown>[];
  monthly_wage_settings: Record<string, unknown>[];
  // Trip albums and their transaction join rows. Optional so backups written
  // before albums existed still parse; absent on restore means "no albums".
  albums?: Record<string, unknown>[];
  album_transactions?: Record<string, unknown>[];
  // Cost-per-day items. Optional so older backups still parse; absent on
  // restore means "no items".
  items?: Record<string, unknown>[];
  // Budget templates and frozen monthly budgets. Optional so backups written
  // before budgets existed still parse; absent on restore means "no budgets".
  budget_templates?: Record<string, unknown>[];
  budget_template_categories?: Record<string, unknown>[];
  monthly_budgets?: Record<string, unknown>[];
  monthly_budget_categories?: Record<string, unknown>[];
  // Itemized receipt splits. Optional so backups written before the feature
  // existed still parse; absent on restore means "no itemized detail".
  receipt_splits?: Record<string, unknown>[];
  receipt_split_items?: Record<string, unknown>[];
  receipt_split_item_shares?: Record<string, unknown>[];
  // Shared ledgers' people (migration 079). Optional: absent means none.
  ledger_profiles?: Record<string, unknown>[];
  // Tax Relief profiles and their claims (migration 102). Optional so older
  // backups still parse; absent on restore means "no tax profiles".
  tax_profiles?: Record<string, unknown>[];
  tax_claims?: Record<string, unknown>[];
  // What investment accounts own (migration 115). Optional so older backups
  // still parse; absent on restore means "no holdings".
  investment_holdings?: Record<string, unknown>[];
  investment_entries?: Record<string, unknown>[];
  // The market prices of what follows one, for the Web Dashboard to value it
  // with. Not restored: a phone downloads its own.
  market_prices?: Record<string, unknown>[];
  // Ledgers (migration 075). Optional: a backup without it holds only the
  // default ledger, whose rows restore there through the column default.
  ledgers?: Record<string, unknown>[];
}

export interface BackupData {
  version: number;
  exportedAt: string;
  tables: BackupTables;
  /** User-uploaded assets (custom logos, …) embedded as base64. Added in v3. */
  userAssets?: UserAssetBackupEntry[];
  /**
   * Photos an automatic backup stores beside itself instead of embedding them
   * (version 6, services/backupPhotos.ts). A restore downloads them first.
   */
  photos?: BackupPhotoRef[];
  /**
   * Never in a file. Building: the user-asset files to store beside the
   * backup. Restoring: the photos `photos` named, downloaded to the cache.
   */
  assetFiles?: UserAssetFileEntry[];
  /** Owned shared snapshots. Descriptive only: live membership authorizes a restore. */
  sharedLedgers?: BackupSharedLedger[];
}

function sanitizeSettingsRowsForExport(rows: Record<string, unknown>[]) {
  return rows.map((row) => {
    const { app_user_id: _appUserId, ...rest } = row;
    return rest;
  });
}

/**
 * Settings a restore keeps from this phone: its purchase identity, and the
 * Locations switches, which need this phone's own location permission (a
 * backup from a phone with them on would turn them on here without asking).
 */
const RESTORE_KEEPS_DEVICE_SETTINGS = [
  'transaction_locations_enabled',
  'transaction_location_auto_tag',
] as const;

function withPreservedDeviceSettings(
  rows: Record<string, unknown>[] | undefined,
  appUserId: string,
  current: Record<string, unknown> | undefined,
): Record<string, unknown>[] {
  if (!rows || rows.length === 0) {
    return [];
  }
  return rows.map((row) => {
    const next: Record<string, unknown> = { ...row, app_user_id: appUserId };
    for (const column of RESTORE_KEEPS_DEVICE_SETTINGS) {
      // This phone's value, else the column's default: never the backup's.
      if (current?.[column] !== undefined) next[column] = current[column];
      else delete next[column];
    }
    return next;
  });
}

/**
 * `includeAsset` limits which user-asset files are read into the backup, by
 * path under user-assets/ (the Web Dashboard leaves out receipts it never
 * shows). Every real backup includes them all. `assetCache` lets a caller
 * that exports repeatedly skip re-reading files that have not changed.
 * `assetFiles` lists the files instead of reading them, for an automatic
 * backup that stores its photos beside itself.
 */
export async function buildBackupData(opts?: {
  includeAsset?: (path: string) => boolean;
  assetCache?: UserAssetReadCache;
  assetFiles?: boolean;
  /** Keep only the open ledger's rows (the Web Dashboard shows one ledger). */
  openLedgerOnly?: boolean;
}): Promise<BackupData> {
  const assetFiles = opts?.assetFiles ? listUserAssetFilesForBackup(opts.includeAsset) : undefined;
  const userAssets = assetFiles
    ? undefined
    : await collectUserAssetsForBackup(opts?.includeAsset, opts?.assetCache);
  // Pin the dashboard's ledger when reading the tables, after asset I/O.
  // A switch while the read resolves must not change which rows we send.
  const openLedgerId = opts?.openLedgerOnly ? getActiveLedgerId() : null;
  const read = (sqlite: ReturnType<typeof getSQLite>) =>
    readBackupTables(sqlite, !!assetFiles, openLedgerId === null);
  const { data, shared } = assetFiles ? await withReadSnapshot(read) : await read(getSQLite());
  if (assetFiles) data.assetFiles = assetFiles;
  else data.userAssets = userAssets;
  if (openLedgerId !== null) return onlyOpenLedger(data, openLedgerId);
  const excluded = shared
    .filter((ledger) => ledger.role !== 'owner')
    .map((ledger) => ledger.ledgerId);
  data.tables = filterBackupLedgers(data.tables, excluded);
  const owned = shared.filter(
    (ledger) =>
      ledger.role === 'owner' && data.tables.ledgers?.some((row) => row.id === ledger.ledgerId),
  );
  if (owned.length) {
    data.sharedLedgers = owned.map(({ ledgerId, shareId }) => ({ ledgerId, shareId }));
    data.version = 5;
  } else {
    data.version =
      (data.tables.ledgers ?? []).filter((row) => row.deleted_at == null).length > 1
        ? MULTI_LEDGER_BACKUP_VERSION
        : BACKUP_VERSION;
  }
  if (excluded.length && (data.userAssets?.length || data.assetFiles?.length)) {
    const paths = backupAssetPaths(data.tables);
    if (data.userAssets) data.userAssets = data.userAssets.filter((asset) => paths.has(asset.path));
    if (data.assetFiles) data.assetFiles = data.assetFiles.filter((file) => paths.has(file.path));
  }
  return data;
}

async function readTransactionsInBatches(sqlite: ReturnType<typeof getSQLite>) {
  const rows: Record<string, unknown>[] = [];
  for (const row of sqlite.getEachSync<Record<string, unknown>>('SELECT * FROM transactions')) {
    rows.push(row);
    if (rows.length % 400 === 0) await yieldToEventLoop();
  }
  return rows;
}

async function readBackupTables(
  sqlite: ReturnType<typeof getSQLite>,
  batched: boolean,
  includeMembership: boolean,
) {
  // Read membership from the same snapshot as the rows. A stale cache or a
  // failed lookup must never turn a member's ledger into a personal backup.
  const shared = includeMembership
    ? sqlite.getAllSync<BackupSharedLedger & { role: string }>(
        'SELECT ledger_id AS ledgerId, share_id AS shareId, role FROM shared_ledgers ORDER BY updated_at',
      )
    : [];
  const data: BackupData = {
    version: BACKUP_VERSION,
    exportedAt: nowIso(),
    tables: {
      accounts: sqlite.getAllSync('SELECT * FROM accounts') as Record<string, unknown>[],
      account_groups: sqlite.getAllSync('SELECT * FROM account_groups') as Record<
        string,
        unknown
      >[],
      categories: sqlite.getAllSync('SELECT * FROM categories') as Record<string, unknown>[],
      transactions: batched
        ? await readTransactionsInBatches(sqlite)
        : sqlite.getAllSync<Record<string, unknown>>('SELECT * FROM transactions'),
      transaction_splits: tryReadTable(sqlite, 'transaction_splits'),
      exchange_rates: tryReadTable(sqlite, 'exchange_rates'),
      recurring_rules: sqlite.getAllSync('SELECT * FROM recurring_rules') as Record<
        string,
        unknown
      >[],
      settings: sanitizeSettingsRowsForExport(
        sqlite.getAllSync('SELECT * FROM settings') as Record<string, unknown>[],
      ),
      monthly_wage_settings: sqlite.getAllSync('SELECT * FROM monthly_wage_settings') as Record<
        string,
        unknown
      >[],
      // Read defensively — albums were added in a later migration and may be
      // absent on very old databases.
      albums: tryReadTable(sqlite, 'albums'),
      album_transactions: tryReadTable(sqlite, 'album_transactions'),
      // Items were added in a later migration and may be absent on old databases.
      items: tryReadTable(sqlite, 'items'),
      // Budget tables were added in a later migration and may be absent too.
      budget_templates: tryReadTable(sqlite, 'budget_templates'),
      budget_template_categories: tryReadTable(sqlite, 'budget_template_categories'),
      monthly_budgets: tryReadTable(sqlite, 'monthly_budgets'),
      monthly_budget_categories: tryReadTable(sqlite, 'monthly_budget_categories'),
      // Itemized receipt splits were added in a later migration too.
      receipt_splits: tryReadTable(sqlite, 'receipt_splits'),
      receipt_split_items: tryReadTable(sqlite, 'receipt_split_items'),
      receipt_split_item_shares: tryReadTable(sqlite, 'receipt_split_item_shares'),
      ledger_profiles: tryReadTable(sqlite, 'ledger_profiles'),
      tax_profiles: tryReadTable(sqlite, 'tax_profiles'),
      tax_claims: tryReadTable(sqlite, 'tax_claims'),
      investment_holdings: tryReadTable(sqlite, 'investment_holdings'),
      investment_entries: tryReadTable(sqlite, 'investment_entries'),
      // Only what the app itself still goes by, so the dashboard shows the same worth.
      market_prices: tryReadTable(sqlite, 'market_prices').filter((row) => isTracked(row.asset_id)),
      ledgers: tryReadTable(sqlite, 'ledgers'),
    },
  };
  return { data, shared };
}

/**
 * The image paths a column value names: one ref, or each of a JSON list of
 * them (an entry's or a tax claim's receipts after the first).
 */
export function backupAssetPaths(tables: Record<string, Record<string, unknown>[] | undefined>) {
  const paths = new Set<string>();
  for (const rows of Object.values(tables)) {
    for (const row of rows ?? [])
      for (const value of Object.values(row)) {
        if (typeof value !== 'string' || !value) continue;
        for (const ref of assetRefsInColumnValue(value)) {
          const path = assetRelativePathFromRef(ref);
          if (path) paths.add(path);
        }
      }
  }
  return paths;
}

/**
 * The backup's rows and images that belong to the open ledger, with the
 * settings row as that ledger reads it. Root rows match on `ledger_id`; child
 * rows follow their parents.
 */
function onlyOpenLedger(data: BackupData, ledgerId: string): BackupData {
  const tables = data.tables;
  const inLedger = (rows: Record<string, unknown>[] | undefined) =>
    (rows ?? []).filter((row) => (row.ledger_id ?? DEFAULT_LEDGER_ID) === ledgerId);
  const idsOf = (rows: Record<string, unknown>[]) => new Set(rows.map((row) => row.id));
  const childrenOf = (
    rows: Record<string, unknown>[] | undefined,
    column: string,
    parentIds: ReadonlySet<unknown>,
  ) => (rows ?? []).filter((row) => parentIds.has(row[column]));

  const transactions = inLedger(tables.transactions);
  const transactionIds = idsOf(transactions);
  const albums = inLedger(tables.albums);
  const budgetTemplates = inLedger(tables.budget_templates);
  const monthlyBudgets = inLedger(tables.monthly_budgets);
  const taxProfiles = inLedger(tables.tax_profiles);
  const investmentHoldings = inLedger(tables.investment_holdings);
  const receiptSplits = childrenOf(tables.receipt_splits, 'transaction_id', transactionIds);
  const receiptSplitIds = idsOf(receiptSplits);
  const ledger = (tables.ledgers ?? []).find((row) => row.id === ledgerId);

  const filtered: BackupTables = {
    ...tables,
    accounts: inLedger(tables.accounts),
    account_groups: inLedger(tables.account_groups),
    categories: inLedger(tables.categories),
    transactions,
    transaction_splits: childrenOf(tables.transaction_splits, 'transaction_id', transactionIds),
    recurring_rules: inLedger(tables.recurring_rules),
    albums,
    album_transactions: childrenOf(tables.album_transactions, 'album_id', idsOf(albums)),
    items: inLedger(tables.items),
    budget_templates: budgetTemplates,
    budget_template_categories: childrenOf(
      tables.budget_template_categories,
      'template_id',
      idsOf(budgetTemplates),
    ),
    monthly_budgets: monthlyBudgets,
    monthly_budget_categories: childrenOf(
      tables.monthly_budget_categories,
      'budget_id',
      idsOf(monthlyBudgets),
    ),
    receipt_splits: receiptSplits,
    receipt_split_items: childrenOf(
      tables.receipt_split_items,
      'receipt_split_id',
      receiptSplitIds,
    ),
    receipt_split_item_shares: childrenOf(
      tables.receipt_split_item_shares,
      'receipt_split_id',
      receiptSplitIds,
    ),
    settings:
      ledger && ledgerId !== DEFAULT_LEDGER_ID
        ? tables.settings.map((row) => withLedgerSettings(row, ledger))
        : tables.settings,
    monthly_wage_settings: wagesInLedgerCurrency(tables, ledger),
    ledger_profiles: inLedger(tables.ledger_profiles),
    tax_profiles: taxProfiles,
    tax_claims: childrenOf(tables.tax_claims, 'profile_id', idsOf(taxProfiles)),
    investment_holdings: investmentHoldings,
    investment_entries: childrenOf(
      tables.investment_entries,
      'holding_id',
      idsOf(investmentHoldings),
    ),
    market_prices: childrenOf(
      tables.market_prices,
      'asset_id',
      new Set(
        investmentHoldings.filter((row) => row.price_source === 'auto').map((row) => row.asset_id),
      ),
    ),
    ledgers: ledger ? [ledger] : [],
  };

  const referenced =
    data.userAssets?.length || data.assetFiles?.length
      ? backupAssetPaths(filtered)
      : new Set<string>();

  return {
    ...data,
    version: BACKUP_VERSION,
    userAssets: data.userAssets?.filter((asset) => referenced.has(asset.path)),
    assetFiles: data.assetFiles?.filter((file) => referenced.has(file.path)),
    tables: filtered,
  };
}

/**
 * The settings row as a non-default ledger reads it: its own currency,
 * payback account, quick-entry and payment-alert picks and Insights
 * preferences over the default ledger's (see lib/repositories/ledgerPrefs.ts).
 */
/**
 * Wages are kept in the default ledger's currency; the app shows them, and
 * saves the browser's wage edits, in the open ledger's (`wageInCurrency`). The
 * export follows, converted at the exported rates, unconverted without one.
 */
function wagesInLedgerCurrency(
  tables: BackupTables,
  ledger: Record<string, unknown> | undefined,
): Record<string, unknown>[] {
  const stored = tables.settings[0]?.currency_code;
  const open = ledger?.currency_code ?? stored;
  const rates = (tables.exchange_rates ?? []).map((row) => ({
    baseCurrency: String(row.base_currency),
    quoteCurrency: String(row.quote_currency),
    rate: Number(row.rate),
    asOfDate: String(row.as_of_date),
  })) as ExchangeRate[];
  const rate =
    typeof stored === 'string' && typeof open === 'string'
      ? wageRate(stored, open, buildRateTable(open, rates))
      : 1;
  if (rate === 1) return tables.monthly_wage_settings;
  return tables.monthly_wage_settings.map((row) => ({
    ...row,
    wage_amount: Number(row.wage_amount) * rate,
    base_hourly_rate: Number(row.base_hourly_rate) * rate,
    true_hourly_rate: Number(row.true_hourly_rate) * rate,
  }));
}

function withLedgerSettings(
  row: Record<string, unknown>,
  ledger: Record<string, unknown>,
): Record<string, unknown> {
  const prefs = parseLedgerPrefs(typeof ledger.prefs_json === 'string' ? ledger.prefs_json : null);
  const text = (value: unknown) => (typeof value === 'string' ? value : null);
  const currency = text(ledger.currency_code);
  return {
    ...row,
    ...(currency
      ? { currency_code: currency, currency_symbol: text(ledger.currency_symbol) ?? currency }
      : {}),
    default_payback_account_id: prefs.defaultPaybackAccountId ?? null,
    totals_currency: prefs.totalsCurrency ?? null,
    ...monthCycleColumns(row, prefs),
    insights_prefs_json: prefs.insightsPrefsJson ?? null,
    quick_entry_prefs_json: quickEntryJsonForLedger(text(row.quick_entry_prefs_json), prefs),
    auto_log_prefs_json: paymentAlertsJsonForLedger(text(row.auto_log_prefs_json), prefs),
  };
}

/** The settings row's month-cycle columns as the ledger reads them. */
function monthCycleColumns(row: Record<string, unknown>, prefs: LedgerPrefs) {
  const day = Number(row.first_day_of_month);
  const cycle = monthCycleForLedger(
    {
      firstDayOfMonth: Number.isFinite(day) ? day : 1,
      firstDayOverridesJson:
        typeof row.first_day_overrides_json === 'string' ? row.first_day_overrides_json : null,
    },
    prefs,
  );
  return {
    first_day_of_month: cycle.firstDayOfMonth,
    first_day_overrides_json: cycle.firstDayOverridesJson,
  };
}

// transaction_splits may not exist on very old databases; read defensively.
function tryReadTable(
  sqlite: ReturnType<typeof getSQLite>,
  table: string,
): Record<string, unknown>[] {
  try {
    return sqlite.getAllSync(`SELECT * FROM ${table}`) as Record<string, unknown>[];
  } catch {
    return [];
  }
}

/**
 * A backup file with its photos embedded: the export, which leaves the app on
 * its own. Large stored photos are shrunk first (services/imageShrink).
 */
async function buildEmbeddedBackupFile(): Promise<{ bytes: Uint8Array; data: BackupData }> {
  await shrinkStoredPhotos();
  const data = await buildBackupData();
  // Reading every table and packing the result each take a noticeable slice
  // of the JS thread on a large database. Let a frame render between the two.
  // (The table reads themselves stay back to back, so the backup is one
  // consistent snapshot.)
  await yieldToEventLoop();
  return { bytes: await encodeBackupFile(data), data };
}

/** Resolve on a later macrotask, so pending frames and touches run first. */
export function yieldToEventLoop(): Promise<void> {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

export async function exportDatabase(): Promise<void> {
  const { bytes, data } = await buildEmbeddedBackupFile();
  const fileName = `money2time-backup-${data.exportedAt.replace(/[:.]/g, '-').slice(0, 19)}.json.gz`;
  const file = new File(Paths.document, fileName);
  await file.write(bytes);

  if (await Sharing.isAvailableAsync()) {
    await withReportedOverlay(() =>
      Sharing.shareAsync(file.uri, {
        mimeType: 'application/gzip',
        dialogTitle: 'Export Money2Time Backup',
        UTI: 'org.gnu.gnu-zip-archive',
      }),
    );
  } else {
    file.delete();
  }
}

export interface ImportResult {
  canceled: boolean;
  success?: boolean;
  error?: string;
  syncPending?: boolean;
  /** Images a compact backup lists that no backup target still had. */
  missingPhotos?: number;
}

function getTableColumnNames(
  sqlite: ReturnType<typeof getSQLite>,
  tableName: string,
): ReadonlySet<string> {
  const columns = sqlite.getAllSync(`PRAGMA table_info(${tableName})`) as {
    name?: string | null;
  }[];
  return new Set(
    columns.map((column) => column.name?.trim()).filter((name): name is string => Boolean(name)),
  );
}

function insertRows(
  sqlite: ReturnType<typeof getSQLite>,
  tableName: string,
  rows: Record<string, unknown>[] | undefined,
  skip?: (table: string, row: Record<string, unknown>) => boolean,
) {
  if (!rows || rows.length === 0) return;
  const validColumns = getTableColumnNames(sqlite, tableName);
  if (validColumns.size === 0) return;

  for (const row of rows) {
    if (skip?.(tableName, row)) continue;
    const keys = Object.keys(row).filter((key) => validColumns.has(key) && row[key] !== undefined);
    if (keys.length === 0) continue;

    const placeholders = keys.map(() => '?').join(', ');
    const sql = `INSERT OR REPLACE INTO ${tableName} (${keys.join(', ')}) VALUES (${placeholders})`;
    sqlite.runSync(
      sql,
      keys.map((k) => row[k] as string | number | null),
    );
  }
}

/**
 * Whether a backup row belongs to one of the `shared` ledgers, which a restore
 * leaves as they are. Run after the restore's deletes, which keep only those
 * ledgers' rows, and over tables in insert order (parents first): a child
 * follows its parent, kept or skipped.
 */
function sharedLedgerRowTest(
  sqlite: ReturnType<typeof getSQLite>,
  shared: readonly string[],
): (table: string, row: Record<string, unknown>) => boolean {
  const ledgerIds = new Set(shared);
  const ids = new Map<string, Set<string>>();
  const sharedIds = (table: string) => {
    let set = ids.get(table);
    if (!set) {
      set = new Set(
        sqlite
          .getAllSync<{ id: string }>(`SELECT id FROM "${table}"`)
          .map((kept) => String(kept.id)),
      );
      ids.set(table, set);
    }
    return set;
  };
  return (table, row) => {
    if (!isLedgerScoped(table)) return false;
    const child = LEDGER_CHILD_SYNC_TABLES[table as SyncTable];
    const inShared =
      sharedIds(table).has(String(row.id)) ||
      (table === 'ledgers'
        ? ledgerIds.has(String(row.id))
        : child
          ? sharedIds(child[1]).has(String(row[child[0]]))
          : ledgerIds.has(String(row.ledger_id)));
    if (inShared) sharedIds(table).add(String(row.id));
    return inShared;
  };
}

export interface BackupRestoreOptions {
  restorePersonal?: boolean;
  sharedLedgerIds?: readonly string[];
  /** Sync intent is persisted in the same transaction as the restored rows. */
  beforeCommit?: () => void;
}

export function applyBackupData(
  backup: BackupData,
  options: BackupRestoreOptions = {},
): ImportResult {
  const sqlite = getSQLite();
  const restorePersonal = options.restorePersonal !== false;
  const selected = new Set(options.sharedLedgerIds ?? []);
  const choices = restoreLedgerChoices(backup, listSharedLedgers());
  if (
    [...selected].some(
      (id) => !choices.some((choice) => choice.ledgerId === id && choice.canRestore),
    )
  ) {
    return { canceled: false, success: false, error: 'shared_restore_not_owner' };
  }
  if (!restorePersonal && !selected.size)
    return { canceled: false, success: false, error: 'restore_nothing_selected' };
  const preserved = new Set(
    [...sharedLedgerIds(), ...(backup.sharedLedgers ?? []).map((ledger) => ledger.ledgerId)].filter(
      (id) => !selected.has(id),
    ),
  );
  if (!restorePersonal) {
    for (const row of [...tryReadTable(sqlite, 'ledgers'), ...(backup.tables.ledgers ?? [])])
      if (!selected.has(String(row.id))) preserved.add(String(row.id));
    preserved.add(DEFAULT_LEDGER_ID);
  }
  backup = { ...backup, tables: filterBackupLedgers(backup.tables, [...preserved]) };
  const currentSettings = (
    sqlite.getAllSync('SELECT * FROM settings LIMIT 1') as Record<string, unknown>[]
  )[0];
  const currentAppUserId =
    (currentSettings?.app_user_id as string | null | undefined) ?? newAppUserId();
  const settingsRows = withPreservedDeviceSettings(
    backup.tables.settings,
    currentAppUserId,
    currentSettings,
  );

  // Keep unselected shared ledgers and, for shared-only recovery, personal rows.
  const shared = [...preserved];
  const restoreWhere = (table: string) =>
    !isLedgerScoped(table)
      ? restorePersonal
        ? '1'
        : '0'
      : !restorePersonal
        ? inLedgersSql(table, [...selected])
        : `NOT (${inLedgersSql(table, shared)})`;
  const keepShared = (table: string) => ` WHERE ${restoreWhere(table)}`;
  let assetsToRestore = backup.userAssets;
  let filesToRestore = backup.assetFiles;
  if (assetsToRestore?.length || filesToRestore?.length) {
    const restoredTables = Object.fromEntries(
      Object.entries(backup.tables).filter(([table]) => restorePersonal || isLedgerScoped(table)),
    );
    const preservedTables: Record<string, Record<string, unknown>[]> = {};
    for (const table of SYNC_TABLES) {
      const where = isLedgerScoped(table)
        ? inLedgersSql(table, shared)
        : restorePersonal
          ? '0'
          : '1';
      if (where !== '0') {
        try {
          preservedTables[table] = sqlite.getAllSync<Record<string, unknown>>(
            `SELECT * FROM "${table}" WHERE ${where}`,
          );
        } catch {
          /* Tables absent from a legacy database carry no protected images. */
        }
      }
    }
    const restoredPaths = backupAssetPaths(restoredTables);
    const preservedPaths = backupAssetPaths(preservedTables);
    const restores = (path: string) => restoredPaths.has(path) && !preservedPaths.has(path);
    assetsToRestore = assetsToRestore?.filter((asset) => restores(asset.path));
    filesToRestore = filesToRestore?.filter((file) => restores(file.path));
  }
  const prefs = [...selected]
    .map((id) =>
      sqlite.getFirstSync<{ id: string; prefs_json: string | null }>(
        'SELECT id, prefs_json FROM ledgers WHERE id = ?',
        [id],
      ),
    )
    .filter((row) => row != null);

  try {
    sqlite.execSync('BEGIN TRANSACTION');

    // Delete in FK-safe order (splits depend on transactions; transactions on accounts/categories).
    try {
      sqlite.execSync(`DELETE FROM transaction_splits${keepShared('transaction_splits')}`);
    } catch {
      // Older databases without the table — ignore.
    }
    try {
      // Join rows reference transactions/albums — clear them before either side.
      sqlite.execSync(`DELETE FROM album_transactions${keepShared('album_transactions')}`);
    } catch {
      // Older databases without the table — ignore.
    }
    try {
      sqlite.execSync(`DELETE FROM albums${keepShared('albums')}`);
    } catch {
      // Older databases without the table — ignore.
    }
    try {
      sqlite.execSync(`DELETE FROM exchange_rates${keepShared('exchange_rates')}`);
    } catch {
      // Older databases without the table — ignore.
    }
    try {
      sqlite.execSync(`DELETE FROM items${keepShared('items')}`);
    } catch {
      // Older databases without the table — ignore.
    }
    // Budget tables — clear even when the backup has no budgets, so a restore
    // can't leave stale budget lines pointing at replaced category ids.
    for (const budgetTable of [
      'budget_template_categories',
      'budget_templates',
      'monthly_budget_categories',
      'monthly_budgets',
    ]) {
      try {
        sqlite.execSync(`DELETE FROM ${budgetTable}${keepShared(budgetTable)}`);
      } catch {
        // Older databases without the table — ignore.
      }
    }
    // Itemized receipt-split tables — children before the header.
    for (const receiptSplitTable of [
      'receipt_split_item_shares',
      'receipt_split_items',
      'receipt_splits',
    ]) {
      try {
        sqlite.execSync(`DELETE FROM ${receiptSplitTable}${keepShared(receiptSplitTable)}`);
      } catch {
        // Older databases without the table — ignore.
      }
    }
    try {
      sqlite.execSync(`DELETE FROM ledger_profiles${keepShared('ledger_profiles')}`);
    } catch {
      // Older databases without the table — ignore.
    }
    // Claims before their profiles (claims follow a profile's ledger).
    for (const taxTable of ['tax_claims', 'tax_profiles']) {
      try {
        sqlite.execSync(`DELETE FROM ${taxTable}${keepShared(taxTable)}`);
      } catch {
        // Older databases without the table — ignore.
      }
    }
    // Entries before their holdings, as for claims.
    for (const investmentTable of ['investment_entries', 'investment_holdings']) {
      try {
        sqlite.execSync(`DELETE FROM ${investmentTable}${keepShared(investmentTable)}`);
      } catch {
        // Older databases without the table — ignore.
      }
    }
    // Captures refer to replaced transactions. Also clear unused legacy category memory.
    for (const alertTable of ['auto_log_captures', 'merchant_categories']) {
      try {
        sqlite.execSync(`DELETE FROM ${alertTable}${keepShared(alertTable)}`);
      } catch {
        // Older databases without the table — ignore.
      }
    }
    sqlite.execSync(`DELETE FROM recurring_rules${keepShared('recurring_rules')}`);
    sqlite.execSync(`DELETE FROM transactions${keepShared('transactions')}`);
    sqlite.execSync(`DELETE FROM accounts${keepShared('accounts')}`);
    sqlite.execSync(`DELETE FROM account_groups${keepShared('account_groups')}`);
    sqlite.execSync(`DELETE FROM categories${keepShared('categories')}`);
    sqlite.execSync(`DELETE FROM settings${keepShared('settings')}`);
    sqlite.execSync(`DELETE FROM monthly_wage_settings${keepShared('monthly_wage_settings')}`);
    const hasLedgers = getTableColumnNames(sqlite, 'ledgers').size > 0;
    if (hasLedgers) sqlite.execSync(`DELETE FROM ledgers${keepShared('ledgers')}`);
    const skip = shared.length ? sharedLedgerRowTest(sqlite, shared) : undefined;

    insertRows(sqlite, 'account_groups', backup.tables.account_groups, skip);
    insertRows(sqlite, 'accounts', backup.tables.accounts, skip);
    insertRows(sqlite, 'categories', backup.tables.categories, skip);
    insertRows(sqlite, 'transactions', backup.tables.transactions, skip);
    insertRows(sqlite, 'transaction_splits', backup.tables.transaction_splits, skip);
    // Itemized receipt splits after transactions (header references a
    // transaction id); header before its item/share rows.
    insertRows(sqlite, 'receipt_splits', backup.tables.receipt_splits, skip);
    insertRows(sqlite, 'receipt_split_items', backup.tables.receipt_split_items, skip);
    insertRows(sqlite, 'receipt_split_item_shares', backup.tables.receipt_split_item_shares, skip);
    if (
      restorePersonal &&
      backup.tables.exchange_rates &&
      backup.tables.exchange_rates.length > 0
    ) {
      insertRows(sqlite, 'exchange_rates', backup.tables.exchange_rates);
    }
    insertRows(sqlite, 'recurring_rules', backup.tables.recurring_rules, skip);
    // Albums before their join rows, both after transactions (join references both).
    insertRows(sqlite, 'albums', backup.tables.albums, skip);
    // An entry is in one album: an older backup's other links are kept as
    // deleted ones, as every phone keeps them (migration 094).
    insertRows(
      sqlite,
      'album_transactions',
      oneLinkPerEntry(
        backup.tables.album_transactions ?? [],
        new Set(
          (backup.tables.albums ?? [])
            .filter((row) => row.deleted_at == null)
            .map((row) => String(row.id)),
        ),
        new Map(
          (backup.tables.transactions ?? [])
            .filter((row) => typeof row.album_group_id === 'string')
            .map((row) => [String(row.id), String(row.album_group_id)]),
        ),
        nowIso(),
      ),
      skip,
    );
    // Items are standalone (no FK dependencies).
    insertRows(sqlite, 'items', backup.tables.items, skip);
    // Budgets after categories (allocation lines reference category ids);
    // parents before their line rows.
    insertRows(sqlite, 'budget_templates', backup.tables.budget_templates, skip);
    insertRows(
      sqlite,
      'budget_template_categories',
      backup.tables.budget_template_categories,
      skip,
    );
    insertRows(sqlite, 'monthly_budgets', backup.tables.monthly_budgets, skip);
    insertRows(sqlite, 'monthly_budget_categories', backup.tables.monthly_budget_categories, skip);
    insertRows(sqlite, 'ledger_profiles', backup.tables.ledger_profiles, skip);
    // Tax profiles before their claims, both after transactions.
    insertRows(sqlite, 'tax_profiles', backup.tables.tax_profiles, skip);
    insertRows(sqlite, 'tax_claims', backup.tables.tax_claims, skip);
    insertRows(sqlite, 'investment_holdings', backup.tables.investment_holdings, skip);
    insertRows(sqlite, 'investment_entries', backup.tables.investment_entries, skip);
    if (restorePersonal) {
      insertRows(sqlite, 'settings', settingsRows);
      insertRows(sqlite, 'monthly_wage_settings', backup.tables.monthly_wage_settings);
    }
    if (hasLedgers) {
      insertRows(sqlite, 'ledgers', backup.tables.ledgers, skip);
      // A backup from before ledgers has no ledger rows, and every ledger
      // needs the default one. A restore always opens the default ledger: the
      // one it was on may not be in this backup.
      sqlite.runSync(
        `INSERT OR IGNORE INTO ledgers (id, sort_order, created_at, updated_at)
         VALUES (?, 0, ?, ?)`,
        [DEFAULT_LEDGER_ID, nowIso(), nowIso()],
      );
      if (restorePersonal) {
        sqlite.runSync('UPDATE ledgers SET deleted_at = NULL WHERE id = ?', [DEFAULT_LEDGER_ID]);
        sqlite.execSync('UPDATE settings SET active_ledger_id = NULL');
      }
      for (const row of prefs)
        sqlite.runSync('UPDATE ledgers SET prefs_json = ? WHERE id = ?', [row.prefs_json, row.id]);
    }

    // Old backups can restore the retired flag after migration 63 has already
    // run. Convert within this transaction so a failure rolls back the restore.
    if (restorePersonal) retireSimpleMode(sqlite);
    // Never normalize kept ledgers, including currencies in legacy restores.
    try {
      normalizeCurrencyColumns(sqlite, {
        collapseAll: backup.tables.exchange_rates === undefined,
        where: restoreWhere,
      });
      normalizeIconColumns(sqlite, { where: restoreWhere });
    } catch {
      // Legacy normalization remains best-effort, scoped to restored rows.
    }
    // A backup from an older version stores dates as UTC instants: rewrite
    // them as the day and time they showed where they were written, as
    // migration 105 did for this phone's own (lib/db/legacyDates.ts).
    rewriteLegacyDates(sqlite);
    options.beforeCommit?.();
    sqlite.execSync('COMMIT');
    resetAutomationCaptureData(currentAppUserId);

    // Restore user-uploaded assets (custom logos, …) outside the DB transaction.
    let failedPhotos = 0;
    try {
      failedPhotos = restoreUserAssetsFromBackup(assetsToRestore, filesToRestore) ?? 0;
      // The restored DB replaced every reference, so any file left from the
      // device's prior state (not carried by this backup) is now an orphan.
      runUserAssetGc();
    } catch {
      // Asset restore is best-effort — a failure here shouldn't fail the import.
    }
    // A downloaded photo that would not copy into place is missing too.
    return failedPhotos > 0
      ? { canceled: false, success: true, missingPhotos: failedPhotos }
      : { canceled: false, success: true };
  } catch (e) {
    try {
      sqlite.execSync('ROLLBACK');
    } catch {
      // Ignore rollback error
    }
    return {
      canceled: false,
      success: false,
      error: getErrorMessage(e, 'Unknown error during import'),
    };
  }
}

export async function pickAndImportDatabase(options: {
  onFilePicked?: () => void;
  restore: (backup: BackupData) => Promise<ImportResult>;
}): Promise<ImportResult> {
  const result = await withReportedOverlay(() =>
    DocumentPicker.getDocumentAsync({
      // Compact backups are gzip files; Android may report them as plain bytes.
      type: [
        'application/json',
        'text/plain',
        'public.json',
        'application/gzip',
        'application/x-gzip',
        'org.gnu.gnu-zip-archive',
        'application/octet-stream',
      ],
      copyToCacheDirectory: true,
    }),
  );

  if (result.canceled) {
    return { canceled: true };
  }

  const asset = result.assets[0];
  if (!asset) return { canceled: false, success: false, error: 'No file selected' };

  // Fires once the native picker has dismissed and we have a valid file.
  // Used by callers to reveal the blocking "importing..." overlay only after
  // the picker is out of the way — on iOS, presenting a RN Modal while the
  // picker is trying to present prevents the picker from opening at all.
  options.onFilePicked?.();
  // Yield a frame so React actually paints the overlay before we block the
  // JS thread on the synchronous SQLite writes below. Without this, the
  // state update queued by `onFilePicked` gets batched with the `finally`
  // cleanup and the overlay never becomes visible.
  await new Promise<void>((resolve) => setTimeout(resolve, 50));

  let payload: string | Uint8Array;
  try {
    payload = await readBackupFile(new File(asset.uri));
  } catch {
    return { canceled: false, success: false, error: 'Failed to read file' };
  }

  try {
    return await options.restore(await decodeBackupFile(payload));
  } catch (error) {
    return { canceled: false, success: false, error: getErrorMessage(error, 'Invalid backup') };
  }
}
