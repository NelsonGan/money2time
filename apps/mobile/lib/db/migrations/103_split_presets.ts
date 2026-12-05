import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

export const migration103SplitPresets: DbMigration = {
  version: 103,
  name: '103_split_presets',
  up(db) {
    // Saved offline split-bill friend group presets (`[{ id, name, members }]`).
    addColumnIfMissing(db, 'settings', 'split_presets_json', 'TEXT');
  },
};

export default migration103SplitPresets;
