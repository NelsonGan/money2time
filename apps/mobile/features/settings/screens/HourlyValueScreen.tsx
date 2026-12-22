import { Settings2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '~/components/feedback/EmptyState';
import { ColumnCornerView } from '~/components/layout/ColumnGutter';
import { ADD_FAB_BOTTOM_GAP, ADD_FAB_SIZE, AddFabButton } from '~/components/navigation/AddFab';
import { useBottomNavContentInset } from '~/components/navigation/BottomNavMinimize';
import {
  SETTINGS_HORIZONTAL_PADDING,
  SETTINGS_LIST_BOTTOM_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { HourlyValueHistory } from '~/features/settings/components/HourlyValueHistory';
import { HourlyValueSummary } from '~/features/settings/components/HourlyValueSummary';
import { formatMonthLabel } from '~/features/settings/lib/wageMonths';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { MonthlyWageSettings } from '~/types';
import { financialMonthKeyForDate, monthCycleOf } from '~/utils/financialMonth';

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

const HISTORY_LIST_CONTENT_STYLE = {
  paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
  // The root-stack page's; in the tab shell useSettingsBottomNavInset replaces it.
  paddingBottom: ROOT_LIST_BOTTOM_PADDING,
} as const;

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
  },
  floatingAddButtonContainer: {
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

export function HourlyValueScreen({
  onClose,
  onOpenWageEditor,
  onOpenSettings,
}: HourlyValueScreenProps) {
  const { settings, currentMonthWage, monthlyWages, deleteWageConfigForMonth } = useApp();
  const bottomNavInset = useSettingsBottomNavInset(HOURLY_LIST_BOTTOM_PADDING);
  const bottomNavContentInset = useBottomNavContentInset();
  const { checkLimit } = useProGate();
  const themeColors = useThemeColors();
  const activeLocale = settings.locale ?? I18n.locale ?? 'en';

  const handleEditEntry = useCallback(
    (item: MonthlyWageSettings) => {
      void triggerHaptic('selection');
      onOpenWageEditor(item.month);
    },
    [onOpenWageEditor],
  );

  const handleDeleteEntry = useCallback(
    (item: MonthlyWageSettings) => {
      void triggerHaptic('warning');
      Alert.alert(
        I18n.t('settings.hourly_delete_title'),
        I18n.t('settings.hourly_delete_message', {
          month: formatMonthLabel(item.month, activeLocale),
        }),
        [
          { text: I18n.t('common.cancel'), style: 'cancel' },
          {
            text: I18n.t('common.delete'),
            style: 'destructive',
            onPress: () => {
              void triggerHaptic('warning');
              deleteWageConfigForMonth(item.month);
            },
          },
        ],
      );
    },
    [activeLocale, deleteWageConfigForMonth],
  );

  const handleAddWageMonth = useCallback(() => {
    if (!checkLimit('wage_entries', monthlyWages.length)) return;
    onOpenWageEditor();
  }, [checkLimit, monthlyWages.length, onOpenWageEditor]);

  // An earlier month's pay still applying now is not edited in place: that
  // would convert that month's amounts at the new pay. It starts this month's
  // entry from it instead.
  const handleEditCurrent = () => {
    if (!currentMonthWage) return;
    const currentMonth = financialMonthKeyForDate(new Date(), monthCycleOf(settings));
    if (currentMonthWage.month < currentMonth) handleAddWageMonth();
    else handleEditEntry(currentMonthWage);
  };

  return (
    <SettingsPageLayout>
      <View style={styles.headerContainer}>
        <SettingsHeader
          className="px-0 pt-5 pb-3"
          onBack={onClose}
          title={I18n.t('settings.hourly_value')}
          infoTooltip={I18n.t('settings.manage_formulas')}
          rightAccessory={
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                onOpenSettings();
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('settings.time_display')}
              className="h-9 w-9 items-center justify-center rounded-full bg-secondary/60 active:opacity-70"
            >
              <Settings2 size={18} color={themeColors.textMuted} />
            </Pressable>
          }
        />
      </View>

      <ScrollView
        contentContainerStyle={[HISTORY_LIST_CONTENT_STYLE, bottomNavInset]}
        showsVerticalScrollIndicator={false}
      >
        {currentMonthWage ? (
          <>
            <HourlyValueSummary
              wage={currentMonthWage}
              currencySymbol={settings.currencySymbol}
              onEdit={handleEditCurrent}
            />
            <HourlyValueHistory
              wages={monthlyWages}
              currencySymbol={settings.currencySymbol}
              locale={activeLocale}
              onEdit={handleEditEntry}
              onDelete={handleDeleteEntry}
            />
          </>
        ) : (
          <EmptyState
            title={I18n.t('widgets.live.wage_title')}
            action={{ label: I18n.t('widgets.live.wage_action'), onPress: handleAddWageMonth }}
          />
        )}
      </ScrollView>

      <ColumnCornerView
        // iPad: in the window's corner, not over the column's rows.
        right={SETTINGS_HORIZONTAL_PADDING}
        pointerEvents="box-none"
        style={[
          styles.floatingAddButtonContainer,
          {
            bottom:
              bottomNavContentInset > 0
                ? bottomNavContentInset + ADD_FAB_BOTTOM_GAP
                : ROOT_FAB_BOTTOM_GAP,
          },
        ]}
      >
        {/* The same + as every other page's floating one. */}
        <AddFabButton
          accessibilityLabel={I18n.t('settings.hourly_add_title')}
          onPress={handleAddWageMonth}
        />
      </ColumnCornerView>
    </SettingsPageLayout>
  );
}
