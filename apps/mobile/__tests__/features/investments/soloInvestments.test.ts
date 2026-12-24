import {
  soloAccountIds,
  soloHoldingOf,
  withAccountNames,
} from '~/features/investments/lib/soloInvestments';
import type { InvestmentHolding } from '~/types';

const holding = (id: string, accountId: string, solo: boolean): InvestmentHolding => ({
  id,
  accountId,
  solo,
  kind: 'metal',
  name: 'Gold',
  symbol: 'XAU',
  logoId: 'metal/gold',
  unit: 'gram',
  currency: 'MYR',
  assetId: null,
  priceSource: 'manual',
  sortOrder: 0,
  createdAt: '',
  updatedAt: '',
  deletedAt: null,
});
const bars = holding('bars', 'gold', true);
const apple = holding('apple', 'moomoo', false);

describe('an investment on its own', () => {
  it('is told apart from a broker that holds one thing', () => {
    expect(soloHoldingOf('gold', [bars, apple])).toBe(bars);
    expect(soloHoldingOf('moomoo', [bars, apple])).toBeNull();
    expect([...soloAccountIds([bars, apple])]).toEqual(['gold']);
  });

  it('becomes a broker once anything else is in its account, so nothing is hidden', () => {
    const silver = holding('silver', 'gold', false);
    expect(soloHoldingOf('gold', [bars, silver])).toBeNull();
  });

  it('goes by its account’s name and logo; what a broker holds keeps its own', () => {
    const accounts = [
      { id: 'gold', name: 'Grandma’s bars', logoId: null },
      { id: 'moomoo', name: 'Moomoo', logoId: 'global/moomoo' },
    ];
    expect(withAccountNames([bars, apple], accounts)).toEqual([
      { ...bars, name: 'Grandma’s bars', logoId: null },
      apple,
    ]);
    const none = [apple];
    expect(withAccountNames(none, accounts)).toBe(none);
  });
});
