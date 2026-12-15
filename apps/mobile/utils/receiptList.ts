/**
 * Columns that keep a list of receipts (`transactions.extra_receipt_uris`,
 * `tax_claims.extra_receipt_uris`, migration 109) store it as a JSON array of
 * paths under user-assets/ (`["receipts/a.jpg","receipts/b.pdf"]`), or NULL
 * for none. The first receipt stays in the row's `receipt_uri`, so an older
 * app still sees one.
 */

/**
 * The asset refs a column value holds: one ref, or a JSON array of them for a
 * column that keeps a list. Anything else holds none.
 */
export function assetRefsInColumnValue(value: unknown): string[] {
  if (typeof value !== 'string' || !value) return [];
  if (!value.startsWith('[')) return [value];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string' && !!item)
      : [];
  } catch {
    return [];
  }
}

/** A receipt list as its column stores it: a JSON array, or null for none. */
export function receiptListColumnValue(list: readonly string[] | null | undefined): string | null {
  const kept = [...new Set((list ?? []).filter(Boolean))];
  return kept.length > 0 ? JSON.stringify(kept) : null;
}

/**
 * Every receipt a row keeps, in order: the first (`receipt_uri`), then the
 * rest. An older app may have cleared or replaced the first while the rest
 * stayed; repeats are dropped.
 */
export function allReceipts(
  first: string | null | undefined,
  rest: readonly string[] | null | undefined,
): string[] {
  return [...new Set([first ?? '', ...(rest ?? [])])].filter(Boolean);
}

/** A row's receipts split back into its two columns' values. */
export function splitReceipts(list: readonly string[]): {
  receiptUri: string | null;
  extraReceiptUris: string[];
} {
  const kept = [...new Set(list.filter(Boolean))];
  return { receiptUri: kept[0] ?? null, extraReceiptUris: kept.slice(1) };
}
