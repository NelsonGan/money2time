import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// A shared album's own exchange rates (README: Album members and shared
// albums).
// - albums.fx_rates_json: `{ "base": "MYR", "rates": { "VND": 6000 } }`, the
//   rates the user set for this album's bills (1 base = rate of each
//   currency), over the app's own. The user's entries for the album's bills
//   are converted at them. NULL (as every album starts) or a currency left
//   out uses the app's rate. The user's own, never the group's: everyone in
//   a group sets theirs.
export const migration106AlbumExchangeRates: DbMigration = {
  version: 106,
  name: '106_album_exchange_rates',
  up(db) {
    addColumnIfMissing(db, 'albums', 'fx_rates_json', 'TEXT');
  },
};

export default migration106AlbumExchangeRates;
