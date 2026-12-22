import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

import type { PaymentAlertChannel } from '~/types';

export type NotificationDetailType = 'dailyCheckin' | 'billDue' | 'weeklyReview' | 'monthlyReview';

/**
 * Named after the Shortcuts action each iOS auto-log walkthrough sets up;
 * `shareScreenshot` and `paymentAlertsAndroid` are the Android ones (sharing a
 * screenshot, and turning on notification access). `paymentAlertsIos` sets up
 * the Log Notification action for bank and e-wallet app notifications.
 */
export type AutoLogTutorialTopic =
  | 'logPayment'
  | 'newTransaction'
  | 'logScreenshot'
  | 'shareScreenshot'
  | 'paymentAlertsAndroid'
  | 'paymentAlertsIos';

export type SettingsStackParamList = {
  SettingsHome: undefined;
  DisplaySettings: undefined;
  AppIcon: undefined;
  BottomBar: undefined;
  MonthCycle: undefined;
  HourlyValue: undefined;
  HourlyValueSettings: undefined;
  AccountSettings: undefined;
  Accounts: undefined;
  Investments: undefined;
  Items: undefined;
  ExchangeRates: undefined;
  Categories: undefined;
  Tags: undefined;
  Version: undefined;
  Recurring: undefined;
  RecurringSettings: undefined;
  Notifications: undefined;
  NotificationDetail: { type: NotificationDetailType };
  /** One credit card's bill reminders. */
  BillDueCard: { accountId: string };
  DataManagement: undefined;
  News: undefined;
  AutoBackupSettings: undefined;
  Mcp: undefined;
  WebDashboard: undefined;
  CloudSync: undefined;
  /** The account page from the Settings profile card: sign in, or manage the account. */
  Account: undefined;
  StatementImport: undefined;
  StatementImportList: {
    section: 'expense' | 'income';
    transactions: {
      date: string;
      description: string;
      amount: number;
      category?: string;
      account?: string;
      currency?: string;
    }[];
    indices: number[];
    excludedIndices: number[];
    /** Currency the previewed amounts are denominated in. */
    currency: string;
    onToggle: (index: number) => void;
  };
  ProManagement: undefined;
  ShareAndEarn: undefined;
  QuickEntrySettings: undefined;
  AutoLogSettings: undefined;
  AutoLogTutorial: { topic: AutoLogTutorialTopic };
  AppLock: undefined;
  Receipts: undefined;
  ReceiptSettings: undefined;
  Reimbursements: undefined;
  TaxRelief: undefined;
  ReimbursementSettings: undefined;
  Widgets: undefined;
  LiveEarnings: undefined;
  WidgetPreviews: undefined;
  PaymentAlerts: undefined;
  PaymentAlertSource: { channel: PaymentAlertChannel; sourceKey: string };
  Ledgers: undefined;
  /** No ledger id creates one. */
  LedgerEditor: { ledgerId?: string } | undefined;
  /** One ledger's sharing: share it, invite and remove people, or leave it. */
  LedgerSharing: { ledgerId: string };
};

export type SettingsStackNavigationProp = NativeStackNavigationProp<SettingsStackParamList>;
export type SettingsStackRouteProps<RouteName extends keyof SettingsStackParamList> =
  NativeStackScreenProps<SettingsStackParamList, RouteName>;

export const SettingsStackNavigator = createNativeStackNavigator<SettingsStackParamList>();
