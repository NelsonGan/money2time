import { type Filled, filledMoney, parseTypedAmount } from '~/utils/typedAmount';

/** The saved amounts a budget's fields were filled with, by category id. */
export type FilledAllocations = Readonly<Record<string, Filled | null>>;

export function fillAllocations(
  amounts: Record<string, number>,
  currency: string,
): FilledAllocations {
  return Object.fromEntries(
    Object.entries(amounts).map(([id, amount]) => [id, filledMoney(amount, currency)]),
  );
}

/** A typed amount, or 0 when it is empty, not one, or not above zero. */
export function parseAllocationAmount(
  value: string,
  currency: string,
  filled?: Filled | null,
): number {
  return Math.max(0, parseTypedAmount(value, currency, filled) ?? 0);
}

/** Whether something is typed that is not one amount. */
export function isBadAllocation(value: string, currency: string): boolean {
  return value.trim() !== '' && parseTypedAmount(value, currency) === null;
}
