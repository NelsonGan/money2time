import type { FeatureAnnouncement } from '../featureAnnouncements';

// The December 2026 Groups update: bills in their own currency with your own
// exchange rates per group (#897, #885), You lend / You owe on each bill
// (#892, #909), payments between any two members (#899, #920), pushes when a
// bill or payment includes you (#905) and the Insights tab (#928). Then times
// on transactions (#898) and zooming into receipts (#896).
export const groupsTimesReceiptsAnnouncement: FeatureAnnouncement = {
  id: 'groups_times_receipts_2026_12',
  i18nKey: 'groups_times_receipts',
  announcementNumber: 30,
  releaseDate: '2026-12-15',
  pages: [
    { key: 'groups', accent: 'sky', visual: 'groupsUpdate', cta: 'openGroups' },
    {
      key: 'transactionTime',
      accent: 'primary',
      visual: 'transactionTime',
      cta: 'openDisplaySettings',
    },
    { key: 'receiptZoom', accent: 'lavender', visual: 'receiptZoom' },
  ],
};
