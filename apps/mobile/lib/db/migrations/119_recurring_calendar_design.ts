import { addColumnIfMissing } from './helpers';
import type { DbMigration } from './types';

const migration: DbMigration = {
  version: 119,
  name: '119_recurring_calendar_design',
  up(db) {
    // The look of the Recurring page's calendar, picked in Recurring settings.
    // See constants/recurringCalendarDesigns.ts.
    addColumnIfMissing(
      db,
      'settings',
      'recurring_calendar_design',
      "TEXT NOT NULL DEFAULT 'spiral'",
    );
  },
};

export default migration;
