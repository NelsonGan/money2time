import type { FeatureAnnouncement } from '../featureAnnouncements';

// Tax Relief for Malaysia (#841) and Singapore (#842), plus account notes,
// reimbursement spreadsheet export, and hiding only Net Assets (#840); then
// Friend groups for split bills and interest or fees on instalment plans.
export const taxReliefAnnouncement: FeatureAnnouncement = {
  id: 'tax_relief_2026_12',
  i18nKey: 'tax_relief',
  announcementNumber: 29,
  releaseDate: '2026-12-05',
  pages: [
    { key: 'overview', accent: 'success', visual: 'taxRelief', cta: 'openTaxRelief' },
    { key: 'accountNotes', accent: 'primary', visual: 'accountNotes', cta: 'openAccounts' },
    {
      key: 'reimbursementExport',
      accent: 'sky',
      visual: 'reimbursementExport',
      cta: 'openReimbursements',
    },
    { key: 'hideNetAssets', accent: 'lavender', visual: 'hideNetAssets', cta: 'openAccountsTab' },
    { key: 'friendGroups', accent: 'sky', visual: 'splitMethods', cta: 'openFriendGroups' },
    {
      key: 'instalmentFees',
      accent: 'primary',
      visual: 'instalmentPlans',
      cta: 'openInstalments',
    },
  ],
};
