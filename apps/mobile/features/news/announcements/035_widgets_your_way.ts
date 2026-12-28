import type { FeatureAnnouncement } from '../featureAnnouncements';

// The widgets of #1105: nine new ones, Quick Add's wide size, and Settings >
// Widgets. It needs their store build, whose updates no older version gets.
export const widgetsYourWayAnnouncement: FeatureAnnouncement = {
  id: 'widgets_your_way_2026_12',
  i18nKey: 'widgets_your_way',
  announcementNumber: 35,
  releaseDate: '2026-12-28',
  pages: [
    { key: 'more', accent: 'primary', visual: 'newWidgets' },
    { key: 'quickAdd', accent: 'success', visual: 'quickCategories' },
    { key: 'customize', accent: 'primary', visual: 'customizeWidgets', cta: 'openWidgets' },
  ],
};
