import type { FeatureAnnouncement } from '../featureAnnouncements';

// Shared albums became Groups and got their own tab on the Albums page
// (#826). The Groups website now lives at group.money2time.com.
export const groupsTabAnnouncement: FeatureAnnouncement = {
  id: 'groups_tab_2026_12',
  i18nKey: 'groups_tab',
  announcementNumber: 28,
  releaseDate: '2026-12-02',
  pages: [{ key: 'groups', accent: 'sky', visual: 'groupsTab', cta: 'openGroups' }],
};
