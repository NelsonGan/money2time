import type { FeatureAnnouncement } from '../featureAnnouncements';

// AI assistants over MCP (#954, sign-in at mcp.money2time.com #969, receipt
// uploads #961 #970), matching transfer notifications (#977), exporting
// every receipt as one ZIP (#967), moving
// selected transactions to an album from the Update sheet (#973), and several
// receipts and PDFs on transactions and Tax Relief amounts (#946, previews #950).
// The album page is last: it has no button, so Done ends it, and Open Tax Relief
// gets the full-width row a long language needs.
export const assistantsReceiptsAlbumsAnnouncement: FeatureAnnouncement = {
  id: 'assistants_receipts_albums_2026_12',
  i18nKey: 'assistants_receipts_albums',
  announcementNumber: 31,
  releaseDate: '2026-12-17',
  pages: [
    {
      key: 'mcp',
      accent: 'primary',
      visual: 'mcpAssistants',
      cta: 'openMcp',
      requiresCloudSync: true,
    },
    {
      key: 'notificationTransfers',
      accent: 'success',
      visual: 'notificationTransfers',
      cta: 'openNotificationReview',
    },
    { key: 'receiptsExport', accent: 'sky', visual: 'receiptsExport', cta: 'openReceipts' },
    { key: 'multiReceipts', accent: 'success', visual: 'multiReceipts', cta: 'openTaxRelief' },
    { key: 'bulkAlbum', accent: 'lavender', visual: 'bulkAlbum' },
  ],
};
