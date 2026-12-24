import type { FeatureAnnouncement } from '../featureAnnouncements';

// Investment accounts (#1015), hashtags on transactions (#1003, #1006), card
// designs for every bank and wallet logo (#1013), card bill reminders per card
// (#1004) and advance payments covering loan instalments (#1009).
// The loan page is last with no button, so Done ends it: not everyone has one.
export const investmentsTagsCardsLoansAnnouncement: FeatureAnnouncement = {
  id: 'investments_tags_cards_loans_2026_12',
  i18nKey: 'investments_tags_cards_loans',
  announcementNumber: 32,
  releaseDate: '2026-12-22',
  pages: [
    { key: 'investments', accent: 'success', visual: 'investments', cta: 'openInvestments' },
    { key: 'tags', accent: 'primary', visual: 'transactionTags', cta: 'openAddTransaction' },
    { key: 'bankDesigns', accent: 'lavender', visual: 'bankDesigns', cta: 'openAccounts' },
    { key: 'billReminders', accent: 'sky', visual: 'billReminders', cta: 'openNotifications' },
    { key: 'loansAhead', accent: 'primary', visual: 'loansAhead' },
  ],
};
