import type { ItemRow, SettingsRow } from "./types";

/**
 * The items as the phone lists them (its `itemOrder.ts`): the newest purchase
 * first, or the order they were dragged into. Until one is chosen, a list that
 * was dragged (numbered from 0) keeps its order. An app from before the choice
 * sends no `items_sort` and only has the dragged order.
 */
export function orderItemRows(rows: readonly ItemRow[], settings: SettingsRow | undefined): ItemRow[] {
  const dragged = [...rows].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.name.localeCompare(b.name));
  if (!settings || settings.items_sort === undefined) return dragged;
  const sort = settings.items_sort ?? (rows.some((row) => (row.sort_order ?? 0) >= 0) ? "custom" : "date");
  if (sort !== "date") return dragged;
  const day = (row: ItemRow) => row.purchase_date ?? "";
  return dragged.sort((a, b) => (day(a) === day(b) ? 0 : day(a) < day(b) ? 1 : -1));
}
