import type { SingaporeYearTable } from './types';
import { YA2027 } from './ya2027';
import { YA2028 } from './ya2028';

/** Every Singapore income year the app has rules for, oldest first. */
export const SINGAPORE_YEAR_TABLES: readonly SingaporeYearTable[] = [YA2027, YA2028];

export function singaporeYearTable(year: number): SingaporeYearTable | null {
  return SINGAPORE_YEAR_TABLES.find((table) => table.year === year) ?? null;
}

export type { SingaporeYearTable } from './types';
