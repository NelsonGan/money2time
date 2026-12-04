import type { MalaysiaYearTable } from './types';
import { YA2026 } from './ya2026';
import { YA2027 } from './ya2027';

export type { MalaysiaYearTable } from './types';

/** The years of assessment a Malaysian profile can be for, oldest first. */
export const MALAYSIA_YEAR_TABLES: readonly MalaysiaYearTable[] = [YA2026, YA2027];

export function malaysiaYearTable(year: number): MalaysiaYearTable | null {
  return MALAYSIA_YEAR_TABLES.find((table) => table.year === year) ?? null;
}
