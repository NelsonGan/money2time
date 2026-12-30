import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// settings.items_sort: 'date' (newest purchase first) or 'custom' (the order
// they were dragged into). Null is not chosen yet: see
// features/items/lib/itemOrder.ts.
const migration: DbMigration = {
  version: 124,
  name: '124_items_sort',
  up(db) {
    addColumnIfMissing(db, 'settings', 'items_sort', 'TEXT');
  },
};

export default migration;
