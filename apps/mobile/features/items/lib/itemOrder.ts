import type { Item, ItemsSort } from '~/types';

/**
 * How the Items page is sorted. Until the user picks, by purchase date, unless
 * they have dragged their items into an order: dragging numbers them from 0,
 * and one never dragged is below that (`itemsRepository`).
 */
export function itemsSortOf(
  chosen: ItemsSort | null,
  items: readonly Pick<Item, 'sortOrder'>[],
): ItemsSort {
  return chosen ?? (items.some((item) => (item.sortOrder ?? 0) >= 0) ? 'custom' : 'date');
}

/** The items as the page lists them. `items` come in their dragged order, which also breaks ties. */
export function sortItems<T extends Pick<Item, 'purchaseDate'>>(
  items: readonly T[],
  sort: ItemsSort,
): T[] {
  if (sort === 'custom') return [...items];
  return [...items].sort((a, b) =>
    a.purchaseDate === b.purchaseDate ? 0 : a.purchaseDate < b.purchaseDate ? 1 : -1,
  );
}
