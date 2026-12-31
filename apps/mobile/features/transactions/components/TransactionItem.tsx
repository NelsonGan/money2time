import { ArrowRight, CalendarRange, GripVertical, Undo2, UsersRound } from 'lucide-react-native';
import React, { memo, useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AccountLogo, CategoryEmoji, Text, TimeValueInline } from '~/components/ui';
import { motionDurations } from '~/constants/motion';
import { useApp } from '~/context/AppContext';
import { useResolvedTheme } from '~/context/ThemeContext';
import {
  type AlbumBillSide,
  billShareValue,
  billToMain,
  openLabel,
  useAlbumBillSide,
  useAlbumBillView,
} from '~/features/albums/lib/albumBillSides';
import { useGroupPaymentSide } from '~/features/albums/lib/groupPaymentSides';
import { isGroupPaymentRow } from '~/features/albums/lib/groupRecordings';
import { PersonAvatar } from '~/features/sharedLedgers/components/PersonAvatar';
import { shortName, useOpenLedgerPeople } from '~/features/sharedLedgers/lib/ledgerPeople';
import { PersonAvatar as InitialAvatar } from '~/features/transactions/components/PersonAvatar';
import {
  ReorderGrip,
  useReorderItemLayout,
  useReorderItemStyle,
} from '~/features/transactions/components/transactionReorder';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { isPaybackRow } from '~/features/transactions/lib/paybackGroups';
import { recurringTintColors } from '~/features/transactions/lib/recurringTint';
import { billPayer } from '~/features/transactions/lib/splitPayer';
import { usePressScaleValue } from '~/hooks/usePressScale';
import { useSelfPerson } from '~/hooks/useSelfPerson';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { Account, TransactionWithRelations, UserSettings } from '~/types';
import { cn } from '~/utils';
import { currencySymbolForCode } from '~/utils/currency';
import {
  amountToHoursByRate,
  formatAmount,
  formatCurrency,
  formatHours,
  formatRelativeDate,
  formatTransactionTime,
} from '~/utils/formatters';

type TransactionDisplaySettings = Pick<
  UserSettings,
  'currencySymbol' | 'displayMode' | 'workdayDisplayEnabled' | 'workingHoursPerDay'
>;

/** Who paid a shared album's bill, as a small avatar before "X paid …". */
function BillPayerAvatar({ payer, size }: { payer: AlbumBillSide['payer']; size: number }) {
  const me = useSelfPerson();
  return (
    <InitialAvatar
      name={payer.self ? me.name : payer.name}
      partyKey={payer.self ? null : debtPartyKey(payer.name)}
      size={size}
      imageUri={payer.self ? me.avatarUri : null}
    />
  );
}

const BILL_TONE_CLASS = {
  success: 'text-success',
  muted: 'text-muted-foreground',
  error: 'text-destructive',
} as const;

// Peak opacity of the post-create highlight tint before it fades back out.
const HIGHLIGHT_PEAK_OPACITY = 0.28;

// How long a row must be held before it opens selection mode.
export const LONG_PRESS_DELAY_MS = 300;

const styles = StyleSheet.create({
  // Over the card's right padding, full height so the whole strip is the grip.
  reorderHandle: { position: 'absolute', top: 0, right: 0, bottom: 0, justifyContent: 'center' },
  // Runs a few points past its slot (into the gap before the badge) so the
  // title always has more room than its measured width.
  titleOverlay: { position: 'absolute', top: 0, left: 0, right: -4 },
  // The same for the time after the title. It is the row's last item, so its
  // extra points run into the title column's right padding (\`pr-1\`, 4 points):
  // keep this no wider than that padding.
  timeOverlay: { position: 'absolute', top: 0, left: 0, right: -4 },
  // And for the converted amount, right-aligned: its extra points run left.
  secondaryValueOverlay: { position: 'absolute', top: 0, left: -4, right: 0 },
  // Same trick for the account badge's label, run into the badge's own
  // right padding rather than past its edge.
  accountLabelOverlay: { position: 'absolute', top: 0, left: 0, right: -3 },
  // Whose entry it is, on the icon's lower right corner (shared ledgers).
  personBadge: { position: 'absolute', right: -5, bottom: -5 },
  personBadgeCompact: { position: 'absolute', right: -4, bottom: -4 },
});

interface TransactionItemProps {
  transaction: TransactionWithRelations;
  onPress?: () => void;
  onPressTransaction?: (transaction: TransactionWithRelations) => void;
  onLongPress?: () => void;
  onLongPressTransaction?: (transaction: TransactionWithRelations) => void;
  /** When provided AND the row has unpaid splits, the red count badge becomes
   *  tappable and routes here instead of bubbling to onPress. */
  onPressSplitBadge?: (transaction: TransactionWithRelations) => void;
  disableAnimations?: boolean;
  showDateInSubtitle?: boolean;
  compact?: boolean;
  /** Hide the color-coded left accent strip (e.g. in the receipt-scan review). */
  hideAccent?: boolean;
  selected?: boolean;
  selectionMode?: boolean;
  /**
   * Drag grip inside the card while selecting transactions. It drags only in a
   * list that provides reordering (see `transactionReorder`).
   */
  reorderHandle?: boolean;
  /** Briefly flash the row (e.g. right after it was created) to draw the eye. */
  highlighted?: boolean;
  /** A friend's payback (a split's transfer): tinted so it reads as money back. */
  payback?: boolean;
  /**
   * Made by a recurring rule while Recurring settings tints those
   * (`isRecurringRunTransaction`, worked out by the list): a lavender card.
   */
  recurring?: boolean;
  settings: TransactionDisplaySettings;
  getTrueHourlyRateForDate: (dateIso: string) => number;
}

interface TransactionItemViewProps {
  transaction: TransactionWithRelations;
  onPress?: () => void;
  onLongPress?: () => void;
  onPressIn?: () => void;
  onPressOut?: () => void;
  onPressSplitBadge?: () => void;
  showDateInSubtitle: boolean;
  compact: boolean;
  hideAccent: boolean;
  selected: boolean;
  selectionMode: boolean;
  reorderHandle: boolean;
  highlighted: boolean;
  payback: boolean;
  recurring: boolean;
  settings: TransactionDisplaySettings;
  getTrueHourlyRateForDate: (dateIso: string) => number;
}

interface TransactionDescription {
  isIncome: boolean;
  isTransfer: boolean;
  isBalanceAdjustment: boolean;
  /** Category, with its parent first for a subcategory ("Food • Lunch"). */
  categoryInline: string | null;
  categoryPrimaryLabel: string | null;
  title: string | null;
}

/** What kind of row this is and what it is called: shared by the row and its body. */
function describeTransaction(transaction: TransactionWithRelations): TransactionDescription {
  const isLegacyAdjustmentTransfer =
    transaction.type === 'transfer' &&
    !!transaction.accountId &&
    !transaction.fromAccountId &&
    !transaction.toAccountId;
  const isIncome = transaction.type === 'income';
  const isTransfer = transaction.type === 'transfer' && !isLegacyAdjustmentTransfer;
  const isBalanceAdjustment =
    transaction.type === 'balance_adjustment' || isLegacyAdjustmentTransfer;

  let categoryInline: string | null = null;
  let categoryPrimaryLabel: string | null = null;
  if (!isTransfer && !isBalanceAdjustment) {
    const categoryChild: string = String(
      transaction.categoryName ?? I18n.t('common.uncategorized'),
    );
    const categoryParent: string | null = transaction.categoryParentName
      ? String(transaction.categoryParentName)
      : null;
    const hasSubcategory = Boolean(categoryParent && transaction.categoryName);
    const categoryPrimary: string = hasSubcategory
      ? (categoryParent ?? categoryChild)
      : categoryChild;
    categoryPrimaryLabel = categoryPrimary;
    const categorySecondary: string | null = hasSubcategory ? categoryChild : null;
    categoryInline = categorySecondary
      ? `${categoryPrimary} • ${categorySecondary}`
      : categoryPrimary;
  }
  // A payback row (a friend's payback into the bill's own account, shown from
  // its split) reads "Paid back" where a transfer reads "Moved".
  const title = isTransfer
    ? transaction.note ||
      I18n.t(
        isPaybackRow(transaction)
          ? 'transactions.settleUp.section_paid'
          : 'transactions.filters.moved',
      )
    : isBalanceAdjustment
      ? transaction.note || I18n.t('transactions.filters.adjustment')
      : transaction.note || (categoryInline ?? I18n.t('common.uncategorized'));

  return { isIncome, isTransfer, isBalanceAdjustment, categoryInline, categoryPrimaryLabel, title };
}

interface TransactionItemBodyProps {
  transaction: TransactionWithRelations;
  compact: boolean;
  showDateInSubtitle: boolean;
  settings: TransactionDisplaySettings;
  getTrueHourlyRateForDate: (dateIso: string) => number;
}

/**
 * "4/12" on a payment of an instalment plan, and "12/12" on the payment that
 * paid off the rest. Shown only while the plan exists.
 */
function instalmentPillLabel(transaction: TransactionWithRelations): string | null {
  if (!transaction.instalmentRuleId || transaction.instalmentNumber == null) return null;
  if (!transaction.instalmentCount) return null;
  const number =
    transaction.instalmentNumber === 0 ? transaction.instalmentCount : transaction.instalmentNumber;
  return `${number}/${transaction.instalmentCount}`;
}

function InstalmentPill({ label, compact }: { label: string; compact: boolean }) {
  const themeColors = useThemeColors();
  return (
    <View
      className="shrink-0 flex-row items-center gap-1 rounded-full border border-primary/15 bg-primary/10 px-1.5 py-px dark:border-primary/20 dark:bg-primary/15"
      accessible
      accessibilityLabel={I18n.t('instalments.pill_a11y', { label })}
    >
      <CalendarRange size={compact ? 10 : 11} color={themeColors.primary} />
      <Text
        variant="caption"
        tone="primary"
        className={compact ? 'text-[10px] leading-[12px]' : 'text-[11px] leading-[14px]'}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

/** An account pill on a row's third line (also the folded paybacks row's). */
export function TransactionAccountBadge({
  account,
  label,
  compact,
  className,
  person = null,
  attention = false,
}: {
  account?: Account;
  label: string;
  compact: boolean;
  className?: string;
  /** Waiting for the user to pick an account: a dashed outline asks for one. */
  attention?: boolean;
  /**
   * The pill names a person (the friend who paid the bill), not an account:
   * their avatar, as Balances and the album draw them, in place of the logo.
   */
  person?: { name: string | null } | null;
}) {
  const labelSizeClass = compact ? 'text-[10px] leading-[12px]' : 'text-[11px] leading-[14px]';
  return (
    <View
      className={cn(
        'max-w-full self-start flex-row items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-1 py-px dark:border-primary/20 dark:bg-primary/15',
        attention && 'border-dashed border-primary/60 bg-transparent dark:bg-transparent',
        className,
      )}
    >
      {person ? (
        // The label says who: the initial is not read out as well.
        <View
          className="rounded-full border border-primary/40"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <InitialAvatar
            name={person.name}
            partyKey={debtPartyKey(person.name)}
            size={compact ? 11 : 13}
          />
        </View>
      ) : account ? (
        <AccountLogo
          logoId={account.logoId}
          type={account.type}
          goalEmoji={account.goalEmoji}
          size={compact ? 12 : 14}
        />
      ) : (
        // No account yet: an empty dashed box where the logo goes, waiting
        // for one (a shared album's bill someone else said the user paid).
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="rounded-[3px] border border-dashed border-primary/70"
          style={{ width: compact ? 12 : 14, height: compact ? 12 : 14 }}
        />
      )}
      {/* Sized from a hidden copy, drawn over it a little wider: inside the
          long-range month pagers a box that hugs its text can come out a
          sliver narrower than the text, which ellipsized names that fit
          ("Cash Wallet" drew as "Cash Wall…" on a 3x iPhone). The label is
          on the slot so the row's spoken summary reads it once. */}
      <View className="min-w-0 shrink" collapsable={false} accessibilityLabel={label}>
        <Text
          variant="caption"
          className={cn('opacity-0', labelSizeClass)}
          numberOfLines={1}
          importantForAccessibility="no"
        >
          {label}
        </Text>
        <Text
          variant="caption"
          tone="primary"
          className={labelSizeClass}
          style={styles.accountLabelOverlay}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {label}
        </Text>
      </View>
    </View>
  );
}

/**
 * Icon, title and amounts: everything in the row that selection mode leaves
 * alone. Entering selection re-renders every visible row (the tick and the
 * reorder grip appear), and this is by far the costly part of one, so it is
 * memoized apart from the selection chrome around it.
 */
const TransactionItemBody = memo(
  function TransactionItemBodyImpl({
    transaction,
    compact,
    showDateInSubtitle,
    settings,
    getTrueHourlyRateForDate,
  }: TransactionItemBodyProps) {
    const themeColors = useThemeColors();
    const { getAccountById, settings: appSettings } = useApp();
    const {
      isIncome,
      isTransfer,
      isBalanceAdjustment,
      categoryInline,
      categoryPrimaryLabel,
      title,
    } = describeTransaction(transaction);
    const isTimeMode = settings.displayMode === 'time';
    // The longer note, when the user asked to see it (Display settings).
    const longerNote = appSettings.showTransactionDetails ? transaction.details?.trim() : null;

    // The clock time it happened, when it has one and the user asked to see
    // it (Display settings): quiet, right after the title.
    const timeLabel = appSettings.showTransactionTime
      ? formatTransactionTime(transaction.date)
      : null;
    const dateLabel = showDateInSubtitle ? formatRelativeDate(transaction.date) : null;
    // A payback row stays in one account, so it names that one account, and
    // says it was paid back rather than moved.
    const paybackRow = isTransfer && isPaybackRow(transaction);
    // A payment between two members of a shared album (Record a payment): its
    // pills name the two people, its title says what it is.
    const groupPayment = isTransfer && isGroupPaymentRow(transaction);
    // Such a payment that reached or left the user: the account it went
    // through (or a "Choose account" waiting for one), green when it came in,
    // red when it went out, and what it came to in an account of another
    // currency beneath. Between two others it stays grey, on no account.
    const paymentSideOf = useGroupPaymentSide(transaction.id);
    // The word a group payment's row names the user by ("You").
    const youLabel = String(I18n.t('albums.activity.you'));
    const paymentSide = groupPayment ? paymentSideOf : null;
    const transferSubtitleLabel = I18n.t(
      paybackRow ? 'transactions.settleUp.section_paid' : 'transactions.filters.moved',
    );
    // The account badge can be switched off in Display settings. A transfer
    // keeps its from → to pair either way: which accounts it moved between is
    // what the row is about, not a detail of it.
    // A bill a friend paid sits on no account until the user pays them back:
    // it says who paid instead of "No account".
    const friendPayer =
      transaction.splitsSummary?.youOwe && !transaction.accountId
        ? billPayer(transaction.splits)
        : null;
    // A shared album's bill in that album's Transactions tab: under the title
    // who paid the whole bill, and on the right what is still owed on it. Its
    // pill then only names an account the money moved from, never the friend
    // who paid; a bill the user is not on has no account.
    const billSide = useAlbumBillSide(transaction.id);
    const billView = useAlbumBillView();
    const accountSubtitleLabel =
      !isTransfer &&
      appSettings.showTransactionAccount &&
      !(billSide && (friendPayer || billSide.kind === 'none'))
        ? (transaction.accountName ??
          (friendPayer
            ? I18n.t('transactions.settleUp.person_paid', {
                name: friendPayer.personName?.trim() || I18n.t('transactions.settleUp.someone'),
              })
            : // A bill of a shared album the user paid: only they know from where.
              transaction.albumGroupId
              ? I18n.t('albums.bill.payment_choose_account')
              : I18n.t('common.no_account')))
        : null;
    // A bill from a shared album: someone else can add, change or remove it,
    // so the row says where it came from.
    const fromSharedAlbum = !!transaction.albumGroupId;
    const titleMarks = transaction.reimbursable || fromSharedAlbum || Boolean(timeLabel);
    const account = transaction.accountId ? getAccountById(transaction.accountId) : undefined;
    const fromAccount = transaction.fromAccountId
      ? getAccountById(transaction.fromAccountId)
      : undefined;
    const toAccount = transaction.toAccountId ? getAccountById(transaction.toAccountId) : undefined;
    const fromAccountLabel = isTransfer
      ? String(transaction.fromAccountName ?? I18n.t('common.unknown'))
      : '';
    const toAccountLabel = isTransfer
      ? String(transaction.toAccountName ?? I18n.t('common.unknown'))
      : '';
    const accountBadgeMarginClassName = compact ? 'mt-[2px]' : 'mt-[3px]';
    // The account a group payment went through: one, the first of several,
    // or none yet (someone else said the user paid: they choose where from).
    const paymentAccount = paymentSide?.accountIds[0]
      ? getAccountById(paymentSide.accountIds[0])
      : undefined;
    // Several accounts: how many. One, with a part still on none: that one,
    // in the dashed outline that asks for an account (`paymentUnplaced`).
    const paymentAccountLabel = !paymentSide
      ? ''
      : paymentSide.accountIds.length > 1
        ? I18n.t('albums.bill.payment_accounts', { count: paymentSide.accountIds.length })
        : paymentAccount
          ? I18n.t(
              paymentSide.direction === 'in'
                ? 'albums.bill.payment_into'
                : 'albums.bill.payment_from',
              { account: paymentAccount.name },
            )
          : I18n.t('albums.bill.payment_choose_account');
    const paymentUnplaced = !!paymentSide && (paymentSide.unplaced || !paymentAccount);
    const instalmentLabel = instalmentPillLabel(transaction);

    const joinSubtitleParts = (...parts: (string | null | undefined)[]) =>
      parts.filter((part): part is string => Boolean(part && part.trim().length > 0)).join(' · ');

    // In a shared ledger every row says whose it is: a photo on the icon and
    // the first name on this line (which Display can hide).
    const ledgerPeople = useOpenLedgerPeople();
    const person = ledgerPeople ? ledgerPeople.personFor(transaction.memberId) : null;

    const subtitleBase = isTransfer
      ? transaction.note && !groupPayment
        ? showDateInSubtitle
          ? joinSubtitleParts(dateLabel, transferSubtitleLabel)
          : transferSubtitleLabel
        : dateLabel
      : isBalanceAdjustment
        ? showDateInSubtitle
          ? joinSubtitleParts(dateLabel, I18n.t('transactions.filters.adjustment'))
          : I18n.t('transactions.filters.adjustment')
        : showDateInSubtitle
          ? transaction.note
            ? joinSubtitleParts(dateLabel, categoryPrimaryLabel ?? categoryInline)
            : dateLabel
          : transaction.note
            ? categoryInline
            : null;
    // Where it happened is not on the row: the entry and the map say it.
    const subtitlePrimary = person
      ? joinSubtitleParts(
          subtitleBase,
          appSettings.showTransactionPerson ? shortName(person.name) : null,
        )
      : billSide
        ? // The icon already says the category; the payer follows (`BillPayerAvatar`).
          showDateInSubtitle
          ? dateLabel
          : null
        : subtitleBase;
    const rate =
      !isTransfer && !isBalanceAdjustment ? getTrueHourlyRateForDate(transaction.date) : 0;
    const hasCategoryRef = Boolean(transaction.categoryIcon || transaction.categoryName);
    // A shared album's bill: what is still owed on it, green when it is owed
    // to the user, red when they owe it, grey once it is paid back. Its share
    // (the "Your share" view, or a bill only the user is on) reads as spending.
    const billTone = billSide
      ? billSide.open === null || billSide.open === 0
        ? 'muted'
        : billSide.open > 0
          ? 'success'
          : 'error'
      : null;
    const amountToneClass = paymentSide
      ? paymentSide.direction === 'in'
        ? 'text-success'
        : 'text-destructive'
      : isTransfer
        ? 'text-muted-foreground'
        : isBalanceAdjustment
          ? transaction.amount > 0
            ? 'text-success'
            : transaction.amount < 0
              ? 'text-destructive'
              : 'text-muted-foreground'
          : isIncome
            ? 'text-success'
            : 'text-destructive';
    // Time-mode conversions use the frozen reporting-currency snapshot (so a
    // foreign transaction converts correctly via the reporting hourly rate);
    // money mode shows the native amount with its own currency symbol.
    // A shared album's bill shows the user's share of it (`billSide`) in the
    // bill's own currency, as its "paid" line and the album's Balances do,
    // with what it comes to in the main currency beneath (by the entry's
    // frozen rate, the album's own when it has one), as the day subtotals
    // add it. An entry saved with no rate for its currency has nothing beneath.
    const { rate: toMain, currency: mainCurrency } = billToMain(transaction);
    // Breakdown already supplied the selected member's share (or Everyone's total).
    const billShare =
      billSide && billView === 'breakdown' ? transaction.amount : (billSide?.share ?? null);
    const billInMain = (amount: number) =>
      billSide && mainCurrency !== transaction.currency
        ? formatCurrency(amount * toMain, currencySymbolForCode(mainCurrency))
        : null;
    const shownAmount = billShare !== null ? billShare : transaction.amount;
    const reportingAmount = billShareValue(transaction, billShare, toMain);
    const nativeSymbol = currencySymbolForCode(transaction.currency);
    // A transaction is "foreign" when it was recorded in a subcurrency — its
    // frozen snapshot currency differs from the amount's own currency.
    const isForeign =
      !isTransfer &&
      !isBalanceAdjustment &&
      !billSide &&
      transaction.reportingCurrency != null &&
      transaction.reportingCurrency !== transaction.currency;
    const primaryValue = formatAmount(isTimeMode ? reportingAmount : shownAmount, settings, {
      showSign: isBalanceAdjustment || paymentSide?.direction === 'in',
      neutralSign: isTransfer && !paymentSide,
      trueHourlyRate: isTransfer || isBalanceAdjustment ? 0 : rate,
      // Time mode falls back to money for its reporting figure: a shared
      // bill's is in the main currency.
      currencyCode: isTimeMode && billSide ? mainCurrency : transaction.currency,
    });
    // A shared bill's right side says what is still owed on it, in the same
    // currency as the share: money, whatever the display mode. A bill the
    // user has no part in says so; one only they are on shows their share.
    const billOwed =
      billSide && billView === 'owed' && billSide.open !== null
        ? {
            label: openLabel(billSide),
            amount:
              billSide.open === 0
                ? null
                : formatCurrency(
                    Math.abs(billSide.open),
                    currencySymbolForCode(transaction.currency),
                  ),
            inMain: billSide.open === 0 ? null : billInMain(Math.abs(billSide.open)),
          }
        : null;
    const notInvolvedLine =
      billSide && !billOwed && billShare === null ? I18n.t('albums.bill.not_involved_tag') : null;
    const billShowsShare = Boolean(billSide && !billOwed && !notInvolvedLine);
    // Money mode: show the main-currency equivalent (snapshot rate) beneath a
    // foreign amount; otherwise fall back to the time equivalent. A shared
    // bill in another currency shows what its figure comes to in the main one.
    const paymentConverted = paymentSide?.converted
      ? formatCurrency(
          paymentSide.converted.amount,
          currencySymbolForCode(paymentSide.converted.currency),
        )
      : null;
    const secondaryValue = paymentConverted
      ? paymentConverted
      : isTransfer || isBalanceAdjustment
        ? null
        : billSide
          ? billOwed
            ? billOwed.inMain
            : billShowsShare && !isTimeMode && mainCurrency !== transaction.currency
              ? formatCurrency(reportingAmount, currencySymbolForCode(mainCurrency))
              : null
          : isTimeMode
            ? rate > 0
              ? formatCurrency(shownAmount, nativeSymbol)
              : null
            : isForeign
              ? formatCurrency(
                  reportingAmount,
                  currencySymbolForCode(transaction.reportingCurrency!),
                )
              : rate > 0
                ? formatHours(amountToHoursByRate(reportingAmount, rate), settings)
                : null;
    const showsPrimaryTime = isTimeMode && rate > 0 && !isTransfer && !isBalanceAdjustment;
    const showsSecondaryTime =
      !isTimeMode && !isForeign && !billSide && !paymentConverted && secondaryValue !== null;
    // What is owed on a shared bill can be a long amount: its column may widen.
    const valueColumnClassName = isTransfer
      ? undefined
      : billSide
        ? compact
          ? 'min-w-[96px] max-w-[136px]'
          : 'min-w-[116px] max-w-[152px]'
        : compact
          ? 'w-[96px]'
          : 'w-[116px]';
    const titleSizeClass = compact ? 'text-[13px] leading-[16px]' : 'text-[15px] leading-[20px]';
    // The small grey captions in the title row (people count, time).
    const captionSizeClass = compact ? 'text-[11px] leading-[14px]' : 'text-[12px] leading-[16px]';
    const amountToneColor = isTransfer
      ? themeColors.textMuted
      : isBalanceAdjustment
        ? transaction.amount > 0
          ? themeColors.success
          : transaction.amount < 0
            ? themeColors.error
            : themeColors.textMuted
        : isIncome
          ? themeColors.success
          : themeColors.error;

    return (
      <>
        <View
          className={cn(
            'relative shrink-0 self-center items-center justify-center',
            compact ? 'w-8 h-8' : 'w-10 h-10 rounded-2xl',
            !compact && !isTransfer && !isBalanceAdjustment ? 'bg-secondary/40' : null,
            isTransfer ? 'rounded-full bg-secondary/50' : null,
            isBalanceAdjustment ? 'rounded-full bg-primary/10' : null,
          )}
        >
          {isTransfer ? (
            <Text className={compact ? 'text-[15px]' : 'text-[18px]'}>↔️</Text>
          ) : isBalanceAdjustment ? (
            <Text className={compact ? 'text-[15px]' : 'text-[18px]'}>⚖️</Text>
          ) : hasCategoryRef ? (
            <CategoryEmoji
              icon={transaction.categoryIcon}
              size={compact ? 24 : 28}
              className={compact ? 'text-[15px]' : 'text-[18px]'}
            />
          ) : (
            <Text className={compact ? 'text-[15px]' : 'text-[18px]'}>
              {isIncome ? '⬆️' : '⬇️'}
            </Text>
          )}
          {person ? (
            <View
              pointerEvents="none"
              // The name is already read from the category line.
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={compact ? styles.personBadgeCompact : styles.personBadge}
            >
              <PersonAvatar person={person} size={compact ? 13 : 16} ring />
            </View>
          ) : null}
        </View>

        <View className="flex-1 min-w-0 pr-1">
          {/* The title's box is never sized from its own text. These rows sit
              inside the long-range month pagers, ~1M points from the origin,
              where Yoga's float32 edges can leave a box that hugs its text a
              sliver narrower than the text, and it gets ellipsized ("Mcd" drew
              as "M…" on a 3x iPhone). A plain title fills the row; one followed
              by the reimbursable badge sizes its slot from a hidden copy and
              draws the visible title over it with room to spare. */}
          <View className="flex-row items-center gap-1.5">
            {titleMarks ? (
              <>
                {/* The row's spoken summary is built from its children's
                    labels, and would read both copies; labelling the slot
                    (kept as a real view) reads the title once. */}
                <View
                  className="min-w-0 shrink"
                  collapsable={false}
                  accessibilityLabel={
                    fromSharedAlbum
                      ? `${title ?? ''}, ${I18n.t('albums.bill.shared_album')}`
                      : (title ?? undefined)
                  }
                >
                  <Text
                    variant="bodyStrong"
                    className={cn('opacity-0', titleSizeClass)}
                    numberOfLines={1}
                    importantForAccessibility="no"
                  >
                    {title}
                  </Text>
                  <Text
                    variant="bodyStrong"
                    className={cn('text-foreground', titleSizeClass)}
                    style={styles.titleOverlay}
                    numberOfLines={1}
                  >
                    {title}
                  </Text>
                </View>
                {fromSharedAlbum ? (
                  <View className="flex-row items-center gap-0.5">
                    <UsersRound size={compact ? 11 : 12} color={themeColors.textMuted} />
                    {/* In the group's own list: how many the bill is split between. */}
                    {billSide && billSide.people > 1 ? (
                      <Text
                        variant="caption"
                        tone="muted"
                        className={captionSizeClass}
                        accessibilityLabel={I18n.t('albums.bill.people_count', {
                          count: billSide.people,
                        })}
                      >
                        {billSide.people}
                      </Text>
                    ) : null}
                  </View>
                ) : null}
                {/* A reimbursable expense can be missing from the spending
                    totals above it, so the row says why rather than looking
                    miscounted. */}
                {transaction.reimbursable ? (
                  <Undo2
                    size={compact ? 11 : 12}
                    color={transaction.reimbursedAt ? themeColors.success : themeColors.primary}
                  />
                ) : null}
                {/* Never shrinks: a long title gives way to it instead. Sized
                    from a hidden copy with the visible time drawn over it,
                    like the title: a box that hugs its own text can come out
                    a sliver too narrow here and cut "4:10 AM" to "4:10 …". */}
                {timeLabel ? (
                  <View className="shrink-0" collapsable={false} accessibilityLabel={timeLabel}>
                    <Text
                      variant="caption"
                      className={cn('opacity-0', captionSizeClass)}
                      numberOfLines={1}
                      importantForAccessibility="no"
                    >
                      {timeLabel}
                    </Text>
                    <Text
                      variant="caption"
                      tone="muted"
                      className={captionSizeClass}
                      style={styles.timeOverlay}
                      numberOfLines={1}
                    >
                      {timeLabel}
                    </Text>
                  </View>
                ) : null}
              </>
            ) : (
              <Text
                variant="bodyStrong"
                className={cn('min-w-0 flex-1 text-foreground', titleSizeClass)}
                numberOfLines={1}
              >
                {title}
              </Text>
            )}
          </View>
          {billSide ? (
            <View
              accessible
              accessibilityLabel={joinSubtitleParts(subtitlePrimary, billSide.paid)}
              className={cn('min-w-0 flex-row items-center gap-1', compact ? '' : 'mt-0.5')}
            >
              {subtitlePrimary ? (
                <Text variant="caption" tone="muted" numberOfLines={1}>
                  {`${subtitlePrimary} ·`}
                </Text>
              ) : null}
              <BillPayerAvatar payer={billSide.payer} size={compact ? 14 : 16} />
              <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
                {billSide.paid}
              </Text>
            </View>
          ) : subtitlePrimary || transaction.tags ? (
            <Text
              variant="caption"
              tone="muted"
              className={compact ? '' : 'mt-0.5'}
              numberOfLines={1}
            >
              {subtitlePrimary}
              {transaction.tags ? (
                <Text variant="caption" className="text-primary">
                  {subtitlePrimary ? ' · ' : ''}
                  {transaction.tags}
                </Text>
              ) : null}
            </Text>
          ) : null}
          {longerNote ? (
            <Text
              variant="caption"
              tone="muted"
              className={cn(captionSizeClass, 'mt-0.5')}
              numberOfLines={2}
            >
              {longerNote}
            </Text>
          ) : null}
          {paybackRow ? (
            <TransactionAccountBadge
              account={fromAccount}
              label={transaction.fromAccountId ? fromAccountLabel : I18n.t('common.no_account')}
              compact={compact}
              className={accountBadgeMarginClassName}
            />
          ) : groupPayment ? (
            <>
              {/* Who paid whom, as a bill's "You paid" line reads (avatars and
                  plain names): only the account the money went through is a
                  pill, so the two never look alike. */}
              <View
                accessible
                accessibilityLabel={`${fromAccountLabel} → ${toAccountLabel}`}
                className={cn('min-w-0 flex-row items-center gap-1', compact ? '' : 'mt-0.5')}
              >
                <BillPayerAvatar
                  payer={{ name: fromAccountLabel, self: fromAccountLabel === youLabel }}
                  size={compact ? 14 : 16}
                />
                <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
                  {fromAccountLabel}
                </Text>
                <View className="shrink-0">
                  <ArrowRight size={compact ? 10 : 12} color={themeColors.textMuted} />
                </View>
                <BillPayerAvatar
                  payer={{ name: toAccountLabel, self: toAccountLabel === youLabel }}
                  size={compact ? 14 : 16}
                />
                <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
                  {toAccountLabel}
                </Text>
              </View>
              {paymentSide && appSettings.showTransactionAccount ? (
                <TransactionAccountBadge
                  account={paymentAccount}
                  label={paymentAccountLabel}
                  compact={compact}
                  className={accountBadgeMarginClassName}
                  attention={paymentUnplaced}
                />
              ) : null}
            </>
          ) : isTransfer ? (
            <>
              <View
                collapsable={false}
                accessibilityLabel={`${fromAccountLabel} → ${toAccountLabel}`}
                className={cn('min-w-0 flex-row items-center gap-1', accountBadgeMarginClassName)}
              >
                <TransactionAccountBadge
                  account={fromAccount}
                  label={fromAccountLabel}
                  compact={compact}
                  className={compact ? 'min-w-[40px] shrink' : 'min-w-[44px] shrink'}
                />
                <View className="shrink-0">
                  <ArrowRight size={compact ? 10 : 12} color={themeColors.textMuted} />
                </View>
                <TransactionAccountBadge
                  account={toAccount}
                  label={toAccountLabel}
                  compact={compact}
                  className={compact ? 'min-w-[40px] shrink' : 'min-w-[44px] shrink'}
                />
              </View>
            </>
          ) : accountSubtitleLabel && instalmentLabel ? (
            <View
              collapsable={false}
              className={cn('min-w-0 flex-row items-center gap-1', accountBadgeMarginClassName)}
            >
              <TransactionAccountBadge
                account={account}
                label={accountSubtitleLabel}
                compact={compact}
                person={friendPayer ? { name: friendPayer.personName } : null}
                className={compact ? 'min-w-[40px] shrink' : 'min-w-[44px] shrink'}
              />
              <InstalmentPill label={instalmentLabel} compact={compact} />
            </View>
          ) : accountSubtitleLabel ? (
            <TransactionAccountBadge
              account={account}
              label={accountSubtitleLabel}
              compact={compact}
              person={friendPayer ? { name: friendPayer.personName } : null}
              className={accountBadgeMarginClassName}
            />
          ) : instalmentLabel ? (
            <View className={cn('flex-row', accountBadgeMarginClassName)}>
              <InstalmentPill label={instalmentLabel} compact={compact} />
            </View>
          ) : null}
        </View>

        <View className={cn('shrink-0 self-center items-end', valueColumnClassName)}>
          <View className="flex-row items-center justify-end gap-1">
            {billSide && !billShowsShare ? null : showsPrimaryTime ? (
              <TimeValueInline
                value={primaryValue}
                variant="mono"
                containerClassName="justify-end"
                textClassName={cn(
                  compact ? 'text-[13px] leading-[16px]' : 'text-[15px] leading-[20px]',
                  amountToneClass,
                )}
                iconSize={compact ? 10 : 11}
                iconColor={amountToneColor}
              />
            ) : (
              <Text
                variant="mono"
                className={cn(
                  compact ? 'text-[13px] leading-[16px]' : 'text-[15px] leading-[20px]',
                  amountToneClass,
                )}
              >
                {primaryValue}
              </Text>
            )}
          </View>
          {billOwed ? (
            // What is still owed on the bill: a quiet word over the amount in
            // its colour, or "Settled" once it is paid back.
            <View accessible className="items-end">
              <Text
                variant="caption"
                tone="muted"
                className={cn(
                  compact ? 'text-[11px] leading-[14px]' : 'text-[12px] leading-[16px]',
                  'text-right',
                )}
                numberOfLines={2}
              >
                {billOwed.label}
              </Text>
              {billOwed.amount ? (
                <Text
                  variant="mono"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  className={cn(
                    compact ? 'text-[13px] leading-[16px]' : 'text-[15px] leading-[20px]',
                    BILL_TONE_CLASS[billTone ?? 'muted'],
                  )}
                >
                  {billOwed.amount}
                </Text>
              ) : null}
            </View>
          ) : notInvolvedLine ? (
            <Text
              variant="caption"
              tone="muted"
              className={cn(
                compact ? 'text-[11px] leading-[14px]' : 'text-[12px] leading-[16px]',
                'text-right',
              )}
              numberOfLines={2}
            >
              {notInvolvedLine}
            </Text>
          ) : null}
          {secondaryValue ? (
            showsSecondaryTime ? (
              <TimeValueInline
                value={secondaryValue}
                variant="label"
                tone="muted"
                containerClassName={cn('justify-end', compact ? '' : 'mt-0.5')}
                iconSize={compact ? 9 : 10}
                numberOfLines={1}
              />
            ) : (
              // Sized from a hidden copy, like the time: "RM84.24" came out
              // as "RM84.…" in a box that hugs its own text.
              <View
                className={compact ? '' : 'mt-0.5'}
                collapsable={false}
                accessibilityLabel={secondaryValue}
              >
                <Text
                  variant="label"
                  className="opacity-0"
                  numberOfLines={1}
                  importantForAccessibility="no"
                >
                  {secondaryValue}
                </Text>
                <Text
                  variant="label"
                  tone="muted"
                  className="text-right"
                  style={styles.secondaryValueOverlay}
                  numberOfLines={1}
                >
                  {secondaryValue}
                </Text>
              </View>
            )
          ) : null}
        </View>
      </>
    );
  },
  (prev, next) =>
    prev.transaction === next.transaction &&
    prev.compact === next.compact &&
    prev.showDateInSubtitle === next.showDateInSubtitle &&
    prev.settings.currencySymbol === next.settings.currencySymbol &&
    prev.settings.displayMode === next.settings.displayMode &&
    prev.settings.workdayDisplayEnabled === next.settings.workdayDisplayEnabled &&
    prev.settings.workingHoursPerDay === next.settings.workingHoursPerDay &&
    prev.getTrueHourlyRateForDate === next.getTrueHourlyRateForDate,
);

// Only a newly created row needs a flash. Mount the animation with the
// highlight so ordinary rows don't install a worklet or a transparent view.
function RowHighlight({ color }: { color: string }) {
  const flash = useSharedValue(0);
  useEffect(() => {
    flash.value = withSequence(
      withTiming(HIGHLIGHT_PEAK_OPACITY, { duration: 160 }),
      withTiming(0, { duration: 900 }),
    );
  }, [flash]);
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, flashStyle, { backgroundColor: color }]}
    />
  );
}

function TransactionItemView({
  transaction,
  onPress,
  onLongPress,
  onPressIn,
  onPressOut,
  onPressSplitBadge,
  showDateInSubtitle,
  compact,
  hideAccent,
  selected,
  selectionMode,
  reorderHandle,
  highlighted,
  payback,
  recurring,
  settings,
  getTrueHourlyRateForDate,
}: TransactionItemViewProps) {
  const themeColors = useThemeColors();
  const resolvedTheme = useResolvedTheme();

  const { isIncome, isTransfer, isBalanceAdjustment, title } = describeTransaction(transaction);
  const splitsSummary = transaction.splitsSummary;
  // Tint the row + show a count badge while friends still owe. Once everyone's
  // settled, the parent expense already reflects only the user's share so the
  // row reverts to the standard look.
  const unpaidSplitsCount = splitsSummary
    ? Math.max(0, splitsSummary.count - splitsSummary.paidCount)
    : 0;
  // In a group's own list the row already says what is owed on the bill, so
  // it keeps the plain card; a bill the user is not on steps back.
  const billSide = useAlbumBillSide(transaction.id);
  const hasUnpaidSplits = unpaidSplitsCount > 0 && !billSide;
  // Shared-album bills are netted across the group and settled as lump sums
  // rather than per-bill counts, so omit the red count badge while keeping the
  // soft amber tint to signal unsettled shares.
  const showUnpaidBadge = hasUnpaidSplits && !transaction.albumGroupId;
  const billView = useAlbumBillView();
  const notInvolved =
    billView !== 'breakdown' && billSide?.kind === 'none' && billSide.open === null;
  // Made by a recurring rule: a soft lavender card, unless the row carries a
  // stronger state (friends owe, a payback). Off while selecting, where it
  // could pass for a selected row on a lavender-like theme colour.
  const recurringColors =
    recurring && !hasUnpaidSplits && !payback && !selectionMode
      ? recurringTintColors(themeColors.lavender, resolvedTheme)
      : null;
  const accentColor = payback
    ? themeColors.success
    : isTransfer
      ? themeColors.textMuted
      : isBalanceAdjustment
        ? themeColors.primary
        : isIncome
          ? themeColors.success
          : themeColors.error;

  const reorderGrip = reorderHandle ? (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${I18n.t('common.reorder')} ${title}`}
      className="w-7 items-center justify-center"
    >
      <GripVertical size={17} color={themeColors.textMuted} />
    </View>
  ) : null;

  return (
    <View className={cn('relative', compact ? 'mb-1' : 'mb-1.5')}>
      {showUnpaidBadge ? (
        <Pressable
          onPress={onPressSplitBadge}
          disabled={!onPressSplitBadge}
          hitSlop={8}
          className="absolute z-10 -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive border-2 border-background items-center justify-center"
        >
          <Text className="text-white text-[10px] font-bold leading-[12px]">
            {unpaidSplitsCount}
          </Text>
        </Pressable>
      ) : null}
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        // Long enough to read as a deliberate hold, short enough not to feel
        // stuck; the row also scales from the first touch, so the wait shows.
        delayLongPress={LONG_PRESS_DELAY_MS}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        // The card look lives here in every mode. Only padding changes when the
        // reorder grip appears (it overlays the extra right padding): a mounted
        // row that gains variable-setting classes such as `shadow-*` is remounted
        // by NativeWind, which is exactly the frame the long-press menu opens in.
        className={cn(
          'flex-row items-center border shadow-soft overflow-hidden',
          hasUnpaidSplits
            ? 'bg-warning/10 border-warning/25'
            : payback
              ? 'bg-success/5 border-success/20'
              : 'bg-card border-border/30',
          selectionMode && selected ? 'border-primary/50 bg-primary/15' : null,
          notInvolved ? 'opacity-60' : null,
          compact
            ? cn('gap-2 py-2 pl-2.5 rounded-[18px]', reorderHandle ? 'pr-7' : 'pr-2.5')
            : // Non-compact normally leaves pl-0 because the accent strip (ml-1)
              // supplies the left inset; when it's hidden, restore real padding.
              cn(
                'gap-3 py-3 rounded-[22px]',
                reorderHandle ? 'pr-7' : 'pr-3.5',
                hideAccent ? 'pl-3.5' : 'pl-0',
              ),
        )}
        // The lavender edge of a recurring-rule entry (its fill is drawn below).
        style={recurringColors ? { borderColor: recurringColors.edge } : undefined}
      >
        {/* Recurring-rule entry: lavender laid over the card, behind the content */}
        {recurringColors ? (
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: recurringColors.fill }]}
          />
        ) : null}

        {highlighted ? <RowHighlight key={transaction.id} color={themeColors.primary} /> : null}

        {/* Color-coded left accent strip */}
        {!compact && !hideAccent ? (
          <View
            className="w-[3px] self-stretch rounded-full ml-1"
            style={{ backgroundColor: accentColor, opacity: 0.5 }}
          />
        ) : null}

        {selectionMode ? (
          <View
            className={cn(
              'mr-1 h-5 w-5 rounded-full border items-center justify-center',
              selected ? 'border-primary bg-primary/20' : 'border-border/50 bg-secondary/35',
            )}
          >
            {selected ? (
              <Text variant="label" className="text-primary">
                ✓
              </Text>
            ) : null}
          </View>
        ) : null}

        <TransactionItemBody
          transaction={transaction}
          compact={compact}
          showDateInSubtitle={showDateInSubtitle}
          settings={settings}
          getTrueHourlyRateForDate={getTrueHourlyRateForDate}
        />
      </Pressable>
      {reorderGrip ? (
        <ReorderGrip id={transaction.id} style={styles.reorderHandle}>
          {reorderGrip}
        </ReorderGrip>
      ) : null}
    </View>
  );
}

function AnimatedTransactionItem({
  transaction,
  onPress,
  onLongPress,
  onPressSplitBadge,
  showDateInSubtitle,
  compact,
  hideAccent,
  selected,
  selectionMode,
  reorderHandle,
  highlighted,
  payback,
  recurring,
  settings,
  getTrueHourlyRateForDate,
}: TransactionItemViewProps) {
  const { scale, handlePressIn, handlePressOut } = usePressScaleValue({ depth: 0.98 });
  const animatedStyle = useReorderItemStyle(transaction.id, scale);
  const handleLayout = useReorderItemLayout(transaction.id);

  return (
    <Animated.View
      layout={Platform.OS === 'android' ? undefined : Layout.springify().damping(18).stiffness(260)}
      entering={FadeIn.duration(motionDurations.fast)}
      exiting={FadeOut.duration(motionDurations.fast)}
      style={animatedStyle}
      onLayout={handleLayout}
    >
      <TransactionItemView
        transaction={transaction}
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPressSplitBadge={onPressSplitBadge}
        showDateInSubtitle={showDateInSubtitle}
        compact={compact}
        hideAccent={hideAccent}
        selected={selected}
        selectionMode={selectionMode}
        reorderHandle={reorderHandle}
        highlighted={highlighted}
        payback={payback}
        recurring={recurring}
        settings={settings}
        getTrueHourlyRateForDate={getTrueHourlyRateForDate}
      />
    </Animated.View>
  );
}

function StaticTransactionItem({
  transaction,
  onPress,
  onLongPress,
  onPressSplitBadge,
  showDateInSubtitle,
  compact,
  hideAccent,
  selected,
  selectionMode,
  reorderHandle,
  highlighted,
  payback,
  recurring,
  settings,
  getTrueHourlyRateForDate,
}: TransactionItemViewProps) {
  // No layout or enter/exit animations here (recycled list cells), but the
  // press feedback stays: without it a long press shows nothing until the
  // selection menu appears, which reads as lag.
  const { scale, handlePressIn, handlePressOut } = usePressScaleValue({ depth: 0.98 });
  // The same view also slides out of a dragged row's way and reports its
  // height for the drag, so reordering adds no views of its own to a row.
  const animatedStyle = useReorderItemStyle(transaction.id, scale);
  const handleLayout = useReorderItemLayout(transaction.id);

  return (
    <Animated.View style={animatedStyle} onLayout={handleLayout}>
      <TransactionItemView
        transaction={transaction}
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPressSplitBadge={onPressSplitBadge}
        showDateInSubtitle={showDateInSubtitle}
        compact={compact}
        hideAccent={hideAccent}
        selected={selected}
        selectionMode={selectionMode}
        reorderHandle={reorderHandle}
        highlighted={highlighted}
        payback={payback}
        recurring={recurring}
        settings={settings}
        getTrueHourlyRateForDate={getTrueHourlyRateForDate}
      />
    </Animated.View>
  );
}

function TransactionItemComponent({
  transaction,
  onPress,
  onPressTransaction,
  onLongPress,
  onLongPressTransaction,
  onPressSplitBadge,
  disableAnimations = false,
  showDateInSubtitle = true,
  compact = false,
  hideAccent = false,
  selected = false,
  selectionMode = false,
  reorderHandle = false,
  highlighted = false,
  payback = false,
  recurring = false,
  settings,
  getTrueHourlyRateForDate,
}: TransactionItemProps) {
  const handlePress = onPress
    ? () => {
        void triggerHaptic('light');
        onPress();
      }
    : onPressTransaction
      ? () => {
          void triggerHaptic('light');
          onPressTransaction(transaction);
        }
      : undefined;
  const handleLongPress = onLongPress
    ? () => {
        void triggerHaptic('medium');
        onLongPress();
      }
    : onLongPressTransaction
      ? () => {
          void triggerHaptic('medium');
          onLongPressTransaction(transaction);
        }
      : undefined;
  const handlePressSplitBadge = onPressSplitBadge
    ? () => {
        void triggerHaptic('light');
        onPressSplitBadge(transaction);
      }
    : undefined;

  if (disableAnimations) {
    return (
      <StaticTransactionItem
        transaction={transaction}
        onPress={handlePress}
        onLongPress={handleLongPress}
        onPressSplitBadge={handlePressSplitBadge}
        showDateInSubtitle={showDateInSubtitle}
        compact={compact}
        hideAccent={hideAccent}
        selected={selected}
        selectionMode={selectionMode}
        reorderHandle={reorderHandle}
        highlighted={highlighted}
        payback={payback}
        recurring={recurring}
        settings={settings}
        getTrueHourlyRateForDate={getTrueHourlyRateForDate}
      />
    );
  }

  return (
    <AnimatedTransactionItem
      transaction={transaction}
      onPress={handlePress}
      onLongPress={handleLongPress}
      onPressSplitBadge={handlePressSplitBadge}
      showDateInSubtitle={showDateInSubtitle}
      compact={compact}
      hideAccent={hideAccent}
      selected={selected}
      selectionMode={selectionMode}
      reorderHandle={reorderHandle}
      highlighted={highlighted}
      payback={payback}
      recurring={recurring}
      settings={settings}
      getTrueHourlyRateForDate={getTrueHourlyRateForDate}
    />
  );
}

export const TransactionItem = memo(
  TransactionItemComponent,
  (prev, next) =>
    prev.transaction.id === next.transaction.id &&
    prev.transaction.updatedAt === next.transaction.updatedAt &&
    // The unpaid-splits badge derives from splitsSummary, which can change
    // WITHOUT the parent's updatedAt moving: split mutations (remove request,
    // mark paid/unpaid) write only the split rows, so the deferred DB refresh
    // hands this row a new object carrying the parent's old timestamp. Compare
    // the badge's real inputs so a stale count can never survive a refresh.
    prev.transaction.splitsSummary?.count === next.transaction.splitsSummary?.count &&
    prev.transaction.splitsSummary?.paidCount === next.transaction.splitsSummary?.paidCount &&
    prev.transaction.splitsSummary?.unpaidAmount === next.transaction.splitsSummary?.unpaidAmount &&
    prev.transaction.splitsSummary?.youOwe === next.transaction.splitsSummary?.youOwe &&
    // "Aisha paid" reads the payer's row, which a rename or another phone
    // changes without touching the bill.
    (!next.transaction.splitsSummary?.youOwe ||
      billPayer(prev.transaction.splits)?.personName ===
        billPayer(next.transaction.splits)?.personName) &&
    // Same story for the denormalized relation fields: renaming a category or
    // changing its icon rewrites the category row, not the transaction, so the
    // refreshed row arrives with its old updatedAt. Without these the list keeps
    // the previous icon until the screen remounts. Every relation field this
    // row draws belongs here, including the transfer endpoints and the parent
    // category shown in the subtitle.
    // Flagging or settling a reimbursement writes the row, so updatedAt moves
    // with it; these are here for the same reason as the split fields above,
    // where a refresh can hand back an object with the old timestamp.
    prev.transaction.reimbursable === next.transaction.reimbursable &&
    prev.transaction.albumGroupId === next.transaction.albumGroupId &&
    // A payback row (`buildPaybackRows`) is rebuilt from its split and bill, so
    // what it shows can change while neither timestamp moves (the account's
    // currency, a rate arriving).
    prev.transaction.amount === next.transaction.amount &&
    prev.transaction.currency === next.transaction.currency &&
    // A Breakdown rate refresh changes the conversion without editing the bill.
    prev.transaction.reportingCurrency === next.transaction.reportingCurrency &&
    prev.transaction.reportingAmount === next.transaction.reportingAmount &&
    prev.transaction.fxRate === next.transaction.fxRate &&
    prev.transaction.note === next.transaction.note &&
    prev.transaction.details === next.transaction.details &&
    prev.transaction.tags === next.transaction.tags &&
    // A plan's payment count arrives by join, like the relation names below.
    prev.transaction.instalmentNumber === next.transaction.instalmentNumber &&
    prev.transaction.instalmentCount === next.transaction.instalmentCount &&
    prev.transaction.reimbursedAt === next.transaction.reimbursedAt &&
    prev.transaction.categoryIcon === next.transaction.categoryIcon &&
    prev.transaction.categoryName === next.transaction.categoryName &&
    prev.transaction.categoryParentName === next.transaction.categoryParentName &&
    prev.transaction.accountName === next.transaction.accountName &&
    prev.transaction.fromAccountName === next.transaction.fromAccountName &&
    prev.transaction.toAccountName === next.transaction.toAccountName &&
    prev.onPress === next.onPress &&
    prev.onPressTransaction === next.onPressTransaction &&
    prev.onLongPress === next.onLongPress &&
    prev.onLongPressTransaction === next.onLongPressTransaction &&
    prev.onPressSplitBadge === next.onPressSplitBadge &&
    prev.disableAnimations === next.disableAnimations &&
    prev.showDateInSubtitle === next.showDateInSubtitle &&
    prev.compact === next.compact &&
    prev.hideAccent === next.hideAccent &&
    prev.selected === next.selected &&
    prev.selectionMode === next.selectionMode &&
    prev.reorderHandle === next.reorderHandle &&
    prev.highlighted === next.highlighted &&
    prev.payback === next.payback &&
    prev.recurring === next.recurring &&
    prev.settings.currencySymbol === next.settings.currencySymbol &&
    prev.settings.displayMode === next.settings.displayMode &&
    prev.settings.workdayDisplayEnabled === next.settings.workdayDisplayEnabled &&
    prev.settings.workingHoursPerDay === next.settings.workingHoursPerDay &&
    prev.getTrueHourlyRateForDate === next.getTrueHourlyRateForDate,
);
