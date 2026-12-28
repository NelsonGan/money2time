jest.mock('react', () => ({ useCallback: (callback: unknown) => callback }));
const mockAccounts = new Map<string, unknown>();
jest.mock('~/features/investments/hooks/useInvestmentAccounts', () => ({
  useInvestmentAccounts: () => mockAccounts,
}));
const mockPro = { isPro: false };
const mockPaywall = jest.fn();
jest.mock('~/context/ProContext', () => ({ useIsPro: () => mockPro.isPro }));
jest.mock('~/services/paywallNavigation', () => ({
  requestOpenPaywall: (source: string) => mockPaywall(source),
}));

import { PRO_LIMITS } from '~/constants/proLimits';
import { useHoldingGate as holdingGate } from '~/features/investments/hooks/useHoldingGate';
import type { InvestmentHolding } from '~/types';

const holding = (name: string) =>
  ({
    id: name,
    name,
    kind: 'stock',
    symbol: name,
    unit: 'share',
    currency: 'USD',
    assetId: null,
    interest: null,
  }) as InvestmentHolding;
const portfolio = (owned: string[], sold: string[] = [], solo = false) =>
  mockAccounts.set('p', {
    solo,
    holdings: [
      ...owned.map((name) => ({ holding: holding(name), position: { quantity: 1 } })),
      ...sold.map((name) => ({ holding: holding(name), position: { quantity: 0 } })),
    ],
  });

beforeEach(() => {
  mockAccounts.clear();
  mockPaywall.mockClear();
  mockPro.isPro = false;
});

describe('holdings in a portfolio on the free plan', () => {
  it('fits three, and opens the paywall for a fourth', () => {
    expect(PRO_LIMITS.FREE_MAX_PORTFOLIO_HOLDINGS).toBe(3);
    portfolio(['A', 'B']);
    expect(holdingGate()('p')).toBe(true);
    portfolio(['A', 'B', 'C']);
    expect(holdingGate()('p')).toBe(false);
    expect(mockPaywall).toHaveBeenCalledWith('portfolio_holdings');
  });

  it('leaves out what was sold', () => {
    portfolio(['A', 'B'], ['C', 'D']);
    expect(holdingGate()('p')).toBe(true);
  });

  it('takes more of what is already owned, but not of what was sold', () => {
    portfolio(['A', 'B', 'C'], ['D']);
    expect(holdingGate()('p', { ...holding('A'), id: 'elsewhere' })).toBe(true);
    expect(holdingGate()('p', { ...holding('D'), id: 'elsewhere' })).toBe(false);
  });

  it('counts each portfolio apart', () => {
    portfolio(['A', 'B', 'C']);
    mockAccounts.set('q', { solo: false, holdings: [] });
    expect(holdingGate()('q')).toBe(true);
  });

  it('never stops Pro or a single investment', () => {
    portfolio(['A', 'B', 'C', 'D']);
    mockPro.isPro = true;
    expect(holdingGate()('p')).toBe(true);
    mockPro.isPro = false;
    portfolio([], ['A'], true);
    expect(holdingGate()('p')).toBe(true);
    expect(mockPaywall).not.toHaveBeenCalled();
  });
});
