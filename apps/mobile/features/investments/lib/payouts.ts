import type { InvestmentHolding } from '~/types';

/** What the money a holding pays out is called; `rewards` come as more units instead. */
export type PayoutName = 'dividend' | 'interest' | 'rent' | 'payout' | 'rewards';

/**
 * What a holding pays, or null for one that pays nothing. Gold pays nothing,
 * and what EPF or a pension declares stays in it, so its worth already has it.
 */
export function payoutOf(holding: Pick<InvestmentHolding, 'kind' | 'unit'>): PayoutName | null {
  switch (holding.kind) {
    case 'stock':
    case 'etf':
    case 'fund':
      return 'dividend';
    case 'bond':
      return 'interest';
    case 'property':
      return 'rent';
    case 'crypto':
      return 'rewards';
    case 'metal':
      return null;
    case 'retirement':
      return holding.unit === 'value' ? null : 'dividend';
    default:
      return 'payout';
  }
}

/** The name of money already paid out, whatever the holding usually pays. */
export function paidOutName(holding: Pick<InvestmentHolding, 'kind' | 'unit'>): PayoutName {
  const name = payoutOf(holding);
  return name === null || name === 'rewards' ? 'payout' : name;
}
