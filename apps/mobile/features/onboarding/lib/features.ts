import { type MoneyPage, parseMoneyPages } from '~/features/money/lib/moneyPages';

/** Accounts counts as one: it is always picked. */
export const MAX_FEATURES = 4;

/** What the step starts with: Accounts, and on a replay the order already chosen. */
export function initialFeatures(storedOrder: string | null): MoneyPage[] {
  if (!storedOrder) return ['accounts'];
  const others = parseMoneyPages(storedOrder).filter((page) => page !== 'accounts');
  return ['accounts', ...others.slice(0, MAX_FEATURES - 1)];
}

/** The picks after a tap on `page`, or null when it changes nothing. */
export function toggleFeature(picked: readonly MoneyPage[], page: MoneyPage): MoneyPage[] | null {
  if (page === 'accounts') return null;
  if (picked.includes(page)) return picked.filter((item) => item !== page);
  return picked.length >= MAX_FEATURES ? null : [...picked, page];
}

/** Every page: the picked ones in the order they were tapped, then the rest as they were. */
export function orderWithPicks(
  picked: readonly MoneyPage[],
  storedOrder: string | null,
): MoneyPage[] {
  return [...new Set([...picked, ...parseMoneyPages(storedOrder)])];
}
