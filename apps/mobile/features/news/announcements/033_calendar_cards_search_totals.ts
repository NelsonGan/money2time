import type { FeatureAnnouncement } from '../featureAnnouncements';

// The Recurring page's calendar (#1044), instalment plans as stamped payment
// cards (#1050), and the settings search and display currency of #1042, which
// also moved Personalize into Display.
// Search has no button: it is a tap away on the Settings tab itself.
export const calendarCardsSearchTotalsAnnouncement: FeatureAnnouncement = {
  id: 'calendar_cards_search_totals_2026_12',
  i18nKey: 'calendar_cards_search_totals',
  announcementNumber: 33,
  releaseDate: '2026-12-24',
  pages: [
    { key: 'calendar', accent: 'primary', visual: 'recurringCalendar', cta: 'openRecurring' },
    { key: 'paymentCards', accent: 'success', visual: 'paymentCard', cta: 'openInstalments' },
    { key: 'search', accent: 'lavender', visual: 'settingsSearch' },
    { key: 'totals', accent: 'primary', visual: 'displayCurrency', cta: 'openDisplaySettings' },
  ],
};
