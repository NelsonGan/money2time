/**
 * The receipts a backup row keeps: the first in `receipt_uri`, the rest in
 * `extra_receipt_uris` (a JSON array of paths, the app's migration 109;
 * absent from an older app). Read with the app's own helpers
 * (apps/mobile/utils/receiptList.ts), so a list here is the list on the phone.
 */
import { allReceipts, assetRefsInColumnValue } from "../../../../mobile/utils/receiptList.ts";

export type ReceiptColumns = {
  receipt_uri?: string | null;
  extra_receipt_uris?: string | null;
};

/**
 * Every receipt path a row keeps, first one first, repeats dropped. A list
 * that is not valid JSON holds no extras.
 */
export function rowReceipts(row: ReceiptColumns | null | undefined): string[] {
  if (!row) return [];
  return allReceipts(row.receipt_uri, assetRefsInColumnValue(row.extra_receipt_uris));
}
