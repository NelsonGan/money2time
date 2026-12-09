import { groupCurrenciesToAdd } from '~/features/albums/lib/groupCurrencies';

const row = (currency: string, createdAt: string, deletedAt: string | null = null) => ({
  currency,
  createdAt,
  deletedAt,
});

describe('groupCurrenciesToAdd', () => {
  it('adds the currencies the group uses that the user lacks, oldest use first', () => {
    expect(
      groupCurrenciesToAdd(
        [row('JPY', '2026-12-03'), row('MYR', '2026-12-01'), row('THB', '2026-12-02')],
        [row('SGD', '2026-12-04'), row('JPY', '2026-12-05')],
        'MYR',
        ['USD'],
      ),
    ).toEqual(['THB', 'JPY', 'SGD']);
  });

  it('adds nothing when the user already has every currency', () => {
    expect(
      groupCurrenciesToAdd([row('MYR', '2026-12-01'), row('JPY', '2026-12-02')], [], 'MYR', [
        'JPY',
      ]),
    ).toEqual([]);
  });

  it('skips deleted bills and undone payments', () => {
    expect(
      groupCurrenciesToAdd(
        [row('JPY', '2026-12-01', '2026-12-02')],
        [row('THB', '2026-12-01', '2026-12-02')],
        'MYR',
        [],
      ),
    ).toEqual([]);
  });

  it('skips a currency the app does not know (group rows are written by anyone)', () => {
    expect(
      groupCurrenciesToAdd([row('ZZZ', '2026-12-01'), row('EUR', '2026-12-02')], [], 'MYR', []),
    ).toEqual(['EUR']);
  });
});
