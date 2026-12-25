import { parseTypedAmount } from '~/utils/typedAmount';

/** A saved amount as its field shows it: with three decimals, a zero more keeps them from grouping. */
export function allocationText(amount: number): string {
  return String(amount).replace(/(\.\d{3})$/, '$10');
}

/** A typed amount, or 0 when it is empty, not one, or not above zero. */
export function parseAllocationAmount(value: string, currency: string): number {
  return Math.max(0, parseTypedAmount(value, currency) ?? 0);
}

/** Whether something is typed that is not one amount. */
export function isBadAllocation(value: string, currency: string): boolean {
  return value.trim() !== '' && parseTypedAmount(value, currency) === null;
}
