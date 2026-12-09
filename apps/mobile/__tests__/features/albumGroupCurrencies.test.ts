import { groupCurrenciesInUse, groupCurrenciesToAdd } from '~/features/albums/lib/groupCurrencies';

const row = (currency: string, createdAt: string, deletedAt: string | null = null) => ({
  currency,
  createdAt,
  deletedAt,
});

describe('groupCurrenciesInUse', () => {
  it("lists the group's bill and payment currencies once each, oldest use first", () => {
    expect(
      groupCurrenciesInUse(
        [row('JPY', '2026-12-03'), row('MYR', '2026-12-01'), row('THB', '2026-12-02')],
        [row('SGD', '2026-12-04'), row('JPY', '2026-12-05')],
      ),
    ).toEqual(['MYR', 'THB', 'JPY', 'SGD']);
  });

  it('skips deleted bills and undone payments', () => {
    expect(
      groupCurrenciesInUse(
        [row('JPY', '2026-12-01', '2026-12-02')],
        [row('THB', '2026-12-01', '2026-12-02')],
      ),
    ).toEqual([]);
  });

  it('skips a currency the app does not know (group rows are written by anyone)', () => {
    expect(groupCurrenciesInUse([row('ZZZ', '2026-12-01'), row('EUR', '2026-12-02')], [])).toEqual([
      'EUR',
    ]);
  });
});

describe('groupCurrenciesToAdd', () => {
  it('adds the ones the user lacks, in order, never the main currency', () => {
    expect(groupCurrenciesToAdd(['MYR', 'THB', 'JPY', 'SGD'], 'MYR', ['USD', 'JPY'])).toEqual([
      'THB',
      'SGD',
    ]);
  });

  it('adds nothing when the user already has every currency', () => {
    expect(groupCurrenciesToAdd(['MYR', 'JPY'], 'MYR', ['JPY'])).toEqual([]);
  });
});
