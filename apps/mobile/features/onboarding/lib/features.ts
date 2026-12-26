import { type MoneyPage, parseMoneyPages } from '~/features/money/lib/moneyPages';

/** Accounts counts as one: it is always picked. */
export const MAX_FEATURES = 4;

/** The picks after a tap on `page`, or null when it changes nothing. */
export function toggleFeature(picked: readonly MoneyPage[], page: MoneyPage): MoneyPage[] | null {
  if (page === 'accounts') return null;
  if (picked.includes(page)) return picked.filter((item) => item !== page);
  return picked.length >= MAX_FEATURES ? null : [...picked, page];
}

/**
 * Every page: the picked ones in the order they were tapped, then the rest as
 * they were. Picking nothing but Accounts leaves the order alone, so a replay
 * never undoes one set in Money settings.
 */
export function orderWithPicks(
  picked: readonly MoneyPage[],
  storedOrder: string | null,
): MoneyPage[] {
  const stored = parseMoneyPages(storedOrder);
  return picked.length > 1 ? [...new Set([...picked, ...stored])] : stored;
}
