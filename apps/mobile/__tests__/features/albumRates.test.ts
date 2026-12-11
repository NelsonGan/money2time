import {
  albumRatesInto,
  parseAlbumRates,
  rateTableWithAlbumRates,
  serializeAlbumRates,
  withAlbumRate,
} from '~/features/albums/lib/albumRates';
import { convert } from '~/utils/currency';

describe('album exchange rates', () => {
  it('round-trips through the album row and drops what the app never writes', () => {
    const rates = withAlbumRate(null, 'MYR', 'VND', 6000);
    expect(rates).toEqual({ base: 'MYR', rates: { VND: 6000 } });
    expect(parseAlbumRates(serializeAlbumRates(rates))).toEqual(rates);
    expect(serializeAlbumRates(null)).toBeNull();
    expect(parseAlbumRates('not json')).toBeNull();
    expect(
      parseAlbumRates(
        JSON.stringify({ base: 'MYR', rates: { VND: -1, THB: 'x', MYR: 2, usd: 4, JPY: 33 } }),
      ),
    ).toEqual({ base: 'MYR', rates: { JPY: 33 } });
  });

  it('sets one currency, puts the app’s back with null, and forgets rates of another main currency', () => {
    const both = withAlbumRate(withAlbumRate(null, 'MYR', 'VND', 6000), 'MYR', 'THB', 7.6);
    expect(both).toEqual({ base: 'MYR', rates: { VND: 6000, THB: 7.6 } });
    expect(withAlbumRate(both, 'MYR', 'VND', null)).toEqual({ base: 'MYR', rates: { THB: 7.6 } });
    expect(withAlbumRate({ base: 'MYR', rates: { THB: 7.6 } }, 'MYR', 'THB', null)).toBeNull();
    expect(withAlbumRate(both, 'SGD', 'VND', 19000)).toEqual({
      base: 'SGD',
      rates: { VND: 19000 },
    });
    expect(albumRatesInto(both, 'SGD')).toEqual({});
  });

  it('lays the album’s rates over the app’s table, in the table’s base too', () => {
    const table = { base: 'MYR', rates: { MYR: 1, VND: 6280, SGD: 0.3 }, asOfDate: null };
    const rates = { base: 'MYR', rates: { VND: 6000 } };
    expect(convert(60000, 'VND', 'MYR', rateTableWithAlbumRates(table, rates)).value).toBe(10);
    expect(rateTableWithAlbumRates(table, null)).toBe(table);
    const sgdTable = { base: 'SGD', rates: { SGD: 1, MYR: 1 / 0.3, VND: 20000 }, asOfDate: null };
    expect(convert(60000, 'VND', 'MYR', rateTableWithAlbumRates(sgdTable, rates)).value).toBe(10);
  });
});
