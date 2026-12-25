import { Settings } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeInDown,
  LinearTransition,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useBottomNavScrollReporter } from '~/components/navigation/BottomNavMinimize';
import { AccountLogo, Text, useSettingsBottomNavInset } from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { springPresets } from '~/constants/motion';
import { useResolvedTheme } from '~/context/ThemeContext';
import { AllocationBar } from '~/features/investments/components/AllocationBar';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import type { InvestmentAccountView } from '~/features/investments/hooks/useInvestmentAccounts';
import { formatGainRatio } from '~/features/investments/lib/investmentFormat';
import { allocationOf } from '~/features/investments/lib/investmentMath';
import {
  CardDesignBackground,
  cardDesignInk,
  useCardDesignAppearance,
} from '~/features/settings/components/AccountCardDesign';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { Account, AccountGroup, LoanProgress, UserSettings } from '~/types';
import { getNetAssetContribution } from '~/utils/accountBalances';
import { FONT } from '~/utils/fonts';
import {
  formatAmount,
  formatShortDate,
  formatShortMonthYearLabel,
  normalizeMoneyAmount,
} from '~/utils/formatters';
import {
  type CreditSummary,
  formatStatementDateLabel,
  getCreditCycleDates,
} from '~/utils/statementPeriods';

interface GroupSection {
  id: string;
  label: string;
  accounts: Account[];
}

/** Everything a loan card needs beyond its balance, computed by the screen. */
export interface LoanCardSummary {
  progress: LoanProgress;
  /** The due date the loan has missed (YYYY-MM-DD), or null when up to date. */
  overdueSince: string | null;
  /**
   * The last upcoming due date the loan's advance payment already pays
   * (YYYY-MM-DD), or null when the next instalment is still to pay.
   */
  paidUpTo: string | null;
}

interface AccountCardStackProps {
  /** Scrolls with the cards, above them. */
  header?: React.ReactNode;
  accounts: Account[];
  /** Archived loans, kept out of the stack until the user asks to see them. */
  archivedAccounts?: Account[];
  accountGroups: AccountGroup[];
  balanceMap: Map<string, number>;
  /** Balances in `totalsCurrency`, for the group sums. */
  convertedBalanceMap: Map<string, number>;
  totalsCurrency: string;
  creditSummaryByAccountId: Map<string, CreditSummary>;
  loanSummaryByAccountId: Map<string, LoanCardSummary>;
  investmentByAccountId: ReadonlyMap<string, InvestmentAccountView>;
  scrollViewRef?: React.RefObject<ScrollViewInstance | null>;
  settings: UserSettings;
  trueHourlyRate: number;
  hideBalances: boolean;
  /** Hides the total of each group: with one group, it is the page's own. */
  hideGroupTotals: boolean;
  onOpenAccount: (accountId: string) => void;
  onEditAccount: (accountId: string) => void;
  onPayAccount: (accountId: string) => void;
  /** iPad and the open Duo: groups laid out in two balanced columns. */
  columns?: 1 | 2;
  /** Column width for a wide page (`useWideTabColumns`). */
  contentMaxWidth?: number | null;
  onRenderBalanceNode: (
    amount: number,
    options?: {
      variant?: React.ComponentProps<typeof Text>['variant'];
      tone?: React.ComponentProps<typeof Text>['tone'];
      textClassName?: string;
      iconColor?: string;
      /** Render in this currency instead of the reporting currency. */
      currencyCode?: string;
      /** Explicit text colour, for figures drawn on card artwork. */
      color?: string;
    },
  ) => React.ReactNode;
}

const PEEK_HEIGHT = 54;
/**
 * A loan's peek row is taller: its money column carries three lines, what is
 * left to pay, the label saying so, and the monthly instalment.
 */
const LOAN_PEEK_HEIGHT = 66;
/**
 * A card with a note and a third line under it (holding logos, or a credit
 * card's or loan's chips) needs room for all three, with the same space above
 * and below as a two-line card.
 */
const THREE_LINE_PEEK_HEIGHT = 74;
const CARD_BODY_HEIGHT = 80;
const EXPANDED_DEBIT_HEIGHT = 195;
const EXPANDED_CREDIT_HEIGHT = 302;
const EXPANDED_LOAN_HEIGHT = 340;
const EXPANDED_INVESTMENT_HEIGHT = 230;
/** Logos an investment card shows of what it holds, before it counts the rest. */
const CARD_HOLDING_LOGOS = 5;
const CARD_BORDER_RADIUS = 18;
const CARD_BORDER_WIDTH = 1.5;
/** A closed card's height: the part of its artwork a closed card shows. */
export const COLLAPSED_CARD_HEIGHT = PEEK_HEIGHT + CARD_BODY_HEIGHT;
const MASKED_BALANCE_VALUE = '••••';

function heldInvestmentsOf(investment: InvestmentAccountView | null) {
  return (investment?.holdings ?? []).filter(({ position }) => position.quantity > 0);
}

function peekHeightOf(account: Account, investment: InvestmentAccountView | null) {
  const hasThirdLine =
    account.type === 'loan' ||
    (account.type === 'credit' &&
      (account.creditStatementDay != null || account.creditDueDay != null)) ||
    heldInvestmentsOf(investment).length > 1;
  if (account.note && hasThirdLine) return THREE_LINE_PEEK_HEIGHT;
  return account.type === 'loan' ? LOAN_PEEK_HEIGHT : PEEK_HEIGHT;
}

/**
 * An open card's height before its body has been measured: close to what it
 * lays out at, so the first frame of the spring heads the right way. The
 * measured height replaces it as soon as the body lays out (see
 * `onExpandedLayout`), since what a card shows varies with its data, the
 * locale and the text size.
 */
function getExpandedHeight(account: Account, peekHeight: number) {
  const extraPeek = peekHeight - PEEK_HEIGHT;
  if (account.type === 'credit') return EXPANDED_CREDIT_HEIGHT + extraPeek;
  if (account.type === 'loan') return EXPANDED_LOAN_HEIGHT + extraPeek;
  if (account.type === 'investment') return EXPANDED_INVESTMENT_HEIGHT + extraPeek;
  return EXPANDED_DEBIT_HEIGHT + extraPeek;
}

interface CardPalette {
  bg: string;
  accent: string;
  balance: string;
  meta: string;
  metaValue: string;
  divider: string;
  badge: string;
  badgeText: string;
  border: string;
  shadow: string;
  shadowOpacity: number;
  /** Set on artwork cards, where the theme's error red can be unreadable. */
  negative?: string;
  /** Backing for chips, tiles and buttons on artwork cards. */
  panel?: string;
  textShadow?: TextStyle;
}

const CARD_PALETTES_DARK: CardPalette[] = [
  {
    bg: '#142B24',
    accent: '#34C99A',
    balance: '#F5F5F5',
    meta: 'rgba(255,255,255,0.35)',
    metaValue: 'rgba(255,255,255,0.7)',
    divider: 'rgba(255,255,255,0.08)',
    badge: 'rgba(255,255,255,0.07)',
    badgeText: '#5DD4A8',
    border: 'rgba(255,255,255,0.12)',
    shadow: '#000',
    shadowOpacity: 0.3,
  },
  {
    bg: '#1A2640',
    accent: '#63ABF0',
    balance: '#F5F5F5',
    meta: 'rgba(255,255,255,0.35)',
    metaValue: 'rgba(255,255,255,0.7)',
    divider: 'rgba(255,255,255,0.08)',
    badge: 'rgba(255,255,255,0.07)',
    badgeText: '#8CBEF5',
    border: 'rgba(255,255,255,0.12)',
    shadow: '#000',
    shadowOpacity: 0.3,
  },
  {
    bg: '#271A38',
    accent: '#A98FE0',
    balance: '#F5F5F5',
    meta: 'rgba(255,255,255,0.35)',
    metaValue: 'rgba(255,255,255,0.7)',
    divider: 'rgba(255,255,255,0.08)',
    badge: 'rgba(255,255,255,0.07)',
    badgeText: '#B8A5E8',
    border: 'rgba(255,255,255,0.12)',
    shadow: '#000',
    shadowOpacity: 0.3,
  },
  {
    bg: '#2A2218',
    accent: '#D7A86B',
    balance: '#F5F5F5',
    meta: 'rgba(255,255,255,0.35)',
    metaValue: 'rgba(255,255,255,0.7)',
    divider: 'rgba(255,255,255,0.08)',
    badge: 'rgba(255,255,255,0.07)',
    badgeText: '#D7A86B',
    border: 'rgba(255,255,255,0.12)',
    shadow: '#000',
    shadowOpacity: 0.3,
  },
];

// Light mode: soft, warm backgrounds that sit naturally on the cream UI
const CARD_PALETTES_LIGHT: CardPalette[] = [
  {
    bg: '#EBF5F0',
    accent: '#1B7D5F',
    balance: '#1A2E2A',
    meta: 'rgba(26,46,42,0.38)',
    metaValue: 'rgba(26,46,42,0.65)',
    divider: 'rgba(26,46,42,0.08)',
    badge: 'rgba(27,125,95,0.08)',
    badgeText: '#1B7D5F',
    border: 'rgba(27,125,95,0.15)',
    shadow: 'rgba(27,125,95,0.12)',
    shadowOpacity: 1,
  },
  {
    bg: '#E8F0F8',
    accent: '#2B6CB0',
    balance: '#1A2434',
    meta: 'rgba(26,36,52,0.38)',
    metaValue: 'rgba(26,36,52,0.65)',
    divider: 'rgba(26,36,52,0.08)',
    badge: 'rgba(43,108,176,0.08)',
    badgeText: '#2B6CB0',
    border: 'rgba(43,108,176,0.14)',
    shadow: 'rgba(43,108,176,0.10)',
    shadowOpacity: 1,
  },
  {
    bg: '#EFEBF5',
    accent: '#6B58A8',
    balance: '#251E34',
    meta: 'rgba(37,30,52,0.38)',
    metaValue: 'rgba(37,30,52,0.65)',
    divider: 'rgba(37,30,52,0.08)',
    badge: 'rgba(107,88,168,0.08)',
    badgeText: '#6B58A8',
    border: 'rgba(107,88,168,0.14)',
    shadow: 'rgba(107,88,168,0.10)',
    shadowOpacity: 1,
  },
  {
    bg: '#F5EFE5',
    accent: '#9A6A2C',
    balance: '#2E2418',
    meta: 'rgba(46,36,24,0.38)',
    metaValue: 'rgba(46,36,24,0.65)',
    divider: 'rgba(46,36,24,0.08)',
    badge: 'rgba(154,106,44,0.08)',
    badgeText: '#9A6A2C',
    border: 'rgba(154,106,44,0.14)',
    shadow: 'rgba(154,106,44,0.10)',
    shadowOpacity: 1,
  },
];

const CREDIT_PALETTE_DARK: CardPalette = {
  bg: '#1E1E22',
  accent: '#E06B63',
  balance: '#F5F5F5',
  meta: 'rgba(255,255,255,0.3)',
  metaValue: 'rgba(255,255,255,0.7)',
  divider: 'rgba(255,255,255,0.08)',
  badge: 'rgba(255,255,255,0.07)',
  badgeText: '#E06B63',
  border: 'rgba(255,255,255,0.12)',
  shadow: '#000',
  shadowOpacity: 0.3,
};

/** Loans read as debt like a credit card, but amber rather than red: a loan on
 *  schedule is normal, not an alarm. Overdue chips still turn error-red. */
const LOAN_PALETTE_DARK: CardPalette = {
  bg: '#241E17',
  accent: '#D99A4E',
  balance: '#F5F5F5',
  meta: 'rgba(255,255,255,0.3)',
  metaValue: 'rgba(255,255,255,0.7)',
  divider: 'rgba(255,255,255,0.08)',
  badge: 'rgba(255,255,255,0.07)',
  badgeText: '#D99A4E',
  border: 'rgba(255,255,255,0.12)',
  shadow: '#000',
  shadowOpacity: 0.3,
};

const LOAN_PALETTE_LIGHT: CardPalette = {
  bg: '#F6EDE0',
  accent: '#9A6B22',
  balance: '#2E2418',
  meta: 'rgba(46,36,24,0.38)',
  metaValue: 'rgba(46,36,24,0.65)',
  divider: 'rgba(46,36,24,0.08)',
  badge: 'rgba(154,107,34,0.08)',
  badgeText: '#9A6B22',
  border: 'rgba(154,107,34,0.14)',
  shadow: 'rgba(154,107,34,0.10)',
  shadowOpacity: 1,
};

const CREDIT_PALETTE_LIGHT: CardPalette = {
  bg: '#F5E8E6',
  accent: '#B84A44',
  balance: '#2E1A18',
  meta: 'rgba(46,26,24,0.38)',
  metaValue: 'rgba(46,26,24,0.65)',
  divider: 'rgba(46,26,24,0.08)',
  badge: 'rgba(184,74,68,0.08)',
  badgeText: '#B84A44',
  border: 'rgba(184,74,68,0.14)',
  shadow: 'rgba(184,74,68,0.10)',
  shadowOpacity: 1,
};

const EXCLUDED_PALETTE_DARK: CardPalette = {
  bg: '#16181C',
  accent: '#505560',
  balance: 'rgba(255,255,255,0.35)',
  meta: 'rgba(255,255,255,0.15)',
  metaValue: 'rgba(255,255,255,0.3)',
  divider: 'rgba(255,255,255,0.05)',
  badge: 'rgba(255,255,255,0.04)',
  badgeText: '#505560',
  border: 'rgba(255,255,255,0.06)',
  shadow: '#000',
  shadowOpacity: 0.1,
};

const EXCLUDED_PALETTE_LIGHT: CardPalette = {
  bg: '#EDECEA',
  accent: '#8A8D92',
  balance: 'rgba(0,0,0,0.4)',
  meta: 'rgba(0,0,0,0.22)',
  metaValue: 'rgba(0,0,0,0.4)',
  divider: 'rgba(0,0,0,0.06)',
  badge: 'rgba(0,0,0,0.05)',
  badgeText: '#8A8D92',
  border: 'rgba(0,0,0,0.08)',
  shadow: 'rgba(0,0,0,0.06)',
  shadowOpacity: 1,
};

/**
 * The plain colour card an account gets without artwork, exactly as the stack
 * draws it: a debit card's colour comes from its place in its section (pass
 * stackPaletteIndex), and an account left out of totals is grey.
 */
export function getPlainCardColors(
  type: Account['type'],
  isDark: boolean,
  stackIndex = 0,
  includeInTotals = true,
): { bg: string; text: string; border: string } {
  const palette = getCardPalette({ type, includeInTotals }, stackIndex, isDark);
  return { bg: palette.bg, text: palette.balance, border: palette.border };
}

function getCardPalette(
  account: Pick<Account, 'type' | 'includeInTotals'>,
  index: number,
  isDark: boolean,
): CardPalette {
  if (!account.includeInTotals) {
    return isDark ? EXCLUDED_PALETTE_DARK : EXCLUDED_PALETTE_LIGHT;
  }
  if (account.type === 'credit') {
    return isDark ? CREDIT_PALETTE_DARK : CREDIT_PALETTE_LIGHT;
  }
  if (account.type === 'loan') {
    return isDark ? LOAN_PALETTE_DARK : LOAN_PALETTE_LIGHT;
  }
  const palettes = isDark ? CARD_PALETTES_DARK : CARD_PALETTES_LIGHT;
  return palettes[index % palettes.length]!;
}

/**
 * The palette for a card carrying artwork: its ink comes from the design's
 * text tone rather than the account type, since the artwork replaces the
 * type's colour. `bg` only shows while the image decodes.
 */
function getDesignPalette(textTone: 'light' | 'dark', isDark: boolean): CardPalette {
  const ink = cardDesignInk(textTone);
  return {
    bg: textTone === 'light' ? '#1E1E22' : '#EDECEA',
    accent: ink.text,
    balance: ink.text,
    meta: ink.meta,
    metaValue: ink.metaValue,
    divider: ink.divider,
    badge: ink.panel,
    badgeText: ink.text,
    border: ink.border,
    shadow: '#000',
    shadowOpacity: isDark ? 0.3 : 0.16,
    negative: ink.negative,
    panel: ink.panel,
    textShadow: ink.textShadow,
  };
}

function isNegativeForDisplay(value: number) {
  return normalizeMoneyAmount(value) < 0;
}

interface StackCardProps {
  account: Account;
  balance: number;
  creditSummary: CreditSummary | null;
  loanSummary: LoanCardSummary | null;
  investment: InvestmentAccountView | null;
  /** The account's colour palette, used when it has no artwork. */
  basePalette: CardPalette;
  isDark: boolean;
  isExpanded: boolean;
  targetTop: number;
  cardIndex: number;
  totalCards: number;
  onToggle: () => void;
  onViewTransactions: () => void;
  onEditAccount: () => void;
  onPayAccount: () => void;
  onRenderBalanceNode: AccountCardStackProps['onRenderBalanceNode'];
  hideBalances: boolean;
  settings: UserSettings;
  trueHourlyRate: number;
  accountGroupLabel: string;
  /** The open card's height: measured, or an estimate until it is. */
  expandedHeight: number;
  /** Reports the open card's height once its body has laid out. */
  onExpandedLayout: (height: number) => void;
}

function StackCard({
  account,
  balance,
  creditSummary,
  loanSummary,
  investment,
  basePalette,
  isDark,
  isExpanded,
  targetTop,
  cardIndex,
  totalCards,
  onToggle,
  onViewTransactions,
  onEditAccount,
  onPayAccount,
  onRenderBalanceNode,
  hideBalances,
  settings,
  trueHourlyRate,
  accountGroupLabel,
  expandedHeight,
  onExpandedLayout,
}: StackCardProps) {
  const themeColors = useThemeColors();
  const design = useCardDesignAppearance(account.cardDesign);
  const designTone = design?.textTone ?? null;
  const palette = useMemo(
    () => (designTone ? getDesignPalette(designTone, isDark) : basePalette),
    [basePalette, designTone, isDark],
  );
  const negativeColor = palette.negative ?? themeColors.error;
  // Urgent chips sit on a tint of the error red; artwork cards back them with
  // their own panel instead, which the tint would not carry text on.
  const urgentChipBackground = palette.panel ?? `${themeColors.error}1C`;
  const creditBoxSurface = palette.panel
    ? { borderColor: palette.border, backgroundColor: palette.panel }
    : { borderColor: `${themeColors.error}30` };
  const normalizedBalance = normalizeMoneyAmount(balance);
  const isCredit = account.type === 'credit';
  const isLoan = account.type === 'loan';
  const peekHeight = peekHeightOf(account, investment);
  const collapsedHeight = peekHeight + CARD_BODY_HEIGHT;
  const targetHeight = isExpanded ? expandedHeight : collapsedHeight;

  const topAnim = useSharedValue(targetTop);
  const heightAnim = useSharedValue(targetHeight);
  const scaleAnim = useSharedValue(1);

  useEffect(() => {
    topAnim.value = withSpring(targetTop, springPresets.gentle);
  }, [targetTop, topAnim]);

  useEffect(() => {
    heightAnim.value = withSpring(targetHeight, springPresets.gentle);
  }, [targetHeight, heightAnim]);

  const animatedStyle = useAnimatedStyle(() => ({
    top: topAnim.value,
    height: heightAnim.value,
    transform: [{ scale: scaleAnim.value }],
  }));

  const handleToggle = useCallback(() => {
    void triggerHaptic('selection');
    onToggle();
  }, [onToggle]);

  const handlePressIn = useCallback(() => {
    scaleAnim.value = withSpring(0.98, springPresets.pressIn);
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    scaleAnim.value = withSpring(1, springPresets.pressOut);
  }, [scaleAnim]);

  const formatBalance = useCallback(
    (amount: number) => {
      if (hideBalances) return MASKED_BALANCE_VALUE;
      return formatAmount(normalizeMoneyAmount(amount), settings, {
        showSign: false,
        trueHourlyRate,
        // Show each account's balance in its own (native) currency.
        currencyCode: account.currency,
      });
    },
    [account.currency, hideBalances, settings, trueHourlyRate],
  );

  // Statement payable > 0 means a statement has been issued and not fully
  // paid, so the billing chips turn urgent (red, pulsing). Normalized so a
  // sub-cent residue that displays as zero never triggers the pulse.
  const hasUnpaidStatement = isCredit && normalizeMoneyAmount(creditSummary?.payable ?? 0) > 0;
  // Still owing on the statement before the latest, which a long grace period
  // can leave due first.
  const hasUnpaidEarlierStatement =
    isCredit && normalizeMoneyAmount(creditSummary?.earlierPayable ?? 0) > 0;
  // A loan whose payment day has passed unpaid is the loan-shaped equivalent
  // of an unpaid statement, and gets the same urgent treatment.
  const overdueDayKey = isLoan ? (loanSummary?.overdueSince ?? null) : null;
  const isRepaymentLate = overdueDayKey != null;
  const isUrgent = hasUnpaidStatement || isRepaymentLate;

  const loanChips = useMemo(() => {
    if (!isLoan || !loanSummary) return null;
    const locale = settings.locale ?? I18n.locale ?? 'en';
    const chips: string[] = [];
    if (loanSummary.progress.isPaidOff) {
      chips.push(String(I18n.t('accounts.loan.paid_off_badge')));
      return chips;
    }
    // Paid ahead: the lender takes the next instalments out of the advance,
    // so the date worth showing is how far that reaches. With the year, as it
    // can be years out.
    if (!isRepaymentLate && loanSummary.paidUpTo) {
      chips.push(
        String(
          I18n.t('accounts.loan.paid_up_to_chip', {
            date: formatShortDate(`${loanSummary.paidUpTo}T00:00:00`, settings.locale),
          }),
        ),
      );
      return chips;
    }
    // "Overdue since X" has to name the due date that was missed, while
    // "Next due X" names the one coming up; they are different dates.
    const chipDayKey = overdueDayKey ?? loanSummary.progress.nextDueDate;
    if (chipDayKey) {
      // Parsed as local midnight; a bare `YYYY-MM-DD` would parse as UTC and
      // render a day early west of UTC.
      const chipDate = new Date(`${chipDayKey}T00:00:00`);
      chips.push(
        String(
          I18n.t(isRepaymentLate ? 'accounts.loan.overdue_chip' : 'accounts.loan.next_due_chip', {
            date: formatStatementDateLabel(chipDate, locale),
          }),
        ),
      );
    }
    return chips.length > 0 ? chips : null;
  }, [isLoan, isRepaymentLate, loanSummary, overdueDayKey, settings.locale]);

  /**
   * The monthly instalment, shown under the balance rather than as a chip
   * beside the account name: it is a money figure, so it belongs in the money
   * column, where it has the width to render without being clipped.
   */
  const loanMonthlyLabel = useMemo(() => {
    if (!isLoan || !loanSummary || loanSummary.progress.isPaidOff) return null;
    if (account.loanMonthlyPayment == null || account.loanMonthlyPayment <= 0) return null;
    // Via formatBalance, so it is masked with everything else when the user
    // hides balances.
    return String(
      I18n.t('accounts.loan.monthly_chip', { amount: formatBalance(account.loanMonthlyPayment) }),
    );
  }, [account.loanMonthlyPayment, formatBalance, isLoan, loanSummary]);

  /**
   * What has been handed over, in instalments, and what is still to hand over,
   * interest included: both cash, so they add up to what the loan costs. Where
   * the loan has no term recorded there is no instalment count to build the
   * first from, so it falls back to the principal repaid.
   */
  const loanPaidSoFar =
    loanSummary == null ? 0 : (loanSummary.progress.paidSoFar ?? loanSummary.progress.paid);
  const loanRemainingToPay = loanSummary == null ? 0 : loanSummary.progress.leftToPay;
  const loanInterestSaved = loanSummary?.progress.interestSaved ?? null;

  /**
   * The line under the figures: how many instalments are left, or why there
   * is no count to give.
   */
  const loanStatusLabel = useMemo(() => {
    if (!isLoan || !loanSummary) return '';
    const { progress } = loanSummary;
    if (progress.isPaidOff) return String(I18n.t('accounts.loan.paid_off_message'));
    if (!progress.paymentCoversInterest) {
      return String(I18n.t('accounts.loan.payment_below_interest_short'));
    }
    if (progress.paymentsRemaining == null) return String(I18n.t('accounts.loan.no_projection'));
    return String(
      I18n.t(
        progress.paymentsRemaining === 1
          ? 'accounts.loan.projection_payments_only_one'
          : 'accounts.loan.projection_payments_only_other',
        { count: progress.paymentsRemaining },
      ),
    );
  }, [isLoan, loanSummary]);

  /** "Paid off by Nov 2057", beside the progress bar; month and year is enough decades out. */
  const loanPayoffLabel = useMemo(() => {
    const date = loanSummary?.progress.projectedPayoffDate;
    if (!isLoan || !date || loanSummary?.progress.isPaidOff) return null;
    return String(
      I18n.t('accounts.loan.paid_off_by_date', {
        // The `T00:00:00` suffix is load-bearing: a bare `YYYY-MM-DD` parses
        // as UTC midnight and renders a day early west of UTC.
        date: formatShortMonthYearLabel(new Date(`${date}T00:00:00`), settings.locale),
      }),
    );
  }, [isLoan, loanSummary, settings.locale]);
  // Rounded, but never to 100 while anything is owed: the last instalment of a
  // 30 year loan is under 0.5% of it, and "100% repaid" beside a balance owed
  // reads as a bug.
  const loanRepaidPercent =
    loanSummary == null
      ? 0
      : loanSummary.progress.isPaidOff
        ? 100
        : Math.min(99, Math.round(loanSummary.progress.progressRatio * 100));

  const billingChips = useMemo(() => {
    if (!isCredit) return null;
    if (account.creditStatementDay == null && account.creditDueDay == null) return null;
    const locale = settings.locale ?? I18n.locale ?? 'en';
    const { statementDate, dueDate } = getCreditCycleDates(
      account.creditStatementDay,
      account.creditDueDay,
      new Date(),
      hasUnpaidStatement,
      account.creditDueDaysAfterStatement ?? null,
      hasUnpaidEarlierStatement,
    );
    const chips: string[] = [];
    if (statementDate) {
      chips.push(
        I18n.t('accounts.statement_on', { date: formatStatementDateLabel(statementDate, locale) }),
      );
    }
    if (dueDate) {
      chips.push(I18n.t('accounts.due_on', { date: formatStatementDateLabel(dueDate, locale) }));
    }
    return chips.length > 0 ? chips : null;
  }, [
    account.creditDueDay,
    account.creditDueDaysAfterStatement,
    account.creditStatementDay,
    hasUnpaidEarlierStatement,
    hasUnpaidStatement,
    isCredit,
    settings.locale,
  ]);

  const heldInvestments = heldInvestmentsOf(investment);
  // A portfolio that sold everything still has what it made on the money put in.
  const investmentGain =
    investment && (investment.solo ? heldInvestments : investment.holdings).length > 0
      ? investment.totals
      : null;
  const gainColor =
    investmentGain && investmentGain.gain < 0
      ? negativeColor
      : design
        ? palette.balance
        : themeColors.success;

  const flashAnim = useSharedValue(1);
  useEffect(() => {
    if (isUrgent) {
      flashAnim.value = withRepeat(
        withSequence(withTiming(0.3, { duration: 550 }), withTiming(1, { duration: 550 })),
        -1,
      );
    } else {
      cancelAnimation(flashAnim);
      flashAnim.value = 1;
    }
    return () => cancelAnimation(flashAnim);
  }, [flashAnim, isUrgent]);
  const flashStyle = useAnimatedStyle(() => ({ opacity: flashAnim.value }));

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          zIndex: isExpanded ? totalCards + 1 : cardIndex,
          shadowColor: palette.shadow,
          shadowOpacity: isExpanded ? palette.shadowOpacity * 1.5 : palette.shadowOpacity,
        },
        animatedStyle,
      ]}
    >
      {design ? (
        <CardDesignBackground
          value={account.cardDesign}
          appearance={design}
          expanded={isExpanded}
          dimmed={!account.includeInTotals}
        />
      ) : null}
      <Pressable
        onPress={handleToggle}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.cardPressable}
      >
        {/* Peek row */}
        <View style={[styles.peekRow, { height: peekHeight }]}>
          <View style={styles.iconBadge}>
            {investment?.solo ? (
              <InvestmentLogo
                logoId={account.logoId ?? null}
                kind={investment.holdings[0]!.holding.kind}
                size={34}
              />
            ) : (
              <AccountLogo
                logoId={account.logoId}
                type={account.type}
                goalEmoji={account.goalEmoji}
                size={34}
              />
            )}
          </View>
          <View style={styles.peekNameCol}>
            <Text
              variant="bodyStrong"
              style={[
                { color: palette.balance, fontSize: 14, letterSpacing: -0.3 },
                palette.textShadow,
              ]}
              numberOfLines={1}
            >
              {account.name}
            </Text>
            {account.note ? (
              <Text
                variant="caption"
                style={[{ color: palette.metaValue, fontSize: 12 }, palette.textShadow]}
                numberOfLines={1}
              >
                {account.note}
              </Text>
            ) : null}
            {billingChips ? (
              <Animated.View
                style={[styles.billingChipRow, hasUnpaidStatement ? flashStyle : undefined]}
              >
                {billingChips.map((chip) => (
                  <View
                    key={chip}
                    style={[
                      styles.billingChip,
                      {
                        backgroundColor: hasUnpaidStatement ? urgentChipBackground : palette.badge,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.billingChipText,
                        { color: hasUnpaidStatement ? negativeColor : palette.metaValue },
                      ]}
                      numberOfLines={1}
                    >
                      {chip}
                    </Text>
                  </View>
                ))}
              </Animated.View>
            ) : null}
            {loanChips ? (
              <Animated.View
                style={[styles.billingChipRow, isRepaymentLate ? flashStyle : undefined]}
              >
                {loanChips.map((chip) => (
                  <View
                    key={chip}
                    style={[
                      styles.billingChip,
                      {
                        backgroundColor: isRepaymentLate ? urgentChipBackground : palette.badge,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.billingChipText,
                        { color: isRepaymentLate ? negativeColor : palette.metaValue },
                      ]}
                      numberOfLines={1}
                    >
                      {chip}
                    </Text>
                  </View>
                ))}
              </Animated.View>
            ) : null}
            {/* One holding is usually what the account is named after. */}
            {heldInvestments.length > 1 ? (
              <View style={styles.holdingLogoRow}>
                {heldInvestments.slice(0, CARD_HOLDING_LOGOS).map(({ holding }) => (
                  <InvestmentLogo
                    key={holding.id}
                    logoId={holding.logoId}
                    kind={holding.kind}
                    size={16}
                  />
                ))}
                {heldInvestments.length > CARD_HOLDING_LOGOS ? (
                  <Text style={[styles.billingChipText, { color: palette.metaValue }]}>
                    +{heldInvestments.length - CARD_HOLDING_LOGOS}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
          <View style={styles.peekBalanceCol}>
            {isLoan && loanSummary ? (
              <>
                <Text
                  variant="bodyStrong"
                  style={[
                    { color: palette.balance, fontSize: 16, letterSpacing: -0.5 },
                    palette.textShadow,
                  ]}
                >
                  {/* Everything still to hand over, interest included. The
                      balance owed, the figure the debt total above and the
                      bank statement use, is in the tile below. */}
                  {formatBalance(loanRemainingToPay)}
                </Text>
                <Text style={[styles.peekSubValue, { color: palette.meta }, palette.textShadow]}>
                  {I18n.t('accounts.loan.left_to_pay_label')}
                </Text>
                {loanMonthlyLabel ? (
                  <Text
                    style={[styles.peekSubValue, { color: palette.metaValue }, palette.textShadow]}
                  >
                    {loanMonthlyLabel}
                  </Text>
                ) : null}
              </>
            ) : isCredit && creditSummary ? (
              <Text
                variant="bodyStrong"
                style={[
                  { color: palette.balance, fontSize: 16, letterSpacing: -0.5 },
                  palette.textShadow,
                ]}
              >
                {formatBalance(creditSummary.payable + creditSummary.outstanding)}
              </Text>
            ) : (
              <Text
                variant="bodyStrong"
                style={[
                  {
                    // Hidden dots do not tell an overdrawn account from the rest.
                    color:
                      !hideBalances && isNegativeForDisplay(normalizedBalance)
                        ? negativeColor
                        : palette.balance,
                    fontSize: 16,
                    letterSpacing: -0.5,
                  },
                  palette.textShadow,
                ]}
              >
                {formatBalance(normalizedBalance)}
              </Text>
            )}
            {investmentGain?.gainRatio != null ? (
              <Text
                style={[
                  styles.peekSubValue,
                  // The mask does not tell a gain from a loss.
                  { color: hideBalances ? palette.meta : gainColor },
                  palette.textShadow,
                ]}
              >
                {hideBalances ? MASKED_BALANCE_VALUE : formatGainRatio(investmentGain.gainRatio)}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Expanded content */}
        {isExpanded ? (
          <Animated.View
            entering={FadeIn.duration(220).delay(60)}
            onLayout={(event) =>
              onExpandedLayout(peekHeight + event.nativeEvent.layout.height + CARD_BORDER_WIDTH * 2)
            }
          >
            <View style={[styles.divider, { backgroundColor: palette.divider }]} />

            <View style={styles.expandedBody}>
              {/* A loan or an investment has no row here: its group heads the
                  section, and the card's own figures already say what it is. */}
              {isLoan || investment ? null : (
                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Text style={[styles.metaLabel, { color: palette.meta }]}>
                      {I18n.t('accounts.account_group')}
                    </Text>
                    <Text variant="caption" style={{ color: palette.metaValue }} numberOfLines={1}>
                      {accountGroupLabel}
                    </Text>
                  </View>
                  <View style={[styles.metaItem, { alignItems: 'flex-end' }]}>
                    <Text style={[styles.metaLabel, { color: palette.meta }]}>
                      {I18n.t('accounts.type')}
                    </Text>
                    <View style={[styles.typeBadge, { backgroundColor: palette.badge }]}>
                      <Text
                        variant="label"
                        style={{
                          color: palette.badgeText,
                          fontSize: 9,
                          textTransform: 'uppercase',
                          letterSpacing: 0.8,
                        }}
                      >
                        {isCredit
                          ? I18n.t('accounts.type_credit')
                          : isLoan
                            ? I18n.t('accounts.type_loan')
                            : I18n.t('accounts.type_debit')}
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {isCredit && creditSummary ? (
                <>
                  <View style={styles.creditRow}>
                    <View style={[styles.creditBox, creditBoxSurface]}>
                      <Text style={[styles.creditLabel, { color: palette.meta }]}>
                        {I18n.t('accounts.payable')}
                      </Text>
                      {onRenderBalanceNode(creditSummary.payable, {
                        variant: 'caption',
                        textClassName: 'text-destructive',
                        iconColor: negativeColor,
                        color: palette.negative,
                        // Both boxes split the balance shown in the peek row,
                        // so they carry the card's own currency too.
                        currencyCode: account.currency,
                      })}
                    </View>
                    <View style={[styles.creditBox, creditBoxSurface]}>
                      <Text style={[styles.creditLabel, { color: palette.meta }]}>
                        {I18n.t('accounts.outstanding')}
                      </Text>
                      {/* Negative on an overpaid card: that is credit the
                          card holds, not money owed, so it is not drawn red.
                          Hidden balances keep the usual colour, so the mask
                          does not tell an overpaid card from one that owes. */}
                      {onRenderBalanceNode(
                        creditSummary.outstanding,
                        !hideBalances && isNegativeForDisplay(creditSummary.outstanding)
                          ? {
                              variant: 'caption',
                              iconColor: palette.balance,
                              color: palette.balance,
                              currencyCode: account.currency,
                            }
                          : {
                              variant: 'caption',
                              textClassName: 'text-destructive',
                              iconColor: negativeColor,
                              color: palette.negative,
                              currencyCode: account.currency,
                            },
                      )}
                    </View>
                  </View>
                </>
              ) : null}

              {isLoan && loanSummary ? (
                <View style={[styles.loanBlock, styles.loanBlockSpacing]}>
                  <View style={styles.loanProgress}>
                    <View style={styles.loanTrack}>
                      <View
                        style={[
                          styles.loanFill,
                          { backgroundColor: palette.accent, width: `${loanRepaidPercent}%` },
                        ]}
                      />
                    </View>
                    <View style={styles.loanLine}>
                      <Text style={[styles.loanLineText, { color: palette.accent }]}>
                        {I18n.t('accounts.loan.percent_repaid', { percent: loanRepaidPercent })}
                      </Text>
                      {loanPayoffLabel ? (
                        <Text
                          style={[styles.loanLineText, { color: palette.metaValue }]}
                          numberOfLines={1}
                        >
                          {loanPayoffLabel}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                  <View style={styles.loanRow}>
                    <View
                      style={[
                        styles.loanBox,
                        {
                          borderColor: `${palette.accent}30`,
                          backgroundColor: palette.panel ?? `${palette.accent}0F`,
                        },
                      ]}
                    >
                      <Text style={[styles.creditLabel, { color: palette.meta }]}>
                        {I18n.t('accounts.loan.paid_so_far_label')}
                      </Text>
                      {onRenderBalanceNode(loanPaidSoFar, {
                        variant: 'caption',
                        currencyCode: account.currency,
                        color: design ? palette.balance : undefined,
                      })}
                    </View>
                    <View
                      style={[
                        styles.loanBox,
                        {
                          borderColor: `${palette.accent}30`,
                          backgroundColor: palette.panel ?? `${palette.accent}0F`,
                        },
                      ]}
                    >
                      <Text style={[styles.creditLabel, { color: palette.meta }]}>
                        {I18n.t('accounts.loan.balance_owed_label')}
                      </Text>
                      {/* Owed today, without the interest still to come: the
                          figure the debt total above and the bank statement
                          show. What is left to pay with interest heads the
                          card. */}
                      {onRenderBalanceNode(loanSummary.progress.remaining, {
                        variant: 'caption',
                        currencyCode: account.currency,
                        color: design ? palette.balance : undefined,
                      })}
                    </View>
                  </View>
                  <View style={styles.loanFooter}>
                    {/* Only once there is something worth reading. A loan run
                        to the letter still drifts a fraction ahead of its own
                        schedule, because the instalment is rounded up to whole
                        cents; across a 30 year mortgage that is worth well
                        under one unit of currency, so a whole unit is the floor
                        that separates rounding from an actual overpayment. */}
                    {loanInterestSaved != null && loanInterestSaved >= 1 ? (
                      <View style={styles.loanLine}>
                        <Text style={[styles.loanLineText, { color: palette.metaValue }]}>
                          {I18n.t('accounts.loan.interest_saved_label')}
                        </Text>
                        {/* Through formatBalance like every other figure on
                            the card, so it masks with the rest when balances
                            are hidden and reads as hours in time display
                            mode. */}
                        <Text
                          style={[
                            styles.loanLineText,
                            styles.loanLineValue,
                            { color: palette.accent },
                          ]}
                          numberOfLines={1}
                        >
                          {formatBalance(loanInterestSaved)}
                        </Text>
                      </View>
                    ) : null}
                    <Text style={[styles.loanLineText, { color: palette.meta }]} numberOfLines={1}>
                      {loanStatusLabel}
                    </Text>
                  </View>
                </View>
              ) : null}

              {investment && investmentGain ? (
                <View style={[styles.loanBlock, styles.loanBlockSpacing]}>
                  {investment.solo ? null : (
                    <AllocationBar
                      slices={allocationOf(
                        heldInvestments.map(({ holding, value }) => ({
                          kind: holding.kind,
                          value,
                        })),
                        investment.cash,
                      )}
                      legend={false}
                    />
                  )}
                  <View style={styles.loanRow}>
                    {(
                      [
                        ['investments.invested', investmentGain.invested, undefined],
                        ['investments.gain', investmentGain.gain, gainColor],
                      ] as const
                    ).map(([label, amount, color]) => (
                      <View
                        key={label}
                        style={[
                          styles.loanBox,
                          {
                            borderColor: `${palette.accent}30`,
                            backgroundColor: palette.panel ?? `${palette.accent}0F`,
                          },
                        ]}
                      >
                        <Text style={[styles.creditLabel, { color: palette.meta }]}>
                          {I18n.t(label)}
                        </Text>
                        {onRenderBalanceNode(amount, {
                          variant: 'caption',
                          currencyCode: account.currency,
                          // Hidden balances keep the usual colour, so the mask
                          // does not tell a gain from a loss.
                          color: hideBalances
                            ? palette.balance
                            : (color ?? (design ? palette.balance : undefined)),
                        })}
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              <View style={styles.ctaRow}>
                <Pressable
                  onPress={(event) => {
                    event.stopPropagation();
                    onViewTransactions();
                  }}
                  style={[
                    styles.ctaButton,
                    {
                      flex: 1,
                      backgroundColor: palette.panel ?? `${palette.accent}18`,
                      borderColor: `${palette.accent}30`,
                    },
                  ]}
                >
                  <Text variant="bodyStrong" style={{ color: palette.accent, fontSize: 13 }}>
                    {I18n.t(
                      !investment
                        ? 'accounts.view_transactions'
                        : investment.solo
                          ? 'investments.view_investment'
                          : 'investments.view_holdings',
                    )}
                  </Text>
                </Pressable>
                {isCredit || (isLoan && !loanSummary?.progress.isPaidOff) ? (
                  <Pressable
                    onPress={(event) => {
                      event.stopPropagation();
                      onPayAccount();
                    }}
                    style={[
                      styles.payButton,
                      {
                        backgroundColor: palette.panel ?? `${themeColors.accent}20`,
                        borderColor: design ? palette.border : `${themeColors.accent}40`,
                      },
                    ]}
                  >
                    <Text
                      variant="bodyStrong"
                      style={{ color: design ? palette.accent : themeColors.accent, fontSize: 13 }}
                    >
                      {I18n.t('accounts.pay')}
                    </Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={(event) => {
                    event.stopPropagation();
                    onEditAccount();
                  }}
                  style={[
                    styles.editButton,
                    {
                      backgroundColor: palette.panel ?? `${palette.accent}12`,
                      borderColor: `${palette.accent}25`,
                    },
                  ]}
                >
                  <Settings size={15} color={palette.accent} />
                </Pressable>
              </View>
            </View>
          </Animated.View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

// SectionStack — one group's card stack

interface SectionStackProps {
  section: GroupSection;
  expandedAccountId: string | null;
  onToggleAccount: (accountId: string) => void;
  onOpenAccount: (accountId: string) => void;
  onEditAccount: (accountId: string) => void;
  onPayAccount: (accountId: string) => void;
  onRenderBalanceNode: AccountCardStackProps['onRenderBalanceNode'];
  balanceMap: Map<string, number>;
  creditSummaryByAccountId: Map<string, CreditSummary>;
  loanSummaryByAccountId: Map<string, LoanCardSummary>;
  investmentByAccountId: ReadonlyMap<string, InvestmentAccountView>;
  hideBalances: boolean;
  settings: UserSettings;
  trueHourlyRate: number;
  isDark: boolean;
}

function SectionStack({
  section,
  expandedAccountId,
  onToggleAccount,
  onOpenAccount,
  onEditAccount,
  onPayAccount,
  onRenderBalanceNode,
  balanceMap,
  creditSummaryByAccountId,
  loanSummaryByAccountId,
  investmentByAccountId,
  hideBalances,
  settings,
  trueHourlyRate,
  isDark,
}: SectionStackProps) {
  const expandedLocalIndex = section.accounts.findIndex((a) => a.id === expandedAccountId);
  // Open heights as laid out, by account. Kept after a card closes so it
  // reopens at its size straight away.
  const [measuredHeights, setMeasuredHeights] = useState<Record<string, number>>({});
  const handleExpandedLayout = useCallback((accountId: string, height: number) => {
    setMeasuredHeights((current) =>
      // Sub-pixel jitter between layouts is not a new height.
      current[accountId] != null && Math.abs(current[accountId] - height) < 0.5
        ? current
        : { ...current, [accountId]: height },
    );
  }, []);
  const collapsedPeekOf = useCallback(
    (account: Account) => peekHeightOf(account, investmentByAccountId.get(account.id) ?? null),
    [investmentByAccountId],
  );
  const expandedHeightOf = useCallback(
    (account: Account) =>
      measuredHeights[account.id] ?? getExpandedHeight(account, collapsedPeekOf(account)),
    [collapsedPeekOf, measuredHeights],
  );

  const { positions, containerHeight } = useMemo(() => {
    const pos: number[] = [];
    let y = 0;
    for (let i = 0; i < section.accounts.length; i++) {
      pos.push(y);
      if (expandedLocalIndex === i) {
        y += expandedHeightOf(section.accounts[i]!);
      } else {
        y += collapsedPeekOf(section.accounts[i]!);
      }
    }
    const lastIsExpanded = expandedLocalIndex === section.accounts.length - 1;
    if (!lastIsExpanded) {
      y += CARD_BODY_HEIGHT;
    }
    return { positions: pos, containerHeight: y };
  }, [section.accounts, expandedLocalIndex, collapsedPeekOf, expandedHeightOf]);

  return (
    <AnimatedContainer targetHeight={containerHeight}>
      {section.accounts.map((account, index) => {
        const palette = getCardPalette(account, index, isDark);
        const bal = balanceMap.get(account.id) ?? account.startingBalance;
        const creditSummary =
          account.type === 'credit' ? (creditSummaryByAccountId.get(account.id) ?? null) : null;
        const loanSummary =
          account.type === 'loan' ? (loanSummaryByAccountId.get(account.id) ?? null) : null;
        const groupLabel = account.accountGroup?.trim() || String(I18n.t('common.ungrouped'));

        return (
          <StackCard
            key={account.id}
            account={account}
            balance={bal}
            creditSummary={creditSummary}
            loanSummary={loanSummary}
            investment={investmentByAccountId.get(account.id) ?? null}
            basePalette={palette}
            isDark={isDark}
            isExpanded={expandedAccountId === account.id}
            targetTop={positions[index]!}
            cardIndex={index}
            totalCards={section.accounts.length}
            onToggle={() => onToggleAccount(account.id)}
            onViewTransactions={() => onOpenAccount(account.id)}
            onEditAccount={() => onEditAccount(account.id)}
            onPayAccount={() => onPayAccount(account.id)}
            onRenderBalanceNode={onRenderBalanceNode}
            hideBalances={hideBalances}
            settings={settings}
            trueHourlyRate={trueHourlyRate}
            accountGroupLabel={groupLabel}
            expandedHeight={expandedHeightOf(account)}
            onExpandedLayout={(height) => handleExpandedLayout(account.id, height)}
          />
        );
      })}
    </AnimatedContainer>
  );
}

// Show archived: the section fades up into place and the toggle under it
// glides down. Hide archived: the section folds its height away while fading,
// and only then unmounts. Pulling it out of the layout at once (a plain
// exiting animation) made the scroll view snap up a whole section in one frame
// while a fading copy and the sliding toggle moved over the snapped content.
// Folding the height lets the scroll position and the toggle follow it frame
// by frame. Both follow the system Reduce Motion setting.
const ARCHIVED_SECTION_ID = 'group-archived';
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
const ARCHIVED_SECTION_ENTER = FadeInDown.duration(260).easing(EASE_OUT);
const ARCHIVED_SECTION_COLLAPSE = {
  duration: 280,
  easing: EASE_OUT,
  reduceMotion: ReduceMotion.System,
};
const ARCHIVED_SECTION_GAP = spacing.lg;
const ARCHIVED_TOGGLE_LAYOUT = LinearTransition.duration(260).easing(EASE_IN_OUT);

/**
 * The archived section's wrapper. It lays out naturally until `collapsing`,
 * then animates its own height (measured while open) and opacity to zero and
 * calls `onCollapsed`, which unmounts it. The gap above it is padding rather
 * than margin so it folds away with the rest.
 */
function ArchivedSectionReveal({
  collapsing,
  onCollapsed,
  gap,
  children,
}: {
  collapsing: boolean;
  onCollapsed: () => void;
  gap: boolean;
  children: React.ReactNode;
}) {
  const progress = useSharedValue(1);
  const openHeight = useSharedValue(0);

  useEffect(() => {
    if (!collapsing) return;
    progress.set(
      withTiming(0, ARCHIVED_SECTION_COLLAPSE, (finished) => {
        if (finished) scheduleOnRN(onCollapsed);
      }),
    );
  }, [collapsing, onCollapsed, progress]);

  // A section replaced mid-fold (Show tapped again) must not report its fold
  // as done: that would unmount the fresh section that replaced it.
  useEffect(() => () => cancelAnimation(progress), [progress]);

  // Untouched while open, so the section still grows when a card in it opens.
  const collapseStyle = useAnimatedStyle(() => {
    const value = progress.get();
    if (value >= 1) return {};
    // The gap folds too: a view never gets shorter than its own padding, so a
    // fixed gap would stop the fold short and then vanish in a single frame.
    return {
      height: openHeight.get() * value,
      paddingTop: gap ? ARCHIVED_SECTION_GAP * value : 0,
      opacity: value,
      overflow: 'hidden',
    };
  });

  return (
    <Animated.View
      entering={ARCHIVED_SECTION_ENTER}
      style={[gap ? styles.archivedSectionGap : undefined, collapseStyle]}
      onLayout={(event) => {
        if (!collapsing) openHeight.set(event.nativeEvent.layout.height);
      }}
    >
      {children}
    </Animated.View>
  );
}

export function AccountCardStack({
  accounts,
  archivedAccounts,
  accountGroups,
  balanceMap,
  convertedBalanceMap,
  totalsCurrency,
  creditSummaryByAccountId,
  loanSummaryByAccountId,
  investmentByAccountId,
  scrollViewRef,
  settings,
  trueHourlyRate,
  hideBalances,
  hideGroupTotals,
  onOpenAccount,
  onEditAccount,
  onPayAccount,
  onRenderBalanceNode,
  columns = 1,
  contentMaxWidth,
  header,
}: AccountCardStackProps) {
  const resolvedTheme = useResolvedTheme();
  const isDark = resolvedTheme === 'dark';
  const themeColors = useThemeColors();
  // Base spacing.lg, not the full 100px flow-mode clearance — the nav inset
  // already covers the bar, so stacking both over-pads the scroll end.
  const bottomNavInset = useSettingsBottomNavInset(spacing.lg);
  const reportBottomNavScroll = useBottomNavScrollReporter();
  const [expandedAccountId, setExpandedAccountId] = useState<string | null>(null);

  const handleToggle = useCallback((accountId: string) => {
    setExpandedAccountId((current) => (current === accountId ? null : accountId));
  }, []);

  // `showArchived` is what the toggle asks for; `archivedMounted` keeps the
  // section on screen while it folds away after a hide. `revealKey` gives a
  // show tapped mid-fold a fresh section rather than one stuck half folded.
  const [showArchived, setShowArchived] = useState(false);
  const [archivedMounted, setArchivedMounted] = useState(false);
  const [revealKey, setRevealKey] = useState(0);
  const archivedCount = archivedAccounts?.length ?? 0;
  const collapsingArchived = archivedMounted && !showArchived;
  // With nothing archived the section and its toggle are gone, possibly
  // mid-fold; start over closed so the next archived account is not shown
  // folding, or already open.
  useEffect(() => {
    if (archivedCount > 0) return;
    setShowArchived(false);
    setArchivedMounted(false);
  }, [archivedCount]);
  const handleArchivedCollapsed = useCallback(() => setArchivedMounted(false), []);
  const toggleArchived = useCallback(() => {
    if (showArchived) {
      setShowArchived(false);
      return;
    }
    if (archivedMounted) setRevealKey((key) => key + 1);
    setShowArchived(true);
    setArchivedMounted(true);
  }, [archivedMounted, showArchived]);

  const sections = useMemo(() => {
    const groupNames = new Set(accountGroups.map((g) => g.name));
    const buckets = new Map<string, Account[]>();

    for (const account of accounts) {
      const key = account.accountGroup?.trim() || '__ungrouped__';
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.push(account);
      } else {
        buckets.set(key, [account]);
      }
    }

    const result: GroupSection[] = [];

    for (const group of accountGroups) {
      const list = buckets.get(group.name);
      if (list && list.length > 0) {
        result.push({ id: group.id, label: group.name, accounts: list });
      }
    }

    for (const [key, list] of buckets) {
      if (key === '__ungrouped__' || groupNames.has(key)) continue;
      result.push({ id: `group-${key}`, label: key, accounts: list });
    }

    const ungrouped = buckets.get('__ungrouped__');
    if (ungrouped && ungrouped.length > 0) {
      result.push({
        id: 'group-ungrouped',
        label: String(I18n.t('common.ungrouped')),
        accounts: ungrouped,
      });
    }

    if (archivedMounted && archivedAccounts && archivedAccounts.length > 0) {
      result.push({
        id: ARCHIVED_SECTION_ID,
        label: String(I18n.t('accounts.archived_section')),
        accounts: archivedAccounts,
      });
    }

    return result;
  }, [accounts, accountGroups, archivedAccounts, archivedMounted]);

  const renderSection = (section: GroupSection, indexInColumn: number) => {
    const sectionTotal = normalizeMoneyAmount(
      section.accounts.reduce((sum, a) => {
        if (!a.includeInTotals) return sum;
        // In one currency, so a group mixing them totals correctly.
        const bal = convertedBalanceMap.get(a.id) ?? balanceMap.get(a.id) ?? a.startingBalance;
        return sum + getNetAssetContribution(a.type, bal);
      }, 0),
    );
    const sectionTotalLabel = hideGroupTotals
      ? MASKED_BALANCE_VALUE
      : formatAmount(sectionTotal, settings, {
          showSign: false,
          trueHourlyRate,
          currencyCode: totalsCurrency,
        });

    const content = (
      <>
        <View style={styles.sectionHeader}>
          <Text variant="label" tone="muted" style={styles.sectionLabel}>
            {section.label}
          </Text>
          <Text
            variant="label"
            tone="muted"
            style={[
              styles.sectionLabel,
              {
                color:
                  !hideGroupTotals && isNegativeForDisplay(sectionTotal)
                    ? themeColors.error
                    : themeColors.success,
              },
            ]}
          >
            {sectionTotalLabel}
          </Text>
        </View>
        <SectionStack
          section={section}
          expandedAccountId={expandedAccountId}
          onToggleAccount={handleToggle}
          onOpenAccount={onOpenAccount}
          onEditAccount={onEditAccount}
          onPayAccount={onPayAccount}
          onRenderBalanceNode={onRenderBalanceNode}
          balanceMap={balanceMap}
          creditSummaryByAccountId={creditSummaryByAccountId}
          loanSummaryByAccountId={loanSummaryByAccountId}
          investmentByAccountId={investmentByAccountId}
          hideBalances={hideBalances}
          settings={settings}
          trueHourlyRate={trueHourlyRate}
          isDark={isDark}
        />
      </>
    );

    if (section.id === ARCHIVED_SECTION_ID) {
      return (
        <ArchivedSectionReveal
          key={`${section.id}-${revealKey}`}
          collapsing={collapsingArchived}
          onCollapsed={handleArchivedCollapsed}
          gap={indexInColumn > 0}
        >
          {content}
        </ArchivedSectionReveal>
      );
    }
    return (
      <View key={section.id} style={indexInColumn > 0 ? styles.sectionGap : undefined}>
        {content}
      </View>
    );
  };

  // Two columns (iPad, the open Duo): each group goes into the shorter
  // column, in order, so the two columns end near the same height. Screen
  // readers read the left column first, then the right.
  const sectionColumns = useMemo(() => {
    if (columns !== 2) return null;
    const result: GroupSection[][] = [[], []];
    const heights = [0, 0];
    for (const section of sections) {
      const target = heights[0] <= heights[1] ? 0 : 1;
      result[target].push(section);
      heights[target] += SECTION_HEADER_WEIGHT + section.accounts.length;
    }
    return result;
  }, [columns, sections]);

  return (
    <ScrollView
      ref={scrollViewRef}
      contentContainerStyle={[
        styles.scrollContent,
        contentMaxWidth != null && {
          maxWidth: contentMaxWidth,
          width: '100%',
          alignSelf: 'center',
        },
        bottomNavInset,
      ]}
      showsVerticalScrollIndicator={false}
      onScroll={reportBottomNavScroll}
      scrollEventThrottle={32}
    >
      {header}
      {sectionColumns ? (
        <View style={styles.columns}>
          {sectionColumns.map((column, columnIndex) => (
            <View key={columnIndex} style={styles.column}>
              {column.map(renderSection)}
            </View>
          ))}
        </View>
      ) : (
        sections.map(renderSection)
      )}

      {archivedCount > 0 ? (
        // No layout transition while the section folds: the toggle follows the
        // shrinking layout frame by frame, and a transition would restart on
        // every one of them.
        <Animated.View
          layout={collapsingArchived ? undefined : ARCHIVED_TOGGLE_LAYOUT}
          style={styles.archivedToggle}
        >
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              toggleArchived();
            }}
            accessibilityRole="button"
            accessibilityState={{ expanded: showArchived }}
            className="self-center rounded-full border border-border/40 bg-card px-4 py-2.5"
          >
            <Text variant="caption" tone="muted">
              {I18n.t(
                showArchived ? 'accounts.hide_archived_action' : 'accounts.show_archived_action',
                { count: archivedCount },
              )}
            </Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </ScrollView>
  );
}

function AnimatedContainer({
  targetHeight,
  children,
}: {
  targetHeight: number;
  children: React.ReactNode;
}) {
  const heightAnim = useSharedValue(targetHeight);

  useEffect(() => {
    heightAnim.value = withSpring(targetHeight, springPresets.gentle);
  }, [targetHeight, heightAnim]);

  const animatedStyle = useAnimatedStyle(() => ({
    height: heightAnim.value,
  }));

  return <Animated.View style={[styles.stackContainer, animatedStyle]}>{children}</Animated.View>;
}

const SCROLL_CONTENT_BOTTOM_PADDING = 100;
/** A group's header and front card, in account rows, for balancing columns. */
const SECTION_HEADER_WEIGHT = 3;

const LOAN_TRACK_HEIGHT = 6;

const styles = StyleSheet.create({
  loanBlock: {
    gap: 12,
  },
  loanBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  loanRow: {
    flexDirection: 'row',
    gap: 8,
  },
  loanBlockSpacing: {
    marginBottom: 14,
  },
  loanProgress: {
    gap: 8,
  },
  loanLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  loanLineText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: FONT.medium,
    fontWeight: '500',
    flexShrink: 1,
  },
  loanLineValue: {
    fontFamily: FONT.semibold,
    fontWeight: '600',
  },
  loanFooter: {
    gap: 4,
  },
  loanTrack: {
    height: LOAN_TRACK_HEIGHT,
    borderRadius: LOAN_TRACK_HEIGHT / 2,
    backgroundColor: 'rgba(128,128,128,0.18)',
    overflow: 'hidden',
  },
  loanFill: {
    height: '100%',
    borderRadius: LOAN_TRACK_HEIGHT / 2,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: SCROLL_CONTENT_BOTTOM_PADDING,
  },
  sectionGap: {
    marginTop: spacing.lg,
  },
  archivedToggle: {
    marginTop: 20,
  },
  archivedSectionGap: {
    paddingTop: ARCHIVED_SECTION_GAP,
  },
  columns: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  column: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xxs,
    paddingBottom: spacing.xs,
  },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  stackContainer: {
    position: 'relative',
  },
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: CARD_BORDER_WIDTH,
    overflow: 'hidden',
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  cardPressable: {
    flex: 1,
    paddingHorizontal: 18,
  },
  peekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: PEEK_HEIGHT,
    gap: 10,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peekNameCol: {
    flex: 1,
  },
  holdingLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  billingChipRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 3,
  },
  billingChip: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexShrink: 1,
  },
  billingChipText: {
    fontSize: 9,
    lineHeight: 11,
    letterSpacing: 0.2,
    fontFamily: FONT.semibold,
    fontWeight: '600',
  },
  peekBalanceCol: {
    alignItems: 'flex-end',
  },
  peekSubValue: {
    fontSize: 11,
    lineHeight: 14,
    marginTop: 2,
    fontFamily: FONT.semibold,
    fontWeight: '600',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: -18,
    paddingHorizontal: 18,
    marginTop: 2,
  },
  expandedBody: {
    paddingTop: 14,
    paddingBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 4,
    fontFamily: FONT.semibold,
    fontWeight: '600',
  },
  typeBadge: {
    alignSelf: 'flex-end',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  creditRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  creditBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(224,107,99,0.06)',
  },
  creditLabel: {
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 4,
    fontFamily: FONT.semibold,
    fontWeight: '600',
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  editButton: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
  payButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
});
