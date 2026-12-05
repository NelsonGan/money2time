import type { FeatureAnnouncement } from '../featureAnnouncements';

// Tax Relief per return for Malaysia (#841) and Singapore (#842).
export const taxReliefAnnouncement: FeatureAnnouncement = {
  id: 'tax_relief_2026_12',
  i18nKey: 'tax_relief',
  announcementNumber: 29,
  releaseDate: '2026-12-05',
  pages: [{ key: 'overview', accent: 'success', visual: 'taxRelief', cta: 'openTaxRelief' }],
};
