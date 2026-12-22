import { CommonActions, StackActions } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef } from 'react';

import { PaymentAlertSourceScreen } from '~/features/autoLog/screens/PaymentAlertSourceScreen';
import { PaymentAlertsSettingsScreen } from '~/features/autoLog/screens/PaymentAlertsSettingsScreen';
import { AccountScreen } from '~/features/cloudSync/screens/AccountScreen';
import { CloudSyncScreen } from '~/features/cloudSync/screens/CloudSyncScreen';
import { InvestmentSettingsScreen } from '~/features/investments/screens/InvestmentSettingsScreen';
import { ItemsScreen } from '~/features/items/screens';
import { LedgerEditorScreen } from '~/features/ledgers/screens/LedgerEditorScreen';
import { LedgersScreen } from '~/features/ledgers/screens/LedgersScreen';
import { NewsScreen } from '~/features/news/screens/NewsScreen';
import { ReimbursementSettingsScreen } from '~/features/reimbursements/screens/ReimbursementSettingsScreen';
import { ReimbursementsScreen } from '~/features/reimbursements/screens/ReimbursementsScreen';
import type { CategoryIconPickerSession } from '~/features/settings/lib/categoryIconPickerBridge';
import { LedgerSharingScreen } from '~/features/sharedLedgers/screens/LedgerSharingScreen';
import { TaxReliefScreen } from '~/features/taxRelief/screens/TaxReliefScreen';
import { LiveEarningsScreen } from '~/features/widgets/screens/LiveEarningsScreen';
import { WidgetsScreen } from '~/features/widgets/screens/WidgetsScreen';
import {
  type SettingsStackNavigationProp,
  SettingsStackNavigator,
  type SettingsStackParamList,
  type SettingsStackRouteProps,
} from '~/navigation/settingsStack';
import { SHARED_NATIVE_STACK_OPTIONS } from '~/navigation/stackOptions';
import { createNativeStackSwipeHapticListeners } from '~/navigation/swipeBackHaptics';
import { requestOpenAlbumsTab } from '~/services/albumsNavigation';
import { requestFocusInsight, requestOpenBudget } from '~/services/insightsNavigation';
import { requestOpenPaymentAlerts } from '~/services/paymentAlertsNavigation';
import { subscribeOpenSettingsScreenRequest } from '~/services/settingsNavigation';
import { requestOpenTab } from '~/services/tabNavigation';
import type { CategoryType, TransactionWithRelations } from '~/types';

import { AccountSettingsScreen } from './AccountSettingsScreen';
import { AccountsScreen } from './AccountsScreen';
import { AppIconScreen } from './AppIconScreen';
import { AppLockScreen } from './AppLockScreen';
import { AutoBackupScreen } from './AutoBackupScreen';
import { AutoLogSettingsScreen } from './AutoLogSettingsScreen';
import { AutoLogTutorialScreen } from './AutoLogTutorialScreen';
import { BillDueCardScreen, BillDueRemindersScreen } from './BillDueReminderScreens';
import { BottomBarScreen } from './BottomBarScreen';
import { CategoriesScreen } from './CategoriesScreen';
import { DataManagementScreen } from './DataManagementScreen';
import { DisplaySettingsScreen } from './DisplaySettingsScreen';
import { ExchangeRatesScreen } from './ExchangeRatesScreen';
import { HourlyValueScreen } from './HourlyValueScreen';
import { HourlyValueSettingsScreen } from './HourlyValueSettingsScreen';
import { McpScreen } from './McpScreen';
import { MonthCycleScreen } from './MonthCycleScreen';
import { NotificationDetailScreen } from './NotificationDetailScreen';
import { NotificationsScreen } from './NotificationsScreen';
import { ProManagementScreen } from './ProManagementScreen';
import { QuickEntrySettingsScreen } from './QuickEntrySettingsScreen';
import { ReceiptSettingsScreen } from './ReceiptSettingsScreen';
import { ReceiptsScreen } from './ReceiptsScreen';
import { RecurringScreen } from './RecurringScreen';
import { RecurringSettingsScreen } from './RecurringSettingsScreen';
import { SettingsScreen } from './SettingsScreen';
import { ShareAndEarnScreen } from './ShareAndEarnScreen';
import { StatementImportListScreen, StatementImportScreen } from './StatementImportScreen';
import { TagsScreen } from './TagsScreen';
import { VersionScreen } from './VersionScreen';
import { WebDashboardScreen } from './WebDashboardScreen';
import { WidgetPreviewsScreen } from './WidgetPreviewsScreen';

interface SettingsStackProps {
  resetToRootToken?: number;
  scrollToTopToken?: number;
  onOpenRecurringEditor: (ruleId?: string) => void;
  onOpenItemEditor: (itemId?: string) => void;
  onOpenAccountEditor: (params?: { accountId?: string; presetGroupName?: string }) => void;
  onOpenPayCreditCard: (accountId: string) => void;
  onOpenCreateGroup: () => void;
  onOpenCategoryEditor: (params?: {
    categoryId?: string;
    parentId?: string;
    type?: CategoryType;
  }) => void;
  onOpenCategoryIconPicker: (session: CategoryIconPickerSession) => void;
  onOpenWageEditor: (monthKey?: string) => void;
  /** `source` names the entry point, for the paywall funnel's attribution. */
  onOpenProPaywall: (source: string) => void;
  onOpenSettleUp: () => void;
  onOpenFriendGroups: () => void;
  onOpenInstalments: () => void;
  onOpenTutorials: () => void;
  onOpenMcpTutorial: (id: string) => void;
  /** The Spending map is a root screen (full-bleed map, above the tab bar). */
  onOpenSpendingMap: () => void;
  onOpenEditTransaction: (transaction: TransactionWithRelations) => void;
  onOpenAddTransaction: () => void;
  onScreenChange?: (screen: string) => void;
}

function getSettingsAnalyticsScreen(routeName: keyof SettingsStackParamList): string {
  switch (routeName) {
    case 'SettingsHome':
      return 'settings';
    default:
      return routeName;
  }
}

function SettingsHomeRoute({
  navigation,
  scrollToTopToken,
  onOpenProPaywall,
  onOpenSettleUp,
  onOpenInstalments,
  onOpenTutorials,
  onOpenSpendingMap,
}: SettingsStackRouteProps<'SettingsHome'> & {
  scrollToTopToken: number;
  onOpenProPaywall: (source: string) => void;
  onOpenSettleUp: () => void;
  onOpenInstalments: () => void;
  onOpenTutorials: () => void;
  onOpenSpendingMap: () => void;
}) {
  return (
    <SettingsScreen
      scrollToTopToken={scrollToTopToken}
      onOpenDisplay={() => navigation.navigate('DisplaySettings')}
      onOpenHourlyValue={() => navigation.navigate('HourlyValue')}
      onOpenAccountSettings={() => navigation.navigate('AccountSettings')}
      onOpenAccounts={() => navigation.navigate('Accounts')}
      onOpenInvestments={() => navigation.navigate('Investments')}
      onOpenItems={() => navigation.navigate('Items')}
      onOpenAlbums={() => requestOpenAlbumsTab('albums')}
      onOpenGroups={() => requestOpenAlbumsTab('groups')}
      onOpenSpendingMap={onOpenSpendingMap}
      onOpenExchangeRates={() => navigation.navigate('ExchangeRates')}
      onOpenCategories={() => navigation.navigate('Categories')}
      onOpenTags={() => navigation.navigate('Tags')}
      onOpenVersion={() => navigation.navigate('Version')}
      onOpenRecurring={() => navigation.navigate('Recurring')}
      onOpenInstalments={onOpenInstalments}
      onOpenNotifications={() => navigation.navigate('Notifications')}
      onOpenDataManagement={() => navigation.navigate('DataManagement')}
      onOpenMcp={() => navigation.navigate('Mcp')}
      onOpenWebDashboard={() => navigation.navigate('WebDashboard')}
      onOpenCloudSync={() => navigation.navigate('CloudSync')}
      onOpenAccount={() => navigation.navigate('Account')}
      onOpenNews={() => navigation.navigate('News')}
      onOpenStatementImport={() => navigation.navigate('StatementImport')}
      onOpenQuickEntry={() => navigation.navigate('QuickEntrySettings')}
      onOpenAutoLog={() => navigation.navigate('AutoLogSettings')}
      onOpenAppLock={() => navigation.navigate('AppLock')}
      onOpenReceipts={() => navigation.navigate('Receipts')}
      onOpenReimbursements={() => navigation.navigate('Reimbursements')}
      onOpenTaxRelief={() => navigation.navigate('TaxRelief')}
      onOpenBudget={requestOpenBudget}
      onOpenWidgets={() => navigation.navigate('Widgets')}
      onOpenWidgetPreviews={__DEV__ ? () => navigation.navigate('WidgetPreviews') : undefined}
      onOpenProPaywall={onOpenProPaywall}
      onOpenProManagement={() => navigation.navigate('ProManagement')}
      onOpenShareAndEarn={() => navigation.navigate('ShareAndEarn')}
      onOpenSettleUp={onOpenSettleUp}
      onOpenTutorials={onOpenTutorials}
      onCreateLedger={() => navigation.navigate('LedgerEditor')}
      onManageLedgers={() => navigation.navigate('Ledgers')}
    />
  );
}

export function SettingsStack({
  resetToRootToken = 0,
  scrollToTopToken = 0,
  onOpenRecurringEditor,
  onOpenItemEditor,
  onOpenAccountEditor,
  onOpenPayCreditCard,
  onOpenCreateGroup,
  onOpenCategoryEditor,
  onOpenCategoryIconPicker,
  onOpenWageEditor,
  onOpenProPaywall,
  onOpenSettleUp,
  onOpenFriendGroups,
  onOpenInstalments,
  onOpenTutorials,
  onOpenMcpTutorial,
  onOpenSpendingMap,
  onOpenEditTransaction,
  onOpenAddTransaction,
  onScreenChange,
}: SettingsStackProps) {
  const stackNavigationRef = useRef<SettingsStackNavigationProp | null>(null);
  const isResettingToRootRef = useRef(false);
  const suppressClosingHapticUntilRef = useRef(0);
  const suppressProgrammaticClosingHaptics = useCallback((durationMs = 600) => {
    suppressClosingHapticUntilRef.current = Date.now() + durationMs;
  }, []);
  const swipeBackScreenListeners = useMemo(
    () =>
      createNativeStackSwipeHapticListeners({
        shouldSuppress: () => Date.now() < suppressClosingHapticUntilRef.current,
      }),
    [],
  );
  const screenListeners = useCallback(
    (context: Parameters<typeof swipeBackScreenListeners>[0]) => ({
      ...swipeBackScreenListeners(context),
      focus: () => {
        const nextScreen = getSettingsAnalyticsScreen(
          context.route.name as keyof SettingsStackParamList,
        );

        if (isResettingToRootRef.current) {
          if (nextScreen !== 'settings') return;
          isResettingToRootRef.current = false;
        }

        onScreenChange?.(nextScreen);
      },
    }),
    [onScreenChange, swipeBackScreenListeners],
  );

  useEffect(() => {
    if (resetToRootToken <= 0) return;
    const nav = stackNavigationRef.current;
    if (!nav) return;
    suppressProgrammaticClosingHaptics();
    if (nav.canGoBack()) {
      isResettingToRootRef.current = true;
      nav.dispatch(StackActions.popToTop());
    }
  }, [resetToRootToken, suppressProgrammaticClosingHaptics]);

  // The root-level announcement modal lives outside this stack, so CTAs that
  // point at a settings screen arrive as an imperative request (paired with
  // requestOpenTab('settings') on the caller's side).
  useEffect(
    () =>
      subscribeOpenSettingsScreenRequest((route) => {
        // Dispatched rather than passed to navigate(), which takes a union of
        // per-route tuples and stops resolving a union *argument* once the stack
        // has this many param-less routes. The route name is already narrowed to
        // this stack by OpenableSettingsScreen, so nothing is lost.
        stackNavigationRef.current?.dispatch(CommonActions.navigate(route));
      }),
    [],
  );

  return (
    <SettingsStackNavigator.Navigator
      initialRouteName="SettingsHome"
      screenOptions={SHARED_NATIVE_STACK_OPTIONS}
      screenListeners={screenListeners}
    >
      <SettingsStackNavigator.Screen name="SettingsHome">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <SettingsHomeRoute
              {...props}
              scrollToTopToken={scrollToTopToken}
              onOpenProPaywall={onOpenProPaywall}
              onOpenSettleUp={onOpenSettleUp}
              onOpenInstalments={onOpenInstalments}
              onOpenTutorials={onOpenTutorials}
              onOpenSpendingMap={onOpenSpendingMap}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="DisplaySettings">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <DisplaySettingsScreen
              onBack={() => props.navigation.goBack()}
              onOpenAppIcon={() => props.navigation.navigate('AppIcon')}
              onOpenBottomBar={() => props.navigation.navigate('BottomBar')}
              onOpenMonthCycle={() => props.navigation.navigate('MonthCycle')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="AppIcon">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <AppIconScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="BottomBar">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <BottomBarScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="MonthCycle">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <MonthCycleScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="HourlyValue">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <HourlyValueScreen
              onClose={() => props.navigation.goBack()}
              onOpenWageEditor={onOpenWageEditor}
              onOpenSettings={() => props.navigation.navigate('HourlyValueSettings')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="HourlyValueSettings">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <HourlyValueSettingsScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="AccountSettings">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <AccountSettingsScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="ExchangeRates">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <ExchangeRatesScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Accounts">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <AccountsScreen
              onBack={() => props.navigation.goBack()}
              managementOnly
              useNativeBackGesture
              onOpenAccountEditor={onOpenAccountEditor}
              onOpenPayCreditCard={onOpenPayCreditCard}
              onOpenCreateGroup={onOpenCreateGroup}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Items">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <ItemsScreen onBack={() => props.navigation.goBack()} onOpenItem={onOpenItemEditor} />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Categories">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <CategoriesScreen
              onBack={() => props.navigation.goBack()}
              useNativeBackGesture
              onOpenCategoryEditor={onOpenCategoryEditor}
              onOpenIconPicker={onOpenCategoryIconPicker}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Recurring">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <RecurringScreen
              onBack={() => props.navigation.goBack()}
              onOpenEditor={onOpenRecurringEditor}
              onOpenSettings={() => props.navigation.navigate('RecurringSettings')}
              useNativeBackGesture
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Investments">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <InvestmentSettingsScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="RecurringSettings">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <RecurringSettingsScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Notifications">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <NotificationsScreen
              onBack={() => props.navigation.goBack()}
              onOpenDetail={(type) => props.navigation.navigate('NotificationDetail', { type })}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="NotificationDetail">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          const { type } = props.route.params;
          return type === 'billDue' ? (
            <BillDueRemindersScreen
              onBack={() => props.navigation.goBack()}
              onOpenCard={(accountId) => props.navigation.navigate('BillDueCard', { accountId })}
            />
          ) : (
            <NotificationDetailScreen type={type} onBack={() => props.navigation.goBack()} />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="BillDueCard">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <BillDueCardScreen
              accountId={props.route.params.accountId}
              onBack={() => props.navigation.goBack()}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="DataManagement">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <DataManagementScreen
              onBack={() => props.navigation.goBack()}
              onOpenAutoBackup={() => props.navigation.navigate('AutoBackupSettings')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="News">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <NewsScreen
              onBack={() => props.navigation.goBack()}
              onOpenShareEarn={() => props.navigation.navigate('ShareAndEarn')}
              onOpenQuickEntrySettings={() => props.navigation.navigate('QuickEntrySettings')}
              onOpenAutoLog={() => props.navigation.navigate('AutoLogSettings')}
              onOpenFirstDayOfMonth={() => props.navigation.navigate('MonthCycle')}
              onOpenExcelExport={() => props.navigation.navigate('DataManagement')}
              onOpenAutoBackup={() => props.navigation.navigate('AutoBackupSettings')}
              onOpenIconStyle={() => props.navigation.navigate('DisplaySettings')}
              onOpenReview={() => {
                requestOpenTab('insights');
                requestFocusInsight('review');
              }}
              onOpenAccounts={() => props.navigation.navigate('Accounts')}
              onOpenHourlyValueSettings={() => props.navigation.navigate('HourlyValueSettings')}
              onOpenAddTransaction={onOpenAddTransaction}
              onOpenRecurring={() => props.navigation.navigate('Recurring')}
              onOpenTutorials={onOpenTutorials}
              onOpenLiveEarnings={() => props.navigation.navigate('LiveEarnings')}
              onOpenAppIcon={() => props.navigation.navigate('AppIcon')}
              onOpenProPaywall={() => onOpenProPaywall('news_list')}
              onOpenBottomBar={() => props.navigation.navigate('BottomBar')}
              onOpenCloudSync={() => props.navigation.navigate('CloudSync')}
              onOpenLedgers={() => props.navigation.navigate('Ledgers')}
              onOpenInsights={() => requestOpenTab('insights')}
              onOpenInstalments={onOpenInstalments}
              onOpenSettleUp={onOpenSettleUp}
              onOpenLocations={() => props.navigation.navigate('AccountSettings')}
              onOpenTaxRelief={() => props.navigation.navigate('TaxRelief')}
              onOpenReimbursements={() => props.navigation.navigate('Reimbursements')}
              onOpenFriendGroups={onOpenFriendGroups}
              onOpenDisplaySettings={() => props.navigation.navigate('DisplaySettings')}
              onOpenMcp={() => props.navigation.navigate('Mcp')}
              onOpenReceipts={() => props.navigation.navigate('Receipts')}
              onOpenNotifications={() => props.navigation.navigate('Notifications')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="AutoBackupSettings">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <AutoBackupScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="CloudSync">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <CloudSyncScreen
              onBack={() => props.navigation.goBack()}
              onOpenProPaywall={onOpenProPaywall}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Account">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <AccountScreen
              onBack={() => props.navigation.goBack()}
              onOpenCloudSync={() => props.navigation.navigate('CloudSync')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Mcp">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <McpScreen
              onOpenTutorial={onOpenMcpTutorial}
              onBack={() => props.navigation.goBack()}
              onOpenCloudSync={() => props.navigation.navigate('CloudSync')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="WebDashboard">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <WebDashboardScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="StatementImport">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <StatementImportScreen
              onBack={() => props.navigation.goBack()}
              onOpenList={(params) => props.navigation.navigate('StatementImportList', params)}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="StatementImportList">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          const { section, transactions, indices, excludedIndices, currency, onToggle } =
            props.route.params;
          return (
            <StatementImportListScreen
              section={section}
              transactions={transactions}
              indices={indices}
              excludedIndices={excludedIndices}
              currency={currency}
              onToggle={onToggle}
              onBack={() => props.navigation.goBack()}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="ProManagement">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <ProManagementScreen
              onBack={() => props.navigation.goBack()}
              onOpenPaywall={() => onOpenProPaywall('pro_management')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="ShareAndEarn">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <ShareAndEarnScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="QuickEntrySettings">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <QuickEntrySettingsScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="AutoLogSettings">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <AutoLogSettingsScreen
              onBack={() => props.navigation.goBack()}
              onOpenTutorial={(topic) => props.navigation.navigate('AutoLogTutorial', { topic })}
              onOpenQuickEntry={() => props.navigation.navigate('QuickEntrySettings')}
              onOpenPaymentAlerts={() => props.navigation.navigate('PaymentAlerts')}
              onOpenNotificationHistory={() =>
                requestOpenPaymentAlerts({ screen: 'NotificationHistory' })
              }
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="PaymentAlerts">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <PaymentAlertsSettingsScreen
              onBack={() => props.navigation.goBack()}
              onOpenSource={(source) =>
                props.navigation.navigate('PaymentAlertSource', {
                  channel: source.channel,
                  sourceKey: source.sourceKey,
                })
              }
              onOpenSetup={(step) =>
                requestOpenPaymentAlerts({ screen: 'PaymentAlertsSetup', step })
              }
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="PaymentAlertSource">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <PaymentAlertSourceScreen
              channel={props.route.params.channel}
              sourceKey={props.route.params.sourceKey}
              onBack={() => props.navigation.goBack()}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="AutoLogTutorial">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <AutoLogTutorialScreen
              topic={props.route.params.topic}
              onBack={() => props.navigation.goBack()}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Ledgers">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <LedgersScreen
              onBack={() => props.navigation.goBack()}
              onEditLedger={(ledgerId) => props.navigation.navigate('LedgerEditor', { ledgerId })}
              onCreateLedger={() => props.navigation.navigate('LedgerEditor')}
              onOpenSharing={(ledgerId) => props.navigation.navigate('LedgerSharing', { ledgerId })}
              onOpenProPaywall={onOpenProPaywall}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="LedgerEditor">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <LedgerEditorScreen
              ledgerId={props.route.params?.ledgerId}
              onOpenIconPicker={onOpenCategoryIconPicker}
              onBack={() => props.navigation.goBack()}
              // The new ledger is open: land on Settings, whose card now names it.
              onCreated={() => props.navigation.dispatch(StackActions.popToTop())}
              // Shared as it was made: go on to inviting people.
              onShared={(ledgerId) => props.navigation.replace('LedgerSharing', { ledgerId })}
              onOpenSharing={(ledgerId) => props.navigation.navigate('LedgerSharing', { ledgerId })}
              onOpenCloudSync={() => props.navigation.navigate('CloudSync')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="LedgerSharing">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <LedgerSharingScreen
              ledgerId={props.route.params.ledgerId}
              onBack={() => props.navigation.goBack()}
              onOpenCloudSync={() => props.navigation.navigate('CloudSync')}
              onOpenProPaywall={onOpenProPaywall}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="AppLock">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <AppLockScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Receipts">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <ReceiptsScreen
              onBack={() => props.navigation.goBack()}
              onOpenEditTransaction={onOpenEditTransaction}
              onOpenSettings={() => props.navigation.navigate('ReceiptSettings')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Version">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <VersionScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Tags">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <TagsScreen
              onBack={() => props.navigation.goBack()}
              onOpenEditTransaction={onOpenEditTransaction}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="ReceiptSettings">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <ReceiptSettingsScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Reimbursements">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <ReimbursementsScreen
              onBack={() => props.navigation.goBack()}
              onOpenSettings={() => props.navigation.navigate('ReimbursementSettings')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="TaxRelief">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <TaxReliefScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="ReimbursementSettings">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return <ReimbursementSettingsScreen onBack={() => props.navigation.goBack()} />;
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="Widgets">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <WidgetsScreen
              onBack={() => props.navigation.goBack()}
              onOpenLiveEarnings={() => props.navigation.navigate('LiveEarnings')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      <SettingsStackNavigator.Screen name="LiveEarnings">
        {(props) => {
          stackNavigationRef.current = props.navigation;
          return (
            <LiveEarningsScreen
              onBack={() => props.navigation.goBack()}
              onOpenHourlyValue={() => props.navigation.navigate('HourlyValue')}
            />
          );
        }}
      </SettingsStackNavigator.Screen>
      {__DEV__ ? (
        <SettingsStackNavigator.Screen name="WidgetPreviews">
          {(props) => {
            stackNavigationRef.current = props.navigation;
            return <WidgetPreviewsScreen onBack={() => props.navigation.goBack()} />;
          }}
        </SettingsStackNavigator.Screen>
      ) : null}
    </SettingsStackNavigator.Navigator>
  );
}
