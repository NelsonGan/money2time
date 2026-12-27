import { throughBands } from '../../lib/standard';

/**
 * The regional surcharge for 2026, in percent: up to 15,000, 28,000, 50,000
 * and above (Ministry of Finance, addregirpef). Trento and Bolzano set theirs
 * as provinces.
 */
const RATES = {
  abruzzo: ['Abruzzo', 1.67, 1.67, 2.87, 3.33],
  basilicata: ['Basilicata', 1.23, 1.23, 1.23, 1.23],
  bolzano: ['Bolzano', 1.23, 1.23, 1.23, 1.73],
  calabria: ['Calabria', 1.73, 1.73, 1.73, 1.73],
  campania: ['Campania', 1.73, 2.96, 3.2, 3.33],
  emilia: ['Emilia-Romagna', 1.33, 1.93, 2.78, 3.33],
  friuli: ['Friuli-Venezia Giulia', 0.7, 1.23, 1.23, 1.23],
  lazio: ['Lazio', 1.73, 3.33, 3.33, 3.33],
  liguria: ['Liguria', 1.23, 1.23, 3.18, 3.23],
  lombardia: ['Lombardia', 1.23, 1.58, 1.72, 1.73],
  marche: ['Marche', 1.23, 1.53, 1.7, 1.73],
  molise: ['Molise', 2.03, 2.23, 3.63, 3.63],
  piemonte: ['Piemonte', 1.62, 2.68, 3.31, 3.33],
  puglia: ['Puglia', 1.33, 2.13, 3.23, 3.33],
  sardegna: ['Sardegna', 1.23, 1.23, 1.23, 1.23],
  sicilia: ['Sicilia', 1.23, 1.23, 1.23, 1.23],
  toscana: ['Toscana', 1.42, 1.43, 3.32, 3.33],
  trento: ['Trento', 1.23, 1.23, 1.23, 1.73],
  umbria: ['Umbria', 1.73, 3.02, 3.12, 3.33],
  aosta: ['Valle d’Aosta', 1.23, 1.23, 1.23, 1.23],
  veneto: ['Veneto', 1.23, 1.23, 1.23, 1.23],
} as const satisfies Record<string, readonly [string, number, number, number, number]>;

export type RegionCode = keyof typeof RATES;

export const REGION_CODES = Object.keys(RATES) as RegionCode[];
export const REGION_NAMES = Object.fromEntries(
  REGION_CODES.map((code) => [code, RATES[code][0]]),
) as Record<RegionCode, string>;

interface Household {
  /** Dependent children of any age, those under 18, and those with a disability. */
  children: number;
  minors: number;
  disabledChildren: number;
  disabled: boolean;
  /** The part of the children this parent claims: a half, or all. */
  share: number;
}

/** A region's surcharge on taxable income, with the exemptions and credits it gives. */
export function regionalTax(
  region: RegionCode,
  /** Income after deductions, before them, and what is taxed apart, which one province counts too. */
  { taxable, total, apart }: { taxable: number; total: number; apart: number },
  { children, minors, disabledChildren, disabled, share }: Household,
): number {
  const [, one, two, three, four] = RATES[region];
  const scaled = throughBands(taxable, [
    [15_000, one / 100],
    [28_000, two / 100],
    [50_000, three / 100],
    [Infinity, four / 100],
  ]);
  const flat = (percent: number) => (taxable * percent) / 100;
  const less = (amount: number, from = scaled) => Math.max(0, from - amount);
  switch (region) {
    case 'aosta':
      return total <= 15_000 ? 0 : scaled;
    case 'bolzano': {
      const top = 125 * Math.min(1, Math.max(0, taxable - 50_000) / 25_000);
      return less((taxable + apart <= 90_000 ? 430.5 + 340 * children * share : 0) + top);
    }
    case 'campania':
      return taxable <= 28_000
        ? less(share * ((children > 1 ? 30 * children : 0) + 40 * disabledChildren))
        : scaled;
    case 'friuli':
      return taxable > 15_000 ? flat(1.23) : scaled;
    case 'lazio':
      return taxable <= 28_000 ? flat(1.73) : taxable <= 30_000 ? less(60) : scaled;
    case 'marche':
      return taxable <= 50_000 && disabledChildren > 0 ? flat(1.23) : scaled;
    case 'piemonte':
      return less(share * ((children > 2 ? 100 * children : 0) + 500 * disabledChildren));
    case 'puglia':
      return children > 3 ? less(share * (20 * children + 375 * disabledChildren)) : scaled;
    case 'sardegna':
      return taxable <= 50_000
        ? less(share * (200 * minors + 100 * Math.min(minors, disabledChildren)))
        : scaled;
    case 'trento':
      return taxable <= 30_000 ? 0 : taxable <= 50_000 ? less(246 * children * share) : scaled;
    case 'umbria':
      return taxable <= 28_000 ? flat(1.23) : taxable <= 50_000 ? less(150) : scaled;
    case 'veneto':
      return taxable <= 50_000 && (disabled || disabledChildren > 0) ? flat(0.9) : scaled;
    default:
      return scaled;
  }
}
