import {
  ArrowDownWideNarrow,
  CalendarDays,
  Repeat,
  Settings2,
  TrendingUp,
} from 'lucide-react-native';
import React, { useCallback, useDeferredValue, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '~/components/feedback/EmptyState';
import { ADD_FAB_BOTTOM_GAP, ADD_FAB_SIZE, AddFabButton } from '~/components/navigation/AddFab';
import { useBottomNavContentInset } from '~/components/navigation/BottomNavMinimize';
import { EdgeSwipeBackContainer } from '~/components/navigation/EdgeSwipeBackContainer';
import {
  HeaderIconButton,
  SETTINGS_HORIZONTAL_PADDING,
  SETTINGS_LIST_BOTTOM_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp, useTransactions } from '~/context/AppContext';
import { getCalendarWeekdayLabels } from '~/features/calendar/lib/calendarBuild';
import {
  type HoldingMenuItem,
  HoldingMenuSheet,
} from '~/features/investments/components/HoldingMenuSheet';
import { countRepeating } from '~/features/investments/lib/contributions';
import { soloAccountIds } from '~/features/investments/lib/soloInvestments';
import {
  CalendarPage,
  calendarPageHeight,
} from '~/features/settings/components/recurringCalendar/CalendarPage';
import {
  useCalendarPaper,
  weekStartOf,
} from '~/features/settings/components/recurringCalendar/calendarPaper';
import type { ChargeArt } from '~/features/settings/components/recurringCalendar/ChargeSticker';
import {
  FlipCalendar,
  type FlipCalendarHandle,
} from '~/features/settings/components/recurringCalendar/FlipCalendar';
import type { PageLinks } from '~/features/settings/components/recurringCalendar/PageControls';
import { RecurringHeadline } from '~/features/settings/components/RecurringHeadline';
import { RecurringRow, type RecurringRowProps } from '~/features/settings/components/RecurringRow';
import { formatCadence } from '~/features/settings/lib/recurringCadence';
import {
  contributionRuleId,
  contributionRules,
  contributionRuns,
} from '~/features/settings/lib/recurringContributions';
import {
  buildRecurringMonth,
  collectRecurringRuns,
  groupChargesByRule,
  paidTotalOf,
  type RecurringCharge,
  type RecurringChargeGroup,
  type RecurringMonth,
  rowDayOf,
} from '~/features/settings/lib/recurringMonth';
import {
  NO_RECURRING_RULE_FEE,
  recurringRuleChargesFee,
} from '~/features/transactions/lib/transferFee';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { contributionDaysAdded } from '~/lib/repositories/investmentContributions';
import { triggerHaptic } from '~/services/haptics';
import type { RecurringTransactionRule } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { convert } from '~/utils/currency';
import { dateFormat } from '~/utils/dateFormat';
import {
  addFinancialMonths,
  financialMonthAnchorForToday,
  financialMonthKeyForDate,
  financialMonthOffsetForDayKey,
  financialYearEndForDate,
  monthCycleOf,
} from '~/utils/financialMonth';
import {
  dateFromDayKeyLocal,
  dayKeyFromDateLocal,
  dayKeyFromIsoLocal,
  formatAmount,
} from '~/utils/formatters';
import {
  recurringAmountPerMonth,
  recurringExpenseDueBetween,
  recurringMonthlyExpenseTotal,
} from '~/utils/recurringRules';
import { compareText } from '~/utils/transactionSorting';

const MS_PER_DAY = 86_400_000;
/** Space between the + and the home indicator, on the root-stack page (no bar there). */
const FAB_BOTTOM_GAP = 12;
/** The calendar's widest page: on a tablet it stays a calendar, not a poster. */
const CALENDAR_MAX_WIDTH = 460;
/** Room over the rings, which a turning page swings into. */
const CALENDAR_HEADROOM = 168;
/** From the headline's block to the page's top edge. */
const CALENDAR_GAP = 26;
/** How far ahead the calendar turns. */
const MONTHS_AHEAD = 36;
/** How long after a change its new rows still fade in. */
const ROWS_CHANGE_MS = 700;
/** A date this close needs no year, even across New Year. */
const YEARLESS_DAYS = 300;
const ROW_SHUFFLE = LinearTransition.springify().mass(0.9).stiffness(210).damping(24);

function daysBetweenDayKeys(from: string, to: string): number {
  return Math.round(
    (dateFromDayKeyLocal(to).getTime() - dateFromDayKeyLocal(from).getTime()) / MS_PER_DAY,
  );
}

/** "Today", "Tomorrow" or "Mon, Dec 28", with the year once that could be misread. */
function formatRunDay(dayKey: string, todayKey: string): string {
  const days = daysBetweenDayKeys(todayKey, dayKey);
  if (days === 0) return I18n.t('common.today');
  if (days === 1) return I18n.t('recurring.due_tomorrow');
  return dateFormat(
    Math.abs(days) < YEARLESS_DAYS
      ? { weekday: 'short', month: 'short', day: 'numeric' }
      : { month: 'short', day: 'numeric', year: 'numeric' },
  ).format(dateFromDayKeyLocal(dayKey));
}

function monthName(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  return dateFormat({ month: 'long' }).format(new Date(year!, month! - 1, 1));
}

type SortOrder = 'date' | 'amount';

type ListRow =
  | { kind: 'section'; key: string; label: string }
  | { kind: 'rule'; key: string; row: RecurringRowProps };

interface RecurringScreenProps {
  /** Omitted when the page sits in the bottom bar, which hides the back button. */
  onBack?: () => void;
  onOpenEditor: (ruleId?: string) => void;
  /** The gear in the header: Recurring settings. */
  onOpenSettings: () => void;
  useNativeBackGesture?: boolean;
}

export function RecurringScreen({
  onBack,
  onOpenEditor,
  onOpenSettings,
  useNativeBackGesture = false,
}: RecurringScreenProps) {
  const themeColors = useThemeColors();
  // The + sits bottom right like Home's: above the floating bar in the tab
  // shell, above the home indicator on the root-stack page (no bar there).
  const navInset = useBottomNavContentInset();
  const { bottom: safeBottom } = useSafeAreaInsets();
  // Over the bar it sits in the same place as Home's +.
  const fabBottom = navInset > 0 ? navInset + ADD_FAB_BOTTOM_GAP : safeBottom + FAB_BOTTOM_GAP;
  // The last card can scroll clear of the +.
  const listBottomPadding = fabBottom + ADD_FAB_SIZE + SETTINGS_LIST_BOTTOM_PADDING;
  const {
    settings,
    accounts,
    recurringRules: storedRules,
    instalmentPlans,
    investmentHoldings,
    investmentEntries,
    getCategoryById,
    getTrueHourlyRateForDate,
    rateTable,
  } = useApp();
  const { transactions } = useTransactions();
  // A fee the runner will not write (its paying account became a loan or is
  // gone) is neither shown nor counted. Keyed on the accounts' types, not the
  // accounts, whose list changes with every balance refresh.
  const accountTypesKey = useMemo(
    () => accounts.map((account) => `${account.id}:${account.type}`).join(','),
    [accounts],
  );
  const accountsRef = useRef(accounts);
  accountsRef.current = accounts;
  const ownRules = useMemo(() => {
    if (!storedRules.some((rule) => rule.feeAmount != null)) return storedRules;
    const solo = soloAccountIds(investmentHoldings);
    const accountById = new Map(
      accountsRef.current.map((account) => [
        account.id,
        { type: account.type, solo: solo.has(account.id) },
      ]),
    );
    return storedRules.map((rule) =>
      rule.feeAmount != null && !recurringRuleChargesFee(rule, (id) => accountById.get(id))
        ? { ...rule, ...NO_RECURRING_RULE_FEE }
        : rule,
    );
    // accountTypesKey stands in for the accounts: only their types matter here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountTypesKey, investmentHoldings, storedRules]);
  const monthCycle = monthCycleOf(settings);
  // Changed on the screen over this one, which should not wait for these pages.
  const design = useDeferredValue(settings.recurringCalendarDesign);
  const weekStartsOn = weekStartOf(design, settings.weekStartsOn);
  const { checkLimit } = useProGate();

  /** Months from today's: the page the headline and the list describe. */
  const [shownOffset, setShownOffset] = useState(0);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('date');
  const calendarRef = useRef<FlipCalendarHandle>(null);
  const touched = useSharedValue<string | null>(null);

  const todayKey = dayKeyFromDateLocal(new Date());
  /** The rules, and the money investments are given by themselves. */
  const recurringRules = useMemo(() => {
    const contributions = contributionRules(investmentHoldings, todayKey, contributionDaysAdded);
    return contributions.length > 0 ? [...ownRules, ...contributions] : ownRules;
  }, [investmentHoldings, ownRules, todayKey]);

  const hourlyRate = useMemo(
    () => getTrueHourlyRateForDate(new Date().toISOString()),
    [getTrueHourlyRateForDate],
  );

  const reportingCurrency = settings.currencyCode;

  // A rule stores the currency it was entered in, which is not always the
  // reporting currency (e.g. an RM car loan on a Malaysian account while the
  // app reports in SGD). Anything that is summed or shown next to the main
  // currency symbol has to be converted first.
  const toReporting = useCallback(
    (amount: number, currency: string) =>
      currency === reportingCurrency
        ? amount
        : convert(amount, currency, reportingCurrency, rateTable).value,
    [rateTable, reportingCurrency],
  );

  /**
   * Format an amount held in `currency`. Money mode keeps the rule's own
   * currency symbol; time mode converts to the reporting currency first,
   * because the hourly rate is expressed in that currency.
   */
  const formatValue = useCallback(
    (amount: number, currency: string = reportingCurrency, rate: number = hourlyRate) => {
      const formatSettings = {
        currencySymbol: settings.currencySymbol,
        displayMode: settings.displayMode,
        workdayDisplayEnabled: settings.workdayDisplayEnabled,
        workingHoursPerDay: settings.workingHoursPerDay,
      };
      if (settings.displayMode === 'time' && rate > 0) {
        return formatAmount(toReporting(amount, currency), formatSettings, {
          showSign: false,
          trueHourlyRate: rate,
        });
      }
      return formatAmount(amount, formatSettings, {
        showSign: false,
        trueHourlyRate: rate,
        // Only override the symbol for foreign amounts: the reporting symbol is
        // user-configurable and may differ from the ISO default.
        currencyCode: currency === reportingCurrency ? undefined : currency,
      });
    },
    [
      settings.currencySymbol,
      settings.displayMode,
      settings.workdayDisplayEnabled,
      settings.workingHoursPerDay,
      hourlyRate,
      reportingCurrency,
      toReporting,
    ],
  );

  const monthlyExpense = useMemo(
    () => recurringMonthlyExpenseTotal(recurringRules, toReporting),
    [recurringRules, toReporting],
  );

  /** Still to be charged from today to the end of this year (see `financialYearEndForDate`). */
  const dueThisYear = useMemo(
    () =>
      recurringExpenseDueBetween(
        recurringRules,
        todayKey,
        dayKeyFromDateLocal(financialYearEndForDate(dateFromDayKeyLocal(todayKey), monthCycle)),
        toReporting,
      ),
    [monthCycle, recurringRules, todayKey, toReporting],
  );

  const planRuleIds = useMemo(
    () => new Set(instalmentPlans.map((plan) => plan.rule.id)),
    [instalmentPlans],
  );
  const runs = useMemo(
    () => [
      ...collectRecurringRuns(transactions, planRuleIds, toReporting),
      ...contributionRuns(
        investmentEntries,
        investmentHoldings,
        new Map(transactions.map((transaction) => [transaction.id, transaction])),
      ),
    ],
    [investmentEntries, investmentHoldings, planRuleIds, toReporting, transactions],
  );

  const monthKeyAt = useCallback(
    (offset: number) =>
      financialMonthKeyForDate(
        addFinancialMonths(financialMonthAnchorForToday(monthCycle), offset, monthCycle),
        monthCycle,
      ),
    // todayKey stands in for "today", which the anchor reads from the clock.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [monthCycle, todayKey],
  );
  /** Back as far as the first charge on record. */
  const firstOffset = useMemo(() => {
    const earliest = runs.reduce(
      (first, run) => (run.dayKey < first ? run.dayKey : first),
      todayKey,
    );
    return Math.min(0, financialMonthOffsetForDayKey(monthKeyAt(0), earliest, monthCycle) ?? 0);
  }, [monthCycle, monthKeyAt, runs, todayKey]);

  /** Months are built as their pages come up, and kept until the data changes. */
  const monthAt = useMemo(() => {
    const built = new Map<number, RecurringMonth>();
    return (offset: number): RecurringMonth => {
      const known = built.get(offset);
      if (known) return known;
      const month = buildRecurringMonth({
        monthKey: monthKeyAt(offset),
        monthCycle,
        weekStartsOn,
        todayKey,
        rules: recurringRules,
        runs,
        convertToReporting: toReporting,
      });
      built.set(offset, month);
      return month;
    };
  }, [monthCycle, monthKeyAt, recurringRules, runs, toReporting, todayKey, weekStartsOn]);
  const month = monthAt(shownOffset);
  /**
   * The day filter in force. Derived, so that deleting, pausing or moving the
   * last commitment on the selected day falls back to the whole month.
   */
  const activeDayKey =
    selectedDayKey && month.charges.some((charge) => charge.dayKey === selectedDayKey)
      ? selectedDayKey
      : null;

  const paper = useCalendarPaper(design);
  const { contentWidth } = useDeviceLayout();
  const columnWidth = contentWidth - SETTINGS_HORIZONTAL_PADDING * 2;
  const calendarWidth = Math.min(columnWidth, CALENDAR_MAX_WIDTH);
  const pageHeight = calendarPageHeight(
    Math.max(...[-1, 0, 1].map((step) => monthAt(shownOffset + step).weeks.length)),
  );

  /** Rows fade in for a moment after the list changes, not whenever one scrolls in. */
  const rowsChangedAt = useRef(0);
  const announceRows = useCallback(() => {
    rowsChangedAt.current = Date.now();
  }, []);

  const showMonth = useCallback(
    (offset: number) => {
      announceRows();
      setShownOffset(offset);
      setSelectedDayKey(null);
    },
    [announceRows],
  );
  /** Narrows the list to a day, or back to the month when it was that day already. */
  const pressDay = useCallback(
    (dayKey: string) => {
      void triggerHaptic('selection');
      announceRows();
      setSelectedDayKey((selected) => (selected === dayKey ? null : dayKey));
    },
    [announceRows],
  );
  const showAllDays = useCallback(() => {
    void triggerHaptic('selection');
    announceRows();
    setSelectedDayKey(null);
  }, [announceRows]);
  const switchSort = useCallback(() => {
    void triggerHaptic('selection');
    announceRows();
    setSortOrder((order) => (order === 'date' ? 'amount' : 'date'));
  }, [announceRows]);
  const turnTo = useCallback((offset: number) => calendarRef.current?.turnTo(offset), []);
  const reachFor = useCallback((offset: number) => calendarRef.current?.reachFor(offset), []);

  const [choosing, setChoosing] = useState(false);
  /** Investments tracked by their worth, which can be given money from no account too. */
  const fundable = useMemo(() => {
    const open = new Set(
      accounts.flatMap((account) => (isAccountArchived(account) ? [] : [account.id])),
    );
    return investmentHoldings.filter(
      ({ unit, contribution, accountId }) =>
        unit === 'value' && !contribution && open.has(accountId),
    );
  }, [accounts, investmentHoldings]);
  const openCreate = useCallback(() => {
    if (!checkLimit('recurring', countRepeating(storedRules, investmentHoldings))) return;
    if (fundable.length > 0) setChoosing(true);
    else onOpenEditor();
  }, [checkLimit, fundable, investmentHoldings, onOpenEditor, storedRules]);
  const createChoices = useMemo(
    (): HoldingMenuItem[] => [
      {
        key: 'rule',
        label: String(I18n.t('recurring.new_rule')),
        icon: Repeat,
        onPress: () => onOpenEditor(),
      },
      ...fundable.map(({ id, name }) => ({
        key: id,
        label: `${I18n.t('investments.add_money')} · ${name}`,
        icon: TrendingUp,
        onPress: () => onOpenEditor(contributionRuleId(id)),
      })),
    ],
    [fundable, onOpenEditor],
  );

  const openEdit = useCallback((id: string) => onOpenEditor(id), [onOpenEditor]);

  const artOf = useCallback(
    (
      type: RecurringTransactionRule['type'],
      logoId: string | null,
      categoryId: string | null,
    ): ChargeArt => {
      const category = categoryId ? getCategoryById(categoryId) : undefined;
      const parent = category?.parentId ? getCategoryById(category.parentId) : undefined;
      return {
        type,
        logoId,
        categoryIcon: category?.icon ?? null,
        categoryParentIcon: parent?.icon ?? null,
      };
    },
    [getCategoryById],
  );
  /** A charge as its rule looks now, or as its entry does once the rule is gone. */
  const artFor = useCallback(
    ({ rule, transaction }: RecurringCharge): ChargeArt =>
      rule
        ? artOf(rule.type, rule.logoId, rule.categoryId)
        : artOf(
            transaction?.type === 'income' || transaction?.type === 'transfer'
              ? transaction.type
              : 'expense',
            null,
            transaction?.categoryId ?? null,
          ),
    [artOf],
  );

  /** A rule's row: its charges in the shown month, or its next run when it has none. */
  const rowFor = useCallback(
    (
      rule: RecurringTransactionRule,
      charges: readonly RecurringCharge[],
      showsDay: boolean,
    ): RecurringRowProps => {
      const first = charges[0];
      const runDay = first?.dayKey ?? dayKeyFromIsoLocal(rule.nextRunDate);
      const times = Math.max(1, charges.length);
      const isMonthly = rule.recurrencePattern === 'monthly' && rule.recurrenceInterval === 1;
      const reportingAmount = toReporting(rule.amount, rule.currency);
      const fee =
        rule.type === 'transfer' && rule.feeAmount && rule.feeCurrency
          ? I18n.t('transactions.editor.transfer_fee.chip_active', {
              amount: formatValue(rule.feeAmount, rule.feeCurrency),
            })
          : null;
      const note =
        times > 1
          ? `${times} × ${formatValue(rule.amount, rule.currency)}`
          : !isMonthly
            ? I18n.t('recurring.approx_per_month', {
                amount: formatValue(
                  recurringAmountPerMonth(
                    reportingAmount,
                    rule.recurrencePattern,
                    rule.recurrenceInterval,
                  ),
                ),
              })
            : rule.currency !== reportingCurrency && settings.displayMode === 'money'
              ? `≈ ${formatValue(reportingAmount)}`
              : undefined;
      return {
        ruleId: rule.id,
        name: rule.name,
        art: artOf(rule.type, rule.logoId, rule.categoryId),
        meta: [
          !rule.isActive ? I18n.t('recurring.paused') : showsDay && formatRunDay(runDay, todayKey),
          formatCadence(rule.recurrencePattern, rule.recurrenceInterval),
          fee,
        ]
          .filter(Boolean)
          .join(' · '),
        amount: formatValue(rule.amount * times, rule.currency),
        note,
        isIncome: rule.type === 'income',
        status: !rule.isActive ? 'paused' : first?.status === 'overdue' ? 'overdue' : 'active',
        canOpen: true,
      };
    },
    [artOf, formatValue, reportingCurrency, settings.displayMode, toReporting, todayKey],
  );

  /** What the month's entries say was charged, which the rule may no longer match. */
  const paidRowFor = useCallback(
    (group: RecurringChargeGroup, showsDay: boolean): RecurringRowProps => {
      const { ruleId, charges } = group;
      const last = charges[charges.length - 1]!;
      const entry = last.transaction!;
      const total = paidTotalOf(group, reportingCurrency, toReporting);
      // In hours, by the wage of the month it was charged in.
      const rate = getTrueHourlyRateForDate(last.dayKey);
      return {
        ruleId,
        name:
          last.rule?.name ??
          (entry.note?.trim() || entry.categoryName || I18n.t('recurring.title')),
        art: artFor(last),
        meta: [
          showsDay && formatRunDay(last.dayKey, todayKey),
          last.rule && formatCadence(last.rule.recurrencePattern, last.rule.recurrenceInterval),
        ]
          .filter(Boolean)
          .join(' · '),
        amount: formatValue(total.amount, total.currency, rate),
        note:
          charges.length > 1
            ? total.each !== null
              ? `${charges.length} × ${formatValue(total.each, total.currency, rate)}`
              : `${charges.length} ×`
            : undefined,
        isIncome: entry.type === 'income',
        status: 'active',
        canOpen: last.rule !== null,
      };
    },
    [artFor, formatValue, getTrueHourlyRateForDate, reportingCurrency, toReporting, todayKey],
  );

  const { listTitle, rows } = useMemo(() => {
    const worth = (group: RecurringChargeGroup) =>
      group.charges.reduce((sum, { rule, transaction }) => {
        const charged = transaction ?? rule;
        return sum + (charged ? toReporting(charged.amount, charged.currency) : 0);
      }, 0);
    const inOrder = (groups: RecurringChargeGroup[]) =>
      [...groups].sort((a, b) =>
        sortOrder === 'amount' ? worth(b) - worth(a) : compareText(rowDayOf(a), rowDayOf(b)),
      );
    const chargeRow = (group: RecurringChargeGroup, prefix = ''): ListRow => {
      const { rule, status } = group.charges[0]!;
      return {
        kind: 'rule',
        key: `${prefix}${group.ruleId}`,
        row:
          rule && status !== 'paid'
            ? rowFor(rule, group.charges, !activeDayKey)
            : paidRowFor(group, !activeDayKey),
      };
    };
    const paid = month.charges.filter((charge) => charge.status === 'paid');
    const due = month.charges.filter((charge) => charge.status !== 'paid');

    if (activeDayKey) {
      const onDay = (charge: RecurringCharge) => charge.dayKey === activeDayKey;
      return {
        listTitle: formatRunDay(activeDayKey, todayKey),
        rows: [
          ...inOrder(groupChargesByRule(due.filter(onDay))).map((group) => chargeRow(group)),
          ...inOrder(groupChargesByRule(paid.filter(onDay))).map((group) =>
            chargeRow(group, 'paid-'),
          ),
        ],
      };
    }
    if (month.phase !== 'current') {
      const isPast = month.phase === 'past';
      return {
        listTitle: I18n.t(isPast ? 'recurring.paid_section' : 'recurring.upcoming_section'),
        rows: inOrder(groupChargesByRule(isPast ? paid : due)).map((group) => chargeRow(group)),
      };
    }

    // This month's page also lists every rule with nothing left to charge in
    // it, so each one can be found and edited without turning a page.
    const upcoming = inOrder(groupChargesByRule(due)).map((group) => chargeRow(group));
    const charging = new Set(due.map((charge) => charge.ruleId));
    const byNextRun = (a: RecurringTransactionRule, b: RecurringTransactionRule) =>
      sortOrder === 'amount'
        ? toReporting(b.amount, b.currency) - toReporting(a.amount, a.currency)
        : compareText(dayKeyFromIsoLocal(a.nextRunDate), dayKeyFromIsoLocal(b.nextRunDate));
    const restOf = (isActive: boolean): ListRow[] =>
      recurringRules
        .filter((rule) => rule.isActive === isActive && !charging.has(rule.id))
        .sort(byNextRun)
        .map((rule) => ({ kind: 'rule', key: rule.id, row: rowFor(rule, [], true) }));
    const sections = [
      { id: 'upcoming', label: I18n.t('recurring.upcoming_section'), items: upcoming },
      { id: 'later', label: I18n.t('recurring.later_section'), items: restOf(true) },
      { id: 'paused', label: I18n.t('recurring.paused_section'), items: restOf(false) },
    ].filter(({ items }) => items.length > 0);
    return {
      listTitle: sections[0]?.label ?? '',
      rows: sections.flatMap(({ id, label, items }, index): ListRow[] =>
        index === 0 ? items : [{ kind: 'section', key: `section-${id}`, label }, ...items],
      ),
    };
  }, [month, paidRowFor, recurringRules, rowFor, activeDayKey, sortOrder, toReporting, todayKey]);

  const weekdayLabels = getCalendarWeekdayLabels(I18n.locale, weekStartsOn);
  /** Kept per page, so turning one does not draw the others again. */
  const linksAt = useMemo(() => {
    const known = new Map<number, PageLinks>();
    return (offset: number): PageLinks => {
      let links = known.get(offset);
      if (!links) {
        links = {
          offset,
          previousLabel: monthName(monthKeyAt(offset - 1)),
          nextLabel: monthName(monthKeyAt(offset + 1)),
          canGoBack: offset > firstOffset,
          canGoOn: offset < MONTHS_AHEAD,
          onTurnTo: turnTo,
          onReachFor: reachFor,
        };
        known.set(offset, links);
      }
      return links;
    };
  }, [firstOffset, monthKeyAt, reachFor, turnTo]);
  const renderPage = useCallback(
    (offset: number) => (
      <CalendarPage
        month={monthAt(offset)}
        width={calendarWidth}
        height={pageHeight}
        todayKey={todayKey}
        weekdayLabels={weekdayLabels}
        paper={paper}
        links={linksAt(offset)}
        // Told to its own page only, so the others are left as they are.
        selectedDayKey={offset === shownOffset ? activeDayKey : null}
        artFor={artFor}
        onPressDay={pressDay}
      />
    ),
    [
      activeDayKey,
      artFor,
      calendarWidth,
      linksAt,
      monthAt,
      pageHeight,
      paper,
      pressDay,
      shownOffset,
      todayKey,
      weekdayLabels,
    ],
  );

  const shownMonthName = monthName(month.monthKey);
  const caption =
    month.phase === 'past'
      ? I18n.t('recurring.paid_in_month', { month: shownMonthName })
      : month.phase === 'future'
        ? I18n.t('recurring.due_in_month', { month: shownMonthName })
        : month.dueSpend === 0 && month.paidSpend > 0
          ? I18n.t('recurring.all_paid_this_month')
          : I18n.t('recurring.left_this_month');

  const listHeader =
    recurringRules.length === 0 && runs.length === 0 ? undefined : (
      <View className="pt-1">
        <RecurringHeadline
          amount={
            month.phase === 'past'
              ? formatValue(
                  month.paidSpend,
                  reportingCurrency,
                  getTrueHourlyRateForDate(month.lastDayKey),
                )
              : formatValue(month.dueSpend)
          }
          caption={caption}
          monthlyAverage={formatValue(monthlyExpense)}
          leftThisYear={formatValue(dueThisYear)}
          width={calendarWidth}
        />
        <View style={styles.calendar}>
          <FlipCalendar
            ref={calendarRef}
            paper={paper}
            width={calendarWidth}
            pageHeight={pageHeight}
            bleed={SETTINGS_HORIZONTAL_PADDING}
            headroom={CALENDAR_HEADROOM}
            initialOffset={shownOffset}
            minOffset={firstOffset}
            maxOffset={MONTHS_AHEAD}
            touched={touched}
            renderPage={renderPage}
            onTurn={showMonth}
          />
        </View>
        <View className="min-h-[34px] flex-row items-center justify-between gap-3 pb-1">
          <Animated.View key={listTitle} entering={FadeIn.duration(240)} className="shrink">
            <Text variant="subheading" numberOfLines={1}>
              {listTitle}
            </Text>
          </Animated.View>
          {activeDayKey ? (
            <ListPill
              icon={<CalendarDays size={13} color={themeColors.primary} />}
              label={I18n.t('recurring.show_all_days')}
              onPress={showAllDays}
            />
          ) : rows.length > 1 ? (
            <ListPill
              icon={
                sortOrder === 'date' ? (
                  <CalendarDays size={13} color={themeColors.textSoft} />
                ) : (
                  <ArrowDownWideNarrow size={13} color={themeColors.textSoft} />
                )
              }
              label={I18n.t(
                sortOrder === 'date' ? 'recurring.sort_by_date' : 'recurring.sort_by_amount',
              )}
              onPress={switchSort}
            />
          ) : null}
        </View>
        {rows.length === 0 ? (
          <Text className="py-6 text-center text-[14px] text-muted-foreground">
            {I18n.t('recurring.day_nothing_due')}
          </Text>
        ) : null}
      </View>
    );

  const listEmpty = useMemo(
    () => (
      <EmptyState
        title={I18n.t('recurring.empty_title')}
        message={I18n.t('recurring.empty_message')}
        mascotMood="curious"
        action={{ label: I18n.t('recurring.create_commitment'), onPress: openCreate }}
      />
    ),
    [openCreate],
  );

  const renderRow = useCallback(
    ({ item, index }: { item: ListRow; index: number }) =>
      item.kind === 'section' ? (
        <Text variant="subheading" className="pb-1 pt-5">
          {item.label}
        </Text>
      ) : (
        <RecurringRow
          {...item.row}
          index={index}
          animateIn={Date.now() - rowsChangedAt.current < ROWS_CHANGE_MS}
          touched={touched}
          onOpen={openEdit}
        />
      ),
    [openEdit, touched],
  );

  const content = (
    <SettingsPageLayout>
      <View style={styles.headerWrap}>
        <SettingsHeader
          className="px-0 pb-3 pt-5"
          onBack={onBack}
          title={I18n.t('recurring.title')}
          rightAccessory={
            <HeaderIconButton
              onPress={onOpenSettings}
              icon={<Settings2 size={18} color={themeColors.textMuted} />}
              label={I18n.t('recurring.settings_title')}
            />
          }
        />
      </View>
      <Animated.FlatList
        data={rows}
        keyExtractor={keyOfRow}
        contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
        ListHeaderComponent={listHeader}
        // A page turns over the headline, so it is drawn above the rows.
        ListHeaderComponentStyle={styles.listHeader}
        ListEmptyComponent={listHeader ? undefined : listEmpty}
        renderItem={renderRow}
        itemLayoutAnimation={ROW_SHUFFLE}
        initialNumToRender={14}
        maxToRenderPerBatch={14}
        windowSize={9}
        showsVerticalScrollIndicator={false}
      />
      <View pointerEvents="box-none" style={[styles.fab, { bottom: fabBottom }]}>
        <AddFabButton onPress={openCreate} accessibilityLabel={I18n.t('recurring.new_rule')} />
      </View>
      <HoldingMenuSheet
        visible={choosing}
        title={String(I18n.t('recurring.title'))}
        items={createChoices}
        onClose={() => setChoosing(false)}
      />
    </SettingsPageLayout>
  );

  if (useNativeBackGesture || !onBack) return content;
  return <EdgeSwipeBackContainer onBack={onBack}>{content}</EdgeSwipeBackContainer>;
}

const keyOfRow = (row: ListRow) => row.key;

function ListPill({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      className="flex-row items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 active:opacity-60"
    >
      {icon}
      <Text variant="caption" className="text-[12px] text-secondary-foreground">
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
  },
  listContent: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
  },
  listHeader: {
    zIndex: 1,
  },
  calendar: {
    alignItems: 'center',
    marginTop: CALENDAR_GAP,
    marginBottom: 30,
  },
  // Home's + corner (`AddFab`): the trailing edge, at its margin.
  fab: {
    position: 'absolute',
    right: spacing.lg,
    zIndex: 10,
  },
});
