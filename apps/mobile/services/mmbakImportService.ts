import { openDatabaseAsync } from 'expo-sqlite';

import { getDb, getSQLite } from '~/lib/db/client';
import { getActiveLedgerId, inActiveLedger } from '~/lib/db/ledgerScope';
import { normalizeCurrencyColumns } from '~/lib/db/normalizeCurrencies';
import { normalizeIconColumns } from '~/lib/db/normalizeIcons';
import {
  accountGroupsTable,
  accountsTable,
  autoLogCapturesTable,
  budgetTemplatesTable,
  categoriesTable,
  monthlyBudgetsTable,
  recurringRulesTable,
  transactionsTable,
} from '~/lib/db/schema';
import { I18n } from '~/lib/i18n';
import { investmentsRepository } from '~/lib/repositories/investmentsRepository';
import { ledgersRepository } from '~/lib/repositories/ledgersRepository';

import { reportError } from './errorReporting';
import { androidAdapter } from './mmbakImport/androidAdapter';
import { iosAdapter } from './mmbakImport/iosAdapter';
import type {
  MMBackupAdapter,
  MMBackupData,
  MMImportSummary,
  MMSourceDatabase,
} from './mmbakImport/types';
import { writeImportedData } from './mmbakImport/writer';
import { resetAutomationCaptureData } from './resetAutomationCaptureData';

export type { MMImportSummary } from './mmbakImport/types';

const ADAPTERS: readonly MMBackupAdapter[] = [iosAdapter, androidAdapter];

function parseFileUri(uri: string) {
  const normalized = decodeURIComponent(uri.replace('file://', ''));
  const parts = normalized.split('/');
  const fileName = parts[parts.length - 1];
  const directory = parts.slice(0, -1).join('/');
  if (!fileName || !directory) {
    throw new Error(I18n.t('errors.invalid_file_path'));
  }
  return { fileName, directory };
}

async function listTableNames(db: MMSourceDatabase): Promise<string[]> {
  const rows = await db.getAllAsync<{ name: string | null }>(
    `SELECT name FROM sqlite_master WHERE type = 'table'`,
  );
  return rows.map((row) => (row.name ?? '').trim()).filter(Boolean);
}

function pickAdapter(tableNames: string[]): MMBackupAdapter | null {
  const tableNameSet = new Set(tableNames.map((name) => name.toUpperCase()));
  return ADAPTERS.find((adapter) => adapter.canHandle(tableNameSet)) ?? null;
}

/** Replaces the open ledger's data only; the other ledgers keep theirs. */
function purgeDataForImport() {
  const db = getDb();
  const sqlite = getSQLite();
  const ledgerId = getActiveLedgerId();
  // The import replaces every category id, so budget allocation lines can't
  // survive it — drop budgets rather than leave them pointing at ghosts. The
  // lines go first, while their parents still say which ledger they are in.
  sqlite.runSync(
    'DELETE FROM budget_template_categories WHERE template_id IN (SELECT id FROM budget_templates WHERE ledger_id = ?)',
    [ledgerId],
  );
  sqlite.runSync(
    'DELETE FROM monthly_budget_categories WHERE budget_id IN (SELECT id FROM monthly_budgets WHERE ledger_id = ?)',
    [ledgerId],
  );
  db.delete(transactionsTable).where(inActiveLedger(transactionsTable)).run();
  db.delete(categoriesTable).where(inActiveLedger(categoriesTable)).run();
  db.delete(accountsTable).where(inActiveLedger(accountsTable)).run();
  investmentsRepository.purgeOpenLedger();
  db.delete(recurringRulesTable).where(inActiveLedger(recurringRulesTable)).run();
  db.delete(accountGroupsTable).where(inActiveLedger(accountGroupsTable)).run();
  db.delete(budgetTemplatesTable).where(inActiveLedger(budgetTemplatesTable)).run();
  db.delete(monthlyBudgetsTable).where(inActiveLedger(monthlyBudgetsTable)).run();
  // Same for payment alerts: their transaction, account and category ids are
  // all replaced by the import.
  db.delete(autoLogCapturesTable).where(inActiveLedger(autoLogCapturesTable)).run();
  // Unused legacy merchant memory, cleared like every other import.
  sqlite.execSync('DELETE FROM merchant_categories');
}

/**
 * Replaces the open ledger's data with a backup's, all or nothing: a failure
 * anywhere leaves the ledger as it was. App-level and hourly wage settings
 * are kept.
 */
export function replaceLedgerWithBackup(
  data: MMBackupData,
  currencySymbol: string,
): MMImportSummary {
  const sqlite = getSQLite();
  let summary: MMImportSummary | null = null;
  try {
    sqlite.withTransactionSync(() => {
      purgeDataForImport();
      summary = writeImportedData(data, currencySymbol);
      // Money Manager rows are written with the currency symbol — normalize to
      // ISO codes so multi-currency treats them correctly, in the currency of
      // the ledger they were imported into.
      normalizeCurrencyColumns(sqlite, {
        mainCode: ledgersRepository.activeReportingCurrency().code,
      });
      // The importer writes icons via suggestCategoryIcon, but a re-import of
      // an older export can still carry bare glyphs; fold them in too.
      normalizeIconColumns(sqlite);
    });
  } catch (error) {
    // Drizzle wraps a failed query in an error whose message is the whole SQL,
    // and the screen shows the message: pass on what SQLite said.
    throw (error instanceof Error && error.cause) || error;
  }
  if (!summary) throw new Error(I18n.t('errors.import_failed_generic'));
  return summary;
}

export async function importMoneyManagerBackupFromUri(
  uri: string,
  currencySymbol: string,
  appUserId?: string,
): Promise<MMImportSummary> {
  const ledgerId = getActiveLedgerId();
  const { fileName, directory } = parseFileUri(uri);
  const sourceDb = await openDatabaseAsync(fileName, undefined, directory);

  let data: MMBackupData;
  try {
    const tableNames = await listTableNames(sourceDb);
    const adapter = pickAdapter(tableNames);

    if (!adapter) {
      console.warn(
        `[mmbakImport] Unsupported backup schema. Available tables: ${tableNames.join(', ')}`,
      );
      throw new Error(I18n.t('errors.mm_unsupported_backup_schema'));
    }

    data = await adapter.extract(sourceDb);
  } finally {
    // Closed before the write, so nothing is left to wait for or fail once the
    // ledger is replaced. A file that will not close was still read in full.
    await sourceDb
      .closeAsync()
      .catch((error: unknown) => reportError(error, { scope: 'mmbak_close' }));
  }

  // Sync can close the open ledger while the file is read (deleted on another
  // phone): never replace a ledger the user did not pick.
  if (getActiveLedgerId() !== ledgerId) {
    throw new Error(I18n.t('errors.import_failed_generic'));
  }
  const summary = replaceLedgerWithBackup(data, currencySymbol);
  // The queued payment alerts belong to the data just replaced.
  resetAutomationCaptureData(appUserId);
  return summary;
}
