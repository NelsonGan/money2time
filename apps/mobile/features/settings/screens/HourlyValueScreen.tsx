import { useIsFocused } from '@react-navigation/native';
import { Settings2 } from 'lucide-react-native';
import React, { useCallback, useContext, useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { ColumnCornerView } from '~/components/layout/ColumnGutter';
import { ADD_FAB_BOTTOM_GAP, ADD_FAB_SIZE, AddFabButton } from '~/components/navigation/AddFab';
import { useBottomNavContentInset } from '~/components/navigation/BottomNavMinimize';
import { TabActiveContext } from '~/components/navigation/TabActiveContext';
import {
  HeaderIconButton,
  SETTINGS_HORIZONTAL_PADDING,
  SETTINGS_LIST_BOTTOM_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useResolvedTheme } from '~/context/ThemeContext';
import { CARD_MAX_WIDTH, cardStocks } from '~/features/instalments/lib/paymentCard';
import { BlankNote } from '~/features/settings/components/hourNote/BlankNote';
import { HourlyValueHero } from '~/features/settings/components/hourNote/HourlyValueHero';
import { NoteStrip } from '~/features/settings/components/hourNote/NoteStrip';
import { useWhenShown } from '~/features/settings/hooks/useWhenShown';
import { paidMinutes } from '~/features/settings/lib/hourNote';
import {
  formatHours,
  formatMonthLabel,
  formatPay,
  rateChangePercent,
  WAGE_SUFFIX_KEY,
} from '~/features/settings/lib/wageMonths';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { MonthlyWageSettings } from '~/types';
import { financialMonthKeyForDate, monthCycleOf } from '~/utils/financialMonth';
import { formatCurrency } from '~/utils/formatters';

interface HourlyValueScreenProps {
  onClose: () => void;
  /** Opens the one-page wage editor on a month, or on a new month without one. */
  onOpenWageEditor: (monthKey?: string) => void;
  onOpenSettings: () => void;
}

// Over the bar the + sits where Home's does.
const HOURLY_LIST_BOTTOM_PADDING = SETTINGS_LIST_BOTTOM_PADDING + ADD_FAB_SIZE + ADD_FAB_BOTTOM_GAP;
/** The +'s gap above the screen's bottom on the root-stack page (no bar there). */
const ROOT_FAB_BOTTOM_GAP = 12;
const ROOT_LIST_BOTTOM_PADDING = SETTINGS_LIST_BOTTOM_PADDING + ADD_FAB_SIZE + ROOT_FAB_BOTTOM_GAP;
/** More than a screen's worth of the pile. */
const FIRST_NOTES = 8;

/** "+14%" or "−3%". */
function formatChange(percent: number): string {
  return `${percent > 0 ? '+' : '−'}${Math.abs(percent)}%`;
}

/**
 * What an hour of the user's work is worth, as a banknote of their own, and
 * the note of every month it changed, the more valuable the longer. Pay is
 * added from the + and changed from the pills or a note.
 */
export function HourlyValueScreen({
  onClose,
  onOpenWageEditor,
  onOpenSettings,
}: HourlyValueScreenProps) {
  const { settings, currentMonthWage, monthlyWages } = useApp();
  const bottomNavInset = useSettingsBottomNavInset(HOURLY_LIST_BOTTOM_PADDING);
  const bottomNavContentInset = useBottomNavContentInset();
  const { checkLimit } = useProGate();
  const themeColors = useThemeColors();
  const { contentWidth } = useDeviceLayout();
  const width = Math.min(contentWidth - SETTINGS_HORIZONTAL_PADDING * 2, CARD_MAX_WIDTH);
  const isFocused = useIsFocused();
  const isTabActive = useContext(TabActiveContext);
  const isShown = isFocused && isTabActive;
  const locale = settings.locale ?? I18n.locale ?? 'en';
  const { currencySymbol } = settings;

  const stocks = cardStocks(useResolvedTheme() === 'dark');
  /** From the first month on, so a note keeps its colour as others follow it. */
  const colorOf = useCallback(
    (month: string) => {
      const index = monthlyWages.findIndex((wage) => wage.month === month);
      return (monthlyWages.length - 1 - Math.max(0, index)) % stocks.length;
    },
    [monthlyWages, stocks.length],
  );

  // Pay changed in the editor lands here once it has closed.
  const now = useMemo(
    () =>
      currentMonthWage
        ? { wage: currentMonthWage, currencySymbol, color: colorOf(currentMonthWage.month) }
        : null,
    [colorOf, currencySymbol, currentMonthWage],
  );
  const held = useWhenShown(now, isShown);
  // Nothing to wait for with the first pay, or without any.
  const current = held && now ? held : now;

  const openMonth = useCallback(
    (month: string) => {
      void triggerHaptic('selection');
      onOpenWageEditor(month);
    },
    [onOpenWageEditor],
  );

  const addMonth = useCallback(() => {
    if (!checkLimit('wage_entries', monthlyWages.length)) return;
    onOpenWageEditor();
  }, [checkLimit, monthlyWages.length, onOpenWageEditor]);

  // An earlier month's pay still applying now is not edited in place: that
  // would convert that month's amounts at the new pay. It starts this month's
  // entry from it instead.
  const changePay = () => {
    if (!currentMonthWage) return;
    const currentMonth = financialMonthKeyForDate(new Date(), monthCycleOf(settings));
    if (currentMonthWage.month < currentMonth) addMonth();
    else onOpenWageEditor(currentMonthWage.month);
  };

  const highest = useMemo(
    () => Math.max(0, ...monthlyWages.map((wage) => wage.trueHourlyRate)),
    [monthlyWages],
  );
  const renderNote = useCallback(
    ({ item: wage, index }: { item: MonthlyWageSettings; index: number }) => {
      const title = formatMonthLabel(wage.month, locale);
      const worthLabel = formatCurrency(wage.trueHourlyRate, currencySymbol);
      const percent = rateChangePercent(
        wage.trueHourlyRate,
        monthlyWages[index + 1]?.trueHourlyRate,
      );
      const change = percent === null ? null : formatChange(percent);
      const pay = `${formatPay(wage.wageAmount, currencySymbol)}${I18n.t(WAGE_SUFFIX_KEY[wage.wageType])}`;
      const hours = formatHours(wage.hoursWorkedPerWeek);
      return (
        <NoteStrip
          stock={stocks[colorOf(wage.month)]!}
          title={title}
          detail={`${pay} · ${hours}`}
          worthLabel={worthLabel}
          worth={wage.trueHourlyRate}
          highest={highest}
          change={change}
          paidMinutes={paidMinutes(wage)}
          hourLabel={formatHours(1)}
          width={width}
          isLast={index === monthlyWages.length - 1}
          accessibilityLabel={[
            title,
            `${worthLabel}${I18n.t('settings.hourly_suffix_hourly')}`,
            change,
            pay,
            hours,
          ]
            .filter(Boolean)
            .join(', ')}
          onPress={() => openMonth(wage.month)}
        />
      );
    },
    [colorOf, currencySymbol, highest, locale, monthlyWages, openMonth, stocks, width],
  );

  return (
    <SettingsPageLayout>
      <View style={styles.header}>
        <SettingsHeader
          className="px-0 pt-5 pb-3"
          onBack={onClose}
          title={I18n.t('settings.hourly_value')}
          infoTooltip={I18n.t('settings.manage_formulas')}
          rightAccessory={
            <HeaderIconButton
              onPress={onOpenSettings}
              icon={<Settings2 size={18} color={themeColors.textMuted} />}
              label={I18n.t('settings.time_display')}
            />
          }
        />
      </View>

      <FlatList
        // A single month is the note above, so there is no pile to show.
        data={current && monthlyWages.length > 1 ? monthlyWages : []}
        keyExtractor={(wage) => wage.id}
        renderItem={renderNote}
        initialNumToRender={FIRST_NOTES}
        // Each note reaches under the next, further than its row does.
        removeClippedSubviews={false}
        // A tablet's page is wider than a note gets, so the column is centred.
        contentContainerStyle={[
          styles.list,
          { width: width + SETTINGS_HORIZONTAL_PADDING * 2 },
          bottomNavInset,
        ]}
        style={styles.fill}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          current ? (
            <View>
              <HourlyValueHero
                wage={current.wage}
                stock={stocks[current.color]!}
                currencySymbol={current.currencySymbol}
                locale={locale}
                width={width}
                isShown={isShown}
                // Not the month drawn: just after it is deleted, that one is still there.
                onOpenNote={() => currentMonthWage && openMonth(currentMonthWage.month)}
                onChangePay={changePay}
              />
              {monthlyWages.length > 1 ? (
                <Text variant="subheading" className="pb-3 pt-6">
                  {I18n.t('settings.hourly_history')}
                </Text>
              ) : null}
            </View>
          ) : (
            <BlankNote width={width} onSetPay={addMonth} />
          )
        }
      />

      <ColumnCornerView
        // iPad: in the window's corner, not over the column's rows.
        right={SETTINGS_HORIZONTAL_PADDING}
        pointerEvents="box-none"
        style={[
          styles.add,
          {
            bottom:
              bottomNavContentInset > 0
                ? bottomNavContentInset + ADD_FAB_BOTTOM_GAP
                : ROOT_FAB_BOTTOM_GAP,
          },
        ]}
      >
        {/* The same + as every other page's floating one. */}
        <AddFabButton accessibilityLabel={I18n.t('settings.hourly_add_title')} onPress={addMonth} />
      </ColumnCornerView>
    </SettingsPageLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
  },
  fill: {
    flex: 1,
  },
  list: {
    alignSelf: 'center',
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
    // The root-stack page's; in the tab shell useSettingsBottomNavInset replaces it.
    paddingBottom: ROOT_LIST_BOTTOM_PADDING,
  },
  add: {
    position: 'absolute',
    right: SETTINGS_HORIZONTAL_PADDING,
    zIndex: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
});
