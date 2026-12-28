import { ArrowRight, ExternalLink, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, FatButton, Text, ThemeModal } from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { useCloudSyncEnabled } from '~/features/cloudSync/CloudSyncContext';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { paymentAlertCapturesRepository } from '~/lib/repositories/paymentAlertCapturesRepository';
import { requestRunAddAction } from '~/services/addActionNavigation';
import { requestOpenAlbumsTab } from '~/services/albumsNavigation';
import { triggerHaptic } from '~/services/haptics';
import { requestFocusInsight } from '~/services/insightsNavigation';
import { requestOpenMoneyPage } from '~/services/moneyNavigation';
import { isNotificationAiAvailable } from '~/services/notificationAi';
import { requestOpenPaymentAlerts } from '~/services/paymentAlertsNavigation';
import { requestOpenTab } from '~/services/tabNavigation';
import { WEB_DASHBOARD_URL } from '~/services/webDashboard.shared';
import { withColorAlpha } from '~/utils/color';

import {
  announcementBadgeLabel,
  announcementCtaLabel,
  announcementPageBody,
  announcementPagesForBuild,
  announcementPagesForPlatform,
  announcementPageTitle,
  type FeatureAnnouncement,
  type FeatureAnnouncementPage,
  insightsCtaFocus,
  notificationReviewCtaTarget,
} from '../featureAnnouncements';
import { riceCalStoreUrl } from '../riceCalLinks';
import { AccountLogoShowcase } from './AccountLogoShowcase';
import {
  AccountNotesShowcase,
  HideNetAssetsShowcase,
  ReimbursementExportShowcase,
} from './AccountsReimbursementsShowcases';
import { AddSplitShowcase } from './AddSplitShowcase';
import { AlbumShowcase } from './AlbumShowcase';
import { AppIconShowcase } from './AppIconShowcase';
import { AppLockShowcase } from './AppLockShowcase';
import {
  BottomBarShowcase,
  CardDesignsShowcase,
  FasterScansShowcase,
  NotificationReviewShowcase,
  WebDashboardShowcase,
} from './AppUpdatesShowcases';
import {
  BulkAlbumShowcase,
  McpAssistantsShowcase,
  MultiReceiptsShowcase,
  NotificationTransfersShowcase,
  ReceiptsExportShowcase,
} from './AssistantsReceiptsAlbumsShowcases';
import { AutoLogShowcase } from './AutoLogShowcase';
import {
  AutoReviewShowcase,
  InsightsRedesignShowcase,
  InstalmentPlanShowcase,
} from './AutoReviewInsightsInstalmentsShowcases';
import { BackupShowcase } from './BackupShowcase';
import { BudgetShowcase } from './BudgetShowcase';
import {
  ArchiveAccountsShowcase,
  BatchScanShowcase,
  PeriodBudgetsShowcase,
  SplitPartPaymentsShowcase,
} from './BudgetsSplitsScansArchiveShowcases';
import {
  DisplayCurrencyShowcase,
  PaymentCardShowcase,
  RecurringCalendarShowcase,
  SettingsSearchShowcase,
} from './CalendarCardsSearchTotalsShowcases';
import {
  CloudSyncShowcase,
  LedgersShowcase,
  SharedLedgersShowcase,
} from './CloudSyncLedgersShowcases';
import {
  GoalCoversShowcase,
  HomeCardsShowcase,
  ItemIconsShowcase,
  TransactionReorderShowcase,
} from './EverydayPersonalizationShowcases';
import { ExcelExportShowcase } from './ExcelExportShowcase';
import { FinancialMonthShowcase } from './FinancialMonthShowcase';
import { GoalsShowcase } from './GoalsShowcase';
import { GroupsTabShowcase } from './GroupsTabShowcase';
import {
  GroupsUpdateShowcase,
  ReceiptZoomShowcase,
  TransactionTimeShowcase,
} from './GroupsTimesReceiptsShowcases';
import { IconStyleShowcase } from './IconStyleShowcase';
import {
  BankDesignsShowcase,
  BillRemindersShowcase,
  InvestmentsShowcase,
  LoansAheadShowcase,
  TransactionTagsShowcase,
} from './InvestmentsTagsCardsLoansShowcases';
import { ItemsShowcase } from './ItemsShowcase';
import { LiveEarningsShowcase } from './LiveEarningsShowcase';
import { LoanAccountShowcase } from './LoanAccountShowcase';
import { LoanInstalmentShowcase } from './LoanInstalmentShowcase';
import { LoanInterestShowcase } from './LoanInterestShowcase';
import { LocationTaggingShowcase } from './LocationTaggingShowcase';
import { MascotsShowcase } from './MascotsShowcase';
import { BarDefaultShowcase, MoneyOrderShowcase, MoneyTabShowcase } from './MoneyInOneTabShowcases';
import { MonthCycleShowcase } from './MonthCycleShowcase';
import { MultiCurrencyShowcase } from './MultiCurrencyShowcase';
import { CustomizeWidgetsShowcase, NewWidgetsShowcase } from './NewWidgetsShowcases';
import { ReceiptSplitShowcase } from './ReceiptSplitShowcase';
import { RecurringForecastShowcase } from './RecurringForecastShowcase';
import { RedesignShowcase } from './RedesignShowcase';
import { ReviewShowcase } from './ReviewShowcase';
import { RiceCalShowcase } from './RiceCalShowcase';
import { ShareEarnShowcase } from './ShareEarnShowcase';
import {
  AlbumIconsShowcase,
  SharedAlbumsShowcase,
  SplitFriendPaidShowcase,
  SplitMethodsShowcase,
} from './SplitBillsAlbumIconsShowcases';
import { AndroidStoreIcon, AppleStoreIcon } from './StorePlatformIcons';
import { SubscriptionLogoShowcase } from './SubscriptionLogoShowcase';
import { TaxReliefShowcase } from './TaxReliefShowcase';
import { TransactionFxShowcase } from './TransactionFxShowcase';
import {
  AmountSearchShowcase,
  AndroidScreenshotShowcase,
  TransactionAccountsShowcase,
} from './TransactionUpdatesShowcases';
import { TrialAccountsShowcase } from './TrialAccountsShowcase';
import { TutorialsShowcase } from './TutorialsShowcase';
import { VoiceShowcase } from './VoiceShowcase';
import { WidgetShowcase, type WidgetShowcaseKind } from './WidgetShowcase';
import { WorkingDaysShowcase } from './WorkingDaysShowcase';

/** Where each announcement CTA leads; the News screen passes them straight through. */
export interface FeatureAnnouncementCtaHandlers {
  /** Invoked when a page with the `openShareEarn` CTA is confirmed. */
  onOpenShareEarn?: () => void;
  /** Invoked when a page with the `openQuickEntrySettings` CTA is confirmed. */
  onOpenQuickEntrySettings?: () => void;
  /** Invoked when a page with the `openAutoLog` CTA is confirmed. */
  onOpenAutoLog?: () => void;
  /** Invoked when a page with the `openFirstDayOfMonth` CTA is confirmed. */
  onOpenFirstDayOfMonth?: () => void;
  /** Invoked when a page with the `openExcelExport` CTA is confirmed. */
  onOpenExcelExport?: () => void;
  /** Invoked when a page with the `openAutoBackup` CTA is confirmed. */
  onOpenAutoBackup?: () => void;
  /** Invoked when a page with the `openIconStyle` CTA is confirmed. */
  onOpenIconStyle?: () => void;
  /** Invoked when a page with the `openReview` CTA is confirmed. */
  onOpenReview?: () => void;
  /** Invoked when a page links to account management. */
  onOpenAccounts?: () => void;
  /** Invoked when a page links to time display settings. */
  onOpenHourlyValueSettings?: () => void;
  /** Invoked when a page links to a fresh detailed transaction. */
  onOpenAddTransaction?: () => void;
  /** Invoked when a page links to the recurring commitments forecast. */
  onOpenRecurring?: () => void;
  /** Invoked when a page links to the tutorials library. */
  onOpenTutorials?: () => void;
  /** Invoked when a page links to the live earnings Live Activity. */
  onOpenLiveEarnings?: () => void;
  /** Invoked when a page links to the app icon picker. */
  onOpenAppIcon?: () => void;
  /** Invoked when a page links to the Pro plan selection page. */
  onOpenProPaywall?: () => void;
  /** Invoked when a page links to the bottom bar editor. */
  onOpenBottomBar?: () => void;
  /** Invoked when a page links to Settings > Cloud Sync. */
  onOpenCloudSync?: () => void;
  /** Invoked when a page links to Manage ledgers. */
  onOpenLedgers?: () => void;
  /** Switch to the Insights tab; the modal picks the page (Trends or Breakdown). */
  onOpenInsights?: () => void;
  /** Open Settings › Instalments. */
  onOpenInstalments?: () => void;
  /** Open Who owes you (Settle Up). */
  onOpenSettleUp?: () => void;
  /** Open Settings > Display, where Locations lives. */
  onOpenLocations?: () => void;
  /** Open Settings > Tax relief. */
  onOpenTaxRelief?: () => void;
  /** Open Settings > Reimbursements. */
  onOpenReimbursements?: () => void;
  /** Open the Money settings, where the pages are put in order. */
  onOpenMoneySettings?: () => void;
  /** Open Friend groups (from Balances). */
  onOpenFriendGroups?: () => void;
  /** Open Settings > Display, where Show time lives. */
  onOpenDisplaySettings?: () => void;
  /** Open Settings > MCP, where an assistant is connected. */
  onOpenMcp?: () => void;
  /** Open the Receipts page, where Export lives. */
  onOpenReceipts?: () => void;
  /** Open Settings > Notifications, where card bill reminders are set. */
  onOpenNotifications?: () => void;
  /** Open Settings > Widgets, where their look and content are chosen. */
  onOpenWidgets?: () => void;
}

interface FeatureAnnouncementModalProps extends FeatureAnnouncementCtaHandlers {
  announcement: FeatureAnnouncement | null;
  visible: boolean;
  onDismiss: () => void;
}

const MODAL_HORIZONTAL = 16;
const PANEL_PADDING = 18;

function resolveAccentColor(
  page: FeatureAnnouncementPage,
  colors: ReturnType<typeof useThemeColors>,
) {
  switch (page.accent) {
    case 'success':
      return colors.success;
    case 'warning':
      return colors.accent;
    case 'error':
      return colors.error;
    case 'lavender':
      return colors.lavender;
    case 'sky':
      return colors.sky;
    case 'primary':
    default:
      return colors.primary;
  }
}

function visualToKind(visual: FeatureAnnouncementPage['visual']): WidgetShowcaseKind {
  switch (visual) {
    case 'quickAdd':
      return 'quickAdd';
    case 'weekly':
      return 'weekly';
    case 'calendar':
      return 'calendar';
    case 'savings':
      return 'savings';
    case 'savingsHistory':
      return 'savingsHistory';
    case 'quickCategories':
      return 'quickCategories';
    case 'monthly':
    default:
      return 'monthly';
  }
}

export function FeatureAnnouncementModal({
  announcement,
  visible,
  onDismiss,
  onOpenShareEarn,
  onOpenQuickEntrySettings,
  onOpenAutoLog,
  onOpenFirstDayOfMonth,
  onOpenExcelExport,
  onOpenAutoBackup,
  onOpenIconStyle,
  onOpenReview,
  onOpenAccounts,
  onOpenHourlyValueSettings,
  onOpenAddTransaction,
  onOpenRecurring,
  onOpenTutorials,
  onOpenLiveEarnings,
  onOpenAppIcon,
  onOpenProPaywall,
  onOpenBottomBar,
  onOpenCloudSync,
  onOpenLedgers,
  onOpenInsights,
  onOpenInstalments,
  onOpenSettleUp,
  onOpenLocations,
  onOpenTaxRelief,
  onOpenReimbursements,
  onOpenMoneySettings,
  onOpenFriendGroups,
  onOpenDisplaySettings,
  onOpenMcp,
  onOpenReceipts,
  onOpenNotifications,
  onOpenWidgets,
}: FeatureAnnouncementModalProps) {
  const colors = useThemeColors();
  const { settings, paymentAlertPrefs } = useApp();
  const isPro = useIsPro();
  const cloudSyncEnabled = useCloudSyncEnabled();
  const insets = useSafeAreaInsets();
  // A readable column on a wide screen (iPad, the open iPhone Duo).
  const sheetColumnStyle = useSheetColumnStyle();
  const { width: windowWidth } = useWindowDimensions();
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    if (visible) {
      setPageIndex(0);
    }
  }, [announcement?.id, visible]);

  // A page for a feature this platform cannot have (a Live Activity off iOS)
  // is dropped, so the pager, the dots and Done all count the real pages.
  // A Cloud Sync page (MCP) is dropped too in a build without Cloud Sync.
  const pages = useMemo(
    () =>
      announcement
        ? announcementPagesForBuild(
            announcementPagesForPlatform(announcement, Platform.OS),
            cloudSyncEnabled,
          )
        : [],
    [announcement, cloudSyncEnabled],
  );

  const page = pages[pageIndex] ?? null;
  const pageCount = pages.length;
  const isLastPage = pageIndex >= pageCount - 1;
  const accentColor = useMemo(
    () => (page ? resolveAccentColor(page, colors) : colors.primary),
    [colors, page],
  );

  if (!announcement || !page) {
    return null;
  }

  // Match the dev preview width so the calendar grid renders full (7 columns,
  // all rows, income + expense) instead of being squished.
  const showcaseWidth = Math.min(
    338,
    windowWidth - insets.left - insets.right - MODAL_HORIZONTAL * 2 - PANEL_PADDING * 2,
  );

  // A page CTA is only live when its handler is wired — otherwise the page
  // falls back to the normal Done/Next flow.
  const ctaHandlers: Record<
    NonNullable<FeatureAnnouncementPage['cta']>,
    (() => void) | undefined
  > = {
    openShareEarn: onOpenShareEarn,
    openQuickEntrySettings: onOpenQuickEntrySettings,
    openAutoLog: onOpenAutoLog,
    openFirstDayOfMonth: onOpenFirstDayOfMonth,
    openExcelExport: onOpenExcelExport,
    openAutoBackup: onOpenAutoBackup,
    openIconStyle: onOpenIconStyle,
    openReview: onOpenReview,
    openAccounts: onOpenAccounts,
    openHourlyValueSettings: onOpenHourlyValueSettings,
    openAddTransaction: onOpenAddTransaction,
    openRecurring: onOpenRecurring,
    openTutorials: onOpenTutorials,
    openLiveEarnings: onOpenLiveEarnings,
    openAppIcon: onOpenAppIcon,
    openProPaywall: onOpenProPaywall,
    openBottomBar: onOpenBottomBar,
    openCloudSync: onOpenCloudSync,
    openLedgers: onOpenLedgers,
    // Trends is Pro: a free user lands on Breakdown, not on its lock screen.
    openInsights: onOpenInsights
      ? () => {
          requestFocusInsight(insightsCtaFocus(isPro));
          onOpenInsights();
        }
      : undefined,
    openInstalments: onOpenInstalments,
    openSettleUp: onOpenSettleUp,
    openLocations: onOpenLocations,
    openTaxRelief: onOpenTaxRelief,
    openReimbursements: onOpenReimbursements,
    openAccountsTab: () => requestOpenMoneyPage('accounts'),
    openMoneySettings: onOpenMoneySettings,
    openFriendGroups: onOpenFriendGroups,
    openDisplaySettings: onOpenDisplaySettings,
    // Its page only shows in a build with Cloud Sync (see the pages above).
    openMcp: onOpenMcp,
    openReceipts: onOpenReceipts,
    openNotifications: onOpenNotifications,
    openWidgets: onOpenWidgets,
    // Pages of the Accounts tab, reached through its bridge.
    openInvestments: () => requestOpenMoneyPage('investments'),
    openBudget: () => requestOpenMoneyPage('budget'),
    // Scan receipt is one of the + button's flows, reached through its bridge.
    // Calendar first: its banner is the card that shows the batch's progress.
    openScanReceipt: () => {
      requestOpenTab('calendar');
      requestRunAddAction('scan');
    },
    // Albums is a tab, switched to through its bridge from every caller.
    openAlbums: () => requestOpenTab('albums'),
    // The Albums page on its Groups tab, through the page's own bridge.
    openGroups: () => requestOpenAlbumsTab('groups'),
    // The review page is a root route, reached through its bridge from every
    // caller; without notification logging the button opens its setup instead.
    openNotificationReview: () => {
      const target = notificationReviewCtaTarget({
        reviewAvailable: isNotificationAiAvailable(),
        loggingSetUp:
          paymentAlertPrefs.alertsEnabled ||
          paymentAlertCapturesRepository
            .listSince(new Date(0).toISOString())
            .some((capture) => capture.channel !== 'apple_pay'),
      });
      if (target === 'setup' && onOpenAutoLog) onOpenAutoLog();
      else requestOpenPaymentAlerts({ screen: 'NotificationHistory' });
    },
    openRiceCal: () => {
      void Linking.openURL(riceCalStoreUrl(Platform.OS)).catch(() => undefined);
    },
    openWebDashboard: () => {
      void Linking.openURL(WEB_DASHBOARD_URL).catch(() => undefined);
    },
  };
  const activeCta = page.cta ?? null;
  const ctaHandler = activeCta ? ctaHandlers[activeCta] : undefined;
  // On the last page the CTA *is* the primary button. On an earlier page it sits
  // above the footer instead, so Next still advances the pager.
  const ctaIsPrimary = isLastPage && !!ctaHandler;
  const secondaryCta = !isLastPage && ctaHandler ? activeCta : null;
  const isRiceCalCta = activeCta === 'openRiceCal';
  // CTAs that leave the app get the external-link glyph instead of an arrow.
  const isExternalCta = isRiceCalCta || activeCta === 'openWebDashboard';
  const riceCalPlatformIcon =
    Platform.OS === 'android' ? (
      <AndroidStoreIcon color="#fff" cutoutColor={accentColor} />
    ) : Platform.OS === 'ios' ? (
      <AppleStoreIcon color="#fff" />
    ) : undefined;

  const handleCta = () => {
    if (!activeCta || !ctaHandler) return;
    void triggerHaptic('selection');
    onDismiss();
    ctaHandler();
  };

  // A page can ask us to interrupt its dismissal. The backup warning is only
  // worth showing to users whose data has no cloud copy — someone already
  // backing up to iCloud or Drive gets the plain close.
  const isOnCloudBackup = settings.autoBackupEnabled && settings.autoBackupTarget !== 'local';
  const warnOnDismiss = page.confirmDismiss === 'backup' && !isOnCloudBackup && !!ctaHandler;
  const backupProvider =
    Platform.OS === 'ios'
      ? I18n.t('onboarding.backup.provider_icloud')
      : I18n.t('onboarding.backup.provider_google');

  const handleDismissRequest = () => {
    if (!warnOnDismiss) {
      onDismiss();
      return;
    }
    void triggerHaptic('selection');
    Alert.alert(
      I18n.t('onboarding.backup.confirm_title'),
      I18n.t('onboarding.backup.confirm_message', { provider: backupProvider }),
      [
        {
          text: I18n.t('onboarding.backup.confirm_enable'),
          style: 'default',
          onPress: handleCta,
        },
        {
          text: I18n.t('onboarding.backup.confirm_skip'),
          style: 'destructive',
          onPress: () => {
            void triggerHaptic('selection');
            onDismiss();
          },
        },
      ],
    );
  };

  const handlePrevious = () => {
    if (pageIndex <= 0) return;
    void triggerHaptic('selection');
    setPageIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    void triggerHaptic('selection');
    if (isLastPage) {
      handleDismissRequest();
      return;
    }
    setPageIndex((prev) => Math.min(pageCount - 1, prev + 1));
  };

  return (
    <ThemeModal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={handleDismissRequest}
    >
      <View
        className="flex-1 justify-end bg-black/50"
        // Clear of the iPhone Duo's side strip, which takes the taps under it.
        style={{
          paddingTop: insets.top + spacing.md,
          paddingBottom: insets.bottom + spacing.md,
          paddingLeft: insets.left + MODAL_HORIZONTAL,
          paddingRight: insets.right + MODAL_HORIZONTAL,
        }}
      >
        <View
          className="overflow-hidden rounded-[30px] border border-border/30 bg-background shadow-float"
          style={[sheetColumnStyle, styles.sheet]}
        >
          {/* A page taller than the screen (a long language on a small phone)
              scrolls its preview and copy, and its buttons stay in view below.
              Keyed by page, so Next or Back always opens a page at its top. */}
          <ScrollView key={page.key} style={styles.scroll} bounces={false}>
            {/* In the scroll, over the hero panel: it never covers the copy. */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={I18n.t('common.close')}
              onPress={handleDismissRequest}
              hitSlop={8}
              style={[
                styles.closeBtn,
                { backgroundColor: colors.card, borderColor: withColorAlpha(colors.text, 0.08) },
              ]}
            >
              <X size={17} color={colors.textSoft} />
            </Pressable>
            {/* Hero panel — progress dots and the real widget preview sit on the
              tinted panel so there is no white bar at the top. */}
            <View style={[styles.panel, { backgroundColor: withColorAlpha(accentColor, 0.1) }]}>
              {pageCount > 1 ? (
                <View style={styles.dotsRow}>
                  {pages.map((item, index) => (
                    <View
                      key={item.key}
                      style={[
                        styles.dot,
                        {
                          width: index === pageIndex ? 18 : 7,
                          backgroundColor:
                            index === pageIndex ? accentColor : withColorAlpha(colors.text, 0.16),
                        },
                      ]}
                    />
                  ))}
                </View>
              ) : null}
              <View style={styles.showcaseSlot}>
                {page.visual === 'newWidgets' ? (
                  <NewWidgetsShowcase width={showcaseWidth} />
                ) : page.visual === 'customizeWidgets' ? (
                  <CustomizeWidgetsShowcase width={showcaseWidth} />
                ) : page.visual === 'recurringCalendar' ? (
                  <RecurringCalendarShowcase width={showcaseWidth} />
                ) : page.visual === 'paymentCard' ? (
                  <PaymentCardShowcase
                    width={Math.round(showcaseWidth * 0.92)}
                    tint={withColorAlpha(accentColor, 0.1)}
                  />
                ) : page.visual === 'settingsSearch' ? (
                  <SettingsSearchShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'displayCurrency' ? (
                  <DisplayCurrencyShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'moneyTab' ? (
                  <MoneyTabShowcase width={Math.round(showcaseWidth * 0.96)} />
                ) : page.visual === 'moneyOrder' ? (
                  <MoneyOrderShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'barDefault' ? (
                  <BarDefaultShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'investments' ? (
                  <InvestmentsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'transactionTags' ? (
                  <TransactionTagsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'bankDesigns' ? (
                  <BankDesignsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'billReminders' ? (
                  <BillRemindersShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'loansAhead' ? (
                  <LoansAheadShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'mcpAssistants' ? (
                  <McpAssistantsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'notificationTransfers' ? (
                  <NotificationTransfersShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'receiptsExport' ? (
                  <ReceiptsExportShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'bulkAlbum' ? (
                  <BulkAlbumShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'multiReceipts' ? (
                  <MultiReceiptsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'groupsUpdate' ? (
                  <GroupsUpdateShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'transactionTime' ? (
                  <TransactionTimeShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'receiptZoom' ? (
                  <ReceiptZoomShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'taxRelief' ? (
                  <TaxReliefShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'accountNotes' ? (
                  <AccountNotesShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'reimbursementExport' ? (
                  <ReimbursementExportShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'hideNetAssets' ? (
                  <HideNetAssetsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'groupsTab' ? (
                  <GroupsTabShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'locationTagging' ? (
                  <LocationTaggingShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'sharedAlbums' ? (
                  <SharedAlbumsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'splitFriendPaid' ? (
                  <SplitFriendPaidShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'splitMethods' ? (
                  <SplitMethodsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'albumIcons' ? (
                  <AlbumIconsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'periodBudgets' ? (
                  <PeriodBudgetsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'splitPartPayments' ? (
                  <SplitPartPaymentsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'batchScan' ? (
                  <BatchScanShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'archiveAccounts' ? (
                  <ArchiveAccountsShowcase width={Math.round(showcaseWidth * 0.86)} />
                ) : page.visual === 'autoReview' ? (
                  <AutoReviewShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'insightsRedesign' ? (
                  <InsightsRedesignShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'instalmentPlans' ? (
                  <InstalmentPlanShowcase width={Math.round(showcaseWidth * 0.86)} />
                ) : page.visual === 'cloudSync' ? (
                  <CloudSyncShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'ledgers' ? (
                  <LedgersShowcase width={Math.round(showcaseWidth * 0.86)} />
                ) : page.visual === 'sharedLedgers' ? (
                  <SharedLedgersShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'webDashboard' ? (
                  <WebDashboardShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'notificationReview' ? (
                  <NotificationReviewShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'fasterScans' ? (
                  <FasterScansShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'cardDesigns' ? (
                  <CardDesignsShowcase width={Math.round(showcaseWidth * 0.8)} />
                ) : page.visual === 'bottomBar' ? (
                  <BottomBarShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'androidScreenshot' ? (
                  <AndroidScreenshotShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'accountLabels' ? (
                  <TransactionAccountsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'amountSearch' ? (
                  <AmountSearchShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'monthCycle' ? (
                  <MonthCycleShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'transactionReorder' ? (
                  <TransactionReorderShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'homeCards' ? (
                  <HomeCardsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'itemIcons' ? (
                  <ItemIconsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'goalCovers' ? (
                  <GoalCoversShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'freeTrial' || page.visual === 'freeAccounts' ? (
                  <TrialAccountsShowcase
                    kind={page.visual === 'freeTrial' ? 'trial' : 'accounts'}
                    width={Math.round(showcaseWidth * 0.92)}
                  />
                ) : page.visual === 'ricecal' ? (
                  <RiceCalShowcase width={Math.round(showcaseWidth * 0.96)} />
                ) : page.visual === 'liveEarnings' ? (
                  <LiveEarningsShowcase width={Math.round(showcaseWidth * 0.96)} />
                ) : page.visual === 'appIcon' ? (
                  <AppIconShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'loanInterest' ? (
                  <LoanInterestShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'subscriptionLogos' ? (
                  <SubscriptionLogoShowcase width={Math.round(showcaseWidth * 0.96)} />
                ) : page.visual === 'recurringForecast' ? (
                  <RecurringForecastShowcase width={Math.round(showcaseWidth * 0.96)} />
                ) : page.visual === 'tutorials' ? (
                  <TutorialsShowcase width={Math.round(showcaseWidth * 0.94)} />
                ) : page.visual === 'loanInstalment' ? (
                  <LoanInstalmentShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'review' ? (
                  <ReviewShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'loanAccount' ? (
                  <LoanAccountShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'workingDays' ? (
                  <WorkingDaysShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'transactionFx' ? (
                  <TransactionFxShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'mascots' ? (
                  <MascotsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'iconStyle' ? (
                  <IconStyleShowcase width={Math.round(showcaseWidth * 0.96)} />
                ) : page.visual === 'backup' ? (
                  <BackupShowcase width={Math.round(showcaseWidth * 0.8)} />
                ) : page.visual === 'goals' ? (
                  <GoalsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'financialMonth' ? (
                  <FinancialMonthShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'excelExport' ? (
                  <ExcelExportShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'voice' ? (
                  <VoiceShowcase width={Math.round(showcaseWidth * 0.84)} />
                ) : page.visual === 'shareEarn' ? (
                  <ShareEarnShowcase width={Math.round(showcaseWidth * 0.9)} />
                ) : page.visual === 'albums' ? (
                  <AlbumShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'budget' ? (
                  <BudgetShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'items' ? (
                  <ItemsShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'receiptSplit' ? (
                  <ReceiptSplitShowcase width={Math.round(showcaseWidth * 0.88)} />
                ) : page.visual === 'addSplitSelector' ? (
                  <AddSplitShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'autoLog' ? (
                  <AutoLogShowcase width={Math.round(showcaseWidth * 0.9)} />
                ) : page.visual === 'accountLogos' ? (
                  <AccountLogoShowcase width={Math.round(showcaseWidth * 0.9)} />
                ) : page.visual === 'multiCurrency' ? (
                  <MultiCurrencyShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'redesign' ? (
                  <RedesignShowcase width={Math.round(showcaseWidth * 0.92)} />
                ) : page.visual === 'appLock' ? (
                  <AppLockShowcase width={Math.round(showcaseWidth * 0.72)} />
                ) : (
                  <WidgetShowcase
                    kind={visualToKind(page.visual)}
                    width={showcaseWidth}
                    hidePro={page.hidePro}
                  />
                )}
              </View>
            </View>

            <View style={styles.bodyCopy}>
              <View style={styles.textArea}>
                {page.badge ? (
                  <View
                    className="mb-2 self-start rounded-full border px-2.5 py-1"
                    style={{
                      backgroundColor: withColorAlpha(accentColor, 0.12),
                      borderColor: withColorAlpha(accentColor, 0.24),
                    }}
                  >
                    <Text variant="label" style={{ color: accentColor }}>
                      {announcementBadgeLabel(page.badge)}
                    </Text>
                  </View>
                ) : null}
                <Text variant="heading" style={{ color: colors.text }}>
                  {announcementPageTitle(announcement, page)}
                </Text>
                <Text variant="friendly" tone="muted" className="mt-2">
                  {announcementPageBody(announcement, page)}
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.bodyFooter}>
            {secondaryCta ? (
              <Pressable
                accessibilityRole="button"
                onPress={handleCta}
                style={[
                  styles.secondaryCta,
                  {
                    backgroundColor: withColorAlpha(accentColor, 0.12),
                    borderColor: withColorAlpha(accentColor, 0.24),
                  },
                ]}
                className="active:opacity-80"
              >
                <Text variant="bodyStrong" numberOfLines={1} style={{ color: accentColor }}>
                  {announcementCtaLabel(secondaryCta)}
                </Text>
                {isExternalCta ? (
                  <ExternalLink size={16} color={accentColor} />
                ) : (
                  <ArrowRight size={16} color={accentColor} />
                )}
              </Pressable>
            ) : null}
            <View style={[styles.footer, secondaryCta ? styles.footerWithCta : null]}>
              {pageIndex > 0 ? (
                // Only as wide as its word beside a page's own button, whose label is long.
                <Button
                  variant="ghost"
                  size="sm"
                  className={ctaIsPrimary ? undefined : 'flex-1'}
                  onPress={handlePrevious}
                >
                  <Text>{I18n.t('common.back')}</Text>
                </Button>
              ) : null}
              <FatButton
                className="flex-[2]"
                color={accentColor}
                leading={ctaIsPrimary && isRiceCalCta ? riceCalPlatformIcon : undefined}
                label={
                  ctaIsPrimary
                    ? announcementCtaLabel(activeCta!)
                    : isLastPage
                      ? I18n.t('common.done')
                      : I18n.t('common.next')
                }
                onPress={ctaIsPrimary ? handleCta : handleNext}
                trailing={
                  ctaIsPrimary && isExternalCta ? (
                    <ExternalLink size={17} color="#fff" strokeWidth={2.5} />
                  ) : undefined
                }
              />
            </View>
          </View>
        </View>
      </View>
    </ThemeModal>
  );
}

const styles = StyleSheet.create({
  dotsRow: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 6,
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    height: 32,
    width: 32,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  panel: {
    paddingHorizontal: PANEL_PADDING,
    paddingTop: 18,
    paddingBottom: 18,
  },
  showcaseSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  // Never taller than the space above the home indicator; the scroll gives.
  sheet: {
    maxHeight: '100%',
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  bodyCopy: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  bodyFooter: {
    paddingHorizontal: 22,
    paddingBottom: 22,
  },
  textArea: {
    minHeight: 84,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
  },
  footerWithCta: {
    marginTop: 10,
  },
  secondaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 18,
  },
  dot: {
    height: 7,
    borderRadius: 999,
  },
});
