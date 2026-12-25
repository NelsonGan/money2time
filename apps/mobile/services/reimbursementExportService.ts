import { File, Paths } from 'expo-file-system/next';
import * as Sharing from 'expo-sharing';

import { I18n } from '~/lib/i18n';
import {
  type ExcelExportLabels,
  excelExportLabels,
  headerRow,
  REIMBURSEMENT_COLUMNS,
} from '~/services/excelWorkbookSchema';
import { withReportedOverlay } from '~/services/overlayPresence';
import type { TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';
import { allReceipts } from '~/utils/receiptList';
import { compareText } from '~/utils/transactionSorting';
import { buildXlsx, type XlsxCell, xlsxDate, type XlsxSheet } from '~/utils/xlsx';

/**
 * The expenses still waiting to be paid back, as a one-sheet workbook the user
 * can send with a claim. Built from the rows the Reimbursements page lists, so
 * the file and the page never disagree.
 */

/** Sheet layout. Pure: no DB, no file system. */
export function buildReimbursementSheet(
  pending: readonly TransactionWithRelations[],
  labels: ExcelExportLabels,
  sheetName: string,
): XlsxSheet {
  const rows = [...pending]
    // Oldest first, like the full export: a claim reads in the order spent.
    .sort((a, b) => compareText(a.date, b.date) || compareText(a.createdAt, b.createdAt))
    .map((transaction): XlsxCell[] => {
      const [category, subcategory] = transaction.categoryParentName
        ? [transaction.categoryParentName, transaction.categoryName ?? '']
        : [transaction.categoryName ?? '', ''];
      return [
        // The day it was spent where the user is, not the stored UTC day.
        xlsxDate(dayKeyFromIsoLocal(transaction.date)),
        category,
        subcategory,
        transaction.note ?? '',
        transaction.accountName ?? '',
        transaction.amount,
        transaction.currency,
        transaction.reportingAmount,
        transaction.reportingCurrency,
        // Any of its receipts (the first, or one after it).
        allReceipts(transaction.receiptUri, transaction.extraReceiptUris).length > 0
          ? labels.yes
          : labels.no,
      ];
    });
  return { name: sheetName, columns: headerRow(labels, REIMBURSEMENT_COLUMNS), rows };
}

export function reimbursementExportFileName(now: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return `money2time-reimbursements-${stamp}.xlsx`;
}

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** Whether the file reached the share sheet (false where sharing is unavailable). */
export async function exportPendingReimbursements(
  pending: readonly TransactionWithRelations[],
): Promise<boolean> {
  const title = I18n.t('reimbursements.title');
  const bytes = buildXlsx([buildReimbursementSheet(pending, excelExportLabels(), title)]);
  const file = new File(Paths.cache, reimbursementExportFileName(new Date()));
  if (file.exists) file.delete();
  await file.write(bytes);

  if (await Sharing.isAvailableAsync()) {
    await withReportedOverlay(() =>
      Sharing.shareAsync(file.uri, {
        mimeType: XLSX_MIME,
        dialogTitle: title,
        UTI: 'org.openxmlformats.spreadsheetml.sheet',
      }),
    );
    return true;
  }
  file.delete();
  return false;
}
