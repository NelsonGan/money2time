import './global.css';
// Register the background task handler before anything else mounts — the
// OS may invoke it before any React component renders.
import './services/autoBackupTaskRegistration';

import {
  CommonActions,
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import React, { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Appearance,
  AppState,
  Image,
  Platform,
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { AppErrorBoundary } from '~/components/feedback/AppErrorBoundary';
import { MascotWarmup } from '~/components/feedback/Mascot';
import {
  ShellContentFrame,
  SideStripSafeArea,
  WindowControlsSafeArea,
} from '~/components/layout/AdaptiveFrames';
import { ColumnGutterProvider } from '~/components/layout/ColumnGutter';
import { ContentFrameProvider, useContentFrame } from '~/components/layout/ContentFrame';
import { AddActionSheet } from '~/components/navigation/AddActionSheet';
import { AddFab } from '~/components/navigation/AddFab';
import { BottomNav, type TabName } from '~/components/navigation/BottomNav';
import {
  BottomNavMinimizeProvider,
  useBottomNavMinimize,
} from '~/components/navigation/BottomNavMinimize';
import {
  homeNavTab,
  MONEY_NAV_TABS,
  mountedTabKey,
  parseNavTabs,
  showsTransactionFab,
} from '~/components/navigation/navTabs';
import { SideNavRail } from '~/components/navigation/SideNavRail';
import { TabActiveContext } from '~/components/navigation/TabActiveContext';
import { TodayJumpFab } from '~/components/navigation/TodayJumpFab';
import {
  AccountLogoPickerSheet,
  AddIconButton,
  CategoryIconPickerSheet,
  ItemIconPickerSheet,
  SubscriptionLogoPickerSheet,
} from '~/components/ui';
import { CUSTOM_FONTS } from '~/constants/customFonts';
import { PRO_LIMITS } from '~/constants/proLimits';
import {
  AppProvider,
  TransactionsWhileVisible,
  useApp,
  useTransactions,
} from '~/context/AppContext';
import { ProProvider, usePro } from '~/context/ProContext';
import {
  ReceiptScanProvider,
  type ScanOutcome,
  useReceiptScans,
} from '~/context/ReceiptScanContext';
import { SplitBillSessionProvider } from '~/context/SplitBillSession';
import { ThemeProvider, useResolvedTheme } from '~/context/ThemeContext';
import { useRemoveFromAlbum } from '~/features/albums/hooks/useRemoveFromAlbum';
import {
  AddAlbumTransactionsScreen,
  AlbumCategoriesScreen,
  AlbumCategoryEditorScreen,
  AlbumDetailScreen,
  AlbumSettingsScreen,
  AlbumsScreen,
  CreateAlbumScreen,
  EditAlbumTransactionsScreen,
} from '~/features/albums/screens';
import { checkApplePayTap, recordApplePayTap } from '~/features/autoLog/applePayTaps';
import { AutoLogLimitPrompt } from '~/features/autoLog/components/AutoLogLimitPrompt';
import { PaymentAlertSync } from '~/features/autoLog/components/PaymentAlertSync';
import { autoLogBlockedByAccounts } from '~/features/autoLog/lib/decide';
import { AutoLogLimitError } from '~/features/autoLog/persistTransaction';
import { NotificationHistoryScreen } from '~/features/autoLog/screens/NotificationHistoryScreen';
import { NotificationReviewEditorScreen } from '~/features/autoLog/screens/NotificationReviewEditorScreen';
import { PaymentAlertsSetupScreen } from '~/features/autoLog/screens/PaymentAlertsSetupScreen';
import {
  consumePendingCategoryAllocation,
  setPendingCategoryAllocation,
} from '~/features/budget/lib/categoryAllocationBridge';
import {
  BudgetPane,
  BudgetTemplateEditorScreen,
  BudgetTemplatesScreen,
  CategoryAllocationScreen,
  PeriodBudgetEditorScreen,
} from '~/features/budget/screens';
import { CalendarScreen } from '~/features/calendar/screens';
import { CloudSyncProvider } from '~/features/cloudSync/CloudSyncContext';
import { CloudSyncPromptHost } from '~/features/cloudSync/components/CloudSyncPromptHost';
import { sweepUploadCopies } from '~/features/cloudSync/services/cloudSyncApi';
import { AddGoalButton } from '~/features/goals/components/AddGoalButton';
import { GoalCelebrationOverlay } from '~/features/goals/components/GoalCelebrationOverlay';
import { GoalDetailScreen, GoalEditorScreen, GoalsScreen } from '~/features/goals/screens';
import { InsightsDrilldownScreen, InsightsScreen } from '~/features/insights/screens';
import { useCanStartInstalmentPlan } from '~/features/instalments/hooks/useCanStartInstalmentPlan';
import { InstalmentPlanScreen } from '~/features/instalments/screens/InstalmentPlanScreen';
import { InstalmentPlansScreen } from '~/features/instalments/screens/InstalmentPlansScreen';
import { soloHoldingOf } from '~/features/investments/lib/soloInvestments';
import {
  AddInvestmentScreen,
  InvestmentAccountScreen,
  InvestmentContributionScreen,
  InvestmentDetailScreen,
  InvestmentEditorScreen,
  InvestmentEntryScreen,
  InvestmentInsightsScreen,
  InvestmentInterestScreen,
  InvestmentMoveScreen,
  InvestmentPayoutScreen,
  InvestmentRateScreen,
  InvestmentSplitScreen,
  PastPricesScreen,
  UpdatePricesScreen,
} from '~/features/investments/screens';
import { AssetsTab, MoneyPageTab } from '~/features/items/components';
import {
  consumePendingItemIconPicker,
  setPendingItemIconPicker,
} from '~/features/items/lib/itemIconPickerBridge';
import { ItemEditorScreen, ItemsScreen } from '~/features/items/screens';
import { LedgerProGuard } from '~/features/ledgers/components/LedgerProGuard';
import { LoanPayoffOverlay } from '~/features/loans/components';
import { MONEY_PAGE_META, type MoneyPage, parseMoneyPages } from '~/features/money/lib/moneyPages';
import { MoneySettingsScreen } from '~/features/money/screens/MoneySettingsScreen';
import { FeatureAnnouncementModal } from '~/features/news/components/FeatureAnnouncementModal';
import type { FeatureAnnouncement } from '~/features/news/featureAnnouncements';
import { OnboardingFlow } from '~/features/onboarding/screens';
import { AutomationTagHost, LocationsOfferHost, SpendingMapScreen } from '~/features/places';
import { ReimbursementsScreen } from '~/features/reimbursements/screens/ReimbursementsScreen';
import { ReviewPrePromptSheet } from '~/features/reviewPrompt/components/ReviewPrePromptSheet';
import { BillDueReminderSync } from '~/features/settings/components/BillDueReminderSync';
import { BiometricLockGate } from '~/features/settings/components/BiometricLockGate';
import { CloudBackupPromptModal } from '~/features/settings/components/CloudBackupPromptModal';
import { LanguageSheetHost } from '~/features/settings/components/LanguageSheetHost';
import { LifetimeSaleHost } from '~/features/settings/components/LifetimeSaleHost';
import { PaywallRepromptHost } from '~/features/settings/components/PaywallRepromptHost';
import {
  consumePendingAccountLogoPicker,
  setPendingAccountLogoPicker,
} from '~/features/settings/lib/accountLogoPickerBridge';
import {
  consumePendingCardDesignPicker,
  setPendingCardDesignPicker,
} from '~/features/settings/lib/cardDesignPickerBridge';
import type { CategoryIconPickerSession } from '~/features/settings/lib/categoryIconPickerBridge';
import {
  consumePendingCategoryIconPicker,
  setPendingCategoryIconPicker,
} from '~/features/settings/lib/categoryIconPickerBridge';
import { LIFETIME_SALE_OTHER_PLANS_SOURCE } from '~/features/settings/lib/lifetimeSale';
import {
  holdingOfContributionRule,
  untrackedContribution,
  untrackedTargets,
} from '~/features/settings/lib/recurringContributions';
import {
  newRecurringRuleBridge,
  recurringTemplateBridge,
} from '~/features/settings/lib/recurringRuleBridge';
import {
  type AccountOf,
  pickNextRun,
  type RecurringDetails,
  recurringDetailsOf,
  recurringRuleInputOf,
  recurringTemplateOf,
} from '~/features/settings/lib/recurringRuleDraft';
import {
  consumePendingSubscriptionLogoPicker,
  setPendingSubscriptionLogoPicker,
} from '~/features/settings/lib/subscriptionLogoPickerBridge';
import {
  AccountEditorScreen,
  AccountGroupEditorScreen,
  AccountsScreen,
  AddRecurringButton,
  AutoBackupScreen,
  CalendarDesignScreen,
  CardDesignPickerScreen,
  CategoryEditorScreen,
  ExchangeRatesScreen,
  HourlyValueScreen,
  HourlyValueSettingsScreen,
  LifetimeSaleScreen,
  PayCreditCardScreen,
  ProPaywallScreen,
  QuickEntrySettingsScreen,
  ReceiptsScreen,
  RecurringRuleScreen,
  RecurringScreen,
  RecurringTemplateScreen,
  SettingsStack,
  ShareAndEarnScreen,
  WageEditorScreen,
} from '~/features/settings/screens';
import { WebDashboardScreen } from '~/features/settings/screens/WebDashboardScreen';
import { useOpenLedgerSharedAndActive } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import { JoinLedgerScreen } from '~/features/sharedLedgers/screens/JoinLedgerScreen';
import { TaxChecklistScreen } from '~/features/taxRelief/screens/TaxChecklistScreen';
import { TaxGroupScreen } from '~/features/taxRelief/screens/TaxGroupScreen';
import { TaxIncomeScreen } from '~/features/taxRelief/screens/TaxIncomeScreen';
import { TaxLineScreen } from '~/features/taxRelief/screens/TaxLineScreen';
import { TaxProfileSetupScreen } from '~/features/taxRelief/screens/TaxProfileSetupScreen';
import { AddTaxProfileButton, TaxReliefScreen } from '~/features/taxRelief/screens/TaxReliefScreen';
import { QuickAddWarmup } from '~/features/transactions/components/QuickAddWarmup';
import { ReceiptCameraSheet } from '~/features/transactions/components/ReceiptCameraSheet';
import {
  type VoiceQuickAddHandle,
  VoiceQuickAddOverlay,
} from '~/features/transactions/components/VoiceQuickAddOverlay';
import { useNewTransactionGate } from '~/features/transactions/hooks/useNewTransactionGate';
import {
  resolveAutoLogEntry,
  selectDrainableAutoLogEntries,
} from '~/features/transactions/lib/autoLog';
import { buildAutoLogCatalog } from '~/features/transactions/lib/autoLogCatalog';
import { pickDefaultAccountId } from '~/features/transactions/lib/entryDefaults';
import { setReceiptSplitLaunch } from '~/features/transactions/lib/receiptSplitBridge';
import {
  AddTransactionScreen,
  EditTransactionScreen,
  FriendGroupEditorScreen,
  FriendGroupsScreen,
  QuickAddScreen,
  ReceiptSplitScreen,
  SettleUpPersonScreen,
  SettleUpScreen,
  SettleUpSettingsScreen,
  SettleUpTransactionScreen,
  SplitBillScreen,
} from '~/features/transactions/screens';
import { matchCategoryByKeywords } from '~/features/transactions/utils/categoryKeywords';
import { TutorialDetailScreen, TutorialsScreen } from '~/features/tutorials';
import { useWidgetInput } from '~/features/widgets/hooks/useWidgetInput';
import { LiveEarningsScreen } from '~/features/widgets/screens/LiveEarningsScreen';
import { useLiveEarningsSync } from '~/features/widgets/useLiveEarningsSync';
import { INK } from '~/features/wrapped/lib/palette';
import { WrappedScreen } from '~/features/wrapped/screens/WrappedScreen';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useNewAccountGate } from '~/hooks/useNewAccountGate';
import { useProGate } from '~/hooks/useProGate';
import { useRootScreenSettled } from '~/hooks/useRootScreenSettled';
import { useThemeVars } from '~/hooks/useThemeVars';
import { I18n } from '~/lib/i18n';
import {
  type RootMainNavigationProp,
  RootStack,
  type RootStackParamList,
  type RootStackRouteProps,
} from '~/navigation/rootStack';
import { SHARED_NATIVE_STACK_OPTIONS } from '~/navigation/stackOptions';
import { createNativeStackSwipeHapticListeners } from '~/navigation/swipeBackHaptics';
import { subscribeRunAddAction } from '~/services/addActionNavigation';
import { AnalyticsEvents, setCurrentScreen, trackEvent } from '~/services/analytics';
import { canApplyNativeColorScheme } from '~/services/appIcon';
import {
  clearAutoLogPending,
  clearAutoLogPendingScans,
  isAutoLogSupported,
  isScreenshotQueueSupported,
  readAutoLogPending,
  readAutoLogPendingScans,
  subscribeAutoLogDrain,
  writeAutoLogCatalog,
} from '~/services/autoLog';
import { requestCalendarGoToToday } from '~/services/calendarNavigation';
import {
  checkEligibility as checkCloudBackupEligibility,
  getCloudBackupPromptState,
  recordCloudBackupPromptShown,
} from '~/services/cloudBackupPrompt';
import { handleMoney2TimeDeepLink, subscribeMoney2TimeDeepLinks } from '~/services/deepLinks';
import { reportError } from '~/services/errorReporting';
import {
  getLatestUnseenAnnouncementForUser,
  markCurrentFeatureAnnouncementsSeen,
  markFeatureAnnouncementSeen,
} from '~/services/featureAnnouncementState';
import {
  isAnyPromptVisible,
  markPromptHidden,
  markPromptVisible,
} from '~/services/globalPromptCoordinator';
import { triggerHaptic } from '~/services/haptics';
import { subscribeOpenHourlyValueRequest } from '~/services/hourlyValueNavigation';
import { requestFocusInsight } from '~/services/insightsNavigation';
import { startMetaAppEvents } from '~/services/metaAppEvents';
import {
  consumeMoneyPageRequest,
  pendingMoneyPageRequest,
  requestOpenMoneyPage,
} from '~/services/moneyNavigation';
import { subscribeNotificationResponses } from '~/services/notifications';
import { readNotificationScanHistory } from '~/services/notificationScanHistory';
import { startOtaUpdates } from '~/services/otaUpdates';
import { isAnyOverlayOpen } from '~/services/overlayPresence';
import { requestPaymentAlertDrain } from '~/services/paymentAlertsBridge';
import { subscribeOpenPaymentAlerts } from '~/services/paymentAlertsNavigation';
import { subscribeOpenPaywallRequest } from '~/services/paywallNavigation';
import { initPostHog } from '~/services/posthog';
import { downscaleReceiptForStorage } from '~/services/receiptImage';
import { subscribeOpenReceiptSplit } from '~/services/receiptSplitNavigation';
import { removeAssistantData } from '~/services/removedAssistantData';
import { recordInsightsView } from '~/services/reviewPrompt';
import { subscribeOpenScanReview } from '~/services/scanReviewNavigation';
import { requestOpenSettingsScreen } from '~/services/settingsNavigation';
import { setSettingToShow } from '~/services/settingToShow';
import { isSpeechRecognitionAvailable } from '~/services/speechRecognition';
import { requestOpenTab, subscribeOpenTabRequest } from '~/services/tabNavigation';
import { startTikTokAppEvents } from '~/services/tiktokAppEvents';
import {
  requestOpenTransactionsAfterSave,
  subscribeEditTransaction,
  subscribeOpenTransactionsRequest,
} from '~/services/transactionsNavigation';
import { saveReceiptImage, sourceFileExists } from '~/services/userAssets';
import {
  buildMoney2TimeWidgetSnapshot,
  type HandedOver,
  handedOver,
  isHandedOver,
  widgetGalleryKey,
  writeMoney2TimeWidgetSnapshot,
  writeWidgetGallery,
} from '~/services/widgetSnapshot';
import type {
  AccountType,
  AddButtonAction,
  BudgetPeriod,
  CategoryType,
  RecurringTransactionRule,
  TransactionWithRelations,
} from '~/types';
import { foldSpan, readableColumn } from '~/utils/adaptiveLayout';
import { convert } from '~/utils/currency';
import { financialMonthKeyForDate, monthCycleOf } from '~/utils/financialMonth';
import { dayKeyFromDateLocal } from '~/utils/formatters';
import { runAfterInteractions } from '~/utils/interactions';
import { perfInteraction, perfMark, perfSpan, perfStartupDone } from '~/utils/perfTrace';
import { earlyPaymentDueDay } from '~/utils/recurringRules';
import { markSplashHidden, whenSplashHidden } from '~/utils/splashState';
// PostHog starts before anything renders so error autocapture (uncaught
// JavaScript errors, unhandled rejections and native crashes) covers startup.
// Its options, and why each is set, live in services/posthog.native.
initPostHog();
// Meta's and TikTok's install and app-launch events for ad measurement;
// services/adMeasurement decides whether this launch may send them.
startMetaAppEvents();
startTikTokAppEvents();

type MainTab = TabName;

const QUICK_ADD_WARMUP_DELAY_MS = 400;
type ActivityInsightType =
  | 'expense_breakdown'
  | 'income_breakdown'
  | 'expense_trend'
  | 'expense_sentiment'
  | 'asset_history'
  | 'investments';
type ActivityInsightPeriodPreset = 'week' | 'month' | 'year' | 'custom';

type FontScalingNativeComponent = {
  defaultProps?: Record<string, unknown>;
};

// Hold the native splash until the first page is fully ready (fonts + data +
// theme), so no intermediate loading UI flashes before real content paints.
void SplashScreen.preventAutoHideAsync();

function disableDynamicType(component: FontScalingNativeComponent) {
  component.defaultProps = {
    ...component.defaultProps,
    allowFontScaling: false,
    maxFontSizeMultiplier: 1,
  };
}

disableDynamicType(RNText as unknown as FontScalingNativeComponent);
disableDynamicType(RNTextInput as unknown as FontScalingNativeComponent);

interface ActivityBreakdownInsightRequest {
  insightType: ActivityInsightType;
  monthKey: string;
  anchorDateKey?: string;
  customEnd?: string;
  customStart?: string;
  periodPreset?: ActivityInsightPeriodPreset;
}

interface ActivityInsightOpenOptions {
  anchorDateKey?: string;
  customEnd?: string;
  customStart?: string;
  periodPreset?: ActivityInsightPeriodPreset;
}

const MemoAccountsScreen = React.memo(AccountsScreen);
const MemoCalendarScreen = React.memo(CalendarScreen);
const MemoInsightsScreen = React.memo(InsightsScreen);
const MemoAlbumsScreen = React.memo(AlbumsScreen);
const MemoSettingsStack = React.memo(SettingsStack);
const MemoAssetsTab = React.memo(AssetsTab);
const MemoMoneyPageTab = React.memo(MoneyPageTab);
const MemoReimbursementsScreen = React.memo(ReimbursementsScreen);
const MemoReceiptsScreen = React.memo(ReceiptsScreen);
const MemoSettleUpScreen = React.memo(SettleUpScreen);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabSlot: {
    ...StyleSheet.absoluteFill,
  },
  tabVisible: { opacity: 1 },
  tabHidden: { opacity: 0 },
});

/** Tabs with a two-pane layout of their own (open iPhone Duo, wide iPad). */
const TWO_PANE_TABS: ReadonlySet<MainTab> = new Set<MainTab>(['calendar', 'insights']);
/**
 * Tabs with a wide layout of their own (grids, cards side by side), given the
 * whole content width where `wideTabs` allows it (iPad), and on the open
 * iPhone Duo a frame centred on the fold, so their two columns meet on it.
 */
const WIDE_TABS: ReadonlySet<MainTab> = new Set<MainTab>([
  'accounts',
  ...MONEY_NAV_TABS,
  'albums',
  'receipts',
  'settings',
]);
/**
 * Root routes with a wide layout of their own, given the whole window on iPad
 * instead of the readable column, and the fold frame on the open Duo. The sale
 * keeps its content in a column itself, on a colour that fills the window.
 */
const WIDE_ROUTES: ReadonlySet<string> = new Set(['AlbumDetail', 'LifetimeSale']);
/** Root routes that draw edge to edge themselves, the Duo's side strip included. */
const FULL_BLEED_ROUTES: ReadonlySet<string> = new Set(['YearWrapped']);

function MountedTab({
  name,
  resetKey = name,
  active,
  children,
}: {
  resetKey?: string;
  name: MainTab;
  active: boolean;
  children: React.ReactNode;
}) {
  // Hidden tabs used to mount on timers during the first few seconds of
  // use. Their lists, charts and layout effects still blocked touches even
  // inside a transition. Keep each visited page until its ledger changes.
  const [visitedKey, setVisitedKey] = useState<string | null>(active ? resetKey : null);
  const nextKey = mountedTabKey(visitedKey, resetKey, active);
  if (nextKey !== visitedKey) setVisitedKey(nextKey);
  const shouldMount = nextKey !== null;
  useEffect(() => {
    if (shouldMount) perfMark(`tab_${name}_mounted`);
  }, [name, shouldMount]);

  // Wide windows (open iPhone Duo, iPad): Home and Insights lay out their own
  // two panes, and the pages with a wide layout of their own take the whole
  // width on iPad and the frame centred on the fold on the Duo; every other
  // page sits in a readable column. Only the slot's insets change when the
  // device folds or the window resizes, so a page keeps its state. The frame
  // is the window elsewhere.
  const { isWide, isTwoPane, wideTabs, panes } = useDeviceLayout();
  const frame = useContentFrame();
  const fold = !wideTabs && panes && WIDE_TABS.has(name) ? foldSpan(frame.width, panes.left) : null;
  const ownsWidth = (isTwoPane && TWO_PANE_TABS.has(name)) || (wideTabs && WIDE_TABS.has(name));
  const slot = fold ?? readableColumn(frame.width, isWide && !ownsWidth);

  return (
    <View
      pointerEvents={active ? 'auto' : 'none'}
      style={[
        styles.tabSlot,
        (slot.left > 0 || slot.right > 0) && {
          left: slot.left,
          right: slot.right,
        },
        active ? styles.tabVisible : styles.tabHidden,
      ]}
    >
      {shouldMount ? (
        <ColumnGutterProvider gutter={isWide ? slot.right : 0}>
          <ContentFrameProvider width={slot.width} height={frame.height} onFold={fold !== null}>
            <TransactionsWhileVisible key={resetKey} visible={active}>
              <TabActiveContext.Provider value={active}>{children}</TabActiveContext.Provider>
            </TransactionsWhileVisible>
          </ContentFrameProvider>
        </ColumnGutterProvider>
      ) : null}
    </View>
  );
}

/**
 * Every full-screen root route keeps out of iPhone Duo's side strip (and is
 * centred in a readable column on the open display). The shell lays itself
 * out around its own rail, and transparent overlays draw their own sheet over
 * the shell, so both are left alone.
 */
function rootScreenLayout({
  route,
  options,
  children,
}: {
  route: { name: string };
  options: { presentation?: string };
  children: React.ReactElement;
}) {
  if (
    route.name === 'Main' ||
    FULL_BLEED_ROUTES.has(route.name) ||
    options.presentation === 'transparentModal'
  ) {
    return children;
  }
  return <SideStripSafeArea ownsWidth={WIDE_ROUTES.has(route.name)}>{children}</SideStripSafeArea>;
}

function ThemeGate({ children }: { children: React.ReactNode }) {
  const { settings } = useApp();
  const { setColorScheme } = useColorScheme();
  const themeMode = settings?.themeMode ?? 'system';
  const themeColor = settings?.themeColor ?? 'rosewood';
  const iconStyle = settings?.iconStyle ?? 'clay';
  const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>(
    () => Appearance.getColorScheme() ?? 'light',
  );

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(colorScheme ?? 'light');
    });
    return () => sub.remove();
  }, []);

  // Only native chrome (system dialogs and pickers) reads this; the app's own
  // colours come from `resolved` below. On Android behind an alternate-icon
  // alias it would recreate the activity and crash any open Modal, so there the
  // native chrome follows the system theme instead (see canApplyNativeColorScheme).
  useEffect(() => {
    if (!canApplyNativeColorScheme()) return;
    setColorScheme(themeMode === 'system' ? 'system' : themeMode);
  }, [themeMode, setColorScheme]);

  const resolved: 'light' | 'dark' = themeMode === 'system' ? systemScheme : themeMode;

  // With a theme of its own the app hears that one above, no longer the phone's:
  // the last one heard before stands for it, or the one it started with.
  const [phoneTheme, setPhoneTheme] = useState(systemScheme);
  useEffect(() => {
    if (themeMode === 'system') setPhoneTheme(systemScheme);
  }, [themeMode, systemScheme]);

  return (
    <ThemeProvider
      resolvedTheme={resolved}
      phoneTheme={phoneTheme}
      themeColor={themeColor}
      iconStyle={iconStyle}
    >
      {children}
    </ThemeProvider>
  );
}

interface MainShellScreenProps {
  navigation: RootMainNavigationProp;
  onVisibleScreenChange?: (screen: string) => void;
  /** Fired when the user switches into the Settings tab (a tab swap, not a
   *  native push) — a safe moment to surface the cloud-backup nudge. */
  onEnterSettingsTab?: () => void;
}

function MainShellScreen({
  navigation,
  onVisibleScreenChange,
  onEnterSettingsTab,
}: MainShellScreenProps) {
  const {
    quickEntryPrefs,
    items,
    budgetTemplates,
    accounts,
    investmentHoldings,
    accountGroups,
    updateQuickEntryPrefs,
    settings,
  } = useApp();
  const { checkLimit } = useProGate();
  const canAddAccount = useNewAccountGate();
  const newTransactionGate = useNewTransactionGate();
  const { startScan } = useReceiptScans();
  const navTabs = useMemo(() => parseNavTabs(settings.navTabsJson), [settings.navTabsJson]);
  // iPhone Duo: tabs in a rail down the side strip, pages beside it.
  const { navPlacement, navEdge, navRailInset } = useDeviceLayout();
  const TabNav = navPlacement === 'side' ? SideNavRail : BottomNav;
  // iPad: where the top-aligned rail's pill ends, so the + sits under it.
  const [railPillEnd, setRailPillEnd] = useState<number | null>(null);
  const [addSheetVisible, setAddSheetVisible] = useState(false);
  const voiceHandleRef = useRef<VoiceQuickAddHandle | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);
  // A voice start requested before the capture overlay had mounted (the support
  // probe hadn't resolved yet) — fulfilled once the overlay's handle is wired.
  const voiceStartPendingRef = useRef(false);
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const ok = await isSpeechRecognitionAvailable();
      if (!cancelled) setVoiceSupported(ok);
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  // Whether the capture overlay + long-press shortcut are wired up. Note this
  // does NOT gate the "Voice" tile in the add sheet — that is always shown and
  // checks support lazily on tap (see handleVoiceTap), so an unsupported device
  // gets a clear message instead of a silently missing option.
  const voiceEnabled = voiceSupported;

  // Start voice capture, checking support lazily so the add-sheet tile is always
  // tappable. Unsupported devices get an explanatory alert; supported devices
  // that tapped before the probe resolved mount the overlay then start.
  // Resolves false when the device cannot listen, so a caller hosting the
  // capture UI itself (the + sheet) can drop straight back rather than sitting
  // on a panel for a session that will never start.
  const handleVoiceTap = useCallback(async () => {
    const ok = await isSpeechRecognitionAvailable();
    if (!ok) {
      Alert.alert(
        I18n.t('add_action.voice_unavailable_title'),
        I18n.t('add_action.voice_unavailable_message'),
      );
      return false;
    }
    if (voiceHandleRef.current) {
      voiceHandleRef.current.startTap();
      return true;
    }
    voiceStartPendingRef.current = true;
    setVoiceSupported(true);
    return true;
  }, []);

  // Child effects run before parent effects, so by the time this fires after the
  // overlay mounts, its imperative handle is already set.
  useEffect(() => {
    if (!voiceEnabled || !voiceStartPendingRef.current) return;
    voiceStartPendingRef.current = false;
    voiceHandleRef.current?.startTap();
  }, [voiceEnabled]);
  // The app opens on the first page in the bar, which is Calendar unless the
  // user moved something else to the top.
  const [activeTab, setActiveTab] = useState<MainTab>(() => homeNavTab(navTabs));
  // A page outside the bar still opens when something asks for it (Settings >
  // Albums, the over-limit prompt), but only stays mounted while it is in the
  // bar or on screen, so one the user removed stops re-rendering in the
  // background.
  const hostsTab = (tab: MainTab) => navTabs.includes(tab) || activeTab === tab;
  const [isCalendarSelectionMode, setIsCalendarSelectionMode] = useState(false);
  const [showCalendarTodayButton, setShowCalendarTodayButton] = useState(false);
  const [accountsScrollTopToken, setAccountsScrollTopToken] = useState(0);
  const [accountsResetToken, setAccountsResetToken] = useState(0);
  const [calendarResetToken, setCalendarResetToken] = useState(0);
  const [calendarGoToDayRequest, setCalendarGoToDayRequest] = useState<{
    dayKey: string;
    token: number;
    onlyIfShowing?: boolean;
  } | null>(null);
  const [insightsResetToMonthToken, setInsightsResetToMonthToken] = useState(0);
  const [activityBreakdownInsightRequest, setActivityBreakdownInsightRequest] =
    useState<ActivityBreakdownInsightRequest | null>(null);
  const [albumsScrollTopToken, setAlbumsScrollTopToken] = useState(0);
  const [settingsCurrentScreen, setSettingsCurrentScreen] = useState('settings');
  const [settingsScrollTopToken, setSettingsScrollTopToken] = useState(0);
  const [settingsResetToken, setSettingsResetToken] = useState(0);
  const previousActiveTabRef = useRef<MainTab | null>(null);
  // Drives the off-screen quick-add warm-up: mounted briefly during idle so the
  // first FAB tap doesn't pay the sheet's one-time module/view init cost.
  const [warmupQuickAdd, setWarmupQuickAdd] = useState(false);
  const overAccountLimitPromptVisibleRef = useRef(false);

  const checkCanStartNewTransaction = useCallback(() => {
    const { blocked, activeAccountCount } = newTransactionGate;
    if (!blocked) return true;
    if (overAccountLimitPromptVisibleRef.current) return false;

    overAccountLimitPromptVisibleRef.current = true;
    setAddSheetVisible(false);
    void trackEvent(AnalyticsEvents.PRO_LIMIT_HIT, {
      type: 'accounts_transaction',
      active_account_count: activeAccountCount,
    });
    const dismissPrompt = () => {
      overAccountLimitPromptVisibleRef.current = false;
    };
    Alert.alert(
      I18n.t('pro.limit_reached_title'),
      I18n.t('add_action.over_account_limit_message', {
        active: activeAccountCount,
        count: PRO_LIMITS.FREE_MAX_ACCOUNTS,
      }),
      [
        {
          text: I18n.t('common.cancel'),
          style: 'cancel',
          onPress: dismissPrompt,
        },
        {
          text: I18n.t('accounts.title'),
          onPress: () => {
            dismissPrompt();
            requestOpenMoneyPage('accounts');
          },
        },
        {
          text: I18n.t('pro.upgrade'),
          onPress: () => {
            dismissPrompt();
            navigation.navigate('ProPaywall', {
              source: 'accounts_transaction',
            });
          },
        },
      ],
      { cancelable: true, onDismiss: dismissPrompt },
    );
    return false;
  }, [newTransactionGate, navigation]);

  useEffect(() => {
    // Warm up the quick-add sheet off-screen shortly after the splash lifts.
    // This evaluates its lazy module graph and registers the cold
    // TextInput/keyboard-controller view classes so the first FAB tap is as
    // smooth as later ones. Unmount after a beat — the registrations stay warm
    // for the session.
    let cancelled = false;
    let mountTimer: ReturnType<typeof setTimeout> | null = null;
    let unmountTimer: ReturnType<typeof setTimeout> | null = null;
    let interaction: ReturnType<typeof runAfterInteractions> | null = null;

    const stopWaiting = whenSplashHidden(() => {
      mountTimer = setTimeout(() => {
        interaction = runAfterInteractions(() => {
          if (cancelled) return;
          perfMark('quick_add_warmup');
          startTransition(() => setWarmupQuickAdd(true));
          unmountTimer = setTimeout(() => setWarmupQuickAdd(false), 3000);
        });
      }, QUICK_ADD_WARMUP_DELAY_MS);
    });

    return () => {
      cancelled = true;
      stopWaiting();
      if (mountTimer) clearTimeout(mountTimer);
      if (unmountTimer) clearTimeout(unmountTimer);
      if (interaction) interaction.cancel();
    };
  }, []);

  useEffect(() => {
    return subscribeOpenHourlyValueRequest(() => {
      navigation.navigate('SettingsHourlyValue');
    });
  }, [navigation]);

  useEffect(() => {
    return subscribeOpenPaywallRequest(({ source, flashMessage, lifetimeSale }) => {
      if (lifetimeSale) {
        navigation.navigate('LifetimeSale', { source });
        return;
      }
      navigation.navigate('ProPaywall', { source, flashMessage });
    });
  }, [navigation]);

  useEffect(() => {
    return subscribeOpenPaymentAlerts((request) => {
      if (request.screen === 'NotificationHistory') navigation.navigate('NotificationHistory');
      else navigation.navigate('PaymentAlertsSetup', { step: request.step });
    });
  }, [navigation]);

  useEffect(() => {
    return subscribeOpenReceiptSplit(() => {
      // A finished itemized scan (or a Split-a-receipt request): the launch
      // payload is already on the receiptSplitBridge.
      navigation.navigate('ReceiptSplit');
    });
  }, [navigation]);

  useEffect(() => {
    return subscribeOpenScanReview((request) => {
      // A finished single-receipt scan: open the editor pre-filled with the
      // parsed values so the user reviews/edits before saving.
      navigation.navigate('AddTransactionDetailed', {
        initialValues: request.initialValues,
        keepCurrentTab: activeTab !== 'calendar',
      });
    });
  }, [activeTab, navigation]);

  useEffect(() => {
    return subscribeEditTransaction((transactionId) => {
      navigation.navigate('EditTransaction', { transactionId });
    });
  }, [navigation]);

  // Read by the open-transactions listener, which subscribes once.
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
  const navTabsRef = useRef(navTabs);
  navTabsRef.current = navTabs;
  useEffect(() => {
    return subscribeOpenTransactionsRequest((request) => {
      // A background scan only scrolls Home when Home is what the user sees.
      if (request.onlyIfShowing && activeTabRef.current !== 'calendar') return;
      setActiveTab('calendar');
      // Land the list on the transaction's own day (it may sit in an earlier
      // month) instead of snapping back to the current month.
      if (request.dayKey) {
        const dayKey = request.dayKey;
        const onlyIfShowing = request.onlyIfShowing;
        setCalendarGoToDayRequest((prev) => ({
          dayKey,
          token: (prev?.token ?? 0) + 1,
          onlyIfShowing,
        }));
      } else {
        setCalendarResetToken((prev) => prev + 1);
      }
    });
  }, []);

  useEffect(() => {
    return subscribeOpenTabRequest(({ tab }) => {
      // A page of the Accounts tab opens in its own place in the bar when it has one.
      const page = tab === 'accounts' ? pendingMoneyPageRequest() : null;
      if (page && page !== 'accounts' && navTabsRef.current.includes(page)) {
        consumeMoneyPageRequest();
        setActiveTab(page);
        return;
      }
      if (tab === 'accounts') {
        setAccountsResetToken((prev) => prev + 1);
      }
      setActiveTab(tab);
    });
  }, []);

  const openAddTransaction = useCallback(() => {
    if (!checkCanStartNewTransaction()) return;
    perfInteraction('quick_add_open');
    navigation.navigate('AddTransaction', {
      keepCurrentTab: activeTab !== 'calendar',
    });
  }, [activeTab, checkCanStartNewTransaction, navigation]);

  // Open a fresh expense straight in the split-bill editor (manual split). No
  // amount is set, so the editor opens the split sheet in itemized mode.
  const openSplitManual = useCallback(() => {
    if (!checkCanStartNewTransaction()) return;
    navigation.navigate('AddTransactionDetailed', {
      initialValues: { type: 'expense' },
      openSplitBill: true,
      keepCurrentTab: activeTab !== 'calendar',
    });
  }, [activeTab, checkCanStartNewTransaction, navigation]);

  // Runs an add action for the + button (tap primary or the options sheet).
  // Voice uses tap-to-stop mode here (no hold).
  const runAddAction = useCallback(
    (action: AddButtonAction) => {
      if (!checkCanStartNewTransaction()) return;
      if (action === 'scan') startScan();
      else if (action === 'voice') void handleVoiceTap();
      else if (action === 'full')
        navigation.navigate('AddTransactionDetailed', {
          keepCurrentTab: activeTab !== 'calendar',
        });
      else if (action === 'split') openSplitManual();
      else if (action === 'splitScan') void startScan('split');
      else openAddTransaction(); // 'quick'
    },
    [
      activeTab,
      checkCanStartNewTransaction,
      startScan,
      openAddTransaction,
      openSplitManual,
      navigation,
      handleVoiceTap,
    ],
  );

  // iOS Back Tap runs the same entry flows as the + button, via the
  // `money2time://add?action=` deep link.
  useEffect(() => subscribeRunAddAction(runAddAction), [runAddAction]);

  // Resolve the + button's tap/hold behavior from Quick Entry prefs. When the
  // options sheet is on, tap opens the sheet and hold is a voice shortcut (when
  // available). When off, tap runs the primary action and hold the secondary.
  const useAddSheet = quickEntryPrefs.addUseActionSheet;
  const tapAction: AddButtonAction =
    quickEntryPrefs.addPrimaryAction === 'voice' && !voiceEnabled
      ? 'quick'
      : quickEntryPrefs.addPrimaryAction;
  const configuredHold: AddButtonAction | 'none' = useAddSheet
    ? voiceEnabled
      ? 'voice'
      : 'none'
    : quickEntryPrefs.addSecondaryAction;
  const holdAction: AddButtonAction | 'none' =
    configuredHold === 'voice' && !voiceEnabled ? 'none' : configuredHold;
  const holdIsVoice = holdAction === 'voice';

  // The default account the four entry flows post to, surfaced as a quick
  // switch on the add sheet. Shares the flows' own fallback so the chip row
  // highlights the real target.
  const defaultEntryAccountId = useMemo(
    () => pickDefaultAccountId(accounts, quickEntryPrefs.defaultAccountId),
    [accounts, quickEntryPrefs.defaultAccountId],
  );
  const handleSelectDefaultAccount = useCallback(
    (accountId: string) => updateQuickEntryPrefs({ defaultAccountId: accountId }),
    [updateQuickEntryPrefs],
  );

  const handleFabPress = useCallback(() => {
    perfInteraction('fab_press');
    if (!checkCanStartNewTransaction()) return;
    if (useAddSheet) {
      setAddSheetVisible(true);
      return;
    }
    runAddAction(tapAction);
  }, [checkCanStartNewTransaction, useAddSheet, runAddAction, tapAction]);

  const handleFabLongPress = useCallback(() => {
    if (holdAction === 'none') return;
    if (!checkCanStartNewTransaction()) return;
    // Hold-voice uses press-and-hold (start on hold, stop on release); the
    // other actions fire once on hold-recognized.
    if (holdAction === 'voice') voiceHandleRef.current?.start();
    else runAddAction(holdAction);
  }, [checkCanStartNewTransaction, holdAction, runAddAction]);

  const openTransactionEditor = useCallback(
    (transaction: TransactionWithRelations) => {
      navigation.navigate('EditTransaction', {
        transactionId: transaction.id,
      });
    },
    [navigation],
  );
  const openTransactionSplitBill = useCallback(
    (transaction: TransactionWithRelations) => {
      // A bill a friend paid has nothing to mark paid in the split editor:
      // its badge opens the bill in Balances, where the user pays them back.
      if (transaction.splitsSummary?.youOwe) {
        navigation.navigate('SettleUpTransaction', {
          transactionId: transaction.id,
        });
        return;
      }
      navigation.navigate('EditTransaction', {
        transactionId: transaction.id,
        openSplitBill: true,
      });
    },
    [navigation],
  );
  const openAccountDetail = useCallback(
    (accountId: string) => {
      const account = accounts.find((item) => item.id === accountId);
      // An investment on its own opens as what it is; a broker lists what it holds.
      const solo = soloHoldingOf(accountId, investmentHoldings);
      if (solo) navigation.navigate('InvestmentDetail', { holdingId: solo.id });
      else if (account?.type === 'investment')
        navigation.navigate('InvestmentAccount', { accountId });
      else navigation.navigate('AccountDetail', { accountId });
    },
    [accounts, investmentHoldings, navigation],
  );
  const openGoalDetail = useCallback(
    (accountId: string) => {
      navigation.navigate('GoalDetail', { accountId });
    },
    [navigation],
  );
  const openGoalEditor = useCallback(
    (params?: { accountId?: string }) => {
      navigation.navigate('GoalEditor', params);
    },
    [navigation],
  );
  const openInsightsDrilldown = useCallback(
    (payload: RootStackParamList['InsightsDrilldown']) => {
      navigation.navigate('InsightsDrilldown', payload);
    },
    [navigation],
  );
  const openActivityBreakdownInsight = useCallback(
    (insightType: ActivityInsightType, monthKey: string, options?: ActivityInsightOpenOptions) => {
      setActivityBreakdownInsightRequest({
        insightType,
        monthKey,
        anchorDateKey: options?.anchorDateKey,
        customEnd: options?.customEnd,
        customStart: options?.customStart,
        periodPreset: options?.periodPreset,
      });
      setActiveTab('insights');
    },
    [],
  );

  const openCreateAlbum = useCallback(() => {
    navigation.navigate('CreateAlbum');
  }, [navigation]);
  const openCreateGroup = useCallback(() => {
    navigation.navigate('CreateAlbum', { group: true });
  }, [navigation]);
  const openAlbumDetail = useCallback(
    (albumId: string) => {
      navigation.navigate('AlbumDetail', { albumId });
    },
    [navigation],
  );

  const openMoneySettings = useCallback(() => navigation.navigate('MoneySettings'), [navigation]);
  // From the gear on one of its pages: at that page's section.
  const openMoneySection = useCallback(
    (page: MoneyPage) => {
      setSettingToShow(String(I18n.t(MONEY_PAGE_META[page].labelKey)));
      openMoneySettings();
    },
    [openMoneySettings],
  );

  const openRecurringEditor = useCallback(
    (ruleId?: string) => {
      const holdingId = ruleId ? holdingOfContributionRule(ruleId) : null;
      if (holdingId) {
        navigation.navigate('InvestmentContribution', { holdingId });
      } else if (ruleId) {
        navigation.navigate('RecurringRule', { ruleId });
      } else {
        navigation.navigate('RecurringEditor');
      }
    },
    [navigation],
  );

  const openItemEditor = useCallback(
    (itemId?: string) => {
      // Adding a new item is gated by the free-tier limit; editing is always allowed.
      if (!itemId && !checkLimit('items', items.length)) return;
      navigation.navigate('ItemEditor', itemId ? { itemId } : undefined);
    },
    [checkLimit, items.length, navigation],
  );

  const openBudgetTemplateEditor = useCallback(
    (params?: { templateId?: string; duplicateFromId?: string; period?: BudgetPeriod }) => {
      // A new template counts toward the free plan's limit, whichever period
      // it is for (the budget page offers one on any period with none).
      if (!params?.templateId && !checkLimit('budget_templates', budgetTemplates.length)) return;
      navigation.navigate('BudgetTemplateEditor', params);
    },
    [budgetTemplates.length, checkLimit, navigation],
  );

  const openPeriodBudgetEditor = useCallback(
    (budgetId: string) => {
      navigation.navigate('BudgetPeriodEditor', { budgetId });
    },
    [navigation],
  );

  const openCustomBudgetCreator = useCallback(
    (period: BudgetPeriod, periodKey: string) => {
      navigation.navigate('BudgetPeriodEditor', {
        createFor: { period, periodKey },
      });
    },
    [navigation],
  );

  const openProPaywall = useCallback(
    (source: string) => {
      navigation.navigate('ProPaywall', { source });
    },
    [navigation],
  );
  // Stable callbacks let memoized pages skip unrelated shell updates once
  // they have been visited and are still mounted in the background.
  const openInsightsTrendPaywall = useCallback(
    () => openProPaywall('insights_trend'),
    [openProPaywall],
  );
  const openSettleUp = useCallback(() => navigation.navigate('SettleUp'), [navigation]);
  const openFriendGroups = useCallback(() => navigation.navigate('FriendGroups'), [navigation]);
  const openTutorials = useCallback(() => {
    void trackEvent(AnalyticsEvents.TUTORIAL_LIST_OPENED, {
      source: 'settings',
    });
    navigation.navigate('Tutorials');
  }, [navigation]);
  const openMcpTutorial = useCallback(
    (id: string) => {
      void trackEvent(AnalyticsEvents.TUTORIAL_OPENED, { tutorial: id, source: 'mcp' });
      navigation.navigate('TutorialDetail', { id });
    },
    [navigation],
  );
  const openSpendingMap = useCallback(() => navigation.navigate('SpendingMap'), [navigation]);
  const openAddTransactionForAccount = useCallback(
    (accountId: string) =>
      navigation.navigate('AddTransactionDetailed', {
        initialAccountId: accountId,
        keepCurrentTab: true,
      }),
    [navigation],
  );
  const monthCycle = monthCycleOf(settings);
  const openNetAssetsInsight = useCallback(
    () =>
      openActivityBreakdownInsight(
        'asset_history',
        financialMonthKeyForDate(new Date(), monthCycle),
      ),
    [openActivityBreakdownInsight, monthCycle],
  );
  const openAccountEditor = useCallback(
    (params?: { accountId?: string; presetGroupName?: string; presetType?: AccountType }) => {
      if (!params?.accountId && !canAddAccount(params?.presetType)) return;
      navigation.navigate('AccountEditor', params);
    },
    [canAddAccount, navigation],
  );
  const openNewAccount = useCallback(() => {
    openAccountEditor();
  }, [openAccountEditor]);
  const openNewInvestment = useCallback(
    () => openAccountEditor({ presetType: 'investment' }),
    [openAccountEditor],
  );
  const openUpdateAllPrices = useCallback(() => navigation.navigate('UpdatePrices'), [navigation]);
  const openInvestment = useCallback(
    (holdingId: string) => navigation.navigate('InvestmentDetail', { holdingId }),
    [navigation],
  );
  const openInvestmentInsights = useCallback(
    () =>
      openActivityBreakdownInsight(
        'investments',
        financialMonthKeyForDate(new Date(), monthCycle),
        { periodPreset: 'year' },
      ),
    [monthCycle, openActivityBreakdownInsight],
  );
  const openPayCreditCard = useCallback(
    (payAccountId: string) => {
      navigation.navigate('PayCreditCard', { accountId: payAccountId });
    },
    [navigation],
  );
  const openAccountGroupEditor = useCallback(() => {
    navigation.navigate('AccountGroupEditor');
  }, [navigation]);
  // Stable render prop for the accounts pane (see openInsightsTrendPaywall note).
  // Declared here so its deps on openAccountEditor/openPayCreditCard/
  // openAccountGroupEditor are already initialized.
  const renderAssetsAccounts = useCallback(
    () => (
      <MemoAccountsScreen
        safeAreaEdges={[]}
        resetToRootToken={accountsResetToken}
        scrollToTopToken={accountsScrollTopToken}
        onOpenAccount={openAccountDetail}
        onOpenAddTransaction={openAddTransactionForAccount}
        onOpenTransaction={openTransactionEditor}
        onOpenTransactionSplitBadge={openTransactionSplitBill}
        onOpenAccountEditor={openAccountEditor}
        onOpenPayCreditCard={openPayCreditCard}
        onOpenCreateGroup={openAccountGroupEditor}
        onOpenNetAssetsInsight={openNetAssetsInsight}
      />
    ),
    [
      accountsResetToken,
      accountsScrollTopToken,
      openAccountDetail,
      openAddTransactionForAccount,
      openTransactionEditor,
      openTransactionSplitBill,
      openAccountEditor,
      openPayCreditCard,
      openAccountGroupEditor,
      openNetAssetsInsight,
    ],
  );
  const renderAssetsInvestments = useCallback(
    () => (
      <MemoAccountsScreen
        investmentsOnly
        safeAreaEdges={[]}
        scrollToTopToken={accountsScrollTopToken}
        onOpenAccount={openAccountDetail}
        onOpenAccountEditor={openAccountEditor}
        onUpdatePrices={openUpdateAllPrices}
        onOpenInvestmentInsights={openInvestmentInsights}
      />
    ),
    [
      accountsScrollTopToken,
      openAccountDetail,
      openAccountEditor,
      openInvestmentInsights,
      openUpdateAllPrices,
    ],
  );
  const openCategoryEditor = useCallback(
    (params?: { categoryId?: string; parentId?: string; type?: CategoryType }) => {
      navigation.navigate('CategoryEditor', params);
    },
    [navigation],
  );
  // Lets the categories list retarget a row's icon in place, without opening
  // the full editor just to change one picture.
  const openCategoryIconPicker = useCallback(
    (session: CategoryIconPickerSession) => {
      setPendingCategoryIconPicker(session);
      navigation.navigate('CategoryIconPicker');
    },
    [navigation],
  );
  // Stable, so selection mode hiding the bottom nav (a shell re-render) does
  // not re-render the whole mounted settings stack through its memo.
  const openAddTransactionDetailed = useCallback(() => {
    navigation.navigate('AddTransactionDetailed');
  }, [navigation]);
  const openWageEditor = useCallback(
    (monthKey?: string) => {
      navigation.navigate('SettingsWageEditor', { monthKey });
    },
    [navigation],
  );

  // The pages that can be added to the bottom bar. Each normally lives behind
  // a push (Settings, or the root stack for Who owes you and Instalments), so
  // as a tab it has no back button and reaches its own settings through the
  // Settings tab.
  const openReimbursementSettings = useCallback(() => {
    requestOpenTab('settings');
    requestOpenSettingsScreen('ReimbursementSettings');
  }, []);
  const openReceiptSettings = useCallback(() => {
    requestOpenTab('settings');
    requestOpenSettingsScreen('ReceiptSettings');
  }, []);
  const openSettleUpPerson = useCallback(
    (personKey: string) => navigation.navigate('SettleUpPerson', { personKey }),
    [navigation],
  );
  const openSettleUpTransaction = useCallback(
    (transactionId: string) => navigation.navigate('SettleUpTransaction', { transactionId }),
    [navigation],
  );
  const openSettleUpSettings = useCallback(
    () => navigation.navigate('SettleUpSettings'),
    [navigation],
  );
  const openSettleUpSplitReceipt = useCallback(
    () => promptSettleUpSplitReceipt(navigation, startScan),
    [navigation, startScan],
  );
  const openInstalmentPlan = useCallback(
    (planId: string) => navigation.navigate('InstalmentPlan', { planId }),
    [navigation],
  );
  const addInstalmentPlan = useAddInstalmentPlan(navigation);

  const moneyPages = useMemo(
    () => parseMoneyPages(settings.moneyPagesJson),
    [settings.moneyPagesJson],
  );
  // Stable, so a shell re-render does not re-render the pages (`PaneBody`).
  // The two that change when the tab is opened again are kept apart from the rest.
  const renderOtherMoneyPage = useMemo(
    () => ({
      goals: () => <GoalsScreen onOpenGoal={openGoalDetail} onOpenGoalEditor={openGoalEditor} />,
      items: () => <ItemsScreen onOpenItem={openItemEditor} />,
      budget: () => (
        <BudgetPane
          onOpenTemplateEditor={openBudgetTemplateEditor}
          onOpenBudgetEditor={openPeriodBudgetEditor}
          onCreateCustomBudget={openCustomBudgetCreator}
          onOpenDrilldown={openInsightsDrilldown}
        />
      ),
      recurring: () => <RecurringScreen onOpenEditor={openRecurringEditor} />,
      instalments: () => (
        <InstalmentPlansScreen onOpenPlan={openInstalmentPlan} onAddPlan={addInstalmentPlan} />
      ),
      taxRelief: () => <TaxReliefScreen />,
    }),
    [
      addInstalmentPlan,
      openBudgetTemplateEditor,
      openCustomBudgetCreator,
      openGoalDetail,
      openGoalEditor,
      openInsightsDrilldown,
      openInstalmentPlan,
      openItemEditor,
      openPeriodBudgetEditor,
      openRecurringEditor,
    ],
  );
  const renderMoneyPage = useMemo<Record<MoneyPage, () => React.ReactNode>>(
    () => ({
      ...renderOtherMoneyPage,
      accounts: renderAssetsAccounts,
      investments: renderAssetsInvestments,
    }),
    [renderAssetsAccounts, renderAssetsInvestments, renderOtherMoneyPage],
  );
  const moneyAddButtons = useMemo<Record<MoneyPage, React.ReactNode>>(() => {
    const add = (label: string, onPress: () => void) => (
      <AddIconButton onPress={onPress} accessibilityLabel={I18n.t(label)} />
    );
    return {
      accounts: add('accounts.new_account', openNewAccount),
      investments: add('investments.add', openNewInvestment),
      goals: <AddGoalButton onOpenGoalEditor={openGoalEditor} />,
      items: add('items.add', () => openItemEditor()),
      budget: add('budget.new_template', () => openBudgetTemplateEditor()),
      recurring: <AddRecurringButton onOpenEditor={openRecurringEditor} />,
      instalments: add('instalments.new_plan', addInstalmentPlan),
      taxRelief: <AddTaxProfileButton />,
    };
  }, [
    addInstalmentPlan,
    openBudgetTemplateEditor,
    openGoalEditor,
    openItemEditor,
    openNewAccount,
    openNewInvestment,
    openRecurringEditor,
  ]);
  const showAddFab = showsTransactionFab(activeTab, navTabs);

  const shouldHideBottomNav =
    (activeTab === 'calendar' && isCalendarSelectionMode) ||
    // The auto-log tutorial is a full-page walkthrough with its own bottom nav
    // row (Back / Next), so the floating tab bar would only cover it.
    (activeTab === 'settings' && settingsCurrentScreen === 'AutoLogTutorial');

  const { resetMinimize } = useBottomNavMinimize();

  // Restore the minimized floating bar when navigating within the settings stack,
  // matching the restore on tab change — otherwise a short sub-screen with no
  // scrollable would leave the bar stuck minimized.
  const handleSettingsScreenChange = useCallback(
    (screen: string) => {
      resetMinimize();
      setSettingsCurrentScreen(screen);
    },
    [resetMinimize],
  );

  const handleTabChange = useCallback(
    (tab: TabName) => {
      if (tab !== activeTab) perfInteraction(`tab_${tab}`);
      resetMinimize();
      if (tab === 'accounts' && activeTab === 'accounts') {
        setAccountsResetToken((prev) => prev + 1);
        setAccountsScrollTopToken((prev) => prev + 1);
      }
      if (tab === 'calendar' && activeTab === 'calendar') {
        setCalendarResetToken((prev) => prev + 1);
      }
      if (tab === 'insights' && activeTab === 'insights') {
        setInsightsResetToMonthToken((prev) => prev + 1);
      }
      if (tab === 'albums' && activeTab === 'albums') {
        setAlbumsScrollTopToken((prev) => prev + 1);
      }
      if (tab === 'settings') {
        setSettingsCurrentScreen('settings');
        setSettingsResetToken((prev) => prev + 1);
        if (activeTab === 'settings') {
          setSettingsScrollTopToken((prev) => prev + 1);
        }
      }
      setActiveTab(tab);
    },
    [activeTab, resetMinimize],
  );

  useEffect(() => {
    const previousTab = previousActiveTabRef.current;
    previousActiveTabRef.current = activeTab;

    if (previousTab === activeTab) return;
    // A shortcut belongs to this visit. A remount after a ledger change or
    // removing Insights from the bar must not replay it.
    if (previousTab === 'insights') setActivityBreakdownInsightRequest(null);
    if (activeTab === 'insights') {
      recordInsightsView();
    }
    if (activeTab === 'settings') {
      onEnterSettingsTab?.();
    }
  }, [activeTab, onEnterSettingsTab]);

  useEffect(() => {
    const visibleScreen = activeTab === 'settings' ? settingsCurrentScreen : activeTab;
    onVisibleScreenChange?.(visibleScreen);
  }, [activeTab, onVisibleScreenChange, settingsCurrentScreen]);

  return (
    <View className="flex-1 bg-background">
      {/* Margin, not padding, clears the rail: the tab slots are absolutely positioned. */}
      <View
        style={[
          styles.flex,
          navRailInset > 0 &&
            (navEdge === 'right' ? { marginRight: navRailInset } : { marginLeft: navRailInset }),
        ]}
      >
        {hostsTab('accounts') ? (
          <MountedTab
            name="accounts"
            resetKey={settings.activeLedgerId}
            active={activeTab === 'accounts'}
          >
            <MemoAssetsTab
              pages={moneyPages}
              render={renderMoneyPage}
              addButtons={moneyAddButtons}
              onOpenSettings={openMoneySection}
              stayOnPage={settings.stayOnMoneyPage}
              resetToken={accountsResetToken}
            />
          </MountedTab>
        ) : null}
        {hostsTab('calendar') ? (
          <MountedTab
            name="calendar"
            resetKey={settings.activeLedgerId}
            active={activeTab === 'calendar'}
          >
            <MemoCalendarScreen
              resetToCurrentMonthToken={calendarResetToken}
              goToDayRequest={calendarGoToDayRequest}
              onOpenTransaction={openTransactionEditor}
              onOpenTransactionSplitBadge={openTransactionSplitBill}
              onSelectionModeChange={setIsCalendarSelectionMode}
              onShowTodayButtonChange={setShowCalendarTodayButton}
            />
          </MountedTab>
        ) : null}
        {hostsTab('insights') ? (
          <MountedTab
            name="insights"
            resetKey={settings.activeLedgerId}
            active={activeTab === 'insights'}
          >
            <MemoInsightsScreen
              resetToCurrentMonthToken={insightsResetToMonthToken}
              onOpenDrilldown={openInsightsDrilldown}
              onOpenTransaction={openTransactionEditor}
              onOpenProPaywall={openInsightsTrendPaywall}
              onOpenInvestment={openInvestment}
              activityBreakdownInsightRequest={activityBreakdownInsightRequest}
            />
          </MountedTab>
        ) : null}
        {hostsTab('albums') ? (
          <MountedTab
            name="albums"
            resetKey={settings.activeLedgerId}
            active={activeTab === 'albums'}
          >
            <MemoAlbumsScreen
              scrollToTopToken={albumsScrollTopToken}
              onOpenCreateAlbum={openCreateAlbum}
              onOpenCreateGroup={openCreateGroup}
              onOpenAlbumDetail={openAlbumDetail}
            />
          </MountedTab>
        ) : null}
        <MountedTab name="settings" active={activeTab === 'settings'}>
          <MemoSettingsStack
            resetToRootToken={settingsResetToken}
            scrollToTopToken={settingsScrollTopToken}
            onOpenAccountEditor={openAccountEditor}
            onOpenPayCreditCard={openPayCreditCard}
            onOpenCreateGroup={openAccountGroupEditor}
            onOpenCategoryEditor={openCategoryEditor}
            onOpenCategoryIconPicker={openCategoryIconPicker}
            onOpenWageEditor={openWageEditor}
            onOpenProPaywall={openProPaywall}
            onOpenSettleUp={openSettleUp}
            onOpenFriendGroups={openFriendGroups}
            onOpenMoneySettings={openMoneySettings}
            onOpenTutorials={openTutorials}
            onOpenMcpTutorial={openMcpTutorial}
            onOpenSpendingMap={openSpendingMap}
            onOpenEditTransaction={openTransactionEditor}
            onOpenAddTransaction={openAddTransactionDetailed}
            onScreenChange={handleSettingsScreenChange}
          />
        </MountedTab>
        {MONEY_NAV_TABS.filter(hostsTab).map((page) => (
          <MountedTab
            key={page}
            name={page}
            resetKey={settings.activeLedgerId}
            active={activeTab === page}
          >
            <MemoMoneyPageTab
              page={page}
              render={renderMoneyPage[page]}
              addButton={moneyAddButtons[page]}
              onOpenSettings={openMoneySection}
            />
          </MountedTab>
        ))}
        {hostsTab('reimbursements') ? (
          <MountedTab
            name="reimbursements"
            resetKey={settings.activeLedgerId}
            active={activeTab === 'reimbursements'}
          >
            <MemoReimbursementsScreen onOpenSettings={openReimbursementSettings} />
          </MountedTab>
        ) : null}
        {hostsTab('receipts') ? (
          <MountedTab
            name="receipts"
            resetKey={settings.activeLedgerId}
            active={activeTab === 'receipts'}
          >
            <MemoReceiptsScreen
              onOpenEditTransaction={openTransactionEditor}
              onOpenSettings={openReceiptSettings}
            />
          </MountedTab>
        ) : null}
        {hostsTab('settleUp') ? (
          <MountedTab
            name="settleUp"
            resetKey={settings.activeLedgerId}
            active={activeTab === 'settleUp'}
          >
            <MemoSettleUpScreen
              onOpenPerson={openSettleUpPerson}
              onOpenTransaction={openSettleUpTransaction}
              onOpenAlbum={openAlbumDetail}
              onOpenSettings={openSettleUpSettings}
              onOpenFriendGroups={openFriendGroups}
              onSplitReceipt={openSettleUpSplitReceipt}
            />
          </MountedTab>
        ) : null}
      </View>

      {!shouldHideBottomNav ? (
        <>
          <TabNav
            tabs={navTabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onRailPillEnd={setRailPillEnd}
          />
          {showAddFab ? (
            <AddFab
              railPillEnd={railPillEnd}
              onPress={handleFabPress}
              onLongPress={holdAction === 'none' ? undefined : handleFabLongPress}
              onLongPressEnd={holdIsVoice ? () => voiceHandleRef.current?.stop() : undefined}
              showVoiceHint={false}
              accessibilityLabel={I18n.t('onboarding.bootstrap.add_transaction')}
            />
          ) : null}
          {activeTab === 'calendar' && showCalendarTodayButton ? (
            <TodayJumpFab onPress={requestCalendarGoToToday} />
          ) : null}
        </>
      ) : null}

      <AddActionSheet
        visible={addSheetVisible}
        canStartTransaction={checkCanStartNewTransaction}
        onClose={() => setAddSheetVisible(false)}
        onQuick={openAddTransaction}
        onFull={() => runAddAction('full')}
        onSplitManual={openSplitManual}
        onSettings={() => navigation.navigate('SettingsQuickEntry')}
        onVoice={() => (checkCanStartNewTransaction() ? handleVoiceTap() : false)}
        onVoiceStop={() => voiceHandleRef.current?.stop()}
        onVoiceCancel={() => voiceHandleRef.current?.cancel()}
        accounts={accounts}
        accountGroups={accountGroups}
        selectedAccountId={defaultEntryAccountId}
        onSelectAccount={handleSelectDefaultAccount}
      />

      {voiceEnabled ? (
        <VoiceQuickAddOverlay
          handleRef={voiceHandleRef}
          onEditDetailed={(input) => {
            navigation.navigate('AddTransactionDetailed', {
              initialAccountId: input.accountId ?? undefined,
              initialValues: {
                type: input.type,
                amount: String(input.amount),
                date: input.date,
                accountId: input.accountId ?? null,
                fromAccountId: null,
                toAccountId: null,
                categoryId: input.categoryId ?? null,
                note: input.note ?? '',
              },
            });
          }}
        />
      ) : null}

      {warmupQuickAdd ? <QuickAddWarmup /> : null}
    </View>
  );
}

function AddTransactionRouteScreen({ route, navigation }: RootStackRouteProps<'AddTransaction'>) {
  return (
    <QuickAddScreen
      onClose={() => navigation.goBack()}
      onSubmitReady={(input) => {
        requestOpenTransactionsAfterSave(input.date, route.params?.keepCurrentTab);
      }}
      onExpandToDetailed={(initialValues, initialAccountId) => {
        navigation.replace('AddTransactionDetailed', {
          initialAccountId,
          initialValues,
          keepCurrentTab: route.params?.keepCurrentTab,
        });
      }}
      onOpenQuickEntrySettings={() => navigation.replace('SettingsQuickEntry')}
      initialAccountId={route.params?.initialAccountId}
      initialValues={route.params?.initialValues}
    />
  );
}

function AddTransactionDetailedRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'AddTransactionDetailed'>) {
  return (
    <AddTransactionScreen
      onClose={() => navigation.goBack()}
      onSubmitReady={(input) => {
        requestOpenTransactionsAfterSave(input.date, route.params?.keepCurrentTab);
      }}
      initialAccountId={route.params?.initialAccountId}
      initialValues={route.params?.initialValues}
      openSplitBillOnMount={route.params?.openSplitBill}
      startInstalmentPlan={route.params?.startInstalmentPlan}
      albumId={route.params?.albumId}
    />
  );
}

function NotificationHistoryRouteScreen({
  navigation,
}: RootStackRouteProps<'NotificationHistory'>) {
  return <NotificationHistoryScreen onBack={() => navigation.goBack()} />;
}

function NotificationReviewEditorRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'NotificationReviewEditor'>) {
  const close = useCallback(() => navigation.goBack(), [navigation]);
  return <NotificationReviewEditorScreen launch={route.params} onClose={close} />;
}

function PaymentAlertsSetupRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'PaymentAlertsSetup'>) {
  return (
    <PaymentAlertsSetupScreen
      initialStep={route.params?.step}
      onClose={() => navigation.goBack()}
    />
  );
}

// After the splash lifts or data changes, the widget snapshot waits this long
// (restarting on each change) before it is built.
const WIDGET_SNAPSHOT_DELAY_MS = 1000;

function WidgetSnapshotSync() {
  const { settings } = useApp();
  const widgetInput = useWidgetInput();
  const lastWrittenRef = useRef<HandedOver | null>(null);
  // Run as the app is left. The widgets are then on their own for a while, so
  // they get the coming days too, and any save still waiting out its delay.
  const buildOnLeavingRef = useRef<(() => void) | null>(null);
  // The day they last got the coming days from; null once the data has changed.
  const daysAheadFromRef = useRef<string | null>(null);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') return;
      buildOnLeavingRef.current?.();
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    // Building the snapshot walks every transaction. During cold-start hydration
    // its inputs (settings, isPro, transactions) settle across several renders,
    // so running synchronously here rebuilt it 3+ times on the JS thread mid-
    // startup. Defer past interactions and let each dep change cancel the pending
    // run, so the rapid startup churn coalesces into a single build that lands
    // off the render-blocking path — the widget data isn't needed to paint.
    // It also waits for the launch splash to lift, as the first screen needs
    // the JS thread more than the home-screen widgets need fresh data.
    let cancelled = false;
    let handle: ReturnType<typeof runAfterInteractions> | null = null;
    daysAheadFromRef.current = null;
    const buildSnapshot = (daysAhead: boolean) => {
      if (cancelled) return;
      perfMark('widget_snapshot_start');
      const snapshot = perfSpan('widget_snapshot', () =>
        buildMoney2TimeWidgetSnapshot({ ...widgetInput(), daysAhead }),
      );
      perfMark('widget_snapshot_built');
      const written = handedOver(snapshot);
      if (isHandedOver(lastWrittenRef.current, written, daysAhead)) return;
      lastWrittenRef.current = written;
      void writeMoney2TimeWidgetSnapshot(snapshot).catch(() => {
        // Not written: the next build, or leaving the app again, does it.
        if (lastWrittenRef.current === written) lastWrittenRef.current = null;
        daysAheadFromRef.current = null;
      });
    };
    // A trailing delay, so the walk lands after a save's own frames (and a
    // burst of writes, like a sync pull, builds once) rather than in them.
    let timer: ReturnType<typeof setTimeout> | null = null;
    const buildOnLeaving = () => {
      const today = dayKeyFromDateLocal(new Date());
      if (daysAheadFromRef.current === today) return;
      daysAheadFromRef.current = today;
      if (timer) clearTimeout(timer);
      timer = null;
      handle?.cancel();
      buildSnapshot(true);
    };
    const stopWaiting = whenSplashHidden(() => {
      buildOnLeavingRef.current = buildOnLeaving;
      // Already in the background (a write from a background task, a sync
      // finishing late): the app may be suspended before a timer fires.
      if (AppState.currentState !== 'active') {
        buildOnLeaving();
        return;
      }
      timer = setTimeout(() => {
        timer = null;
        handle = runAfterInteractions(() => buildSnapshot(false));
      }, WIDGET_SNAPSHOT_DELAY_MS);
    });
    return () => {
      cancelled = true;
      stopWaiting();
      if (timer) clearTimeout(timer);
      if (buildOnLeavingRef.current === buildOnLeaving) buildOnLeavingRef.current = null;
      handle?.cancel();
    };
  }, [widgetInput]);

  const galleryKey = widgetGalleryKey(settings);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  useEffect(() => {
    let handle: ReturnType<typeof runAfterInteractions> | null = null;
    const stopWaiting = whenSplashHidden(() => {
      handle = runAfterInteractions(() => {
        // A failure is tried again on the next launch: until then the gallery
        // keeps the sample it has.
        writeWidgetGallery(settingsRef.current).catch(() => undefined);
      });
    });
    return () => {
      stopWaiting();
      handle?.cancel();
    };
  }, [galleryKey]);

  return null;
}

/** Longest the auto-log drain waits for the launch Pro status read. */
const PRO_STATUS_WAIT_MS = 10_000;

/**
 * The app half of iOS auto-log: publishes the catalog the Shortcuts App Intent
 * reads for its pickers, and drains the taps the intent queued back into real
 * transactions. See plugins/withMoney2TimeAutoLog.js for the Swift side.
 */
function AutoLogSync() {
  const {
    accounts,
    categories,
    settings,
    quickEntryPrefs,
    paymentAlertPrefs,
    createTransaction,
    updateTransaction,
  } = useApp();
  const inSharedLedger = useOpenLedgerSharedAndActive();
  // `isPro` is a `false` placeholder until RevenueCat answers, and the drain
  // runs on mount, before it does. Acting on the placeholder rejected every
  // queued tap from a Pro user past the free cap as "Auto-log limit reached"
  // on cold start, and published a catalog telling the intent they had no
  // auto-logs left. Both wait for `isStatusKnown`.
  const { isPro, isStatusKnown: isProStatusKnown } = usePro();
  // A status read that never settles must not hold taps forever, so the wait
  // is capped; a tap that then meets the free limit just stays queued.
  const [proStatusWaitOver, setProStatusWaitOver] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setProStatusWaitOver(true), PRO_STATUS_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);
  const isStatusKnown = isProStatusKnown || proStatusWaitOver;

  // Read on every render rather than inside the effect so it is a real
  // dependency: switching app language changes the string, which republishes
  // the catalog the intent reads its notification titles from.
  const notificationTitle = I18n.t('notifications.content.autolog_title');
  const failureNotificationTitle = I18n.t('notifications.content.autolog_failure_title');
  const failureNotificationBody = I18n.t('notifications.content.autolog_failure_body');
  const testNotificationTitle = I18n.t('notifications.content.autolog_test_title');
  const testCardPaymentBody = I18n.t('notifications.content.autolog_test_card_body');
  const testNotificationAlertBody = I18n.t('notifications.content.autolog_test_alert_body');
  // The error a refused tap shows: the account limit when that is what blocks,
  // otherwise used-up automatic logs (including taps queued while closed).
  const limitReachedMessage = autoLogBlockedByAccounts({
    accounts,
    inSharedLedger,
  })
    ? I18n.t('pro.limit_accounts', { count: PRO_LIMITS.FREE_MAX_ACCOUNTS })
    : I18n.t('notifications.content.autolog_limit_body', {
        count: PRO_LIMITS.FREE_MAX_AUTO_LOGS,
      });

  // Guards against overlapping drains; see `drain` below.
  const stateRef = useRef({
    accounts,
    categories,
    settings,
    quickEntryPrefs,
    paymentAlertPrefs,
    createTransaction,
    updateTransaction,
    isPro,
    isStatusKnown,
  });
  stateRef.current = {
    accounts,
    categories,
    settings,
    quickEntryPrefs,
    paymentAlertPrefs,
    createTransaction,
    updateTransaction,
    isPro,
    isStatusKnown,
  };
  const drainingRef = useRef(false);

  useEffect(() => {
    if (!isAutoLogSupported() || !isStatusKnown) return undefined;
    // Same reasoning as WidgetSnapshotSync: these inputs settle over several
    // renders during cold start, so a synchronous write here would rebuild and
    // re-encode the catalog repeatedly on the JS thread mid-startup. The intent
    // only reads it when the user taps to pay, so it is never needed to paint.
    let cancelled = false;
    const handle = runAfterInteractions(() => {
      if (cancelled) return;
      // Same rejection path as the drain: report rather than leave it unhandled.
      void writeAutoLogCatalog(
        buildAutoLogCatalog({
          accounts,
          categories,
          isPro,
          inSharedLedger,
          autoLogUsageCount: quickEntryPrefs.autoLogUsageCount,
          defaultAccountId: quickEntryPrefs.defaultAccountId,
          defaultExpenseCategoryId: quickEntryPrefs.defaultExpenseCategoryId,
          backTapAction: quickEntryPrefs.backTapAction,
          includeSubcategories: quickEntryPrefs.autoLogIncludeSubcategories,
          autoCategorizeByMerchant: quickEntryPrefs.autoLogAutoCategorize,
          notificationTitle,
          failureNotificationTitle,
          failureNotificationBody,
          testNotificationTitle,
          testCardPaymentBody,
          testNotificationAlertBody,
          limitReachedMessage,
          reportingCurrency: settings.currencyCode,
          generatedAt: new Date().toISOString(),
        }),
      ).catch(reportError);
    });
    return () => {
      cancelled = true;
      handle.cancel();
    };
  }, [
    accounts,
    categories,
    failureNotificationBody,
    failureNotificationTitle,
    inSharedLedger,
    isPro,
    isStatusKnown,
    limitReachedMessage,
    notificationTitle,
    quickEntryPrefs.autoLogAutoCategorize,
    quickEntryPrefs.autoLogIncludeSubcategories,
    quickEntryPrefs.autoLogUsageCount,
    quickEntryPrefs.backTapAction,
    quickEntryPrefs.defaultAccountId,
    quickEntryPrefs.defaultExpenseCategoryId,
    settings.currencyCode,
    testCardPaymentBody,
    testNotificationAlertBody,
    testNotificationTitle,
  ]);

  const drain = useCallback(async () => {
    if (!isAutoLogSupported()) return;
    // A drain skipped here loses nothing: the entries stay queued, and the
    // effect below drains as soon as the status is known.
    if (!stateRef.current.isStatusKnown) return;
    // Mount, AppState 'active' and the dev test button can all ask for a drain
    // at once. Reading the queue is async, so two overlapping runs would each
    // see the same entries before either cleared them and post every tap twice.
    // A skipped run loses nothing: the entries stay queued for the next one.
    if (drainingRef.current) return;
    drainingRef.current = true;
    try {
      const drainable = selectDrainableAutoLogEntries(await readAutoLogPending());
      if (drainable.length === 0) return;
      const current = stateRef.current;

      const consumed: string[] = [];

      for (const entry of drainable) {
        const input = resolveAutoLogEntry(entry, {
          accounts: current.accounts,
          categories: current.categories,
          defaultAccountId: current.quickEntryPrefs.defaultAccountId,
          defaultExpenseCategoryId: current.quickEntryPrefs.defaultExpenseCategoryId,
          reportingCurrency: current.settings.currencyCode,
          autoCategorizeByMerchant: current.quickEntryPrefs.autoLogAutoCategorize,
          // Same keyword → category mapping quick entry uses, keyed on the
          // merchant name the automation captured.
          matchMerchantCategoryId: (merchant, expenseCategories) =>
            matchCategoryByKeywords(
              merchant,
              expenseCategories,
              current.quickEntryPrefs.categoryMap,
            )?.categoryId ?? null,
        });

        if (!input) {
          // Nothing postable in it. Consume anyway so one bad row can't wedge
          // the queue on every foreground forever.
          reportError(new Error('Auto-log entry could not be resolved'), {
            autoLogEntryId: entry.id,
          });
          consumed.push(entry.id);
          continue;
        }

        // A bank alert for the same purchase may have been logged already.
        const history = await readNotificationScanHistory(current.settings.appUserId);
        const tapCheck = checkApplePayTap(entry, input, {
          skipDuplicates: current.paymentAlertPrefs.aiReview.skipDuplicates,
          accounts: current.accounts,
          history,
        });
        if (tapCheck.action === 'skip') {
          recordApplePayTap(entry, input, {
            status: 'duplicate',
            transactionId: tapCheck.transactionId,
            duplicateOf: tapCheck.twinCaptureId,
            loggedAccountId: tapCheck.loggedAccountId,
          });
          if (tapCheck.edit && tapCheck.transactionId) {
            current.updateTransaction(tapCheck.transactionId, tapCheck.edit);
          }
          consumed.push(entry.id);
          continue;
        }

        try {
          current.createTransaction(input, {
            source: 'autolog',
            autoLogIsPro: current.isPro,
            automationOccurredAt: entry.createdAt,
            onAutoLogPersisted: (transactionId) =>
              recordApplePayTap(entry, input, {
                status: 'logged',
                transactionId,
              }),
          });
          consumed.push(entry.id);
        } catch (error) {
          // Leave it queued so the next foreground retries it. The free limit
          // is expected, not a fault, so it is not reported.
          if (!(error instanceof AutoLogLimitError)) {
            reportError(error, { autoLogEntryId: entry.id });
          }
        }
      }

      // Clear only what we actually consumed, so a create that threw is retried
      // rather than silently lost.
      if (consumed.length > 0) {
        await clearAutoLogPending(consumed);
        // A notification for one of these taps may be waiting in To review.
        requestPaymentAlertDrain();
      }
    } catch (error) {
      // The native side rejects when the App Group is unreachable (e.g. a build
      // whose entitlement is missing). Swallow it here so a foreground does not
      // raise an unhandled rejection every time; the entries stay queued.
      reportError(error);
    } finally {
      drainingRef.current = false;
    }
  }, []);
  // Also drain on an explicit request (the dev test button) since that enqueues
  // a tap this component owns.
  useForegroundAutoLogDrain(drain, true);
  // The mount drain usually runs before Pro status is known and skips.
  useEffect(() => {
    if (isStatusKnown) void drain();
  }, [drain, isStatusKnown]);

  return null;
}

/**
 * Wire an auto-log drain to run on mount and on every foreground. The latest
 * `drain` is held in a ref so the AppState listener is set up once rather than
 * torn down and re-added on every render. When `subscribeToDrainRequests` is
 * true it also drains on an explicit `requestAutoLogDrain()` — used only by the
 * tap drain, since a drain request never enqueues a screenshot.
 */
function useForegroundAutoLogDrain(drain: () => void, subscribeToDrainRequests: boolean) {
  const drainRef = useRef(drain);
  drainRef.current = drain;

  useEffect(() => {
    void drainRef.current();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void drainRef.current();
    });
    const unsubscribeDrain = subscribeToDrainRequests
      ? subscribeAutoLogDrain(() => void drainRef.current())
      : undefined;
    return () => {
      subscription.remove();
      unsubscribeDrain?.();
    };
  }, [subscribeToDrainRequests]);
}

/**
 * Reads the source image's pixel dimensions so the downscaler knows whether the
 * long edge exceeds its cap — camera/picker flows get these from their asset
 * metadata, but a queued screenshot arrives as a bare file. Degrades to
 * "unknown" (re-encode only, no resize) rather than failing the scan.
 */
function getImageSize(uri: string): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      () => resolve(null),
    );
  });
}

/**
 * Drains queued screenshots into background receipt scans. On iOS they were
 * queued in the App Group by the "Log Screenshot" App Intent (see
 * plugins/withMoney2TimeAutoLog.js); on Android, shared to the app through the
 * system share sheet (see plugins/withMoney2TimeShareScan.js). Either way:
 * copy each image into the receipt store, hand it to the scan pipeline with the
 * 'screenshot' intent (Worker screenshot mode — arbitrary payment screens,
 * account detection, silent auto-create), and clear the queue entry. Runs on
 * mount and on every foreground, exactly like AutoLogSync — the intent opens
 * the app when run, so a queued screenshot normally drains within seconds.
 */
function ScreenshotScanSync() {
  const { scanReceiptImageAsync } = useReceiptScans();

  // Guards against overlapping drains — mount, AppState 'active' and a drain
  // request can all fire at once, and two overlapping runs would each see the
  // same queue and scan every screenshot twice.
  const drainingRef = useRef(false);
  // A drain requested while one is running is not dropped: the running drain
  // goes round again once its batch settles. Otherwise a second share made
  // while the first was still scanning would sit in the queue, unlogged,
  // until the user next left and reopened the app.
  const rerunRequestedRef = useRef(false);

  const drain = useCallback(async () => {
    if (!isScreenshotQueueSupported()) return;
    if (drainingRef.current) {
      rerunRequestedRef.current = true;
      return;
    }
    drainingRef.current = true;

    // One pass over the queue as it stands.
    const drainOnce = async () => {
      const pending = await readAutoLogPendingScans();
      if (pending.length === 0) return;

      // Process one screenshot at a time, awaiting each scan to completion.
      // Serial (not concurrent) so a batch never fires N parallel Worker OCR
      // calls, and each App Group entry is cleared only AFTER its scan has
      // settled — never on a mere enqueue, so a mid-scan kill can't silently
      // drop a shot before it was even attempted.
      //
      // A queued screenshot is ephemeral: it gets exactly ONE attempt, then
      // its App Group entry is dropped whatever the result. There is no
      // requeue/retry — if a scan doesn't capture (parse failure, read error,
      // over quota), that's fine; the user re-runs the shortcut themselves.
      for (const entry of pending) {
        let outcome: ScanOutcome;
        try {
          const uri = entry.path.startsWith('file://') ? entry.path : `file://${entry.path}`;
          // The queue entry outlives the image it names. The shortcut writes
          // the shot and enqueues it, then the app may not run again for
          // hours, by which time iOS can have reclaimed the file. That is an
          // ordinary outcome for an ephemeral queue, not a failure worth a
          // report, but copying a missing file throws an opaque "couldn't be
          // opened because there is no such file" that looked like one
          // (Sentry MONEY2TIME-3R). Drop the entry the same way a failed scan
          // is dropped, just without the noise.
          if (!sourceFileExists(uri)) {
            await clearAutoLogPendingScans([entry.id]);
            continue;
          }
          // Downscale/re-encode like a camera capture, then copy into the
          // receipt store, which the scan job then owns. A phone screenshot is
          // capped smaller than a photo: its text stays legible and the scan's
          // image tokens drop (utils/receiptImageSize.ts).
          const downscaled = await downscaleReceiptForStorage(
            uri,
            (await getImageSize(uri)) ?? {},
            'screenshot',
          );
          const rel = saveReceiptImage(downscaled);
          outcome = await scanReceiptImageAsync(
            rel,
            Platform.OS === 'android' ? 'share' : 'shortcut',
            'screenshot',
            // Back Tap shoots the screen as it is, so its time is the moment
            // the user looked at the payment. A shared image can be any age
            // (a receipt from lunch shared at home), so it is never tagged.
            Platform.OS === 'ios' ? entry.createdAt : undefined,
            entry.accountId,
          );
        } catch (error) {
          // Couldn't even read/store the shot — report for visibility and drop
          // it (image file included). No requeue.
          reportError(error, { autoLogScanId: entry.id });
          await clearAutoLogPendingScans([entry.id]);
          continue;
        }

        // Quota exhausted: the limit is terminal until the quota resets, and
        // every remaining shot would hit it too. Drop the whole batch (the
        // native clear also deletes the App Group image files) so the queue
        // can't re-scan, re-hit the limit, and re-open the paywall on every
        // later foreground. applyScanFailure already showed the paywall once;
        // the screenshots themselves remain in the user's photo library.
        if (outcome === 'limit') {
          await clearAutoLogPendingScans(pending.map((p) => p.id));
          break;
        }

        // Attempted — success or a silent no-capture — so drop this entry (and
        // its App Group image file). Per-entry so a break above keeps the rest.
        await clearAutoLogPendingScans([entry.id]);
      }
    };

    try {
      do {
        rerunRequestedRef.current = false;
        await drainOnce();
      } while (rerunRequestedRef.current);
    } catch (error) {
      // A failed read/clear against an unreachable App Group must not raise an
      // unhandled rejection on every foreground. Whatever wasn't cleared stays
      // queued and is attempted again next foreground.
      reportError(error);
    } finally {
      drainingRef.current = false;
    }
  }, [scanReceiptImageAsync]);

  // Screenshots only ever arrive via the intent or the share target opening the
  // app, so mount + foreground cover them; no need to listen for explicit drain
  // requests (the dev test button enqueues taps, never screenshots).
  useForegroundAutoLogDrain(drain, false);

  return null;
}

function EditTransactionRouteScreen({ route, navigation }: RootStackRouteProps<'EditTransaction'>) {
  const { transactions } = useTransactions();
  const transaction = useMemo(
    () => transactions.find((item) => item.id === route.params.transactionId) ?? null,
    [route.params.transactionId, transactions],
  );

  useEffect(() => {
    if (transaction) return;
    navigation.goBack();
  }, [navigation, transaction]);

  if (!transaction) {
    return <View className="flex-1 bg-background" />;
  }

  return (
    <EditTransactionScreen
      transaction={transaction}
      onClose={() => navigation.goBack()}
      openSplitBillOnMount={route.params.openSplitBill}
    />
  );
}

function GoalDetailRouteScreen({ route, navigation }: RootStackRouteProps<'GoalDetail'>) {
  return (
    <GoalDetailScreen
      accountId={route.params.accountId}
      onClose={() => navigation.goBack()}
      onEdit={(accountId) => navigation.navigate('GoalEditor', { accountId })}
      onDeposit={(accountId, source) =>
        navigation.push('AddTransactionDetailed', {
          keepCurrentTab: true,
          initialValues:
            source === 'income'
              ? // Outside money (a gift, cash) enters the tracked world here,
                // so it records as income into the goal account.
                { type: 'income', accountId }
              : { type: 'transfer', toAccountId: accountId },
        })
      }
      onWithdraw={(accountId, target) =>
        navigation.push('AddTransactionDetailed', {
          keepCurrentTab: true,
          initialValues:
            target === 'expense'
              ? // Spending straight from the fund (pay for the trip from the
                // trip goal) records as an ordinary expense on the goal.
                { type: 'expense', accountId }
              : { type: 'transfer', fromAccountId: accountId },
        })
      }
      onOpenAllActivity={(accountId) => navigation.push('AccountDetail', { accountId })}
    />
  );
}

function GoalEditorRouteScreen({ route, navigation }: RootStackRouteProps<'GoalEditor'>) {
  return (
    <GoalEditorScreen
      accountId={route.params?.accountId}
      onClose={() => navigation.goBack()}
      onOpenIconPicker={(session) => {
        setPendingCategoryIconPicker(session);
        navigation.navigate('CategoryIconPicker');
      }}
    />
  );
}

function InvestmentAccountRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'InvestmentAccount'>) {
  const { accountId } = route.params;
  return (
    <InvestmentAccountScreen
      accountId={accountId}
      onClose={() => navigation.goBack()}
      onEditAccount={() => navigation.navigate('AccountEditor', { accountId })}
      onAddInvestment={() => navigation.navigate('AddInvestment', { accountId })}
      onOpenHolding={(holdingId) => navigation.navigate('InvestmentDetail', { holdingId })}
      onUpdatePrices={() => navigation.navigate('UpdatePrices', { accountId })}
      onOpenInsights={() => navigation.navigate('InvestmentInsights', { accountId })}
      onOpenCash={() => navigation.navigate('AccountDetail', { accountId })}
    />
  );
}

function InvestmentInsightsRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'InvestmentInsights'>) {
  return (
    <InvestmentInsightsScreen
      accountId={route.params.accountId}
      onClose={() => navigation.goBack()}
      onOpenHolding={(holdingId) => navigation.navigate('InvestmentDetail', { holdingId })}
    />
  );
}

function AddInvestmentRouteScreen({ route, navigation }: RootStackRouteProps<'AddInvestment'>) {
  const { params } = route;
  return (
    <AddInvestmentScreen
      accountId={'accountId' in params ? params.accountId : undefined}
      onClose={() => navigation.goBack()}
      // Replaces the list, so saving lands back on the account.
      onPick={(choice) => navigation.replace('InvestmentEditor', { ...params, ...choice })}
    />
  );
}

function InvestmentEditorRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'InvestmentEditor'>) {
  return (
    <InvestmentEditorScreen
      {...route.params}
      onClose={() => navigation.goBack()}
      onAdded={(holdingId) => {
        if (!('accountGroup' in route.params)) {
          navigation.goBack();
          return;
        }
        // An account of its own opens, in place of the new-account form behind this.
        navigation.dispatch((state) => {
          const routes = [
            ...state.routes.slice(0, -1).filter(({ name }) => name !== 'AccountEditor'),
            { name: 'InvestmentDetail', params: { holdingId } },
          ];
          return CommonActions.reset({ ...state, routes, index: routes.length - 1 });
        });
      }}
      onOpenLogoPicker={(session) => {
        setPendingAccountLogoPicker(session);
        navigation.navigate('AccountLogoPicker');
      }}
    />
  );
}

function InvestmentDetailRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'InvestmentDetail'>) {
  const { holdingId } = route.params;
  return (
    <InvestmentDetailScreen
      holdingId={holdingId}
      onClose={() => navigation.goBack()}
      onEdit={() => navigation.navigate('InvestmentEditor', { holdingId })}
      onOpenEntry={(type, entryId) => {
        if (type === 'dividend') navigation.navigate('InvestmentPayout', { holdingId, entryId });
        else if (type === 'split') navigation.navigate('InvestmentSplit', { holdingId, entryId });
        else if (type === 'rate') navigation.navigate('InvestmentRate', { holdingId, entryId });
        else navigation.navigate('InvestmentEntry', { holdingId, type, entryId });
      }}
      onAddFreeUnits={() =>
        navigation.navigate('InvestmentEntry', { holdingId, type: 'buy', free: true })
      }
      onOpenInterest={() => navigation.navigate('InvestmentInterest', { holdingId })}
      onCorrectInterest={(due) => navigation.navigate('InvestmentPayout', { holdingId, due })}
      onMove={() => navigation.navigate('InvestmentMove', { holdingId })}
      onAddPastPrices={() => navigation.navigate('PastPrices', { holdingId })}
      onOpenCash={(accountId) => navigation.navigate('AccountDetail', { accountId })}
    />
  );
}

function InvestmentEntryRouteScreen({ route, navigation }: RootStackRouteProps<'InvestmentEntry'>) {
  return <InvestmentEntryScreen {...route.params} onClose={() => navigation.goBack()} />;
}

function InvestmentPayoutRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'InvestmentPayout'>) {
  return <InvestmentPayoutScreen {...route.params} onClose={() => navigation.goBack()} />;
}

function InvestmentContributionRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'InvestmentContribution'>) {
  return <InvestmentContributionScreen {...route.params} onClose={() => navigation.goBack()} />;
}

function InvestmentInterestRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'InvestmentInterest'>) {
  return <InvestmentInterestScreen {...route.params} onClose={() => navigation.goBack()} />;
}

function InvestmentRateRouteScreen({ route, navigation }: RootStackRouteProps<'InvestmentRate'>) {
  return <InvestmentRateScreen {...route.params} onClose={() => navigation.goBack()} />;
}

function InvestmentSplitRouteScreen({ route, navigation }: RootStackRouteProps<'InvestmentSplit'>) {
  return <InvestmentSplitScreen {...route.params} onClose={() => navigation.goBack()} />;
}

function InvestmentMoveRouteScreen({ route, navigation }: RootStackRouteProps<'InvestmentMove'>) {
  return (
    <InvestmentMoveScreen
      {...route.params}
      onClose={() => navigation.goBack()}
      // With all of it gone, its own page behind this goes too.
      onMoved={(all) => navigation.pop(all ? 2 : 1)}
    />
  );
}

function UpdatePricesRouteScreen({ route, navigation }: RootStackRouteProps<'UpdatePrices'>) {
  return (
    <UpdatePricesScreen accountId={route.params?.accountId} onClose={() => navigation.goBack()} />
  );
}

function PastPricesRouteScreen({ route, navigation }: RootStackRouteProps<'PastPrices'>) {
  return (
    <PastPricesScreen holdingId={route.params.holdingId} onClose={() => navigation.goBack()} />
  );
}

function AccountDetailRouteScreen({ route, navigation }: RootStackRouteProps<'AccountDetail'>) {
  const { accounts } = useApp();
  return (
    <AccountsScreen
      onBack={() => navigation.goBack()}
      accountId={route.params.accountId}
      useNativeBackGesture
      onOpenAccountEditor={(params) => {
        // A goal reached via "View all activity" must edit as a goal: the
        // generic bank editor has no goal fields and its currency change
        // would re-denominate the balance without the target.
        const account = accounts.find((a) => a.id === params?.accountId);
        if (account?.type === 'goal') {
          navigation.navigate('GoalEditor', { accountId: account.id });
          return;
        }
        navigation.navigate('AccountEditor', params);
      }}
      onOpenPayCreditCard={(accountId) => navigation.navigate('PayCreditCard', { accountId })}
      onOpenCreateGroup={() => navigation.navigate('AccountGroupEditor')}
      onOpenAddTransaction={(accountId) =>
        navigation.push('AddTransactionDetailed', {
          initialAccountId: accountId,
          keepCurrentTab: true,
        })
      }
      onOpenTransaction={(transaction) =>
        navigation.navigate('EditTransaction', {
          transactionId: transaction.id,
        })
      }
      onOpenTransactionSplitBadge={(transaction) =>
        transaction.splitsSummary?.youOwe
          ? navigation.navigate('SettleUpTransaction', {
              transactionId: transaction.id,
            })
          : navigation.navigate('EditTransaction', {
              transactionId: transaction.id,
              openSplitBill: true,
            })
      }
    />
  );
}

function ItemEditorRouteScreen({ route, navigation }: RootStackRouteProps<'ItemEditor'>) {
  return (
    <ItemEditorScreen
      itemId={route.params?.itemId}
      onClose={() => navigation.goBack()}
      onOpenIconPicker={(session) => {
        setPendingItemIconPicker(session);
        navigation.navigate('ItemIconPicker');
      }}
    />
  );
}

function ItemIconPickerRouteScreen({ navigation }: RootStackRouteProps<'ItemIconPicker'>) {
  // The hand-off (selected id + onSelect callback) rides a module bridge, not
  // navigation params, so nothing non-serializable enters the nav state. Read
  // it once on mount; a cold state-restore leaves it empty, so just pop back.
  const sessionRef = useRef(consumePendingItemIconPicker());
  const session = sessionRef.current;
  useEffect(() => {
    if (!session) navigation.goBack();
  }, [navigation, session]);
  if (!session) return null;
  return (
    <ItemIconPickerSheet
      selectedIconId={session.selectedIconId}
      onSelect={session.onSelect}
      onClose={() => navigation.goBack()}
    />
  );
}

function CategoryIconPickerRouteScreen({ navigation }: RootStackRouteProps<'CategoryIconPicker'>) {
  // Same bridge arrangement as ItemIconPickerRouteScreen: the selected value and
  // onSelect callback are read once on mount, so a cold state-restore that lands
  // here with nothing pending just pops back.
  const sessionRef = useRef(consumePendingCategoryIconPicker());
  const session = sessionRef.current;
  useEffect(() => {
    if (!session) navigation.goBack();
  }, [navigation, session]);
  if (!session) return null;
  return (
    <CategoryIconPickerSheet
      selectedValue={session.selectedValue}
      onSelect={session.onSelect}
      title={session.title}
      noUploads={session.noUploads}
      onClose={() => navigation.goBack()}
    />
  );
}

function BudgetTemplateEditorRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'BudgetTemplateEditor'>) {
  return (
    <BudgetTemplateEditorScreen
      templateId={route.params?.templateId}
      duplicateFromId={route.params?.duplicateFromId}
      initialPeriod={route.params?.period}
      onOpenCategoryAllocation={(params) => {
        setPendingCategoryAllocation(params);
        navigation.navigate('BudgetCategoryAllocation');
      }}
      onOpenIconPicker={(session) => {
        setPendingCategoryIconPicker(session);
        navigation.navigate('CategoryIconPicker');
      }}
      onClose={() => navigation.goBack()}
    />
  );
}

function BudgetCategoryAllocationRouteScreen({
  navigation,
}: RootStackRouteProps<'BudgetCategoryAllocation'>) {
  // The hand-off (draft slice + onDone callback) rides a module bridge, not
  // navigation params, so nothing non-serializable enters the nav state. Read
  // it once on mount; a cold state-restore leaves it empty, so just pop back.
  const sessionRef = useRef(consumePendingCategoryAllocation());
  const session = sessionRef.current;
  useEffect(() => {
    if (!session) navigation.goBack();
  }, [navigation, session]);
  if (!session) return null;
  return (
    <CategoryAllocationScreen
      categoryId={session.categoryId}
      initialAmounts={session.initialAmounts}
      filled={session.filled}
      remainingExcludingThis={session.remainingExcludingThis}
      currency={session.currency}
      onDone={session.onDone}
      onClose={() => navigation.goBack()}
    />
  );
}

function BudgetPeriodEditorRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'BudgetPeriodEditor'>) {
  return (
    <PeriodBudgetEditorScreen
      budgetId={'budgetId' in route.params ? route.params.budgetId : undefined}
      createFor={'createFor' in route.params ? route.params.createFor : undefined}
      onOpenCategoryAllocation={(params) => {
        setPendingCategoryAllocation(params);
        navigation.navigate('BudgetCategoryAllocation');
      }}
      onClose={() => navigation.goBack()}
    />
  );
}

function SettingsBudgetTemplatesRouteScreen({
  navigation,
}: RootStackRouteProps<'SettingsBudgetTemplates'>) {
  return (
    <BudgetTemplatesScreen
      onBack={() => navigation.goBack()}
      onOpenEditor={(params) => navigation.navigate('BudgetTemplateEditor', params)}
    />
  );
}

function TutorialsRouteScreen({ navigation }: RootStackRouteProps<'Tutorials'>) {
  return (
    <TutorialsScreen
      onBack={() => navigation.goBack()}
      onOpenTutorial={(id) => {
        void trackEvent(AnalyticsEvents.TUTORIAL_OPENED, {
          tutorial: id,
          source: 'list',
        });
        navigation.navigate('TutorialDetail', { id });
      }}
    />
  );
}

function SpendingMapRouteScreen({ navigation }: RootStackRouteProps<'SpendingMap'>) {
  return (
    <SpendingMapScreen
      onBack={() => navigation.goBack()}
      onOpenTransaction={(transaction) =>
        navigation.navigate('EditTransaction', {
          transactionId: transaction.id,
        })
      }
      onOpenLocationSettings={() => {
        navigation.goBack();
        requestOpenTab('settings');
        setSettingToShow(I18n.t('locations.settings_title'));
        requestOpenSettingsScreen('DisplaySettings');
      }}
    />
  );
}

function YearWrappedRouteScreen({ route, navigation }: RootStackRouteProps<'YearWrapped'>) {
  return <WrappedScreen year={route.params.year} onClose={() => navigation.goBack()} />;
}

function TutorialDetailRouteScreen({ route, navigation }: RootStackRouteProps<'TutorialDetail'>) {
  return <TutorialDetailScreen id={route.params.id} onBack={() => navigation.goBack()} />;
}

function AccountEditorRouteScreen({ route, navigation }: RootStackRouteProps<'AccountEditor'>) {
  return (
    <AccountEditorScreen
      accountId={route.params?.accountId}
      presetGroupName={route.params?.presetGroupName}
      presetType={route.params?.presetType}
      onClose={() => navigation.goBack()}
      // A new investment account is empty until something is added to it.
      onCreated={(accountId, type) => {
        if (type === 'investment') navigation.replace('InvestmentAccount', { accountId });
        else navigation.goBack();
      }}
      onAddSoloInvestment={(accountGroup) => navigation.navigate('AddInvestment', { accountGroup })}
      onOpenMultiCurrency={() => navigation.navigate('SettingsMultiCurrency')}
      onOpenLogoPicker={(session) => {
        setPendingAccountLogoPicker(session);
        navigation.navigate('AccountLogoPicker');
      }}
      onOpenCardDesignPicker={(session) => {
        setPendingCardDesignPicker(session);
        navigation.navigate('CardDesignPicker');
      }}
    />
  );
}

function AccountLogoPickerRouteScreen({ navigation }: RootStackRouteProps<'AccountLogoPicker'>) {
  // The hand-off (selected id + onSelect callback) rides a module bridge, not
  // navigation params, so nothing non-serializable enters the nav state. Read
  // it once on mount; a cold state-restore leaves it empty, so just pop back.
  const sessionRef = useRef(consumePendingAccountLogoPicker());
  const session = sessionRef.current;
  useEffect(() => {
    if (!session) navigation.goBack();
  }, [navigation, session]);
  if (!session) return null;
  return (
    <AccountLogoPickerSheet
      selectedLogoId={session.selectedLogoId}
      onSelect={session.onSelect}
      investing={session.investing}
      onClose={() => navigation.goBack()}
    />
  );
}

function CardDesignPickerRouteScreen({ navigation }: RootStackRouteProps<'CardDesignPicker'>) {
  // Same module-bridge hand-off as the account logo picker above.
  const sessionRef = useRef(consumePendingCardDesignPicker());
  const session = sessionRef.current;
  useEffect(() => {
    if (!session) navigation.goBack();
  }, [navigation, session]);
  if (!session) return null;
  return <CardDesignPickerScreen session={session} onClose={() => navigation.goBack()} />;
}

function SubscriptionLogoPickerRouteScreen({
  navigation,
}: RootStackRouteProps<'SubscriptionLogoPicker'>) {
  // Same module-bridge hand-off as the account logo picker above: read once on
  // mount, and pop back when a cold state-restore left it empty.
  const sessionRef = useRef(consumePendingSubscriptionLogoPicker());
  const session = sessionRef.current;
  useEffect(() => {
    if (!session) navigation.goBack();
  }, [navigation, session]);
  if (!session) return null;
  return (
    <SubscriptionLogoPickerSheet
      selectedLogoId={session.selectedLogoId}
      onSelect={session.onSelect}
      onClose={() => navigation.goBack()}
    />
  );
}

function PayCreditCardRouteScreen({ route, navigation }: RootStackRouteProps<'PayCreditCard'>) {
  return (
    <PayCreditCardScreen accountId={route.params.accountId} onClose={() => navigation.goBack()} />
  );
}

function AccountGroupEditorRouteScreen({ navigation }: RootStackRouteProps<'AccountGroupEditor'>) {
  return <AccountGroupEditorScreen onClose={() => navigation.goBack()} />;
}

function CategoryEditorRouteScreen({ route, navigation }: RootStackRouteProps<'CategoryEditor'>) {
  return (
    <CategoryEditorScreen
      categoryId={route.params?.categoryId}
      parentId={route.params?.parentId}
      type={route.params?.type}
      onClose={() => navigation.goBack()}
      onOpenIconPicker={(session) => {
        setPendingCategoryIconPicker(session);
        navigation.navigate('CategoryIconPicker');
      }}
    />
  );
}

function CreateAlbumRouteScreen({ route, navigation }: RootStackRouteProps<'CreateAlbum'>) {
  return (
    <CreateAlbumScreen
      group={route.params?.group}
      initialTransactionIds={route.params?.initialTransactionIds}
      onClose={() => navigation.goBack()}
      onOpenIconPicker={(session) => {
        setPendingCategoryIconPicker(session);
        navigation.navigate('CategoryIconPicker');
      }}
      onCreated={(albumId) => navigation.replace('AlbumDetail', { albumId })}
    />
  );
}

function AlbumDetailRouteScreen({ route, navigation }: RootStackRouteProps<'AlbumDetail'>) {
  return (
    <AlbumDetailScreen
      albumId={route.params.albumId}
      onClose={() => navigation.goBack()}
      onDeleted={() => navigation.goBack()}
      onAddTransactions={(albumId) => navigation.navigate('AddAlbumTransactions', { albumId })}
      onEditDetails={(albumId) => navigation.navigate('AlbumSettings', { albumId })}
      onOpenPeople={(albumId) => {
        // The same page, at its people.
        setSettingToShow(String(I18n.t('albums.people.title')));
        navigation.navigate('AlbumSettings', { albumId });
      }}
      onAddExpense={(albumId) =>
        // Back on the album afterwards, where the new bill shows.
        navigation.navigate('AddTransactionDetailed', {
          albumId,
          keepCurrentTab: true,
        })
      }
      onOpenPerson={(personKey, albumId, currency) =>
        navigation.navigate('SettleUpPerson', { personKey, albumId, currency })
      }
      onOpenTransaction={(transaction) =>
        navigation.navigate('EditTransaction', {
          transactionId: transaction.id,
        })
      }
      onOpenBreakdown={(payload) => navigation.navigate('InsightsDrilldown', payload)}
    />
  );
}

function FriendGroupsRouteScreen({ navigation }: RootStackRouteProps<'FriendGroups'>) {
  return (
    <FriendGroupsScreen
      onBack={() => navigation.goBack()}
      onOpenGroup={(presetId) => navigation.navigate('FriendGroupEditor', { presetId })}
    />
  );
}

function FriendGroupEditorRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'FriendGroupEditor'>) {
  const onBack = useCallback(() => navigation.goBack(), [navigation]);
  return <FriendGroupEditorScreen presetId={route.params?.presetId} onBack={onBack} />;
}

function AlbumSettingsRouteScreen({ route, navigation }: RootStackRouteProps<'AlbumSettings'>) {
  return (
    <AlbumSettingsScreen
      albumId={route.params.albumId}
      onBack={() => navigation.goBack()}
      onGone={() => {
        // It can end from afar, with another page open over this one.
        const { routes } = navigation.getState();
        const index = routes.findIndex((item) => item.key === route.key);
        if (index > 0) navigation.pop(routes.length - index);
      }}
      onOpenFriendGroups={() => navigation.navigate('FriendGroups')}
      onOpenIconPicker={(session) => {
        setPendingCategoryIconPicker(session);
        navigation.navigate('CategoryIconPicker');
      }}
      onEditTransactions={(albumId) => navigation.navigate('EditAlbumTransactions', { albumId })}
      onOpenCategories={(albumId) => navigation.navigate('AlbumCategories', { albumId })}
      onDeleted={() => {
        // Back past the album's page too: it has nothing left to show.
        const { routes } = navigation.getState();
        navigation.pop(routes[routes.length - 2]?.name === 'AlbumDetail' ? 2 : 1);
      }}
    />
  );
}

function AlbumCategoriesRouteScreen({ route, navigation }: RootStackRouteProps<'AlbumCategories'>) {
  return (
    <AlbumCategoriesScreen
      albumId={route.params.albumId}
      onBack={() => navigation.goBack()}
      onOpenEditor={(categoryKey) =>
        navigation.navigate('AlbumCategoryEditor', {
          albumId: route.params.albumId,
          categoryKey,
        })
      }
      onOpenIconPicker={(session) => {
        setPendingCategoryIconPicker(session);
        navigation.navigate('CategoryIconPicker');
      }}
    />
  );
}

function AlbumCategoryEditorRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'AlbumCategoryEditor'>) {
  return (
    <AlbumCategoryEditorScreen
      albumId={route.params.albumId}
      categoryKey={route.params.categoryKey}
      onClose={() => navigation.goBack()}
      onOpenIconPicker={(session) => {
        setPendingCategoryIconPicker(session);
        navigation.navigate('CategoryIconPicker');
      }}
    />
  );
}

function EditAlbumTransactionsRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'EditAlbumTransactions'>) {
  return (
    <EditAlbumTransactionsScreen
      albumId={route.params.albumId}
      onClose={() => navigation.goBack()}
    />
  );
}

function AddAlbumTransactionsRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'AddAlbumTransactions'>) {
  return (
    <AddAlbumTransactionsScreen
      albumId={route.params.albumId}
      onClose={() => navigation.goBack()}
    />
  );
}

function TaxProfileSetupRouteScreen({ route, navigation }: RootStackRouteProps<'TaxProfileSetup'>) {
  return (
    <TaxProfileSetupScreen
      profileId={route.params?.profileId}
      onClose={() => navigation.goBack()}
    />
  );
}

function TaxLineRouteScreen({ route, navigation }: RootStackRouteProps<'TaxLine'>) {
  return (
    <TaxLineScreen
      profileId={route.params.profileId}
      lineKey={route.params.lineKey}
      onClose={() => navigation.goBack()}
    />
  );
}

function TaxGroupRouteScreen({ route, navigation }: RootStackRouteProps<'TaxGroup'>) {
  return (
    <TaxGroupScreen
      profileId={route.params.profileId}
      groupKey={route.params.groupKey}
      onClose={() => navigation.goBack()}
    />
  );
}

function TaxIncomeRouteScreen({ route, navigation }: RootStackRouteProps<'TaxIncome'>) {
  return <TaxIncomeScreen profileId={route.params.profileId} onClose={() => navigation.goBack()} />;
}

function TaxChecklistRouteScreen({ route, navigation }: RootStackRouteProps<'TaxChecklist'>) {
  return (
    <TaxChecklistScreen profileId={route.params.profileId} onClose={() => navigation.goBack()} />
  );
}

/**
 * Closes this route and no other. A plain `goBack()` pops whatever is on top,
 * and a purchase or restore can finish after the member has swiped the paywall
 * away and opened something else.
 */
function closePaywallRoute({
  route,
  navigation,
}: RootStackRouteProps<'ProPaywall'> | RootStackRouteProps<'LifetimeSale'>) {
  navigation.dispatch((state) => ({
    ...CommonActions.goBack(),
    source: route.key,
    target: state.key,
  }));
}

function ProPaywallRouteScreen(props: RootStackRouteProps<'ProPaywall'>) {
  const { route, navigation } = props;
  return (
    <ProPaywallScreen
      onClose={() => closePaywallRoute(props)}
      onOpenLifetimeSale={() =>
        navigation.replace('LifetimeSale', { source: route.params?.source ?? 'unknown' })
      }
      onOpenTutorial={(id) => {
        void trackEvent(AnalyticsEvents.TUTORIAL_OPENED, { tutorial: id, source: 'paywall' });
        navigation.navigate('TutorialDetail', { id });
      }}
      source={route.params?.source}
      flashMessage={route.params?.flashMessage}
      subscriptionsOnly={route.params?.subscriptionsOnly}
    />
  );
}

/** The paywall after onboarding, before there is a navigator to open the sale on. */
function IntroPaywall({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState<'paywall' | 'sale' | 'plans'>('paywall');
  // Android's Back would otherwise leave the app from these pages.
  const backToPaywall = () => setPage('paywall');
  if (page === 'sale') {
    return (
      <LifetimeSaleScreen
        source="onboarding"
        onClose={onClose}
        onOtherPlans={() => setPage('plans')}
        onUnavailable={backToPaywall}
        onHardwareBack={backToPaywall}
      />
    );
  }
  // Keyed, so each page opens as its own paywall, as the routes do.
  return (
    <ProPaywallScreen
      key={page}
      source={page === 'plans' ? LIFETIME_SALE_OTHER_PLANS_SOURCE : 'onboarding'}
      subscriptionsOnly={page === 'plans'}
      onClose={onClose}
      onOpenLifetimeSale={() => setPage('sale')}
      onHardwareBack={page === 'plans' ? backToPaywall : undefined}
    />
  );
}

function LifetimeSaleRouteScreen(props: RootStackRouteProps<'LifetimeSale'>) {
  const { route, navigation } = props;
  const { source } = route.params;
  return (
    <LifetimeSaleScreen
      source={source}
      onClose={() => closePaywallRoute(props)}
      onOtherPlans={() =>
        navigation.replace('ProPaywall', {
          source: LIFETIME_SALE_OTHER_PLANS_SOURCE,
          subscriptionsOnly: true,
        })
      }
      onUnavailable={() => navigation.replace('ProPaywall', { source })}
    />
  );
}

function SettingsAccountsRouteScreen({ navigation }: RootStackRouteProps<'SettingsAccounts'>) {
  return (
    <AccountsScreen
      onBack={() => navigation.goBack()}
      managementOnly
      useNativeBackGesture
      onOpenAccountEditor={(params) => navigation.navigate('AccountEditor', params)}
      onOpenPayCreditCard={(accountId) => navigation.navigate('PayCreditCard', { accountId })}
      onOpenCreateGroup={() => navigation.navigate('AccountGroupEditor')}
    />
  );
}

/**
 * The instalment plans page's add button, in Settings and in the bottom bar:
 * the add form with Instalments already on, once the free plan has room for
 * another plan still being paid.
 */
function useAddInstalmentPlan(navigation: Pick<RootMainNavigationProp, 'navigate'>) {
  const canStartPlan = useCanStartInstalmentPlan();
  return useCallback(() => {
    if (!canStartPlan()) return;
    navigation.navigate('AddTransactionDetailed', {
      startInstalmentPlan: true,
      keepCurrentTab: true,
    });
  }, [canStartPlan, navigation]);
}

function InstalmentPlanRouteScreen({ route, navigation }: RootStackRouteProps<'InstalmentPlan'>) {
  const goBack = useCallback(() => {
    if (navigation.canGoBack()) navigation.goBack();
  }, [navigation]);
  return (
    <InstalmentPlanScreen
      planId={route.params.planId}
      onBack={goBack}
      onOpenPayment={(transactionId) => navigation.navigate('EditTransaction', { transactionId })}
      useNativeBackGesture
    />
  );
}

function MoneySettingsRouteScreen({ navigation }: RootStackRouteProps<'MoneySettings'>) {
  return (
    <MoneySettingsScreen
      onBack={() => navigation.goBack()}
      onOpenPage={(page) => {
        navigation.popToTop();
        requestOpenMoneyPage(page);
      }}
      onOpenAccountGroups={() => navigation.navigate('SettingsAccounts')}
      onOpenBudgetTemplates={() => navigation.navigate('SettingsBudgetTemplates')}
      onOpenCalendarDesign={() => navigation.navigate('CalendarDesign')}
    />
  );
}

function CalendarDesignRouteScreen({ navigation }: RootStackRouteProps<'CalendarDesign'>) {
  return <CalendarDesignScreen onBack={() => navigation.goBack()} />;
}

function SettingsHourlyValueRouteScreen({
  navigation,
}: RootStackRouteProps<'SettingsHourlyValue'>) {
  return (
    <HourlyValueScreen
      onClose={() => navigation.goBack()}
      onOpenWageEditor={(monthKey) => navigation.navigate('SettingsWageEditor', { monthKey })}
      onOpenSettings={() => navigation.navigate('SettingsTimeDisplay')}
    />
  );
}

/**
 * Root-level alias for the live-earnings screen, so the auto-start reminder's
 * deep link can push it directly instead of having to drive the settings tab's
 * nested stack from outside.
 */
function SettingsLiveEarningsRouteScreen({
  navigation,
}: RootStackRouteProps<'SettingsLiveEarnings'>) {
  return (
    <LiveEarningsScreen
      onBack={() => navigation.goBack()}
      onOpenHourlyValue={() => navigation.navigate('SettingsHourlyValue')}
    />
  );
}

/**
 * Root-level alias for the Web Dashboard screen: scanning the website's code
 * with the system camera opens `money2time://pair?…`, which links from here.
 */
function SettingsWebDashboardRouteScreen({
  navigation,
  route,
}: RootStackRouteProps<'SettingsWebDashboard'>) {
  return (
    <WebDashboardScreen onBack={() => navigation.goBack()} initialPairLink={route.params?.pair} />
  );
}

/** A shared-ledger invite link (`money2time://join/<code>`). */
function JoinLedgerRouteScreen({ navigation, route }: RootStackRouteProps<'JoinLedger'>) {
  return (
    <JoinLedgerScreen
      code={route.params.code}
      kindHint={route.params.kind}
      onClose={() => navigation.goBack()}
      onJoined={() => navigation.goBack()}
      // The album itself: the joiner is already on its list as themselves.
      onJoinedAlbum={(albumId) => navigation.replace('AlbumDetail', { albumId })}
    />
  );
}

function SettingsTimeDisplayRouteScreen({
  navigation,
}: RootStackRouteProps<'SettingsTimeDisplay'>) {
  return <HourlyValueSettingsScreen onBack={() => navigation.goBack()} />;
}

function SettingsQuickEntryRouteScreen({ navigation }: RootStackRouteProps<'SettingsQuickEntry'>) {
  return <QuickEntrySettingsScreen onBack={() => navigation.goBack()} />;
}

function SettingsMultiCurrencyRouteScreen({
  navigation,
}: RootStackRouteProps<'SettingsMultiCurrency'>) {
  return <ExchangeRatesScreen onBack={() => navigation.goBack()} />;
}

function SettingsAutoBackupRouteScreen({ navigation }: RootStackRouteProps<'SettingsAutoBackup'>) {
  return <AutoBackupScreen onBack={() => navigation.goBack()} />;
}

function ShareAndEarnRouteScreen({ navigation }: RootStackRouteProps<'ShareAndEarn'>) {
  return <ShareAndEarnScreen onBack={() => navigation.goBack()} />;
}

/**
 * Who owes you's "split a receipt" action, shared by its stack route and its
 * bottom-bar tab. Scan is the headline path (itemized OCR, metered by the scan
 * quota); manual entry stays available for offline / no-quota use.
 */
function promptSettleUpSplitReceipt(
  navigation: Pick<RootMainNavigationProp, 'navigate' | 'popToTop'>,
  startScan: (mode?: 'split') => unknown,
) {
  Alert.alert(I18n.t('transactions.receiptSplit.settleup_cta'), undefined, [
    { text: I18n.t('common.cancel'), style: 'cancel' },
    {
      text: I18n.t('add_action.split_manual_title'),
      onPress: () => {
        setReceiptSplitLaunch({
          mode: 'create',
          source: 'manual',
          entryPoint: 'settleup',
        });
        navigation.navigate('ReceiptSplit');
      },
    },
    {
      text: I18n.t('add_action.scan_title'),
      onPress: () => {
        // Return to the home tab first so the scan progress banner (which
        // lives on the calendar) is visible while the receipt is parsed.
        navigation.popToTop();
        requestOpenTab('calendar');
        void startScan('split');
      },
    },
  ]);
}

function SettleUpRouteScreen({ navigation }: RootStackRouteProps<'SettleUp'>) {
  const { startScan } = useReceiptScans();
  return (
    <SettleUpScreen
      onBack={() => navigation.goBack()}
      onOpenPerson={(personKey) => navigation.navigate('SettleUpPerson', { personKey })}
      onOpenTransaction={(transactionId) =>
        navigation.navigate('SettleUpTransaction', { transactionId })
      }
      onOpenAlbum={(albumId) => navigation.navigate('AlbumDetail', { albumId })}
      onOpenSettings={() => navigation.navigate('SettleUpSettings')}
      onOpenFriendGroups={() => navigation.navigate('FriendGroups')}
      onSplitReceipt={() => promptSettleUpSplitReceipt(navigation, startScan)}
    />
  );
}

function SettleUpSettingsRouteScreen({ navigation }: RootStackRouteProps<'SettleUpSettings'>) {
  return <SettleUpSettingsScreen onBack={() => navigation.goBack()} />;
}

function SettleUpPersonRouteScreen({ route, navigation }: RootStackRouteProps<'SettleUpPerson'>) {
  return (
    <SettleUpPersonScreen
      personKey={route.params.personKey}
      albumId={route.params.albumId}
      currency={route.params.currency}
      onBack={() => navigation.goBack()}
      onOpenSettings={() => navigation.navigate('SettleUpSettings')}
      onOpenTransaction={(transactionId) =>
        navigation.navigate('SettleUpTransaction', { transactionId })
      }
    />
  );
}

function SettleUpTransactionRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'SettleUpTransaction'>) {
  return (
    <SettleUpTransactionScreen
      transactionId={route.params.transactionId}
      onBack={() => navigation.goBack()}
      onOpenSettings={() => navigation.navigate('SettleUpSettings')}
      onEdit={() =>
        navigation.navigate('EditTransaction', {
          transactionId: route.params.transactionId,
        })
      }
      onOpenReceiptSplit={() => {
        setReceiptSplitLaunch({
          mode: 'edit',
          transactionId: route.params.transactionId,
          entryPoint: 'editor',
        });
        navigation.navigate('ReceiptSplit');
      }}
    />
  );
}

function SettingsWageEditorRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'SettingsWageEditor'>) {
  return <WageEditorScreen monthKey={route.params?.monthKey} onClose={() => navigation.goBack()} />;
}

function InsightsDrilldownRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'InsightsDrilldown'>) {
  const albumId = route.params.albumId;
  const removeFromAlbum = useRemoveFromAlbum(albumId ?? '', { confirm: true });
  return (
    <InsightsDrilldownScreen
      payload={route.params}
      onBack={() => navigation.goBack()}
      onOpenTransaction={(transaction) =>
        navigation.navigate('EditTransaction', {
          transactionId: transaction.id,
        })
      }
      onOpenTransactionSplitBadge={(transaction) =>
        transaction.splitsSummary?.youOwe
          ? navigation.navigate('SettleUpTransaction', {
              transactionId: transaction.id,
            })
          : navigation.navigate('EditTransaction', {
              transactionId: transaction.id,
              openSplitBill: true,
            })
      }
      onOpenSubcategoryDrilldown={(payload) => navigation.push('InsightsDrilldown', payload)}
      onRemoveFromAlbum={albumId ? removeFromAlbum : undefined}
    />
  );
}

/** The transaction a recurring rule writes: a new rule's first page, or a saved rule's. */
function RecurringEditorRouteScreen({ navigation }: RootStackRouteProps<'RecurringEditor'>) {
  const [session] = useState(recurringTemplateBridge.consume);
  // Only while on top: a second tap on Done would close the rule's page too.
  const close = useCallback(() => {
    if (navigation.isFocused() && navigation.canGoBack()) navigation.goBack();
  }, [navigation]);
  return (
    <RecurringTemplateScreen
      session={session}
      onClose={close}
      onNext={() => navigation.navigate('RecurringRule')}
    />
  );
}

function RecurringRuleRouteScreen({ route, navigation }: RootStackRouteProps<'RecurringRule'>) {
  const {
    accounts,
    recurringRules,
    createRecurringRule,
    payBillEarly,
    updateRecurringRule,
    deleteRecurringRule,
    investmentHoldings,
    saveInvestmentContribution,
    rateTable,
  } = useApp();
  // Read once, like the state below: a quick tap on another rule changes the
  // params of this page, and saving would write this rule over that one.
  const [ruleId] = useState(() => route.params?.ruleId ?? null);
  const rule = useMemo(
    () => (ruleId ? (recurringRules.find((item) => item.id === ruleId) ?? null) : null),
    [recurringRules, ruleId],
  );
  const [session] = useState(() => (ruleId ? null : newRecurringRuleBridge.consume()));
  const accountOf: AccountOf = (id) => accounts.find((account) => account.id === id);
  const convertAmount = (amount: number, from: string, to: string) =>
    convert(amount, from, to, rateTable).value;

  const [openedRule] = useState(rule);
  const [opened] = useState(() => (rule ? recurringDetailsOf(rule) : null));
  const [details, setDetails] = useState(() => session?.details ?? opened);
  const [openedTemplate] = useState(() =>
    rule ? recurringTemplateOf(rule, accountOf, convertAmount) : null,
  );
  const [template, setTemplate] = useState(() => session?.template ?? openedTemplate);

  // The rule was deleted, here or on another phone, or a cold state restore
  // left a new one without its transaction.
  const isGone = ruleId ? rule === null : session === null;
  useEffect(() => {
    if (!isGone) return;
    // With whatever is open over it (its transaction, the logo picker): going
    // back once would close only that and leave this page empty.
    const { routes, index } = navigation.getState();
    const position = routes.findIndex((item) => item.key === route.key);
    if (position > 0) navigation.pop(index - position + 1);
  }, [isGone, navigation, route.key]);
  if (isGone || !details || !template) return <View className="flex-1 bg-background" />;

  const changeDetails = (change: Partial<RecurringDetails>) => {
    const next = { ...details, ...change };
    setDetails(next);
    session?.onDetailsChange(next);
  };

  const close = () => {
    if (navigation.isFocused()) navigation.goBack();
  };

  const editTransaction = () => {
    // A second tap would leave a session behind for the next new rule to open.
    if (!navigation.isFocused()) return;
    // A new rule's transaction is the page underneath.
    if (!rule) {
      navigation.goBack();
      return;
    }
    recurringTemplateBridge.set({
      template,
      nextRunDate: details.nextRunDate,
      onDone: (next) => {
        setTemplate(next);
        changeDetails(pickNextRun(details, next.transaction.date));
      },
    });
    navigation.navigate('RecurringEditor');
  };

  // Money from no account is the investment's own to add, as a transfer needs both ends.
  const untracked =
    !rule && template.transaction.type === 'transfer' && !template.transaction.fromAccountId;

  const save = (fallbackName: string) => {
    // A second tap would save a new rule twice and close the pages below.
    if (!navigation.isFocused()) return;
    if (untracked) {
      const { transaction } = template;
      const holding = untrackedTargets(accounts, investmentHoldings, rateTable).get(
        transaction.toAccountId ?? '',
      );
      const contribution =
        holding && untrackedContribution(transaction, details, holding, rateTable);
      if (!holding || !contribution) {
        void triggerHaptic('error');
        Alert.alert(I18n.t('errors.generic_operation_failed'));
        return;
      }
      void triggerHaptic('success');
      navigation.pop(2);
      runAfterInteractions(() => saveInvestmentContribution(holding.id, contribution));
      return;
    }
    const input = recurringRuleInputOf({
      template,
      details,
      fallbackName,
      rule,
      openedFee: openedTemplate?.transferFee ?? null,
      accountOf,
    });
    void triggerHaptic('success');
    // A new rule closes both its pages.
    navigation.pop(rule ? 1 : 2);
    runAfterInteractions(() => {
      if (rule) updateRecurringRule(rule.id, input);
      else createRecurringRule(input);
    });
  };

  // The effect above closes the page once the rule is gone.
  const confirmDelete = (item: RecurringTransactionRule) => {
    void triggerHaptic('warning');
    Alert.alert(
      I18n.t('recurring.delete_rule'),
      I18n.t('recurring.delete_confirm', { name: item.name }),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('common.delete'),
          style: 'destructive',
          onPress: () => deleteRecurringRule(item.id),
        },
      ],
    );
  };

  // Pay only the saved bill the user opened. Never discard a draft or use a synced replacement.
  const canPayEarly =
    openedRule &&
    rule?.updatedAt === openedRule.updatedAt &&
    details === opened &&
    template === openedTemplate &&
    earlyPaymentDueDay(openedRule, dayKeyFromDateLocal(new Date())) === details.nextRunDate;

  const payEarly = () => {
    if (!openedRule || !navigation.isFocused()) return;
    try {
      if (payBillEarly(openedRule)) {
        void triggerHaptic('success');
        close();
        return;
      }
      // The bill changed while the confirmation was open. Return to the refreshed list.
      close();
    } catch {
      // A failed write rolls back and leaves the bill open for another try.
    }
    void triggerHaptic('error');
    Alert.alert(I18n.t('errors.generic_operation_failed'));
  };

  return (
    <RecurringRuleScreen
      template={template}
      details={details}
      onDetailsChange={changeDetails}
      opened={opened}
      onClose={close}
      onEditTransaction={editTransaction}
      onOpenLogoPicker={(logoSession) => {
        setPendingSubscriptionLogoPicker(logoSession);
        navigation.navigate('SubscriptionLogoPicker');
      }}
      onSave={save}
      onPayEarly={canPayEarly ? payEarly : undefined}
      onDelete={rule ? () => confirmDelete(rule) : undefined}
      untracked={untracked}
    />
  );
}

function AppContent() {
  const { isLoading, settings, getTransactionCount } = useApp();

  // Keeps a running live-earnings Live Activity fresh regardless of which
  // screen is mounted (see useLiveEarningsSync for why it cannot live on one).
  useLiveEarningsSync();
  const { isTablet } = useDeviceLayout();
  const resolvedTheme = useResolvedTheme();
  const themeStyle = useThemeVars();
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const [featureAnnouncement, setFeatureAnnouncement] = useState<FeatureAnnouncement | null>(null);
  const [featureAnnouncementVisible, setFeatureAnnouncementVisible] = useState(false);
  const [introPaywallPending, setIntroPaywallPending] = useState(false);
  const [cloudBackupPromptVisible, setCloudBackupPromptVisible] = useState(false);
  // Initialize pessimistically from the persisted intent so the announcement is
  // never presented during the brief window before the lock gate reports in.
  const [biometricLocked, setBiometricLocked] = useState(settings.biometricLockEnabled);
  const [mainShellCurrentScreen, setMainShellCurrentScreen] = useState('calendar');
  const [rootActiveScreen, setRootActiveScreen] = useState<keyof RootStackParamList>('Main');
  const navigationLocaleKey = settings.locale ?? I18n.locale ?? 'en';
  const rootScreenListeners = useMemo(() => createNativeStackSwipeHapticListeners(), []);
  const checkedFeatureAnnouncementUserRef = useRef<string | null>(null);

  // Whether the NavigationContainer has reported ready, for a prompt that
  // pushes a route on its own (AutoLogLimitPrompt) rather than showing a Modal.
  // Kept per locale: the container is keyed by it, so a language change
  // remounts it and it is not ready again until its new instance says so.
  const [readyNavigationKey, setReadyNavigationKey] = useState<string | null>(null);
  const navigationReady = readyNavigationKey === navigationLocaleKey;
  const syncRootActiveScreen = useCallback(() => {
    const rootState = navigationRef.getRootState();
    const nextScreen = (rootState?.routes[rootState.index]?.name ??
      'Main') as keyof RootStackParamList;

    setRootActiveScreen((previous) => (previous === nextScreen ? previous : nextScreen));
  }, [navigationRef]);
  const handleNavigationReady = useCallback(() => {
    setReadyNavigationKey(navigationLocaleKey);
    syncRootActiveScreen();
  }, [navigationLocaleKey, syncRootActiveScreen]);

  // A new language starts the navigator over. The language is picked in Settings ›
  // Display, so that is where the app comes back to.
  const handleLanguageRebuilt = useCallback(() => {
    requestOpenTab('settings');
    requestOpenSettingsScreen('DisplaySettings');
  }, []);

  const visibleScreen = introPaywallPending
    ? 'onboarding_paywall'
    : settings.onboardingCompleted
      ? rootActiveScreen === 'Main'
        ? mainShellCurrentScreen
        : rootActiveScreen
      : 'onboarding';

  // A deep-linked modal route (e.g. AddTransaction from a widget) presents as a
  // native modal, and these transient prompts render outside the
  // NavigationContainer as React Native Modals — showing one on top of that
  // route stacks two native modals at once, which deadlocks the iOS touch system
  // and freezes the whole page. Gate every app-level prompt so it only appears
  // over the base Main shell; the gate is reactive, so a suppressed prompt
  // re-appears once the user closes the modal route.
  // Main alone is not enough: the state returns to Main as the modal route
  // starts its native dismiss, and a prompt presented during that dismiss
  // leaves an invisible modal that takes every touch (saving from the widget
  // with an announcement queued froze the app). So the screen must also have
  // settled, which the celebrations below wait for too.
  const rootScreenSettled = useRootScreenSettled(rootActiveScreen);
  const rootPromptsAllowed = rootActiveScreen === 'Main' && rootScreenSettled;

  useEffect(() => {
    if (isLoading) return;

    void setCurrentScreen(visibleScreen);
  }, [isLoading, visibleScreen]);

  useEffect(() => {
    if (!isLoading) sweepUploadCopies();
  }, [isLoading]);

  // Leftovers of the removed in-app Assistant, once the app has loaded.
  useEffect(() => {
    if (!isLoading) void removeAssistantData();
  }, [isLoading]);

  useEffect(() => {
    const targetLock = isTablet
      ? ScreenOrientation.OrientationLock.DEFAULT
      : ScreenOrientation.OrientationLock.PORTRAIT_UP;

    const syncOrientationLock = async () => {
      try {
        await ScreenOrientation.lockAsync(targetLock);
      } catch {
        // Ignore orientation failures so app startup is not blocked on unsupported devices.
      }
    };

    void syncOrientationLock();
  }, [isTablet]);

  useEffect(() => {
    if (isLoading || !settings.onboardingCompleted) return undefined;
    if (introPaywallPending) return undefined;
    return subscribeMoney2TimeDeepLinks(navigationRef);
  }, [introPaywallPending, isLoading, navigationRef, settings.onboardingCompleted]);

  // Notification taps do not arrive through `Linking`, so the review reminders
  // replay their payload URL through the same deep-link handler.
  useEffect(() => {
    if (isLoading || !settings.onboardingCompleted) return undefined;
    if (introPaywallPending) return undefined;
    return subscribeNotificationResponses((url) => {
      handleMoney2TimeDeepLink(url, navigationRef);
    });
  }, [introPaywallPending, isLoading, navigationRef, settings.onboardingCompleted]);

  useEffect(() => {
    if (isLoading || !settings.onboardingCompleted) return undefined;
    if (introPaywallPending) return undefined;
    if (checkedFeatureAnnouncementUserRef.current === settings.appUserId) return undefined;
    checkedFeatureAnnouncementUserRef.current = settings.appUserId;

    let cancelled = false;
    const interactionHandle = runAfterInteractions(() => {
      void (async () => {
        const voiceSupported = await isSpeechRecognitionAvailable();
        if (cancelled) return;
        // Platform, not isAutoLogSupported(): iOS builds whose binary predates
        // the native auto-log module should still see the announcement. It
        // shows the iOS Shortcuts actions, so Android never gets it.
        const nextAnnouncement = await getLatestUnseenAnnouncementForUser(
          settings.appUserId,
          [
            ...(voiceSupported ? (['voice'] as const) : []),
            ...(Platform.OS === 'ios' ? (['autoLog'] as const) : []),
          ],
          Platform.OS,
        );
        if (cancelled || !nextAnnouncement) return;
        setFeatureAnnouncement(nextAnnouncement);
        setFeatureAnnouncementVisible(true);
        markPromptVisible('featureAnnouncement');
      })();
    });

    return () => {
      cancelled = true;
      interactionHandle.cancel();
    };
  }, [introPaywallPending, isLoading, settings.appUserId, settings.onboardingCompleted]);

  // Latest snapshot of the cloud-backup prompt's gating inputs, read inside the
  // (stable) handler so it can reference live settings without re-creating.
  const cloudBackupGuardsRef = useRef({
    isOnCloudBackup: false,
    blocked: true,
  });
  cloudBackupGuardsRef.current = {
    isOnCloudBackup: settings.autoBackupEnabled && settings.autoBackupTarget !== 'local',
    // Never stack on top of another overlay — that overlap can freeze the page.
    blocked: featureAnnouncementVisible || biometricLocked,
  };
  // Synchronous "already claimed" flag, cleared on dismiss, so two rapid
  // triggers can never both open the modal.
  const cloudBackupShowingRef = useRef(false);

  // Nudge non-cloud users toward iCloud/Drive backup when they open Settings —
  // a tab swap (not a native push/pop), so presenting a modal here can't race a
  // navigation transition the way the old post-transaction trigger did.
  const maybeShowCloudBackupPrompt = useCallback(async () => {
    const isScreenTaken = () =>
      cloudBackupGuardsRef.current.blocked ||
      cloudBackupShowingRef.current ||
      isAnyPromptVisible('cloudBackupPrompt') ||
      // The language sheet is still open when a new language brings the app
      // back to Settings.
      isAnyOverlayOpen();
    if (isScreenTaken()) return;
    const state = await getCloudBackupPromptState();
    const verdict = checkCloudBackupEligibility({
      state,
      now: new Date(),
      isOnCloudBackup: cloudBackupGuardsRef.current.isOnCloudBackup,
      transactionCount: getTransactionCount(),
    });
    if (!verdict.eligible) return;
    // Re-check after the async hop, then claim + present without awaiting in
    // between so nothing else can stack a second modal in the gap.
    if (isScreenTaken()) return;
    cloudBackupShowingRef.current = true;
    markPromptVisible('cloudBackupPrompt');
    setCloudBackupPromptVisible(true);
    void recordCloudBackupPromptShown();
    void trackEvent(AnalyticsEvents.CLOUD_BACKUP_PROMPT_SHOWN, {
      transaction_count: getTransactionCount(),
    });
  }, [getTransactionCount]);

  // Stable wrapper so MainShellScreen's tab effect doesn't re-subscribe each
  // render (and to satisfy no-misused-promises on the void-returning prop).
  const handleEnterSettingsTab = useCallback(() => {
    void maybeShowCloudBackupPrompt();
  }, [maybeShowCloudBackupPrompt]);

  const splashHiddenRef = useRef(false);
  const handleContentLayout = useCallback(() => {
    // The root view has laid out, but its lists (FlashList day pager, etc.)
    // commit their rows a frame or two later. Hiding the splash on this layout
    // pass reveals the empty shell first and then flashes the rows in. Wait two
    // frames so the first real content frame has painted, then lift the splash
    // straight onto populated content.
    if (splashHiddenRef.current) return;
    splashHiddenRef.current = true;
    perfMark('content_layout');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        perfStartupDone({
          txCount: getTransactionCount(),
          platform: Platform.OS,
        });
        void SplashScreen.hideAsync();
        markSplashHidden();
      });
    });
  }, [getTransactionCount]);

  const handleOnboardingComplete = useCallback(() => {
    checkedFeatureAnnouncementUserRef.current = settings.appUserId;
    setIntroPaywallPending(true);
    void markCurrentFeatureAnnouncementsSeen(settings.appUserId).catch((error: unknown) => {
      reportError(error, { scope: 'onboarding_announcements' });
    });
    void trackEvent(AnalyticsEvents.ONBOARDING_COMPLETED);
  }, [settings.appUserId]);

  const handleDismissFeatureAnnouncement = useCallback(() => {
    const announcementId = featureAnnouncement?.id;
    setFeatureAnnouncementVisible(false);
    markPromptHidden('featureAnnouncement');
    if (announcementId) {
      void markFeatureAnnouncementSeen(settings.appUserId, announcementId);
    }
  }, [featureAnnouncement?.id, settings.appUserId]);

  const handleDismissCloudBackupPrompt = useCallback(() => {
    setCloudBackupPromptVisible(false);
    cloudBackupShowingRef.current = false;
    markPromptHidden('cloudBackupPrompt');
    void trackEvent(AnalyticsEvents.CLOUD_BACKUP_PROMPT_DISMISSED);
  }, []);

  const handleTurnOnCloudSync = useCallback(() => {
    requestOpenTab('settings');
    requestOpenSettingsScreen('CloudSync');
  }, []);

  const handleEnableCloudBackup = useCallback(() => {
    setCloudBackupPromptVisible(false);
    cloudBackupShowingRef.current = false;
    markPromptHidden('cloudBackupPrompt');
    void trackEvent(AnalyticsEvents.CLOUD_BACKUP_PROMPT_CTA_TAPPED);
    navigationRef.navigate('SettingsAutoBackup');
  }, [navigationRef]);

  // Keep the native splash up while data loads — render nothing so no
  // intermediate UI flashes before the first page is ready.
  if (isLoading) {
    return null;
  }

  if (!settings.onboardingCompleted) {
    return (
      <View style={[styles.flex, themeStyle]} onLayout={handleContentLayout}>
        <SideStripSafeArea>
          <OnboardingFlow onComplete={handleOnboardingComplete} />
        </SideStripSafeArea>
      </View>
    );
  }

  if (introPaywallPending) {
    return (
      <View className="flex-1 bg-background" style={themeStyle} onLayout={handleContentLayout}>
        <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
        <SideStripSafeArea>
          <IntroPaywall onClose={() => setIntroPaywallPending(false)} />
        </SideStripSafeArea>
      </View>
    );
  }

  perfMark('content_render');
  return (
    <View className="flex-1 bg-background" style={themeStyle} onLayout={handleContentLayout}>
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <WidgetSnapshotSync />
      <AutoLogSync />
      <PaymentAlertSync />
      <ScreenshotScanSync />
      <BillDueReminderSync />
      <NavigationContainer
        key={`locale:${navigationLocaleKey}`}
        ref={navigationRef}
        onReady={handleNavigationReady}
        onStateChange={syncRootActiveScreen}
      >
        <SplitBillSessionProvider>
          <RootStack.Navigator
            screenOptions={SHARED_NATIVE_STACK_OPTIONS}
            screenListeners={rootScreenListeners}
            screenLayout={rootScreenLayout}
          >
            <RootStack.Screen name="Main">
              {(props) => (
                <BottomNavMinimizeProvider>
                  <ShellContentFrame>
                    <MainShellScreen
                      navigation={props.navigation}
                      onVisibleScreenChange={setMainShellCurrentScreen}
                      onEnterSettingsTab={handleEnterSettingsTab}
                    />
                  </ShellContentFrame>
                </BottomNavMinimizeProvider>
              )}
            </RootStack.Screen>
            <RootStack.Screen
              name="AddTransaction"
              component={AddTransactionRouteScreen}
              options={{
                presentation: 'transparentModal',
                // QuickAddSheet handles its own enter/exit animation (backdrop fade +
                // slide). Letting the navigator add its own fade on top stacks a
                // ~300ms tail on dismiss, which looks like a "lingering grey" lag
                // after submit. 'none' makes the route appear/disappear instantly
                // so the only visible animation is the sheet's own.
                animation: 'none',
                gestureEnabled: false,
                contentStyle: { backgroundColor: 'transparent' },
              }}
            />
            <RootStack.Screen
              name="AddTransactionDetailed"
              component={AddTransactionDetailedRouteScreen}
            />
            <RootStack.Screen name="EditTransaction" component={EditTransactionRouteScreen} />
            <RootStack.Screen name="AccountDetail" component={AccountDetailRouteScreen} />
            <RootStack.Screen name="AccountEditor" component={AccountEditorRouteScreen} />
            <RootStack.Screen name="GoalDetail" component={GoalDetailRouteScreen} />
            <RootStack.Screen name="GoalEditor" component={GoalEditorRouteScreen} />
            <RootStack.Screen name="InvestmentAccount" component={InvestmentAccountRouteScreen} />
            <RootStack.Screen name="InvestmentInsights" component={InvestmentInsightsRouteScreen} />
            <RootStack.Screen name="AddInvestment" component={AddInvestmentRouteScreen} />
            <RootStack.Screen name="InvestmentEditor" component={InvestmentEditorRouteScreen} />
            <RootStack.Screen name="InvestmentDetail" component={InvestmentDetailRouteScreen} />
            <RootStack.Screen name="InvestmentEntry" component={InvestmentEntryRouteScreen} />
            <RootStack.Screen name="InvestmentPayout" component={InvestmentPayoutRouteScreen} />
            <RootStack.Screen
              name="InvestmentContribution"
              component={InvestmentContributionRouteScreen}
            />
            <RootStack.Screen name="InvestmentInterest" component={InvestmentInterestRouteScreen} />
            <RootStack.Screen name="InvestmentRate" component={InvestmentRateRouteScreen} />
            <RootStack.Screen name="InvestmentSplit" component={InvestmentSplitRouteScreen} />
            <RootStack.Screen name="InvestmentMove" component={InvestmentMoveRouteScreen} />
            <RootStack.Screen name="UpdatePrices" component={UpdatePricesRouteScreen} />
            <RootStack.Screen name="PastPrices" component={PastPricesRouteScreen} />
            <RootStack.Screen name="AccountLogoPicker" component={AccountLogoPickerRouteScreen} />
            <RootStack.Screen name="CardDesignPicker" component={CardDesignPickerRouteScreen} />
            <RootStack.Screen
              name="SubscriptionLogoPicker"
              component={SubscriptionLogoPickerRouteScreen}
            />
            <RootStack.Screen name="PayCreditCard" component={PayCreditCardRouteScreen} />
            <RootStack.Screen name="AccountGroupEditor" component={AccountGroupEditorRouteScreen} />
            <RootStack.Screen name="CategoryEditor" component={CategoryEditorRouteScreen} />
            <RootStack.Screen name="SettingsAccounts" component={SettingsAccountsRouteScreen} />
            <RootStack.Screen name="MoneySettings" component={MoneySettingsRouteScreen} />
            <RootStack.Screen name="CalendarDesign" component={CalendarDesignRouteScreen} />
            <RootStack.Screen name="InstalmentPlan" component={InstalmentPlanRouteScreen} />
            <RootStack.Screen
              name="SettingsHourlyValue"
              component={SettingsHourlyValueRouteScreen}
            />
            <RootStack.Screen
              name="SettingsTimeDisplay"
              component={SettingsTimeDisplayRouteScreen}
            />
            <RootStack.Screen
              name="SettingsLiveEarnings"
              component={SettingsLiveEarningsRouteScreen}
            />
            <RootStack.Screen
              name="SettingsWebDashboard"
              component={SettingsWebDashboardRouteScreen}
            />
            <RootStack.Screen name="JoinLedger" component={JoinLedgerRouteScreen} />
            <RootStack.Screen name="SettingsQuickEntry" component={SettingsQuickEntryRouteScreen} />
            <RootStack.Screen
              name="SettingsMultiCurrency"
              component={SettingsMultiCurrencyRouteScreen}
            />
            <RootStack.Screen name="SettingsAutoBackup" component={SettingsAutoBackupRouteScreen} />
            <RootStack.Screen name="ShareAndEarn" component={ShareAndEarnRouteScreen} />
            <RootStack.Screen name="SettleUp" component={SettleUpRouteScreen} />
            <RootStack.Screen name="SettleUpSettings" component={SettleUpSettingsRouteScreen} />
            <RootStack.Screen name="SettleUpPerson" component={SettleUpPersonRouteScreen} />
            <RootStack.Screen
              name="SettleUpTransaction"
              component={SettleUpTransactionRouteScreen}
            />
            <RootStack.Screen name="SplitBill" component={SplitBillScreen} />
            <RootStack.Screen name="ReceiptSplit" component={ReceiptSplitScreen} />
            <RootStack.Screen name="ItemEditor" component={ItemEditorRouteScreen} />
            <RootStack.Screen name="ItemIconPicker" component={ItemIconPickerRouteScreen} />
            <RootStack.Screen name="CategoryIconPicker" component={CategoryIconPickerRouteScreen} />
            <RootStack.Screen
              name="BudgetTemplateEditor"
              component={BudgetTemplateEditorRouteScreen}
            />
            <RootStack.Screen name="BudgetPeriodEditor" component={BudgetPeriodEditorRouteScreen} />
            <RootStack.Screen
              name="BudgetCategoryAllocation"
              component={BudgetCategoryAllocationRouteScreen}
            />
            <RootStack.Screen
              name="SettingsBudgetTemplates"
              component={SettingsBudgetTemplatesRouteScreen}
            />
            <RootStack.Screen name="SettingsWageEditor" component={SettingsWageEditorRouteScreen} />
            <RootStack.Screen name="Tutorials" component={TutorialsRouteScreen} />
            <RootStack.Screen name="TutorialDetail" component={TutorialDetailRouteScreen} />
            <RootStack.Screen name="SpendingMap" component={SpendingMapRouteScreen} />
            <RootStack.Screen
              name="YearWrapped"
              component={YearWrappedRouteScreen}
              options={{
                animation: 'fade',
                // The story has its own pull down to close.
                gestureEnabled: false,
                contentStyle: { backgroundColor: INK.black },
              }}
            />
            <RootStack.Screen
              name="NotificationHistory"
              component={NotificationHistoryRouteScreen}
            />
            <RootStack.Screen
              name="NotificationReviewEditor"
              component={NotificationReviewEditorRouteScreen}
            />
            <RootStack.Screen name="PaymentAlertsSetup" component={PaymentAlertsSetupRouteScreen} />
            <RootStack.Screen name="CreateAlbum" component={CreateAlbumRouteScreen} />
            <RootStack.Screen name="AlbumDetail" component={AlbumDetailRouteScreen} />
            <RootStack.Screen
              name="EditAlbumTransactions"
              component={EditAlbumTransactionsRouteScreen}
            />
            <RootStack.Screen
              name="AddAlbumTransactions"
              component={AddAlbumTransactionsRouteScreen}
            />
            <RootStack.Screen name="AlbumSettings" component={AlbumSettingsRouteScreen} />
            <RootStack.Screen name="FriendGroups" component={FriendGroupsRouteScreen} />
            <RootStack.Screen name="FriendGroupEditor" component={FriendGroupEditorRouteScreen} />
            <RootStack.Screen name="AlbumCategories" component={AlbumCategoriesRouteScreen} />
            <RootStack.Screen
              name="AlbumCategoryEditor"
              component={AlbumCategoryEditorRouteScreen}
            />
            <RootStack.Screen name="InsightsDrilldown" component={InsightsDrilldownRouteScreen} />
            <RootStack.Screen name="RecurringEditor" component={RecurringEditorRouteScreen} />
            <RootStack.Screen name="RecurringRule" component={RecurringRuleRouteScreen} />
            <RootStack.Screen name="TaxProfileSetup" component={TaxProfileSetupRouteScreen} />
            <RootStack.Screen name="TaxLine" component={TaxLineRouteScreen} />
            <RootStack.Screen name="TaxGroup" component={TaxGroupRouteScreen} />
            <RootStack.Screen name="TaxIncome" component={TaxIncomeRouteScreen} />
            <RootStack.Screen name="TaxChecklist" component={TaxChecklistRouteScreen} />
            <RootStack.Screen name="ProPaywall" component={ProPaywallRouteScreen} />
            <RootStack.Screen name="LifetimeSale" component={LifetimeSaleRouteScreen} />
          </RootStack.Navigator>
        </SplitBillSessionProvider>
      </NavigationContainer>

      {/* The receipt camera is a sheet over the current screen rather than a
          pushed route, so it is mounted once here and driven by the
          scanCameraNavigation bridge — no entry point needs to know about it. */}
      <ReceiptCameraSheet />

      <FeatureAnnouncementModal
        announcement={featureAnnouncement}
        visible={featureAnnouncementVisible && !biometricLocked && rootPromptsAllowed}
        onDismiss={handleDismissFeatureAnnouncement}
        onOpenShareEarn={() => navigationRef.navigate('ShareAndEarn')}
        onOpenQuickEntrySettings={() => navigationRef.navigate('SettingsQuickEntry')}
        onOpenAutoLog={() => {
          // AutoLogSettings only exists inside the settings stack, so switch to
          // the settings tab and let the stack handle the push.
          requestOpenTab('settings');
          requestOpenSettingsScreen('AutoLogSettings');
        }}
        onOpenFirstDayOfMonth={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('MonthCycle');
        }}
        onOpenExcelExport={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('DataManagement');
        }}
        onOpenAutoBackup={() => navigationRef.navigate('SettingsAutoBackup')}
        onOpenIconStyle={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('DisplaySettings');
        }}
        onOpenReview={() => {
          requestOpenTab('insights');
          requestFocusInsight('review');
        }}
        onOpenAccounts={() => navigationRef.navigate('SettingsAccounts')}
        onOpenHourlyValueSettings={() => navigationRef.navigate('SettingsTimeDisplay')}
        onOpenAddTransaction={() => navigationRef.navigate('AddTransactionDetailed')}
        onOpenRecurring={() => requestOpenMoneyPage('recurring')}
        onOpenTutorials={() => navigationRef.navigate('Tutorials')}
        onOpenLiveEarnings={() => navigationRef.navigate('SettingsLiveEarnings')}
        onOpenAppIcon={() => {
          // AppIcon only exists inside the settings stack, so switch to the
          // settings tab and let the stack handle the push.
          requestOpenTab('settings');
          requestOpenSettingsScreen('AppIcon');
        }}
        onOpenProPaywall={() => navigationRef.navigate('ProPaywall', { source: 'news' })}
        onOpenBottomBar={() => {
          // BottomBar only exists inside the settings stack, so switch to the
          // settings tab and let the stack handle the push.
          requestOpenTab('settings');
          requestOpenSettingsScreen('BottomBar');
        }}
        onOpenCloudSync={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('CloudSync');
        }}
        onOpenLedgers={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('Ledgers');
        }}
        onOpenInsights={() => requestOpenTab('insights')}
        onOpenInstalments={() => requestOpenMoneyPage('instalments')}
        onOpenSettleUp={() => navigationRef.navigate('SettleUp')}
        onOpenLocations={() => {
          requestOpenTab('settings');
          setSettingToShow(I18n.t('locations.settings_title'));
          requestOpenSettingsScreen('DisplaySettings');
        }}
        onOpenTaxRelief={() => requestOpenMoneyPage('taxRelief')}
        onOpenReimbursements={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('Reimbursements');
        }}
        onOpenFriendGroups={() => navigationRef.navigate('FriendGroups')}
        onOpenMoneySettings={() => navigationRef.navigate('MoneySettings')}
        onOpenDisplaySettings={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('DisplaySettings');
        }}
        onOpenMcp={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('Mcp');
        }}
        onOpenReceipts={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('Receipts');
        }}
        onOpenNotifications={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('Notifications');
        }}
        onOpenWidgets={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('Widgets');
        }}
      />
      <LanguageSheetHost appReady={navigationReady} onRebuilt={handleLanguageRebuilt} />
      <CloudBackupPromptModal
        visible={cloudBackupPromptVisible && !biometricLocked && rootPromptsAllowed}
        onEnable={handleEnableCloudBackup}
        onDismiss={handleDismissCloudBackupPrompt}
      />
      <CloudSyncPromptHost
        allowed={!biometricLocked && rootPromptsAllowed}
        onTurnOn={handleTurnOnCloudSync}
      />
      <ReviewPrePromptSheet allowed={!biometricLocked && rootPromptsAllowed} />
      {/* The one-time Locations offer after a first entry; waits for any other
          prompt (or celebration) through the coordinator. */}
      <LocationsOfferHost allowed={!biometricLocked && rootPromptsAllowed} />
      <AutomationTagHost />
      <AutoLogLimitPrompt
        allowed={
          navigationReady &&
          !biometricLocked &&
          rootPromptsAllowed &&
          !featureAnnouncementVisible &&
          !cloudBackupPromptVisible
        }
      />
      <LifetimeSaleHost
        allowed={
          navigationReady &&
          !biometricLocked &&
          rootPromptsAllowed &&
          !featureAnnouncementVisible &&
          !cloudBackupPromptVisible
        }
      />
      <PaywallRepromptHost
        allowed={
          navigationReady &&
          !biometricLocked &&
          rootPromptsAllowed &&
          !featureAnnouncementVisible &&
          !cloudBackupPromptVisible
        }
      />
      <LedgerProGuard
        canSwitch={rootPromptsAllowed}
        suppressed={
          biometricLocked ||
          !rootPromptsAllowed ||
          featureAnnouncementVisible ||
          cloudBackupPromptVisible
        }
        onRenewPro={() => navigationRef.navigate('ProPaywall', { source: 'ledgers_pro_ended' })}
      />
      <GoalCelebrationOverlay allowed={rootScreenSettled} />
      <LoanPayoffOverlay allowed={rootScreenSettled} />
      <BiometricLockGate onLockStateChange={setBiometricLocked} />
    </View>
  );
}

export default function App() {
  perfMark('app_render');
  const [fontsLoaded, fontError] = useFonts(CUSTOM_FONTS);

  // Failsafe: the splash is normally lifted on first content layout, but a
  // bootstrap failure (e.g. a migration or data-load throw) renders the error
  // fallback instead, which never reaches that layout pass. Without this, the
  // user is stuck staring at the native splash forever. Force-hide after a
  // generous delay so a broken launch can never trap them behind the splash —
  // hideAsync is idempotent, so the happy path's earlier hide still wins.
  useEffect(() => {
    const timer = setTimeout(() => {
      void SplashScreen.hideAsync();
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  // Over-the-air updates are looked for in the background, after this first
  // render; a found one runs at the next launch (services/otaUpdates).
  useEffect(() => {
    startOtaUpdates();
  }, []);

  // Splash stays up (prevented from auto-hiding) while fonts resolve, so this
  // null render is never visible. Proceed on error so we can't get stuck.
  if (Platform.OS !== 'ios' && !fontsLoaded && !fontError) {
    return null;
  }
  perfMark('fonts_ready');

  return (
    <GestureHandlerRootView style={styles.flex}>
      {/* iOS preloading can block startup while blurring its hidden text field
          (MONEY2TIME-9). Let the first real input open the keyboard. */}
      <KeyboardProvider preload={Platform.OS !== 'ios'}>
        <SafeAreaProvider initialMetrics={initialWindowMetrics}>
          <WindowControlsSafeArea>
            <AppErrorBoundary>
              <AppProvider>
                <ProProvider>
                  <CloudSyncProvider>
                    <ReceiptScanProvider>
                      <ThemeGate>
                        <AppContent />
                      </ThemeGate>
                    </ReceiptScanProvider>
                  </CloudSyncProvider>
                </ProProvider>
              </AppProvider>
            </AppErrorBoundary>
          </WindowControlsSafeArea>
          <MascotWarmup />
        </SafeAreaProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
