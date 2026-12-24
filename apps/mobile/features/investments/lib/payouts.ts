import type { InvestmentHolding } from '~/types';

/** What the money a holding pays out is called; `rewards` come as more units instead. */
type PayoutName = 'dividend' | 'interest' | 'rent' | 'payout' | 'rewards';

type Paying = Pick<InvestmentHolding, 'kind' | 'unit'> &
  Partial<Pick<InvestmentHolding, 'assetId'>>;

/** Retirement savings that are paid interest, where most declare a dividend. */
const PAID_INTEREST: ReadonlySet<string | null | undefined> = new Set([
  'retirement/cpf',
  'retirement/epf-india',
  'retirement/ppf',
]);

/** What a holding pays, or null for one that pays nothing, as gold does. */
export function payoutOf(holding: Paying): PayoutName | null {
  switch (holding.kind) {
    case 'stock':
    case 'etf':
    case 'fund':
      return 'dividend';
    case 'bond':
    case 'savings':
      return 'interest';
    case 'property':
      return 'rent';
    case 'crypto':
      return 'rewards';
    case 'metal':
      return null;
    case 'retirement':
      return PAID_INTEREST.has(holding.assetId) ? 'interest' : 'dividend';
    default:
      return 'payout';
  }
}

/** The name of money already paid out, whatever the holding usually pays. */
export function paidOutName(holding: Paying): PayoutName {
  const name = payoutOf(holding);
  return name === null || name === 'rewards' ? 'payout' : name;
}

/**
 * Whether what it pays can stay in it, making it worth more: EPF, a fund or a
 * fixed deposit tracked by its worth. Rent is always paid to somebody.
 */
export function keepsPayouts(holding: Pick<InvestmentHolding, 'kind' | 'unit'>): boolean {
  return holding.unit === 'value' && holding.kind !== 'property';
}
