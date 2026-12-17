// Builds the catalog the iOS auto-log App Intent reads out of the App Group.
// No React Native imports — covered by __tests__/features/autoLogCatalog.test.ts.
//
// This is deliberately a separate App Group key from the widget snapshot: that
// snapshot's Swift `Decodable`s are hand-mirrored with no codegen keeping them
// in sync, so bolting accounts/categories onto it would ripple through ~1450
// lines of generated Swift for no gain.

import { categoryIconToEmoji } from '~/constants/categoryIcons';
import { autoLogAllowance } from '~/features/autoLog/lib/decide';
import type { Account, AddButtonAction, Category } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';

import { pickDefaultAccountId } from './entryDefaults';

export const AUTOLOG_CATALOG_SCHEMA_VERSION = 1;

export interface AutoLogCatalogAccount {
  id: string;
  name: string;
  currency: string;
  /**
   * Archived accounts stay in the catalog so an id already saved in a shortcut
   * still resolves to a name, but the picker leaves them out. Optional on the
   * Swift side, so an older catalog (without it) decodes as not archived.
   */
  archived: boolean;
}

export interface AutoLogCatalogCategory {
  id: string;
  name: string;
  /**
   * No longer displayed — the picker shows the bare name, since only some
   * categories have an emoji and the mix read as ragged. Still emitted because
   * the Swift `CatalogCategory` decodable declares it non-optional: a JS-only
   * over-the-air update that stopped writing it would fail to decode the catalog on
   * every already-shipped binary, taking the whole automation down with it.
   * Safe to drop once no build that requires it is in the wild.
   */
  emoji: string;
  /** False for a subcategory. Drives the picker filter on the Swift side. */
  isRoot: boolean;
}

export interface AutoLogCatalog {
  schemaVersion: number;
  generatedAt: string;
  reportingCurrency: string;
  isPro: boolean;
  /** Auto-logs left before the free cap bites; null when unlimited. */
  remaining: number | null;
  defaultAccountId: string | null;
  defaultExpenseCategoryId: string | null;
  /** Entry flow the Back Tap intent should deep-link into. */
  backTapAction: AddButtonAction;
  /**
   * Title for the notification the intent posts when it queues a tap. Localized
   * here because the intent fires while the app is backgrounded and has no
   * access to i18n — the body is just merchant + amount, which needs no
   * translation.
   */
  notificationTitle: string;
  /**
   * Title and body for the notification the intent posts when a tap arrives with
   * no usable amount (iOS sends an empty Amount for some Wallet transactions, and
   * a $0.00 authorization hold is not a spend). Localized here for the same
   * reason as {@link notificationTitle}: the intent fires backgrounded with no
   * access to i18n.
   */
  failureNotificationTitle: string;
  failureNotificationBody: string;
  /**
   * Title, and a body per action, for the notification an action posts when the
   * user taps Play in the Shortcuts editor to test an automation. That manual
   * run carries no trigger data, so without it Log Card Payment reported a
   * failed payment and Log Notification showed nothing. Localized here for the
   * same reason as {@link notificationTitle}.
   */
  testNotificationTitle: string;
  testCardPaymentBody: string;
  testNotificationAlertBody: string;
  /**
   * The error Log Card Payment throws when the free automatic logs are used up,
   * which Shortcuts shows to the user. Localized here for the same reason as
   * {@link notificationTitle}; the intent falls back to English without it.
   */
  limitReachedMessage: string;
  /** Whether the Category picker should offer subcategories as well as roots. */
  includeSubcategories: boolean;
  /**
   * When true, a tap with no category preset in the automation is left for the
   * app to categorize from its merchant name on drain, so the intent skips the
   * on-pay category prompt. When false, the intent prompts (Ask Each Time).
   */
  autoCategorizeByMerchant: boolean;
  accounts: AutoLogCatalogAccount[];
  /**
   * Every expense category — auto-log never posts income, but it does ship both
   * roots and children whatever `includeSubcategories` says. Narrowing here
   * would stop an id already saved in a shortcut from resolving; the picker
   * filters on the Swift side instead, via `AutoLogStore.pickerCategories`.
   */
  categories: AutoLogCatalogCategory[];
}

export interface BuildAutoLogCatalogInput {
  accounts: Account[];
  categories: Category[];
  isPro: boolean;
  /** The accounts are an active shared ledger's, where the account limit does not block. */
  inSharedLedger?: boolean;
  autoLogUsageCount: number;
  defaultAccountId: string | null;
  defaultExpenseCategoryId: string | null;
  backTapAction: AddButtonAction;
  /** Opt-in: list subcategories in the Category picker as well as roots. */
  includeSubcategories: boolean;
  /** `quickEntryPrefs.autoLogAutoCategorize` — skip the on-pay category prompt. */
  autoCategorizeByMerchant: boolean;
  notificationTitle: string;
  failureNotificationTitle: string;
  failureNotificationBody: string;
  testNotificationTitle: string;
  testCardPaymentBody: string;
  testNotificationAlertBody: string;
  limitReachedMessage: string;
  reportingCurrency: string;
  generatedAt: string;
}

/**
 * A Shortcuts picker renders a plain string, so a bundled PNG or an uploaded
 * image cannot cross this boundary. Mirrors `categoryEmojiForWidget` in
 * services/widgetSnapshot.shared.ts.
 */
function categoryEmoji(icon: string | undefined): string {
  return categoryIconToEmoji(icon);
}

const bySortOrder = <T extends { sortOrder?: number }>(a: T, b: T) =>
  (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER);

/**
 * Snapshot everything the App Intent needs to render its account/category
 * pickers and resolve defaults without touching the database.
 */
export function buildAutoLogCatalog(input: BuildAutoLogCatalogInput): AutoLogCatalog {
  const visibleAccounts = [...input.accounts].sort(bySortOrder);
  const defaultAccountId = pickDefaultAccountId(input.accounts, input.defaultAccountId);

  const expenseCategories = input.categories
    .filter((category) => category.type === 'expense')
    .sort(bySortOrder);

  const defaultExpenseCategoryId =
    input.defaultExpenseCategoryId &&
    expenseCategories.some((category) => category.id === input.defaultExpenseCategoryId)
      ? input.defaultExpenseCategoryId
      : null;

  return {
    schemaVersion: AUTOLOG_CATALOG_SCHEMA_VERSION,
    generatedAt: input.generatedAt,
    reportingCurrency: input.reportingCurrency,
    isPro: input.isPro,
    // The same allowance the drain enforces, so the intent never queues (and
    // tells the user it logged) a tap the app will refuse.
    remaining: autoLogAllowance({
      isPro: input.isPro,
      accounts: input.accounts,
      usedAutoLogs: input.autoLogUsageCount,
      inSharedLedger: input.inSharedLedger,
    }),
    defaultAccountId,
    defaultExpenseCategoryId,
    backTapAction: input.backTapAction,
    notificationTitle: input.notificationTitle,
    failureNotificationTitle: input.failureNotificationTitle,
    failureNotificationBody: input.failureNotificationBody,
    testNotificationTitle: input.testNotificationTitle,
    testCardPaymentBody: input.testCardPaymentBody,
    testNotificationAlertBody: input.testNotificationAlertBody,
    limitReachedMessage: input.limitReachedMessage,
    includeSubcategories: input.includeSubcategories,
    autoCategorizeByMerchant: input.autoCategorizeByMerchant,
    accounts: visibleAccounts.map((account) => ({
      id: account.id,
      name: account.name,
      currency: account.currency,
      archived: isAccountArchived(account),
    })),
    categories: expenseCategories.map((category) => ({
      id: category.id,
      name: category.name,
      emoji: categoryEmoji(category.icon),
      isRoot: !category.parentId,
    })),
  };
}
