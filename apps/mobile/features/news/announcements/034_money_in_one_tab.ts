import type { FeatureAnnouncement } from '../featureAnnouncements';

// The Accounts tab's eight pages and the Money settings page (#1091), which
// also took Goals, Recurring, Instalments and Tax Relief out of the bottom bar,
// and Budgeting out of Insights.
// The bar is last: a bar that had one of them is the default one again, and the
// page says how to open the app on it as before.
export const moneyInOneTabAnnouncement: FeatureAnnouncement = {
  id: 'money_in_one_tab_2026_12',
  i18nKey: 'money_in_one_tab',
  announcementNumber: 34,
  releaseDate: '2026-12-26',
  pages: [
    { key: 'oneTab', accent: 'primary', visual: 'moneyTab', cta: 'openAccountsTab' },
    { key: 'budget', accent: 'primary', visual: 'periodBudgets', cta: 'openBudget' },
    { key: 'order', accent: 'success', visual: 'moneyOrder', cta: 'openMoneySettings' },
    { key: 'bottomBar', accent: 'lavender', visual: 'barDefault', cta: 'openBottomBar' },
  ],
};
