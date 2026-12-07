import type { FeatureAnnouncement } from '../featureAnnouncements';

// Shared albums renamed Groups, with their own tab on the Albums page and
// their website moved to groups.money2time.com (#826), since renamed
// group.money2time.com.
export const groupsTabAnnouncement: FeatureAnnouncement = {
  id: 'groups_tab_2026_12',
  i18nKey: 'groups_tab',
  announcementNumber: 28,
  releaseDate: '2026-12-02',
  pages: [{ key: 'groups', accent: 'sky', visual: 'groupsTab', cta: 'openGroups' }],
};
