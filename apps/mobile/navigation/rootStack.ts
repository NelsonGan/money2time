import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

import type { InsightsDrilldownPayload } from '~/features/insights/screens';
import type {
  AccountType,
  BudgetPeriod,
  CategoryType,
  TransactionSentiment,
  TransactionType,
} from '~/types';

export interface AddTransactionInitialValues {
  type?: TransactionType;
  amount?: string;
  date?: string;
  /** The clock time it happened, in minutes after midnight (a captured alert's). */
  time?: number | null;
  accountId?: string | null;
  fromAccountId?: string | null;
  toAccountId?: string | null;
  categoryId?: string | null;
  note?: string;
  tags?: string | null;
  sentiment?: TransactionSentiment;
  /** Entry currency (e.g. from a scanned receipt). */
  currency?: string;
  /** Stored receipt relative path to attach on save (e.g. `receipts/9f3c.jpg`). */
  receiptUri?: string | null;
}

export type RootStackParamList = {
  Main: undefined;
  AddTransaction:
    | {
        initialAccountId?: string;
        initialValues?: AddTransactionInitialValues;
        /** Return to the entry tab instead of switching to Calendar on save. */
        keepCurrentTab?: boolean;
      }
    | undefined;
  AddTransactionDetailed:
    | {
        initialAccountId?: string;
        initialValues?: AddTransactionInitialValues;
        /** Open the Split Bill sheet on mount (itemized when no amount is set). */
        openSplitBill?: boolean;
        /** Start with "pay in instalments" on (Settings › Instalments' add button). */
        startInstalmentPlan?: boolean;
        /**
         * The album the entry is added to, and starts split with (the album
         * page's own add button), whichever album is the active one.
         */
        albumId?: string;
        /**
         * Skip the post-save jump to the calendar tab. Set by callers whose own
         * screen already shows the result (Accounts or a goal's deposit / withdraw),
         * so backing out later lands where the user started instead of
         * on a calendar they never asked for.
         */
        keepCurrentTab?: boolean;
      }
    | undefined;
  EditTransaction: { transactionId: string; openSplitBill?: boolean };
  // Scan intent: 'split' routes the parsed result into Split by Item.
  SettleUp: undefined;
  SettleUpSettings: undefined;
  /** `albumId`: only that album's bills with the person. */
  SettleUpPerson: { personKey: string; albumId?: string; currency?: string };
  SettleUpTransaction: { transactionId: string };
  SplitBill: { toast?: string } | undefined;
  /** The saved friend groups (split presets). */
  FriendGroups: undefined;
  /** One friend group; no `presetId` starts a new one. */
  FriendGroupEditor: { presetId?: string } | undefined;
  // Itemized receipt split editor. Its launch payload (parsed items, seed
  // metadata, edit target) rides a module bridge (receiptSplitBridge) rather
  // than params, so the route stays serializable.
  ReceiptSplit: undefined;
  AccountDetail: { accountId: string };
  AccountEditor:
    | { accountId?: string; presetGroupName?: string; presetType?: AccountType }
    | undefined;
  // Savings-goal create/edit form and full-page goal view.
  GoalEditor: { accountId?: string } | undefined;
  GoalDetail: { accountId: string };
  /** An investment account: its holdings. Its cash movements stay on AccountDetail. */
  InvestmentAccount: { accountId: string };
  /** How investments have done: one portfolio's, or all of them. */
  InvestmentInsights: { accountId: string };
  /**
   * Pick what to add; InvestmentEditor then asks how much of it. With no
   * `accountId` it becomes an account of its own, in `accountGroup`.
   */
  AddInvestment: { accountId: string } | { accountGroup: string | null };
  /** Add what was picked or typed to an account or on its own, or edit a holding (`holdingId`). */
  InvestmentEditor:
    | { accountId: string; assetId?: string; name?: string }
    | { accountGroup: string | null; assetId?: string; name?: string }
    | { holdingId: string };
  InvestmentDetail: { holdingId: string };
  /** Record a buy, sale or price, or correct one (`entryId`). `free`: units got for nothing. */
  InvestmentEntry: {
    holdingId: string;
    type: 'buy' | 'sell' | 'price';
    entryId?: string;
    free?: boolean;
  };
  /** Record a dividend, interest or rent, or correct one (`entryId`). */
  InvestmentPayout: {
    holdingId: string;
    entryId?: string;
    due?: { date: string; amount: number };
  };
  /** Set how an investment earns interest by itself. */
  InvestmentInterest: { holdingId: string };
  /** Record the rate it earns from a day on, or correct one (`entryId`). */
  InvestmentRate: { holdingId: string; entryId?: string };
  /** Record a split, or correct one (`entryId`). */
  InvestmentContribution: { holdingId: string };
  InvestmentSplit: { holdingId: string; entryId?: string };
  /** Take some or all of a holding to another account. */
  InvestmentMove: { holdingId: string };
  /** One account's prices, or every investment's with no `accountId`. */
  UpdatePrices: { accountId: string } | undefined;
  /** Fill in a holding's prices on several earlier days at once. */
  PastPrices: { holdingId: string };
  // Full-page account logo picker. Its selected id + onSelect callback ride a
  // module bridge (accountLogoPickerBridge) rather than params, so the route
  // stays serializable.
  AccountLogoPicker: undefined;
  // Full-page card design picker for an account. Same bridge arrangement as
  // AccountLogoPicker (cardDesignPickerBridge).
  CardDesignPicker: undefined;
  // Full-page subscription logo picker for recurring rules. Same bridge
  // arrangement as AccountLogoPicker (subscriptionLogoPickerBridge).
  SubscriptionLogoPicker: undefined;
  PayCreditCard: { accountId: string };
  AccountGroupEditor: undefined;
  CategoryEditor: { categoryId?: string; parentId?: string; type?: CategoryType } | undefined;
  InsightsDrilldown: InsightsDrilldownPayload;
  /**
   * The transaction a recurring rule writes, in the transaction editor: a new
   * rule's first page, or a saved rule's, which hands it over through
   * recurringTemplateBridge.
   */
  RecurringEditor: undefined;
  /** When a rule repeats: a saved one, or a new one through newRecurringRuleBridge. */
  RecurringRule: { ruleId: string } | undefined;
  InstalmentPlan: { planId: string };
  SettingsAccounts: undefined;
  /** The settings of every page of the Money tab, a section each. */
  MoneySettings: undefined;
  CalendarDesign: undefined;
  SettingsHourlyValue: undefined;
  /** Root-level alias so the auto-start reminder's deep link can reach it. */
  SettingsLiveEarnings: undefined;
  /** Root-level alias so a pairing link from the system camera can reach it. */
  SettingsWebDashboard: { pair?: string } | undefined;
  /** An invite link to a shared ledger (`money2time://join/<code>`). */
  /** `kind`: what the invite page said the link joins, shown until the invite is read. */
  JoinLedger: { code: string; kind?: 'album' };
  SettingsTimeDisplay: undefined;
  SettingsQuickEntry: undefined;
  SettingsMultiCurrency: undefined;
  SettingsAutoBackup: undefined;
  /** No month: add one, picked on the page. */
  SettingsWageEditor: { monthKey?: string } | undefined;
  ShareAndEarn: undefined;
  /** `subscriptionsOnly`: without Lifetime, for a member the Lifetime sale sent here. */
  ProPaywall: { source?: string; flashMessage?: string; subscriptionsOnly?: boolean } | undefined;
  /** The Lifetime sale; opens `ProPaywall` in its place when it cannot be sold. */
  LifetimeSale: { source: string };
  /** `group`: New Group, a shared album (the Albums page's Groups tab). */
  CreateAlbum: { initialTransactionIds?: string[]; group?: boolean } | undefined;
  AlbumDetail: { albumId: string };
  /** Tax Relief: set up a profile, or edit one's answers. */
  TaxProfileSetup: { profileId?: string } | undefined;
  /** One line of a tax profile (a relief, income or expense line). */
  TaxLine: { profileId: string; lineKey: string };
  /** Reliefs sharing one limit (the medical reliefs). */
  TaxGroup: { profileId: string; groupKey: string };
  TaxIncome: { profileId: string };
  TaxChecklist: { profileId: string };
  EditAlbumTransactions: { albumId: string };
  AddAlbumTransactions: { albumId: string };
  EditAlbumDetails: { albumId: string };
  /** Who an album is split with, and its sharing. */
  AlbumPeople: { albumId: string };
  /** A shared album's categories, the same for everyone in it. */
  AlbumCategories: { albumId: string };
  /** One of a shared album's categories, or (no key) a new one. */
  AlbumCategoryEditor: { albumId: string; categoryKey?: string };
  ItemEditor: { itemId?: string } | undefined;
  // Full-page item icon picker. Its selected id + onSelect callback ride a
  // module bridge (itemIconPickerBridge) rather than params, so the route stays
  // serializable.
  ItemIconPicker: undefined;
  // Full-page icon picker shared by categories, savings goals and budget
  // templates. Same bridge arrangement as ItemIconPicker, via
  // categoryIconPickerBridge.
  CategoryIconPicker: undefined;
  BudgetTemplateEditor:
    | { templateId?: string; duplicateFromId?: string; period?: BudgetPeriod }
    | undefined;
  // Edit an existing month budget (budgetId) or create a one-off custom
  // budget for a week, month or year with no live budget (createFor, see
  // features/budget/lib/budgetPeriods.ts for the key shapes).
  BudgetPeriodEditor:
    | { budgetId: string }
    | { createFor: { period: BudgetPeriod; periodKey: string } };
  // Full-page per-category allocation editor. Its draft slice + commit callback
  // ride a module bridge (categoryAllocationBridge) rather than params, so the
  // route stays serializable.
  BudgetCategoryAllocation: undefined;
  // Budget templates manager (opened from the Money settings).
  SettingsBudgetTemplates: undefined;
  // Searchable how-to guides. Root routes rather than settings-stack ones so
  // `money2time://tutorial?id=` can reset straight onto them.
  Tutorials: undefined;
  TutorialDetail: { id: string };
  /** Tagged transactions on a map. */
  SpendingMap: undefined;
  /** The year in review, in season (features/wrapped). */
  YearWrapped: { year: number };
  // Android notification capture setup.
  PaymentAlertsSetup: { step?: 'apps' } | undefined;
  NotificationHistory: undefined;
  NotificationReviewEditor: {
    captureId: string;
    appUserId: string;
    generation: number;
    initialValues: AddTransactionInitialValues;
  };
};

export type RootMainNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;
export type RootStackRouteProps<RouteName extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, RouteName>;

export const RootStack = createNativeStackNavigator<RootStackParamList>();
