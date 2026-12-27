import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

// settings.widget_prefs_json: how the home screen widgets look and what they
// show, chosen in Settings > Widgets. Null is the usual. See
// services/widgets/prefs.ts.
const migration: DbMigration = {
  version: 123,
  name: '123_widget_prefs',
  up(db) {
    addColumnIfMissing(db, 'settings', 'widget_prefs_json', 'TEXT');
  },
};

export default migration;
