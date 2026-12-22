import type { InvestmentAccountView } from '~/features/investments/hooks/useInvestmentAccounts';
import { overviewOf } from '~/features/investments/lib/investmentOverview';

const convert = (amount: number, from: string, to: string) =>
  from === to ? amount : from === 'USD' ? amount * 4 : amount / 4;
const view = (
  currency: string,
  value: number,
  invested: number,
  cash: number,
  oldestPriceDate: string | null,
  quantity = 1,
  live = false,
) =>
  ({
    account: { id: currency, currency },
    holdings: [
      { holding: { kind: 'stock', assetId: 'stock/apple' }, live, position: { quantity }, value },
    ],
    totals: { gain: value - invested, invested, income: 10, realisedGain: 5 },
    cash,
    balance: value + cash,
    oldestPriceDate,
  }) as unknown as InvestmentAccountView;

describe('overviewOf', () => {
  it('adds up accounts in one currency, with the stalest price among them', () => {
    const both = [view('MYR', 1000, 800, 100, '2026-12-19'), view('USD', 100, 50, 0, '2026-12-12')];
    expect(overviewOf(both, 'MYR', convert)).toEqual({
      currency: 'MYR',
      balance: 1500,
      gain: 400,
      gainRatio: 0.4,
      income: 50,
      realisedGain: 25,
      slices: [
        { kind: 'stock', value: 1400, ratio: 1400 / 1500 },
        { kind: 'cash', value: 100, ratio: 100 / 1500 },
      ],
      hasPrices: true,
      oldestPriceDate: '2026-12-12',
      liveAssetIds: [],
    });
  });

  it('asks for no price that comes by itself', () => {
    const live = view('USD', 100, 50, 0, null, 1, true);
    expect(overviewOf([live], 'USD', convert)).toMatchObject({
      hasPrices: false,
      liveAssetIds: ['stock/apple'],
    });
    expect(overviewOf([live, view('MYR', 1, 1, 0, '2026-12-19')], 'USD', convert)).toMatchObject({
      hasPrices: true,
      oldestPriceDate: '2026-12-19',
      liveAssetIds: ['stock/apple'],
    });
  });

  it('has no prices to update with nothing held', () => {
    expect(overviewOf([view('MYR', 0, 0, 50, null, 0)], 'MYR', convert)).toMatchObject({
      balance: 50,
      gainRatio: null,
      hasPrices: false,
      oldestPriceDate: null,
    });
    expect(overviewOf([], 'MYR', convert)).toMatchObject({
      balance: 0,
      slices: [],
      hasPrices: false,
    });
  });
});
