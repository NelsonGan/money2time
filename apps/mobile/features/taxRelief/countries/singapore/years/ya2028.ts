import type { SingaporeYearTable } from './types';
import { YA2027 } from './ya2027';

/**
 * YA2028 (income earned in 2027, filed in March–April 2028): carries forward
 * enacted law as of Budget 2026 (250% IPC donations extended through 31 Dec
 * 2029, resident tax bands and S$80,000 relief cap unchanged, senior worker
 * CPF contribution rates rise from 1 Jan 2027). Update once Budget 2027 is
 * announced.
 */
export const YA2028: SingaporeYearTable = {
  ...YA2027,
  year: 2027,
  ya: 2028,
  status: 'enacted',
  source:
    'Enacted IRAS rules as of Budget 2026 (250% donations through 31 Dec 2029; senior worker CPF rates rise from 1 Jan 2027)',
};
