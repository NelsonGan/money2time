import './global.css';
// Register the background task handler before anything else mounts — the
// OS may invoke it before any React component renders.
import './services/autoBackupTaskRegistration';

import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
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
import { homeNavTab, parseNavTabs, showsTransactionFab } from '~/components/navigation/navTabs';
import { SideNavRail } from '~/components/navigation/SideNavRail';
import { TodayJumpFab } from '~/components/navigation/TodayJumpFab';
import {
  AccountLogoPickerSheet,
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
import { ProProvider, useIsPro, usePro } from '~/context/ProContext';
import {
  ReceiptScanProvider,
  type ScanOutcome,
  useReceiptScans,
} from '~/context/ReceiptScanContext';
import { SplitBillSessionProvider } from '~/context/SplitBillSession';
import { ThemeProvider, useResolvedTheme } from '~/context/ThemeContext';
import {
  AddAlbumTransactionsScreen,
  AlbumCategoriesScreen,
  AlbumCategoryEditorScreen,
  AlbumDetailScreen,
  AlbumPeopleScreen,
  AlbumsScreen,
  CreateAlbumScreen,
  EditAlbumDetailsScreen,
  EditAlbumTransactionsScreen,
} from '~/features/albums/screens';
import { AssistantPageSheet } from '~/features/assistant/components/AssistantFab';
import { AssistantFabSlot } from '~/features/assistant/components/AssistantFabSlot';
import { AssistantFabRoomContext, useAssistantFabEnabled } from '~/features/assistant/lib/fabInset';
import { useAssistantAllowed } from '~/features/assistant/lib/rollout';
import { AssistantChatsScreen } from '~/features/assistant/screens/AssistantChatsScreen';
import { AssistantScreen } from '~/features/assistant/screens/AssistantScreen';
import { AssistantSettingsScreen } from '~/features/assistant/screens/AssistantSettingsScreen';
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
  BudgetTemplateEditorScreen,
  BudgetTemplatesScreen,
  CategoryAllocationScreen,
  PeriodBudgetEditorScreen,
} from '~/features/budget/screens';
import { CalendarScreen } from '~/features/calendar/screens';
import { CloudSyncProvider } from '~/features/cloudSync/CloudSyncContext';
import { CloudSyncPromptHost } from '~/features/cloudSync/components/CloudSyncPromptHost';
import { AddGoalButton } from '~/features/goals/components/AddGoalButton';
import { GoalCelebrationOverlay } from '~/features/goals/components/GoalCelebrationOverlay';
import {
  GoalDetailScreen,
  GoalEditorScreen,
  GoalsScreen,
  GoalsTabScreen,
} from '~/features/goals/screens';
import { InsightsDrilldownScreen, InsightsScreen } from '~/features/insights/screens';
import { useCanStartInstalmentPlan } from '~/features/instalments/hooks/useCanStartInstalmentPlan';
import { InstalmentPlanScreen } from '~/features/instalments/screens/InstalmentPlanScreen';
import { InstalmentPlansScreen } from '~/features/instalments/screens/InstalmentPlansScreen';
import { AssetsTab } from '~/features/items/components';
import {
  consumePendingItemIconPicker,
  setPendingItemIconPicker,
} from '~/features/items/lib/itemIconPickerBridge';
import { ItemEditorScreen, ItemsScreen } from '~/features/items/screens';
import { LedgerProGuard } from '~/features/ledgers/components/LedgerProGuard';
import { LoanPayoffOverlay } from '~/features/loans/components';
import { ownTransferRuleReporting, transferRuleReporting } from '~/features/loans/lib/loanMath';
import { FeatureAnnouncementModal } from '~/features/news/components/FeatureAnnouncementModal';
import type { FeatureAnnouncement } from '~/features/news/featureAnnouncements';
import { OnboardingFlow } from '~/features/onboarding/screens';
import { AutomationTagHost, LocationsOfferHost, SpendingMapScreen } from '~/features/places';
import { ReimbursementsScreen } from '~/features/reimbursements/screens/ReimbursementsScreen';
import { ReviewPrePromptSheet } from '~/features/reviewPrompt/components/ReviewPrePromptSheet';
import { BillDueReminderSync } from '~/features/settings/components/BillDueReminderSync';
import { BiometricLockGate } from '~/features/settings/components/BiometricLockGate';
import { CloudBackupPromptModal } from '~/features/settings/components/CloudBackupPromptModal';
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
import {
  consumePendingSubscriptionLogoPicker,
  setPendingSubscriptionLogoPicker,
} from '~/features/settings/lib/subscriptionLogoPickerBridge';
import {
  AccountEditorScreen,
  AccountGroupEditorScreen,
  AccountsScreen,
  AutoBackupScreen,
  CardDesignPickerScreen,
  CategoryEditorScreen,
  ExchangeRatesScreen,
  HourlyValueScreen,
  HourlyValueSettingsScreen,
  PayCreditCardScreen,
  ProPaywallScreen,
  QuickEntrySettingsScreen,
  ReceiptsScreen,
  RecurringScreen,
  RecurringSettingsScreen,
  SettingsStack,
  ShareAndEarnScreen,
  WageEditorScreen,
} from '~/features/settings/screens';
import { WebDashboardScreen } from '~/features/settings/screens/WebDashboardScreen';
import { useOpenLedgerSharedAndActive } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import { JoinLedgerScreen } from '~/features/sharedLedgers/screens/JoinLedgerScreen';
import { TaxChecklistScreen } from '~/features/taxRelief/screens/TaxChecklistScreen';
import { TaxClaimPickerScreen } from '~/features/taxRelief/screens/TaxClaimPickerScreen';
import { TaxGroupScreen } from '~/features/taxRelief/screens/TaxGroupScreen';
import { TaxIncomeScreen } from '~/features/taxRelief/screens/TaxIncomeScreen';
import { TaxLineScreen } from '~/features/taxRelief/screens/TaxLineScreen';
import { TaxProfileSetupScreen } from '~/features/taxRelief/screens/TaxProfileSetupScreen';
import { TaxReliefScreen } from '~/features/taxRelief/screens/TaxReliefScreen';
import { TransactionEditorScreen } from '~/features/transactions/components';
import { QuickAddWarmup } from '~/features/transactions/components/QuickAddWarmup';
import { ReceiptCameraSheet } from '~/features/transactions/components/ReceiptCameraSheet';
import {
  type VoiceQuickAddHandle,
  VoiceQuickAddOverlay,
} from '~/features/transactions/components/VoiceQuickAddOverlay';
import { useNewTransactionGate } from '~/features/transactions/hooks/useNewTransactionGate';
import { countAccountsTowardFreeLimit } from '~/features/transactions/lib/accountEntryGate';
import {
  resolveAutoLogEntry,
  selectDrainableAutoLogEntries,
} from '~/features/transactions/lib/autoLog';
import { buildAutoLogCatalog } from '~/features/transactions/lib/autoLogCatalog';
import { pickDefaultAccountId } from '~/features/transactions/lib/entryDefaults';
import { setReceiptSplitLaunch } from '~/features/transactions/lib/receiptSplitBridge';
import {
  NO_RECURRING_RULE_FEE,
  recurringRuleFeeDraft,
  recurringRuleFeeFieldsOnSave,
} from '~/features/transactions/lib/transferFee';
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
import { LiveEarningsScreen } from '~/features/widgets/screens/LiveEarningsScreen';
import { useLiveEarningsSync } from '~/features/widgets/useLiveEarningsSync';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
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
import { requestOpenAlbumsTab } from '~/services/albumsNavigation';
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
import { refreshFeatureFlagsIfStale } from '~/services/featureFlags';
import {
  isAnyPromptVisible,
  markPromptHidden,
  markPromptVisible,
} from '~/services/globalPromptCoordinator';
import { triggerHaptic } from '~/services/haptics';
import { subscribeOpenHourlyValueRequest } from '~/services/hourlyValueNavigation';
import { requestFocusInsight, requestOpenBudget } from '~/services/insightsNavigation';
import { startMetaAppEvents } from '~/services/metaAppEvents';
import { subscribeNotificationResponses } from '~/services/notifications';
import { subscribeOpenPaymentAlerts } from '~/services/paymentAlertsNavigation';
import { subscribeOpenPaywallRequest } from '~/services/paywallNavigation';
import { initPostHog } from '~/services/posthog';
import { downscaleReceiptForStorage } from '~/services/receiptImage';
import { subscribeOpenReceiptSplit } from '~/services/receiptSplitNavigation';
import { recordInsightsView } from '~/services/reviewPrompt';
import { subscribeOpenScanReview } from '~/services/scanReviewNavigation';
import { requestOpenSettingsScreen } from '~/services/settingsNavigation';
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
  parseSavingsExclusions,
  reloadMoney2TimeWidgets,
  writeMoney2TimeWidgetSnapshot,
} from '~/services/widgetSnapshot';
import type {
  AddButtonAction,
  BudgetPeriod,
  CategoryType,
  TransactionWithRelations,
} from '~/types';
import { foldSpan, readableColumn } from '~/utils/adaptiveLayout';
import { convert } from '~/utils/currency';
import { financialMonthKeyForDate, monthCycleOf } from '~/utils/financialMonth';
import { dayKeyFromIsoLocal } from '~/utils/formatters';
import { runAfterInteractions } from '~/utils/interactions';
import { perfInteraction, perfMark, perfSpan, perfStartupDone } from '~/utils/perfTrace';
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

// Hidden tabs mounted ahead of their first visit, in this order, starting a
// beat after the splash lifts and spaced out after that (see MainShellScreen).
// Only the ones in the user's bottom bar are preloaded; a page that is not in
// the bar mounts on its first visit.
const TAB_PRELOAD_ORDER: MainTab[] = [
  'settings',
  'calendar',
  'insights',
  'accounts',
  'albums',
  'goals',
  'recurring',
  'instalments',
  'reimbursements',
  'receipts',
  'settleUp',
  'taxRelief',
];
const TAB_PRELOAD_START_DELAY_MS = 800;
const TAB_PRELOAD_GAP_MS = 300;
// The quick-add warm-up goes first, before the tab preloads start (and after
// the calendar has filled in the months either side of the one on screen).
const QUICK_ADD_WARMUP_DELAY_MS = 400;
type ActivityInsightType =
  | 'expense_breakdown'
  | 'income_breakdown'
  | 'expense_trend'
  | 'expense_sentiment'
  | 'asset_history';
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
  token: number;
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
const MemoGoalsTabScreen = React.memo(GoalsTabScreen);
const MemoRecurringScreen = React.memo(RecurringScreen);
const MemoReimbursementsScreen = React.memo(ReimbursementsScreen);
const MemoInstalmentPlansScreen = React.memo(InstalmentPlansScreen);
const MemoReceiptsScreen = React.memo(ReceiptsScreen);
const MemoSettleUpScreen = React.memo(SettleUpScreen);
const MemoTaxReliefScreen = React.memo(TaxReliefScreen);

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
  'albums',
  'goals',
  'receipts',
  'settings',
]);
/**
 * Root routes with a wide layout of their own, given the whole window on iPad
 * instead of the readable column, and the fold frame on the open Duo.
 */
const WIDE_ROUTES: ReadonlySet<string> = new Set(['AlbumDetail']);

function MountedTab({
  name,
  active,
  shouldPreload = false,
  resetKey,
  children,
}: {
  name: MainTab;
  active: boolean;
  shouldPreload?: boolean;
  /**
   * A change remounts the page with fresh state. Pages pass the open ledger, so
   * a switch drops the old ledger's selections, scroll and filters.
   */
  resetKey?: string;
  children: React.ReactNode;
}) {
  // Each tab renders nothing until it either becomes active or is flagged
  // for preload by the shell. Mounting all 5 tabs on the first render after
  // data loads would stagger the home tab as the others run FlashList
  // measurements, effects, and theme resolution in parallel — so the shell
  // mounts home first, then progressively flips `shouldPreload` per tab via
  // runAfterInteractions, paying each mount cost in the background instead of
  // on the user's first tap. Once mounted, the tab stays mounted.
  //
  // After a ledger switch (`resetKey`) a hidden page waits to be shown before
  // it mounts again, instead of every page remounting in the same frame as the
  // switch. Kept as state adjusted during render (React's pattern for state
  // derived from changing props), so a render React throws away leaves
  // nothing behind.
  const [mountState, setMountState] = useState({
    resetKey,
    hasBeenActive: active,
    waitForShow: false,
  });
  let nextMountState = mountState;
  if (nextMountState.resetKey !== resetKey) {
    nextMountState = { resetKey, hasBeenActive: active, waitForShow: !active };
  }
  if (active && (!nextMountState.hasBeenActive || nextMountState.waitForShow)) {
    nextMountState = {
      ...nextMountState,
      hasBeenActive: true,
      waitForShow: false,
    };
  }
  if (nextMountState !== mountState) setMountState(nextMountState);
  const shouldMount =
    nextMountState.hasBeenActive || (shouldPreload && !nextMountState.waitForShow);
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
              {children}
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
  if (route.name === 'Main' || options.presentation === 'transparentModal') return children;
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

  return (
    <ThemeProvider resolvedTheme={resolved} themeColor={themeColor} iconStyle={iconStyle}>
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

/** Settings pages that tell the Assistant button what they show, by their screen name. */
const SETTINGS_ASSISTANT_PAGES: Record<string, string> = {
  TaxRelief: 'taxRelief',
  Receipts: 'receipts',
  Reimbursements: 'reimbursements',
};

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
    accountGroups,
    updateQuickEntryPrefs,
    toggleHideAccountBalances,
    settings,
  } = useApp();
  const { checkLimit } = useProGate();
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
  const [preloadedTabs, setPreloadedTabs] = useState<Set<MainTab>>(() => new Set());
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
            setActiveTab('accounts');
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

  // The other tabs mount hidden ahead of their first visit so switching to
  // one is instant. Mounting one is a large render (Insights and Settings walk
  // every transaction), so none of it starts until the splash has lifted onto
  // the first screen, the tabs go one at a time with a gap between them, and
  // each renders as a transition: React works through it in slices and yields
  // to touches and frames in between, instead of freezing the screen the user
  // has just been shown.
  const [tabPreloadStarted, setTabPreloadStarted] = useState(false);
  useEffect(() => {
    let startTimer: ReturnType<typeof setTimeout> | null = null;
    const stopWaiting = whenSplashHidden(() => {
      startTimer = setTimeout(() => setTabPreloadStarted(true), TAB_PRELOAD_START_DELAY_MS);
    });
    return () => {
      stopWaiting();
      if (startTimer) clearTimeout(startTimer);
    };
  }, []);

  useEffect(() => {
    if (!tabPreloadStarted) return undefined;
    const tab = TAB_PRELOAD_ORDER.find(
      (candidate) => navTabs.includes(candidate) && !preloadedTabs.has(candidate),
    );
    if (!tab) return undefined;
    let cancelled = false;
    let interaction: ReturnType<typeof runAfterInteractions> | null = null;
    // Runs again once the previous tab has committed, so the gap is measured
    // from the end of one mount to the start of the next.
    const timer = setTimeout(
      () => {
        interaction = runAfterInteractions(() => {
          if (cancelled) return;
          perfMark(`tab_${tab}_preload`);
          startTransition(() => {
            setPreloadedTabs((prev) => {
              if (prev.has(tab)) return prev;
              const next = new Set(prev);
              next.add(tab);
              return next;
            });
          });
        });
      },
      preloadedTabs.size === 0 ? 0 : TAB_PRELOAD_GAP_MS,
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
      interaction?.cancel();
    };
  }, [navTabs, preloadedTabs, tabPreloadStarted]);

  useEffect(() => {
    // Warm up the quick-add sheet off-screen shortly after the splash lifts,
    // ahead of the tab preloads: adding an entry is the most likely first thing
    // anyone does. This evaluates its lazy module graph and registers the cold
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
          // A transition for the same reason as the tab preloads above.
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
    return subscribeOpenPaywallRequest(({ source, flashMessage }) => {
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
      navigation.navigate('AccountDetail', { accountId });
    },
    [navigation],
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
      setActivityBreakdownInsightRequest((previous) => ({
        insightType,
        monthKey,
        anchorDateKey: options?.anchorDateKey,
        customEnd: options?.customEnd,
        customStart: options?.customStart,
        periodPreset: options?.periodPreset,
        token: (previous?.token ?? 0) + 1,
      }));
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

  const openAccountSettings = useCallback(() => {
    navigation.navigate('SettingsAccounts');
  }, [navigation]);

  const openAssistantFromSettings = useCallback(
    () =>
      navigation.navigate('Assistant', {
        context: { source: 'settings', description: 'Settings, the app settings page.' },
        // A Settings row opens a page: it slides in from the side like its neighbours.
        asPage: true,
      }),
    [navigation],
  );
  const openRecurringEditor = useCallback(
    (ruleId?: string) => {
      if (ruleId) {
        navigation.navigate('RecurringEditor', { ruleId });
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

  const openBudgetTemplates = useCallback(() => {
    navigation.navigate('SettingsBudgetTemplates');
  }, [navigation]);

  const openProPaywall = useCallback(
    (source: string) => {
      navigation.navigate('ProPaywall', { source });
    },
    [navigation],
  );
  // Stable per-tab prop wrappers. The five tab screens stay mounted for the
  // app's lifetime and are wrapped in React.memo, but inline arrow/render props
  // gave them a fresh identity on every MainShellScreen render — so each of the
  // ~7 app-level state settles during cold-start hydration re-rendered all five
  // tabs (100–390ms per cascade). Hoisting these to stable callbacks lets the
  // memo bail out so hidden tabs no longer recompute on unrelated churn.
  const openInsightsTrendPaywall = useCallback(
    () => openProPaywall('insights_trend'),
    [openProPaywall],
  );
  const openSettleUp = useCallback(() => navigation.navigate('SettleUp'), [navigation]);
  const openFriendGroups = useCallback(() => navigation.navigate('FriendGroups'), [navigation]);
  const openInstalments = useCallback(
    () => navigation.navigate('SettingsInstalments'),
    [navigation],
  );
  const openTutorials = useCallback(() => {
    void trackEvent(AnalyticsEvents.TUTORIAL_LIST_OPENED, {
      source: 'settings',
    });
    navigation.navigate('Tutorials');
  }, [navigation]);
  const openSpendingMap = useCallback(() => navigation.navigate('SpendingMap'), [navigation]);
  const openItemEditorFromAssets = useCallback(() => openItemEditor(), [openItemEditor]);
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
  const renderAssetsItems = useCallback(
    () => <ItemsScreen embedded safeAreaEdges={[]} onOpenItem={openItemEditor} />,
    [openItemEditor],
  );
  // The Accounts and Goals eye. Saved as a setting so it survives a restart.
  const hideAccountBalances = settings.hideAccountBalances;
  const renderAssetsGoals = useCallback(
    () => (
      <GoalsScreen
        hideBalances={hideAccountBalances}
        onOpenGoal={openGoalDetail}
        onOpenGoalEditor={openGoalEditor}
      />
    ),
    [hideAccountBalances, openGoalDetail, openGoalEditor],
  );
  const assetsGoalsActions = useMemo(
    () => <AddGoalButton onOpenGoalEditor={openGoalEditor} />,
    [openGoalEditor],
  );

  const openAccountEditor = useCallback(
    (params?: { accountId?: string; presetGroupName?: string }) => {
      if (!params?.accountId && !checkLimit('accounts', countAccountsTowardFreeLimit(accounts))) {
        return;
      }
      navigation.navigate('AccountEditor', params);
    },
    [accounts, checkLimit, navigation],
  );
  const openNewAccount = useCallback(() => {
    openAccountEditor();
  }, [openAccountEditor]);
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
        hideOverviewHeader
        resetToRootToken={accountsResetToken}
        scrollToTopToken={accountsScrollTopToken}
        onOpenAccount={openAccountDetail}
        onOpenAddTransaction={openAddTransactionForAccount}
        onOpenTransaction={openTransactionEditor}
        onOpenTransactionSplitBadge={openTransactionSplitBill}
        onOpenSettings={openAccountSettings}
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
      openAccountSettings,
      openAccountEditor,
      openPayCreditCard,
      openAccountGroupEditor,
      openNetAssetsInsight,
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
  // Its own root route (not the Settings tab's stack), so Back returns to the tab.
  const openRecurringSettings = useCallback(
    () => navigation.navigate('SettingsRecurringSettings'),
    [navigation],
  );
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

  // The Recurring page has its own + (a new rule) in the same corner, so the
  // shell's steps aside while it is on screen: as a tab, or pushed in Settings.
  const recurringOnScreen =
    activeTab === 'recurring' ||
    (activeTab === 'settings' && settingsCurrentScreen === 'Recurring');
  const showAddFab = showsTransactionFab(activeTab, navTabs) && !recurringOnScreen;
  // A page with its own + in that corner: Recurring, or Hourly value (a month's wage).
  const ownPlusOnScreen =
    recurringOnScreen || (activeTab === 'settings' && settingsCurrentScreen === 'HourlyValue');
  // The Assistant button floats in the bottom-left corner of every main page,
  // across from the +; Albums places its own beside its Auto-add card. With
  // the side rail (iPad, open iPhone Duo) it is an item in the rail instead.
  // Both open the same sheet about the page on screen.
  const sideRail = navPlacement === 'side';
  // A page pushed in Settings (Recurring, Tax Relief…) asks about itself, not Settings.
  const assistantTab = recurringOnScreen
    ? 'recurring'
    : ((activeTab === 'settings' ? SETTINGS_ASSISTANT_PAGES[settingsCurrentScreen] : undefined) ??
      activeTab);
  // The page keeps room at its end for the floating button, unless a + in the
  // other corner already keeps room for that row.
  const assistantFabNeedsRoom =
    !sideRail && activeTab !== 'albums' && !showAddFab && !ownPlusOnScreen;
  const assistantEnabled = useAssistantFabEnabled();
  const assistantAllowed = useAssistantAllowed();
  // Flags reload when a screen reads one and they are a day old. The shell
  // reads the Assistant's and never unmounts, so it asks again whenever the
  // app comes back: turning the Assistant off reaches an app left open for days.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refreshFeatureFlagsIfStale();
    });
    return () => subscription.remove();
  }, []);
  const openRailAssistant = useCallback(() => {
    void triggerHaptic('selection');
    navigation.navigate('Assistant', { sheetTab: assistantTab });
  }, [assistantTab, navigation]);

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
    <AssistantFabRoomContext.Provider value={assistantFabNeedsRoom}>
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
              shouldPreload={preloadedTabs.has('accounts')}
            >
              <MemoAssetsTab
                hideBalances={hideAccountBalances}
                onToggleBalances={toggleHideAccountBalances}
                resetToAccountsToken={accountsResetToken}
                onAddItem={openItemEditorFromAssets}
                onOpenAccountSettings={openAccountSettings}
                onAddAccount={openNewAccount}
                renderAccounts={renderAssetsAccounts}
                renderGoals={renderAssetsGoals}
                goalsActions={assetsGoalsActions}
                renderItems={renderAssetsItems}
              />
            </MountedTab>
          ) : null}
          {hostsTab('calendar') ? (
            <MountedTab
              name="calendar"
              resetKey={settings.activeLedgerId}
              active={activeTab === 'calendar'}
              shouldPreload={preloadedTabs.has('calendar')}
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
              shouldPreload={preloadedTabs.has('insights')}
            >
              <MemoInsightsScreen
                resetToCurrentMonthToken={insightsResetToMonthToken}
                onOpenDrilldown={openInsightsDrilldown}
                onOpenTransaction={openTransactionEditor}
                onOpenProPaywall={openInsightsTrendPaywall}
                onOpenBudgetTemplates={openBudgetTemplates}
                onOpenBudgetTemplateEditor={openBudgetTemplateEditor}
                onOpenPeriodBudgetEditor={openPeriodBudgetEditor}
                onCreateCustomBudget={openCustomBudgetCreator}
                activityBreakdownInsightRequest={activityBreakdownInsightRequest}
              />
            </MountedTab>
          ) : null}
          {hostsTab('albums') ? (
            <MountedTab
              name="albums"
              resetKey={settings.activeLedgerId}
              active={activeTab === 'albums'}
              shouldPreload={preloadedTabs.has('albums')}
            >
              <MemoAlbumsScreen
                scrollToTopToken={albumsScrollTopToken}
                onOpenCreateAlbum={openCreateAlbum}
                onOpenCreateGroup={openCreateGroup}
                onOpenAlbumDetail={openAlbumDetail}
              />
            </MountedTab>
          ) : null}
          <MountedTab
            name="settings"
            active={activeTab === 'settings'}
            shouldPreload={preloadedTabs.has('settings')}
          >
            <MemoSettingsStack
              resetToRootToken={settingsResetToken}
              scrollToTopToken={settingsScrollTopToken}
              onOpenRecurringEditor={openRecurringEditor}
              onOpenItemEditor={openItemEditor}
              onOpenAccountEditor={openAccountEditor}
              onOpenPayCreditCard={openPayCreditCard}
              onOpenCreateGroup={openAccountGroupEditor}
              onOpenCategoryEditor={openCategoryEditor}
              onOpenCategoryIconPicker={openCategoryIconPicker}
              onOpenWageEditor={openWageEditor}
              onOpenProPaywall={openProPaywall}
              onOpenSettleUp={openSettleUp}
              onOpenAssistant={assistantAllowed ? openAssistantFromSettings : undefined}
              onOpenFriendGroups={openFriendGroups}
              onOpenInstalments={openInstalments}
              onOpenTutorials={openTutorials}
              onOpenSpendingMap={openSpendingMap}
              onOpenEditTransaction={openTransactionEditor}
              onOpenAddTransaction={openAddTransactionDetailed}
              onScreenChange={handleSettingsScreenChange}
            />
          </MountedTab>
          {hostsTab('goals') ? (
            <MountedTab
              name="goals"
              resetKey={settings.activeLedgerId}
              active={activeTab === 'goals'}
              shouldPreload={preloadedTabs.has('goals')}
            >
              <MemoGoalsTabScreen onOpenGoal={openGoalDetail} onOpenGoalEditor={openGoalEditor} />
            </MountedTab>
          ) : null}
          {hostsTab('recurring') ? (
            <MountedTab
              name="recurring"
              resetKey={settings.activeLedgerId}
              active={activeTab === 'recurring'}
              shouldPreload={preloadedTabs.has('recurring')}
            >
              <MemoRecurringScreen
                onOpenEditor={openRecurringEditor}
                onOpenSettings={openRecurringSettings}
              />
            </MountedTab>
          ) : null}
          {hostsTab('instalments') ? (
            <MountedTab
              name="instalments"
              resetKey={settings.activeLedgerId}
              active={activeTab === 'instalments'}
              shouldPreload={preloadedTabs.has('instalments')}
            >
              <MemoInstalmentPlansScreen
                onOpenPlan={openInstalmentPlan}
                onAddPlan={addInstalmentPlan}
              />
            </MountedTab>
          ) : null}
          {hostsTab('reimbursements') ? (
            <MountedTab
              name="reimbursements"
              resetKey={settings.activeLedgerId}
              active={activeTab === 'reimbursements'}
              shouldPreload={preloadedTabs.has('reimbursements')}
            >
              <MemoReimbursementsScreen onOpenSettings={openReimbursementSettings} />
            </MountedTab>
          ) : null}
          {hostsTab('taxRelief') ? (
            <MountedTab
              name="taxRelief"
              resetKey={settings.activeLedgerId}
              active={activeTab === 'taxRelief'}
              shouldPreload={preloadedTabs.has('taxRelief')}
            >
              <MemoTaxReliefScreen />
            </MountedTab>
          ) : null}
          {hostsTab('receipts') ? (
            <MountedTab
              name="receipts"
              resetKey={settings.activeLedgerId}
              active={activeTab === 'receipts'}
              shouldPreload={preloadedTabs.has('receipts')}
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
              shouldPreload={preloadedTabs.has('settleUp')}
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
              onOpenAssistant={sideRail && assistantEnabled ? openRailAssistant : undefined}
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
            {activeTab !== 'albums' ? (
              <AssistantFabSlot
                tab={assistantTab}
                besidePlus={(showAddFab && !sideRail) || ownPlusOnScreen}
              >
                {activeTab === 'calendar' && showCalendarTodayButton ? (
                  <TodayJumpFab onPress={requestCalendarGoToToday} />
                ) : null}
              </AssistantFabSlot>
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
    </AssistantFabRoomContext.Provider>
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
// An unchanged snapshot is still re-sent after this long.
const WIDGET_SNAPSHOT_REWRITE_MS = 30 * 60 * 1000;

function WidgetSnapshotSync() {
  const {
    settings,
    albums,
    categories,
    periodBudgets,
    rateTable,
    insightsPreferencesJson,
    getTrueHourlyRateForDate,
    getAlbumIdByTransaction,
  } = useApp();
  const { transactions } = useTransactions();
  const isPro = useIsPro();
  // What was last handed to the widgets (without its `generatedAt`), and when.
  const lastWrittenRef = useRef<{ json: string; at: number } | null>(null);
  // The build waiting out its delay, run at once if the app leaves the
  // foreground first, so the widgets never miss a save made just before.
  const pendingBuildRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') return;
      pendingBuildRef.current?.();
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
    const buildSnapshot = () => {
      if (cancelled) return;
      perfMark('widget_snapshot_start');
      const savingsExclusions = parseSavingsExclusions(insightsPreferencesJson);
      const snapshot = perfSpan('widget_snapshot', () =>
        buildMoney2TimeWidgetSnapshot({
          transactions,
          settings,
          isPro,
          getTrueHourlyRateForDate,
          categories,
          periodBudgets,
          rateTable,
          albumIdByTransaction: getAlbumIdByTransaction(),
          excludedSavingsIncomeCategoryIds: savingsExclusions.income,
          excludedSavingsExpenseCategoryIds: savingsExclusions.expense,
          savingsIncomeMode: savingsExclusions.incomeMode,
          savingsExpenseMode: savingsExclusions.expenseMode,
        }),
      );
      perfMark('widget_snapshot_built');
      // An unchanged snapshot is not written again: each write also reloads
      // the widgets, which iOS budgets. Re-sent after a while regardless, so
      // `generatedAt` never goes stale.
      const json = JSON.stringify({ ...snapshot, generatedAt: null });
      const last = lastWrittenRef.current;
      const now = Date.now();
      if (last && last.json === json && now - last.at < WIDGET_SNAPSHOT_REWRITE_MS) return;
      const written = { json, at: now };
      lastWrittenRef.current = written;
      void writeMoney2TimeWidgetSnapshot(snapshot)
        .then(() => reloadMoney2TimeWidgets())
        .catch(() => {
          // Not written: the next build writes it again.
          if (lastWrittenRef.current === written) lastWrittenRef.current = null;
        });
    };
    // A trailing delay, so the walk lands after a save's own frames (and a
    // burst of writes, like a sync pull, builds once) rather than in them.
    let timer: ReturnType<typeof setTimeout> | null = null;
    const runNow = () => {
      if (timer) clearTimeout(timer);
      timer = null;
      handle?.cancel();
      pendingBuildRef.current = null;
      buildSnapshot();
    };
    const stopWaiting = whenSplashHidden(() => {
      // Already in the background (a write from a background task, a sync
      // finishing late): the app may be suspended before a timer fires.
      if (AppState.currentState !== 'active') {
        runNow();
        return;
      }
      pendingBuildRef.current = runNow;
      timer = setTimeout(() => {
        timer = null;
        handle = runAfterInteractions(() => {
          pendingBuildRef.current = null;
          buildSnapshot();
        });
      }, WIDGET_SNAPSHOT_DELAY_MS);
    });
    return () => {
      cancelled = true;
      stopWaiting();
      if (timer) clearTimeout(timer);
      if (pendingBuildRef.current === runNow) pendingBuildRef.current = null;
      handle?.cancel();
    };
  }, [
    albums,
    categories,
    getAlbumIdByTransaction,
    getTrueHourlyRateForDate,
    insightsPreferencesJson,
    isPro,
    periodBudgets,
    rateTable,
    settings,
    transactions,
  ]);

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
  const { accounts, categories, settings, quickEntryPrefs, createTransaction } = useApp();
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
    createTransaction,
    isPro,
    isStatusKnown,
  });
  stateRef.current = {
    accounts,
    categories,
    settings,
    quickEntryPrefs,
    createTransaction,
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
        const tapCheck = checkApplePayTap(entry, input);
        if (tapCheck.action === 'skip') {
          recordApplePayTap(entry, input, {
            status: 'duplicate',
            transactionId: tapCheck.transactionId,
            duplicateOf: tapCheck.twinCaptureId,
          });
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
                supersedesCaptureId: tapCheck.supersedesCaptureId,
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
      if (consumed.length > 0) await clearAutoLogPending(consumed);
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
        requestOpenSettingsScreen('AccountSettings');
      }}
    />
  );
}

function TutorialDetailRouteScreen({ route, navigation }: RootStackRouteProps<'TutorialDetail'>) {
  return <TutorialDetailScreen id={route.params.id} onBack={() => navigation.goBack()} />;
}

function AccountEditorRouteScreen({ route, navigation }: RootStackRouteProps<'AccountEditor'>) {
  return (
    <AccountEditorScreen
      accountId={route.params?.accountId}
      presetGroupName={route.params?.presetGroupName}
      onClose={() => navigation.goBack()}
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
      onEditDetails={(albumId) => navigation.navigate('EditAlbumDetails', { albumId })}
      onOpenPeople={(albumId) => navigation.navigate('AlbumPeople', { albumId })}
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

function AlbumPeopleRouteScreen({ route, navigation }: RootStackRouteProps<'AlbumPeople'>) {
  return (
    <AlbumPeopleScreen
      albumId={route.params.albumId}
      onBack={() => navigation.goBack()}
      onOpenFriendGroups={() => navigation.navigate('FriendGroups')}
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

function EditAlbumDetailsRouteScreen({
  route,
  navigation,
}: RootStackRouteProps<'EditAlbumDetails'>) {
  return (
    <EditAlbumDetailsScreen
      albumId={route.params.albumId}
      onClose={() => navigation.goBack()}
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

function TaxClaimPickerRouteScreen({ route, navigation }: RootStackRouteProps<'TaxClaimPicker'>) {
  return (
    <TaxClaimPickerScreen
      profileId={route.params.profileId}
      lineKey={route.params.lineKey}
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

function ProPaywallRouteScreen({ route, navigation }: RootStackRouteProps<'ProPaywall'>) {
  return (
    <ProPaywallScreen
      onClose={() => navigation.goBack()}
      source={route.params?.source}
      flashMessage={route.params?.flashMessage}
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

function SettingsInstalmentsRouteScreen({
  navigation,
}: RootStackRouteProps<'SettingsInstalments'>) {
  const addPlan = useAddInstalmentPlan(navigation);
  return (
    <InstalmentPlansScreen
      onBack={() => navigation.goBack()}
      onOpenPlan={(planId) => navigation.navigate('InstalmentPlan', { planId })}
      onAddPlan={addPlan}
      useNativeBackGesture
    />
  );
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

/**
 * Leaves the Assistant's pages for the main shell if the `assistant` flag
 * turns off while one is open (flags reload in the background). Only the page
 * on top acts, so a stack of them closes in one step; one under another page
 * (a transaction, the paywall) leaves as soon as it is back on top, rather
 * than showing blank.
 */
function useCloseAssistantWhenOff(
  navigation: RootStackRouteProps<
    'Assistant' | 'AssistantChats' | 'AssistantSettings'
  >['navigation'],
): boolean {
  const allowed = useAssistantAllowed();
  useEffect(() => {
    if (allowed) return undefined;
    const leave = () => navigation.popTo('Main');
    if (navigation.isFocused()) leave();
    return navigation.addListener('focus', leave);
  }, [allowed, navigation]);
  return allowed;
}

function AssistantRouteScreen({ route, navigation }: RootStackRouteProps<'Assistant'>) {
  const allowed = useCloseAssistantWhenOff(navigation);
  const backToMain = () => navigation.popTo('Main');
  if (!allowed) return null;
  const chat = (onBack: () => void) => (
    <AssistantScreen
      context={route.params?.context ?? null}
      initialQuestion={route.params?.question}
      initialAttachments={route.params?.attachments}
      askedAt={route.params?.askedAt}
      threadId={route.params?.threadId}
      newChat={route.params?.newChat}
      onBack={onBack}
      onOpenChats={() => navigation.navigate('AssistantChats')}
      onOpenSettings={() => navigation.navigate('AssistantSettings')}
      onOpenTarget={(target) => {
        switch (target.screen) {
          case 'insights':
            backToMain();
            requestOpenTab('insights');
            if (target.insight) requestFocusInsight(target.insight);
            return;
          case 'budget':
            backToMain();
            requestOpenBudget();
            return;
          case 'recurring':
            navigation.navigate('SettingsRecurring');
            return;
          case 'accounts':
            backToMain();
            requestOpenTab('accounts');
            return;
          case 'albums':
            backToMain();
            requestOpenAlbumsTab(target.tab);
            return;
          case 'album':
            navigation.navigate('AlbumDetail', { albumId: target.id });
            return;
          case 'transaction':
            navigation.navigate('EditTransaction', { transactionId: target.id });
            return;
        }
      }}
      onOpenTransaction={(transaction) =>
        navigation.navigate('EditTransaction', { transactionId: transaction.id })
      }
      onOpenRecurringRule={(ruleId) => navigation.navigate('RecurringEditor', { ruleId })}
      onUpgrade={() => navigation.navigate('ProPaywall', { source: 'assistant_credits' })}
      onSignIn={() => {
        backToMain();
        requestOpenTab('settings');
        requestOpenSettingsScreen('Account');
      }}
    />
  );
  if (!route.params?.sheetTab) return chat(navigation.goBack);
  return (
    <AssistantPageSheet
      tab={route.params.sheetTab}
      expanded={route.params.askedAt != null}
      renderChat={chat}
    />
  );
}

function AssistantChatsRouteScreen({ navigation }: RootStackRouteProps<'AssistantChats'>) {
  const allowed = useCloseAssistantWhenOff(navigation);
  // Keep the presentation of the Assistant under Chats when replacing its question.
  const presentation = () => {
    const below = navigation.getState().routes.find((route) => route.name === 'Assistant');
    const params = below?.params as RootStackParamList['Assistant'];
    return { asPage: params?.asPage, sheetTab: params?.sheetTab };
  };
  if (!allowed) return null;
  return (
    <AssistantChatsScreen
      onBack={() => navigation.goBack()}
      // `source: 'chats'` for Assistant Opened; there is no page to quote.
      onOpenThread={(threadId) =>
        navigation.popTo('Assistant', {
          context: { source: 'chats' },
          threadId,
          askedAt: Date.now(),
          ...presentation(),
        })
      }
      onNewChat={() =>
        navigation.popTo('Assistant', {
          context: { source: 'chats' },
          newChat: true,
          askedAt: Date.now(),
          ...presentation(),
        })
      }
      onOpenSettings={() => navigation.navigate('AssistantSettings')}
    />
  );
}

function AssistantSettingsRouteScreen({ navigation }: RootStackRouteProps<'AssistantSettings'>) {
  const allowed = useCloseAssistantWhenOff(navigation);
  if (!allowed) return null;
  return <AssistantSettingsScreen onBack={() => navigation.goBack()} />;
}

function SettingsRecurringRouteScreen({ navigation }: RootStackRouteProps<'SettingsRecurring'>) {
  return (
    <RecurringScreen
      onBack={() => navigation.goBack()}
      onOpenEditor={(ruleId) => {
        if (ruleId) {
          navigation.navigate('RecurringEditor', { ruleId });
          return;
        }
        navigation.navigate('RecurringEditor');
      }}
      onOpenSettings={() => navigation.navigate('SettingsRecurringSettings')}
      useNativeBackGesture
    />
  );
}

function SettingsRecurringSettingsRouteScreen({
  navigation,
}: RootStackRouteProps<'SettingsRecurringSettings'>) {
  return <RecurringSettingsScreen onBack={() => navigation.goBack()} />;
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
  const { removeTransactionsFromAlbum } = useApp();
  const albumId = route.params.albumId;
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
      onRemoveFromAlbum={albumId ? (ids) => removeTransactionsFromAlbum(albumId, ids) : undefined}
    />
  );
}

function RecurringEditorRouteScreen({ route, navigation }: RootStackRouteProps<'RecurringEditor'>) {
  const { accounts, recurringRules, createRecurringRule, updateRecurringRule, rateTable } =
    useApp();
  const ruleId = route.params?.ruleId ?? null;
  const editingRule = useMemo(
    () => (ruleId ? (recurringRules.find((rule) => rule.id === ruleId) ?? null) : null),
    [recurringRules, ruleId],
  );
  // The rule's fee as the editor opens it, in the paying account's currency,
  // which the fee sheet edits.
  const openedFee = useMemo(
    () =>
      editingRule
        ? recurringRuleFeeDraft(editingRule, (amount, feeCurrency, accountId) => {
            const accountCurrency = accounts.find((account) => account.id === accountId)?.currency;
            return accountCurrency && accountCurrency !== feeCurrency
              ? convert(amount, feeCurrency, accountCurrency, rateTable).value
              : amount;
          })
        : null,
    [accounts, editingRule, rateTable],
  );

  useEffect(() => {
    if (!ruleId || editingRule) return;
    if (navigation.canGoBack()) navigation.goBack();
  }, [editingRule, navigation, ruleId]);

  if (ruleId && !editingRule) {
    return <View className="flex-1 bg-background" />;
  }

  return (
    <TransactionEditorScreen
      mode={editingRule ? 'edit' : 'create'}
      onClose={() => {
        if (navigation.canGoBack()) navigation.goBack();
      }}
      onSubmit={() => {}}
      onDelete={undefined}
      deleteLabel={undefined}
      titleOverride={editingRule ? I18n.t('recurring.edit_rule') : I18n.t('recurring.new_rule')}
      subtitleOverride={I18n.t('recurring.same_flow')}
      submitLabelOverride={I18n.t('recurring.save_rule')}
      restrictTypeOptions={['expense', 'income', 'transfer']}
      initialTransferFee={openedFee}
      recurringOptions={{
        initialName: editingRule?.name,
        initialPattern: editingRule?.recurrencePattern,
        initialInterval: editingRule?.recurrenceInterval,
        initialEndDate: editingRule?.endDate,
        initialIsActive: editingRule?.isActive,
        initialLogoId: editingRule?.logoId ?? null,
        onOpenLogoPicker: (session) => {
          setPendingSubscriptionLogoPicker(session);
          navigation.navigate('SubscriptionLogoPicker');
        },
        onSubmitRecurring: ({ transaction, recurring, transferFee }) => {
          const recurringTxType =
            transaction.type === 'transfer'
              ? 'transfer'
              : transaction.type === 'income'
                ? 'income'
                : 'expense';
          const basePayload = {
            name: recurring.name,
            type: recurringTxType,
            amount: transaction.amount,
            // Store the actual currency code (matching normal transactions),
            // not the display symbol — runDueTransactions relies on this for
            // FX conversion and cross-currency detection when the rule fires.
            currency: transaction.currency,
            note: transaction.note ?? null,
            recurrencePattern: recurring.pattern,
            recurrenceInterval: recurring.interval,
            nextRunDate: transaction.date,
            endDate: recurring.endDate,
            isActive: recurring.isActive,
            logoId: recurring.logoId,
          } as const;
          const effectiveAccountId = transaction.accountId ?? null;
          // A loan's auto-repayment rule carries how its transfers are
          // reported (counted as spending, and under which category). That is
          // set on the loan, so it is read off the destination account rather
          // than carried over from whatever this rule last held: the loan is
          // the source of truth that `resyncRepaymentReporting` already
          // re-points every rule paying into it to, and reporting two
          // repayments into the same loan two different ways is never what
          // anyone wants. It also means a rule the borrower rebuilt by hand,
          // after deleting the one the loan set up, counts exactly like the
          // original instead of silently dropping out of their spending while
          // the loan still says it counts. Any other transfer rule is reported
          // the way the editor's "Count as expense" switch says, exactly as a
          // one-off transfer is (the switch is not offered on a loan's rule).
          const repaymentReporting = transferRuleReporting(
            transaction.type === 'transfer' && transaction.toAccountId
              ? accounts.find((account) => account.id === transaction.toAccountId)
              : null,
            transaction,
          );
          const payload =
            transaction.type === 'transfer'
              ? {
                  ...basePayload,
                  fromAccountId: transaction.fromAccountId ?? null,
                  toAccountId: transaction.toAccountId ?? null,
                  accountId: null,
                  categoryId: repaymentReporting.categoryId,
                  countsAsExpense: repaymentReporting.countsAsExpense,
                  // Written beside every run, in the paying account's currency;
                  // a fee left as it opened keeps what the rule stores.
                  ...recurringRuleFeeFieldsOnSave({
                    draft: transferFee,
                    opened: openedFee,
                    rule: editingRule,
                    transfer: {
                      fromAccountId: transaction.fromAccountId ?? null,
                      toAccountId: transaction.toAccountId ?? null,
                    },
                    currencyOf: (accountId) =>
                      accounts.find((account) => account.id === accountId)?.currency,
                  }),
                }
              : {
                  ...basePayload,
                  accountId: effectiveAccountId,
                  categoryId: transaction.categoryId ?? null,
                  fromAccountId: null,
                  toAccountId: null,
                  // No longer a transfer, so there is nothing to stamp.
                  countsAsExpense: false,
                  ...NO_RECURRING_RULE_FEE,
                };

          if (editingRule) {
            updateRecurringRule(editingRule.id, payload);
          } else {
            createRecurringRule(payload);
          }
        },
      }}
      initialValues={
        editingRule
          ? {
              type: editingRule.type,
              amount: String(editingRule.amount),
              // Without this the editor falls back to the account currency, so
              // reopening a rule entered in another currency and saving would
              // silently redenominate it.
              currency: editingRule.currency,
              date: dayKeyFromIsoLocal(editingRule.nextRunDate),
              accountId: editingRule.accountId,
              fromAccountId: editingRule.fromAccountId,
              toAccountId: editingRule.toAccountId,
              // A transfer rule opens with its own Count as expense setting,
              // none when its flag and category are a loan's.
              ...(editingRule.type === 'transfer'
                ? ownTransferRuleReporting(
                    editingRule,
                    accounts.find((account) => account.id === editingRule.toAccountId),
                  )
                : { categoryId: editingRule.categoryId }),
              note: editingRule.note ?? '',
            }
          : undefined
      }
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
  const [rootActiveScreen, setRootActiveScreen] = useState<
    keyof RootStackParamList | 'AssistantPrompt'
  >('Main');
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
    const current = rootState?.routes[rootState.index];
    // The prompt blocks other overlays but still belongs to the page under it.
    const params =
      current?.name === 'Assistant'
        ? (current.params as RootStackParamList['Assistant'])
        : undefined;
    setRootActiveScreen(
      params?.sheetTab && params.askedAt == null
        ? 'AssistantPrompt'
        : ((current?.name ?? 'Main') as keyof RootStackParamList),
    );
  }, [navigationRef]);
  const handleNavigationReady = useCallback(() => {
    setReadyNavigationKey(navigationLocaleKey);
    syncRootActiveScreen();
  }, [navigationLocaleKey, syncRootActiveScreen]);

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

    if (visibleScreen !== 'AssistantPrompt') void setCurrentScreen(visibleScreen);
  }, [isLoading, visibleScreen]);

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
    const guards = cloudBackupGuardsRef.current;
    if (
      guards.blocked ||
      cloudBackupShowingRef.current ||
      isAnyPromptVisible('cloudBackupPrompt')
    ) {
      return;
    }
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
    if (
      cloudBackupShowingRef.current ||
      cloudBackupGuardsRef.current.blocked ||
      isAnyPromptVisible('cloudBackupPrompt')
    ) {
      return;
    }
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
          <ProPaywallScreen source="onboarding" onClose={() => setIntroPaywallPending(false)} />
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
            <RootStack.Screen
              name="Assistant"
              component={AssistantRouteScreen}
              // Ask owns the whole transition, from the sheet through full-screen chat.
              options={({ route }) =>
                route.params?.sheetTab
                  ? {
                      presentation: 'transparentModal',
                      animation: 'none',
                      gestureEnabled: false,
                      contentStyle: { backgroundColor: 'transparent' },
                    }
                  : { animation: route.params?.asPage ? 'default' : 'slide_from_bottom' }
              }
            />
            <RootStack.Screen name="AssistantChats" component={AssistantChatsRouteScreen} />
            <RootStack.Screen name="AssistantSettings" component={AssistantSettingsRouteScreen} />
            <RootStack.Screen name="SettingsRecurring" component={SettingsRecurringRouteScreen} />
            <RootStack.Screen
              name="SettingsRecurringSettings"
              component={SettingsRecurringSettingsRouteScreen}
            />
            <RootStack.Screen
              name="SettingsInstalments"
              component={SettingsInstalmentsRouteScreen}
            />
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
            <RootStack.Screen name="EditAlbumDetails" component={EditAlbumDetailsRouteScreen} />
            <RootStack.Screen name="AlbumPeople" component={AlbumPeopleRouteScreen} />
            <RootStack.Screen name="FriendGroups" component={FriendGroupsRouteScreen} />
            <RootStack.Screen name="FriendGroupEditor" component={FriendGroupEditorRouteScreen} />
            <RootStack.Screen name="AlbumCategories" component={AlbumCategoriesRouteScreen} />
            <RootStack.Screen
              name="AlbumCategoryEditor"
              component={AlbumCategoryEditorRouteScreen}
            />
            <RootStack.Screen name="InsightsDrilldown" component={InsightsDrilldownRouteScreen} />
            <RootStack.Screen name="RecurringEditor" component={RecurringEditorRouteScreen} />
            <RootStack.Screen name="TaxProfileSetup" component={TaxProfileSetupRouteScreen} />
            <RootStack.Screen name="TaxLine" component={TaxLineRouteScreen} />
            <RootStack.Screen name="TaxGroup" component={TaxGroupRouteScreen} />
            <RootStack.Screen name="TaxClaimPicker" component={TaxClaimPickerRouteScreen} />
            <RootStack.Screen name="TaxIncome" component={TaxIncomeRouteScreen} />
            <RootStack.Screen name="TaxChecklist" component={TaxChecklistRouteScreen} />
            <RootStack.Screen name="ProPaywall" component={ProPaywallRouteScreen} />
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
        onOpenRecurring={() => navigationRef.navigate('SettingsRecurring')}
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
        onOpenInstalments={() => navigationRef.navigate('SettingsInstalments')}
        onOpenSettleUp={() => navigationRef.navigate('SettleUp')}
        onOpenLocations={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('AccountSettings');
        }}
        onOpenTaxRelief={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('TaxRelief');
        }}
        onOpenReimbursements={() => {
          requestOpenTab('settings');
          requestOpenSettingsScreen('Reimbursements');
        }}
        onOpenFriendGroups={() => navigationRef.navigate('FriendGroups')}
      />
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
