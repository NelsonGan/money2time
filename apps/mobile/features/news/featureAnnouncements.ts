import { PRO_LIMITS } from '~/constants/proLimits';
import { RECURRING_CALENDAR_DESIGNS } from '~/constants/recurringCalendarDesigns';
import { MAX_RECEIPT_BATCH } from '~/features/transactions/lib/receiptScanBatch';
import { I18n } from '~/lib/i18n';
import { FREE_WIDGET_COUNT, WIDGET_COUNT } from '~/services/widgetRegistry';

import { FEATURE_ANNOUNCEMENTS } from './announcements';

/** Device capabilities an announcement can be gated on for the auto-popup. */
export type AnnouncementCapability = 'voice' | 'autoLog';

export interface FeatureAnnouncementPage {
  /** Page content key — copy resolves from `news.<announcement.i18nKey>.<key>`. */
  key: string;
  accent: 'primary' | 'success' | 'warning' | 'error' | 'lavender' | 'sky';
  visual?:
    | 'monthly'
    | 'quickAdd'
    | 'weekly'
    | 'calendar'
    | 'albums'
    | 'savings'
    | 'savingsHistory'
    | 'voice'
    | 'shareEarn'
    | 'accountLogos'
    | 'multiCurrency'
    | 'redesign'
    | 'appLock'
    | 'budget'
    | 'items'
    | 'receiptSplit'
    | 'addSplitSelector'
    | 'autoLog'
    | 'goals'
    | 'financialMonth'
    | 'excelExport'
    | 'backup'
    | 'iconStyle'
    | 'review'
    | 'loanAccount'
    | 'workingDays'
    | 'transactionFx'
    | 'mascots'
    | 'subscriptionLogos'
    | 'recurringForecast'
    | 'tutorials'
    | 'loanInstalment'
    | 'monthCycle'
    | 'liveEarnings'
    | 'appIcon'
    | 'loanInterest'
    | 'ricecal'
    | 'freeTrial'
    | 'freeAccounts'
    | 'transactionReorder'
    | 'homeCards'
    | 'itemIcons'
    | 'goalCovers'
    | 'androidScreenshot'
    | 'accountLabels'
    | 'amountSearch'
    | 'webDashboard'
    | 'notificationReview'
    | 'fasterScans'
    | 'cardDesigns'
    | 'bottomBar'
    | 'cloudSync'
    | 'ledgers'
    | 'sharedLedgers'
    | 'autoReview'
    | 'insightsRedesign'
    | 'instalmentPlans'
    | 'periodBudgets'
    | 'splitPartPayments'
    | 'batchScan'
    | 'archiveAccounts'
    | 'splitFriendPaid'
    | 'splitMethods'
    | 'albumIcons'
    | 'sharedAlbums'
    | 'locationTagging'
    | 'groupsTab'
    | 'taxRelief'
    | 'accountNotes'
    | 'reimbursementExport'
    | 'hideNetAssets'
    | 'groupsUpdate'
    | 'transactionTime'
    | 'receiptZoom'
    | 'mcpAssistants'
    | 'notificationTransfers'
    | 'receiptsExport'
    | 'bulkAlbum'
    | 'multiReceipts'
    | 'investments'
    | 'transactionTags'
    | 'bankDesigns'
    | 'billReminders'
    | 'loansAhead'
    | 'recurringCalendar'
    | 'paymentCard'
    | 'settingsSearch'
    | 'displayCurrency'
    | 'moneyTab'
    | 'moneyOrder'
    | 'barDefault'
    | 'newWidgets'
    | 'quickCategories'
    | 'customizeWidgets';
  /**
   * Optional call-to-action for this page. On the last page it replaces the
   * primary button; on earlier pages it sits above the Back/Next row so the
   * pager still works.
   */
  cta?:
    | 'openShareEarn'
    | 'openQuickEntrySettings'
    | 'openAutoLog'
    | 'openFirstDayOfMonth'
    | 'openExcelExport'
    | 'openAutoBackup'
    | 'openIconStyle'
    | 'openReview'
    | 'openAccounts'
    | 'openHourlyValueSettings'
    | 'openAddTransaction'
    | 'openRecurring'
    | 'openTutorials'
    | 'openLiveEarnings'
    | 'openAppIcon'
    | 'openRiceCal'
    | 'openProPaywall'
    | 'openWebDashboard'
    | 'openBottomBar'
    | 'openCloudSync'
    | 'openLedgers'
    | 'openNotificationReview'
    | 'openInsights'
    | 'openInstalments'
    | 'openBudget'
    | 'openSettleUp'
    | 'openScanReceipt'
    | 'openAlbums'
    | 'openGroups'
    | 'openLocations'
    | 'openTaxRelief'
    | 'openReimbursements'
    | 'openAccountsTab'
    | 'openMoneySettings'
    | 'openFriendGroups'
    | 'openDisplaySettings'
    | 'openMcp'
    | 'openReceipts'
    | 'openInvestments'
    | 'openNotifications'
    | 'openWidgets';
  /** Mark sponsored or promotional content clearly in the announcement panel. */
  badge?: 'ad';
  /**
   * Restrict this page to one platform. A page for a feature the other platform
   * cannot have (a Live Activity is iOS only) is dropped from the pager rather
   * than gating the whole announcement, which would hide the pages that do
   * apply. Filter with `announcementPagesForPlatform`.
   */
  platform?: 'ios' | 'android';
  /**
   * Interrupt a dismissal of this page with a confirmation, so the user has to
   * knowingly walk past it. `'backup'` reuses the onboarding backup warning and
   * only fires while the user has no cloud backup target (see the modal).
   */
  confirmDismiss?: 'backup';
  /**
   * Show this page only in a build with Cloud Sync, the way Settings shows MCP
   * only there. Filter with `announcementPagesForBuild`.
   */
  requiresCloudSync?: boolean;
  /**
   * Hide the "PRO" ribbon on the widget showcase. Use when a widget visual is
   * reused to illustrate an in-app (non-Pro) feature, e.g. the calendar home.
   */
  hidePro?: boolean;
}

export interface FeatureAnnouncement {
  id: string;
  /** i18n namespace for this announcement's copy under `news.<i18nKey>`. */
  i18nKey: string;
  releaseDate: string;
  announcementNumber: number;
  pages: FeatureAnnouncementPage[];
  /**
   * When set, the auto-popup only fires for users whose device supports this
   * capability. A 'voice'-gated announcement is still always listed in the
   * News screen; an 'autoLog'-gated one is also dropped from the News list on
   * devices that cannot run the iOS Shortcuts automations (see NewsScreen).
   */
  requiresCapability?: AnnouncementCapability;
}

/** Localized title shown in the News list and announcement summaries. */
export function announcementTitle(announcement: FeatureAnnouncement): string {
  return I18n.t(`news.${announcement.i18nKey}.title`);
}

/** Localized title for a single announcement page. */
export function announcementPageTitle(
  announcement: FeatureAnnouncement,
  page: FeatureAnnouncementPage,
): string {
  return I18n.t(`news.${announcement.i18nKey}.${page.key}.title`);
}

/** Localized body copy for a single announcement page. */
export function announcementPageBody(
  announcement: FeatureAnnouncement,
  page: FeatureAnnouncementPage,
): string {
  const key = `news.${announcement.i18nKey}.${page.key}.body`;
  if (announcement.i18nKey === 'pro_trial_accounts' && page.key === 'accounts') {
    return I18n.t(key, { count: PRO_LIMITS.FREE_MAX_ACCOUNTS });
  }
  if (announcement.i18nKey === 'auto_review_insights_instalments') {
    // Free-plan limits come from PRO_LIMITS, never from the copy.
    if (page.key === 'autoReview') {
      return I18n.t(key, { count: PRO_LIMITS.FREE_MAX_NOTIFICATION_AI_REVIEWS });
    }
    if (page.key === 'instalments') {
      return I18n.t(key, { count: PRO_LIMITS.FREE_MAX_INSTALMENT_PLANS });
    }
  }
  if (announcement.i18nKey === 'budgets_splits_scans_archive' && page.key === 'batchScan') {
    // The album pick limit comes from the scan code, never from the copy.
    return I18n.t(key, { count: MAX_RECEIPT_BATCH });
  }
  if (announcement.i18nKey === 'calendar_cards_search_totals' && page.key === 'calendar') {
    return I18n.t(key, { count: RECURRING_CALENDAR_DESIGNS.length });
  }
  if (announcement.i18nKey === 'widgets_your_way' && page.key === 'more') {
    return I18n.t(key, { count: WIDGET_COUNT, free: FREE_WIDGET_COUNT });
  }
  return I18n.t(key);
}

/** Localized disclosure shown above promotional announcement copy. */
export function announcementBadgeLabel(badge: NonNullable<FeatureAnnouncementPage['badge']>) {
  switch (badge) {
    case 'ad':
    default:
      return I18n.t('news.badge.ad');
  }
}

/**
 * The pages of an announcement that apply to the running platform.
 *
 * The platform is passed in rather than read from `react-native` here so this
 * module stays free of native imports and testable under the node environment.
 */
export function announcementPagesForPlatform(
  announcement: FeatureAnnouncement,
  platformOS: string,
): FeatureAnnouncementPage[] {
  return announcement.pages.filter((page) => !page.platform || page.platform === platformOS);
}

/**
 * The pages this build can show: a page for a Cloud Sync feature (MCP) is
 * dropped from a build without Cloud Sync, whose Settings has no way to it.
 */
export function announcementPagesForBuild(
  pages: readonly FeatureAnnouncementPage[],
  cloudSyncAvailable: boolean,
): FeatureAnnouncementPage[] {
  return pages.filter((page) => !page.requiresCloudSync || cloudSyncAvailable);
}

/** Where the Insights button lands: Trends is Pro, so a free user opens Breakdown. */
export function insightsCtaFocus(isPro: boolean): 'expense_trend' | 'expense_breakdown' {
  return isPro ? 'expense_trend' : 'expense_breakdown';
}

/**
 * Where the Auto-review button goes: the review page, whose card holds the
 * switch, once notification logging works; otherwise its setup in Automation,
 * since switching Auto-review on with nothing captured does nothing.
 */
export function notificationReviewCtaTarget(state: {
  /** This build has the review service (the card is hidden without it). */
  reviewAvailable: boolean;
  /** Android's switch is on, or notifications have been captured on either platform. */
  loggingSetUp: boolean;
}): 'review' | 'setup' {
  return state.reviewAvailable && state.loggingSetUp ? 'review' : 'setup';
}

/** Localized label for a page call-to-action button. */
export function announcementCtaLabel(cta: NonNullable<FeatureAnnouncementPage['cta']>): string {
  switch (cta) {
    case 'openQuickEntrySettings':
      return I18n.t('news.cta.open_quick_entry_settings');
    case 'openAutoLog':
      return I18n.t('news.cta.open_auto_log');
    case 'openFirstDayOfMonth':
      return I18n.t('news.cta.open_first_day_of_month');
    case 'openExcelExport':
      return I18n.t('news.cta.open_excel_export');
    case 'openAutoBackup':
      return I18n.t('news.cta.open_auto_backup');
    case 'openIconStyle':
      return I18n.t('news.cta.open_icon_style');
    case 'openReview':
      return I18n.t('news.cta.open_review');
    case 'openAccounts':
      return I18n.t('news.cta.open_accounts');
    case 'openHourlyValueSettings':
      return I18n.t('news.cta.open_hourly_value_settings');
    case 'openAddTransaction':
      return I18n.t('news.cta.open_add_transaction');
    case 'openRecurring':
      return I18n.t('news.cta.open_recurring');
    case 'openTutorials':
      return I18n.t('news.cta.open_tutorials');
    case 'openLiveEarnings':
      return I18n.t('news.cta.open_live_earnings');
    case 'openAppIcon':
      return I18n.t('news.cta.open_app_icon');
    case 'openRiceCal':
      return I18n.t('news.cta.open_ricecal');
    case 'openProPaywall':
      return I18n.t('news.cta.open_pro_paywall');
    case 'openWebDashboard':
      return I18n.t('web_dashboard.open_web');
    case 'openBottomBar':
      return I18n.t('news.cta.open_bottom_bar');
    case 'openCloudSync':
      return I18n.t('news.cta.open_cloud_sync');
    case 'openLedgers':
      return I18n.t('ledgers.manage');
    case 'openNotificationReview':
      return I18n.t('news.cta.open_notification_review');
    case 'openInsights':
      return I18n.t('news.cta.open_insights');
    case 'openInstalments':
      return I18n.t('news.cta.open_instalments');
    case 'openBudget':
      return I18n.t('news.cta.open_budget');
    case 'openSettleUp':
      return I18n.t('news.cta.open_settle_up');
    case 'openScanReceipt':
      return I18n.t('news.cta.open_scan_receipt');
    case 'openAlbums':
      return I18n.t('news.cta.open_albums');
    case 'openGroups':
      return I18n.t('news.cta.open_groups');
    case 'openLocations':
      return I18n.t('locations.map_turn_on');
    case 'openTaxRelief':
      return I18n.t('news.cta.open_tax_relief');
    case 'openReimbursements':
      return I18n.t('news.cta.open_reimbursements');
    case 'openAccountsTab':
      return I18n.t('news.cta.open_accounts_tab');
    case 'openMoneySettings':
      return I18n.t('news.cta.open_money');
    case 'openFriendGroups':
      return I18n.t('news.cta.open_friend_groups');
    case 'openDisplaySettings':
      return I18n.t('news.cta.open_display_settings');
    case 'openMcp':
      return I18n.t('news.cta.open_mcp');
    case 'openReceipts':
      return I18n.t('news.cta.open_receipts');
    case 'openInvestments':
      return I18n.t('news.cta.open_investments');
    case 'openNotifications':
      return I18n.t('news.cta.open_notifications');
    case 'openWidgets':
      return I18n.t('news.cta.open_widgets');
    case 'openShareEarn':
    default:
      return I18n.t('news.cta.open_share_earn');
  }
}

export { FEATURE_ANNOUNCEMENTS } from './announcements';

export function getFeatureAnnouncementsNewestFirst() {
  return [...FEATURE_ANNOUNCEMENTS].sort((a, b) => {
    const byDate = b.releaseDate.localeCompare(a.releaseDate);
    if (byDate !== 0) return byDate;
    return b.id.localeCompare(a.id);
  });
}

export function getLatestFeatureAnnouncement() {
  return getFeatureAnnouncementsNewestFirst()[0] ?? null;
}

export function getFeatureAnnouncementById(id: string) {
  return FEATURE_ANNOUNCEMENTS.find((announcement) => announcement.id === id) ?? null;
}

export function getLatestUnseenFeatureAnnouncement(
  seenIds: readonly string[],
  options: {
    availableCapabilities?: readonly AnnouncementCapability[];
    /**
     * Required rather than optional so a caller cannot silently opt out of the
     * platform check below: an announcement the popup opens but cannot draw is
     * unrecoverable for the session (see the comment on the filter).
     */
    platformOS: string;
  },
) {
  const seen = new Set(seenIds);
  const available = new Set(options.availableCapabilities ?? []);
  // Only consider announcements the user is eligible to see — a capability-gated
  // announcement is skipped (along with anything older it would shadow) on
  // devices that lack the capability, so the auto-popup never surfaces it there.
  //
  // An announcement whose every page is gated to the other platform is skipped
  // for the same reason, and this is the load-bearing half: the modal renders
  // nothing for one, but the caller has already marked the prompt visible, so
  // it would never be dismissed, never be marked seen, and would block the
  // cloud-backup prompt for the rest of the session.
  const latestEligible = getFeatureAnnouncementsNewestFirst().find(
    (announcement) =>
      (!announcement.requiresCapability || available.has(announcement.requiresCapability)) &&
      announcementPagesForPlatform(announcement, options.platformOS).length > 0,
  );
  if (!latestEligible) return null;
  return seen.has(latestEligible.id) ? null : latestEligible;
}
