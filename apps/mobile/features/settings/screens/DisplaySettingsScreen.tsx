import * as Clipboard from 'expo-clipboard';
import {
  AppWindow,
  Calendar,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Globe,
  Moon,
  Palette,
  PanelBottom,
  PanelLeft,
  PanelRight,
  Shapes,
  Sun,
  SunMoon,
  UserRound,
  Users,
  Vibrate,
  WalletCards,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';

import { getNavTabMeta, NAV_TAB_META, NavTabGlyph } from '~/components/navigation/NavChrome';
import { parseNavTabs } from '~/components/navigation/navTabs';
import {
  SettingsRow,
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSelectRow,
  SettingsSwitchRow,
  Text,
} from '~/components/ui';
import { appIconById } from '~/constants/appIcons';
import { getThemeColorSwatch, THEME_COLOR_OPTIONS } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { useResolvedTheme } from '~/context/ThemeContext';
import {
  getHomeSummaryPreferences,
  type HomeSummaryMetric,
  updateHomeSummaryPreference,
} from '~/features/calendar/lib/calendarPreferences';
import { Segments } from '~/features/investments/components/Segments';
import { IconStylePreview } from '~/features/settings/components/IconStylePreview';
import { LocationSettingsRows } from '~/features/settings/components/LocationSettingsRows';
import { TotalsCurrencyRow } from '~/features/settings/components/TotalsCurrencyRow';
import { useSharedLedgers } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import { useThemeColors } from '~/hooks/useThemeColors';
import { getLocaleLabel, I18n, orderedLocales, setAppLocale, SUPPORTED_LOCALES } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { IconStyle, ThemeMode, WeekStartsOn } from '~/types';
import { monthCycleDefaultDay, monthCycleOf } from '~/utils/financialMonth';

interface DisplaySettingsScreenProps {
  onBack: () => void;
  onOpenAppIcon: () => void;
  onOpenBottomBar: () => void;
  onOpenMonthCycle: () => void;
}

export function DisplaySettingsScreen({
  onBack,
  onOpenAppIcon,
  onOpenBottomBar,
  onOpenMonthCycle,
}: DisplaySettingsScreenProps) {
  const { settings, updateSettings, calendarPreferencesJson, updateCalendarPreferencesJson } =
    useApp();
  const hasSharedLedger = useSharedLedgers().length > 0;
  const resolvedTheme = useResolvedTheme();
  const themeColors = useThemeColors();
  const currentLocaleSelection = SUPPORTED_LOCALES.includes(settings.locale)
    ? settings.locale
    : 'en';

  const languageOptions = useMemo(
    () =>
      orderedLocales(currentLocaleSelection).map((item) => ({
        value: item,
        label: `${getLocaleLabel(item)} (${item})`,
      })),
    [currentLocaleSelection],
  );
  const themeOptions = [
    { value: 'system' as const, label: I18n.t('settings.theme_system'), icon: SunMoon },
    { value: 'light' as const, label: I18n.t('settings.theme_light'), icon: Sun },
    { value: 'dark' as const, label: I18n.t('settings.theme_dark'), icon: Moon },
  ] satisfies { value: ThemeMode; label: string; icon: typeof Sun }[];
  const [didCopyUserId, setDidCopyUserId] = useState(false);
  const appUserId = settings.appUserId?.trim() ? settings.appUserId : null;
  // Keep the complete app user ID private. The copy action deliberately
  // exposes only the same suffix that is visible on screen.
  const appUserIdSuffix = appUserId ? appUserId.slice(-8) : null;
  const maskedUserId = appUserIdSuffix ? `••••${appUserIdSuffix}` : null;
  useEffect(() => {
    if (!didCopyUserId) {
      return;
    }

    const timeout = setTimeout(() => {
      setDidCopyUserId(false);
    }, 1600);

    return () => clearTimeout(timeout);
  }, [didCopyUserId]);

  const handleCopyUserId = () => {
    if (!appUserIdSuffix) {
      return;
    }

    void Clipboard.setStringAsync(appUserIdSuffix);
    setDidCopyUserId(true);
    void triggerHaptic('selection');
  };

  const handleLanguageChange = (nextLocale: string) => {
    if (nextLocale === currentLocaleSelection) {
      return;
    }

    Alert.alert(
      I18n.t('settings.language_confirm_title'),
      I18n.t('settings.language_confirm_message', {
        language: getLocaleLabel(nextLocale),
      }),
      [
        {
          text: I18n.t('common.cancel'),
          style: 'cancel',
        },
        {
          text: I18n.t('settings.language_confirm_action'),
          onPress: () => {
            setAppLocale(nextLocale);
            updateSettings({ locale: nextLocale });
          },
        },
      ],
    );
  };

  const iconStyleOptions = useMemo(
    () =>
      [
        {
          value: 'clay' as const,
          label: I18n.t('settings.icon_style_clay'),
          description: I18n.t('settings.icon_style_clay_description'),
          preview: <IconStylePreview iconStyle="clay" />,
        },
        {
          value: 'flat' as const,
          label: I18n.t('settings.icon_style_flat'),
          description: I18n.t('settings.icon_style_flat_description'),
          preview: <IconStylePreview iconStyle="flat" />,
        },
      ] satisfies {
        value: IconStyle;
        label: string;
        description: string;
        preview: React.ReactNode;
      }[],
    [],
  );

  const handleIconStyleChange = (value: string) => {
    const next = value === 'flat' ? 'flat' : 'clay';
    if (next === settings.iconStyle) {
      return;
    }
    updateSettings({ iconStyle: next });
  };

  const navTabs = useMemo(() => parseNavTabs(settings.navTabsJson), [settings.navTabsJson]);

  const homeSummaryPreferences = useMemo(
    () => getHomeSummaryPreferences(calendarPreferencesJson),
    [calendarPreferencesJson],
  );
  const homeSummaryOptions = (['income', 'expense', 'balance'] as const).map((value) => ({
    value,
    label: I18n.t(`nav.${value}`),
  }));

  const handleHomeSummaryChange = (side: 'left' | 'right', value: string) => {
    if (value !== 'income' && value !== 'expense' && value !== 'balance') return;
    const metric = value as HomeSummaryMetric;
    if (homeSummaryPreferences[side] === metric) return;
    updateCalendarPreferencesJson(
      updateHomeSummaryPreference(calendarPreferencesJson, side, metric),
    );
  };

  const weekStartsOnOptions = useMemo(
    () => [
      { value: '1', label: I18n.t('settings.first_day_monday') },
      { value: '0', label: I18n.t('settings.first_day_sunday') },
      { value: '6', label: I18n.t('settings.first_day_saturday') },
    ],
    [],
  );

  const handleWeekStartsOnChange = (value: string) => {
    const parsed = Number(value);
    if (parsed !== 0 && parsed !== 1 && parsed !== 6) return;
    const next = parsed as WeekStartsOn;
    if (next === settings.weekStartsOn) return;
    updateSettings({ weekStartsOn: next });
  };

  // The month cycle is a page of its own, not a dropdown: the default day is
  // only half of it, and the other half is the twelve months that can each
  // start somewhere else. The row shows the default day, which is the answer
  // to the question the label asks; the months are one tap away.
  const monthCycleValue = String(monthCycleDefaultDay(monthCycleOf(settings)));
  const appIcon = appIconById(settings.appIcon);

  return (
    <SettingsRowsPage title={I18n.t('settings.display')} onBack={onBack}>
      <SettingsRowGroup title={I18n.t('settings.display_section_appearance')}>
        <SettingsRow icon={Sun} label={I18n.t('settings.theme')}>
          <Segments
            options={themeOptions}
            value={settings.themeMode}
            onChange={(themeMode) => updateSettings({ themeMode })}
          />
        </SettingsRow>
        <SettingsRow icon={Palette} label={I18n.t('settings.theme_color')}>
          <View className="-mr-1 flex-row">
            {THEME_COLOR_OPTIONS.map((value) => {
              const selected = value === settings.themeColor;
              const swatch = getThemeColorSwatch(value, resolvedTheme);
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityLabel={I18n.t(`settings.theme_color_${value}`)}
                  accessibilityState={{ selected }}
                  hitSlop={{ top: 8, bottom: 8 }}
                  onPress={() => {
                    void triggerHaptic('selection');
                    updateSettings({ themeColor: value });
                  }}
                  style={[styles.swatchRing, selected && { borderColor: swatch }]}
                >
                  <View style={[styles.swatch, { backgroundColor: swatch }]} />
                </Pressable>
              );
            })}
          </View>
        </SettingsRow>
        <SettingsSelectRow
          icon={Shapes}
          label={I18n.t('settings.icon_style')}
          value={settings.iconStyle}
          options={iconStyleOptions}
          onChange={handleIconStyleChange}
        />
        <SettingsRow
          icon={AppWindow}
          label={I18n.t('app_icon.title')}
          value={I18n.t(appIcon.labelKey)}
          onPress={onOpenAppIcon}
        >
          <Image
            source={resolvedTheme === 'dark' ? appIcon.previewDark : appIcon.previewLight}
            style={styles.appIconPreview}
          />
        </SettingsRow>
        <SettingsRow
          icon={PanelBottom}
          label={I18n.t('settings.bottom_bar.title')}
          accessibilityValue={navTabs.map((tab) => I18n.t(NAV_TAB_META[tab].labelKey)).join(', ')}
          onPress={onOpenBottomBar}
        >
          <View className="flex-row items-center gap-1.5">
            {navTabs.map((tab) => (
              <NavTabGlyph
                key={tab}
                meta={getNavTabMeta(tab, navTabs)}
                size={22}
                flatSize={17}
                flatColor={themeColors.textMuted}
              />
            ))}
          </View>
        </SettingsRow>
      </SettingsRowGroup>

      <SettingsRowGroup title={I18n.t('settings.display_section_region')}>
        <SettingsSelectRow
          icon={Globe}
          label={I18n.t('settings.language')}
          value={currentLocaleSelection}
          options={languageOptions}
          onChange={handleLanguageChange}
        />
        <TotalsCurrencyRow />
        <SettingsSelectRow
          icon={CalendarDays}
          label={I18n.t('settings.first_day_of_week')}
          value={String(settings.weekStartsOn)}
          options={weekStartsOnOptions}
          onChange={handleWeekStartsOnChange}
        />
        <SettingsRow
          icon={Calendar}
          label={I18n.t('settings.first_day_of_month')}
          value={monthCycleValue}
          onPress={onOpenMonthCycle}
        />
      </SettingsRowGroup>

      <SettingsRowGroup title={I18n.t('settings.display_section_transactions')}>
        <SettingsSelectRow
          icon={PanelLeft}
          label={I18n.t('settings.home_summary_left')}
          value={homeSummaryPreferences.left}
          options={homeSummaryOptions}
          onChange={(value) => handleHomeSummaryChange('left', value)}
        />
        <SettingsSelectRow
          icon={PanelRight}
          label={I18n.t('settings.home_summary_right')}
          value={homeSummaryPreferences.right}
          options={homeSummaryOptions}
          onChange={(value) => handleHomeSummaryChange('right', value)}
        />
        <SettingsSwitchRow
          icon={WalletCards}
          label={I18n.t('settings.show_transaction_account')}
          info={I18n.t('settings.show_transaction_account_help')}
          value={settings.showTransactionAccount}
          onValueChange={(value) => updateSettings({ showTransactionAccount: value })}
        />
        <SettingsSwitchRow
          icon={Clock}
          label={I18n.t('settings.show_transaction_time')}
          info={I18n.t('settings.show_transaction_time_help')}
          value={settings.showTransactionTime}
          onValueChange={(value) => updateSettings({ showTransactionTime: value })}
        />
        {/* Only a shared ledger's rows name a person. */}
        {hasSharedLedger ? (
          <SettingsSwitchRow
            icon={Users}
            label={I18n.t('settings.show_transaction_person')}
            info={I18n.t('settings.show_transaction_person_help')}
            value={settings.showTransactionPerson}
            onValueChange={(value) => updateSettings({ showTransactionPerson: value })}
          />
        ) : null}
      </SettingsRowGroup>

      <SettingsRowGroup title={I18n.t('settings.display_section_general')}>
        <SettingsSwitchRow
          icon={Vibrate}
          label={I18n.t('settings.haptics')}
          info={I18n.t('settings.haptics_subtitle')}
          value={settings.hapticsEnabled}
          onValueChange={(value) => updateSettings({ hapticsEnabled: value })}
        />
        <LocationSettingsRows />
        <SettingsRow icon={UserRound} label={I18n.t('settings.user_id')}>
          <Text variant="body" tone="muted" className="shrink" selectable numberOfLines={1}>
            {maskedUserId ?? I18n.t('settings.user_id_unavailable')}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={I18n.t(didCopyUserId ? 'common.copied' : 'common.copy')}
            disabled={!appUserIdSuffix}
            hitSlop={12}
            onPress={handleCopyUserId}
          >
            {didCopyUserId ? (
              <Check size={16} color={themeColors.success} strokeWidth={2.25} />
            ) : (
              <Copy size={16} color={themeColors.textMuted} strokeWidth={2.1} />
            )}
          </Pressable>
        </SettingsRow>
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}

const styles = StyleSheet.create({
  swatchRing: {
    width: 25,
    height: 25,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: {
    width: 17,
    height: 17,
    borderRadius: 999,
  },
  appIconPreview: {
    height: 26,
    width: 26,
    // Roughly the iOS squircle's 22.4%, so the thumbnail reads as the icon
    // rather than as a picture of one.
    borderRadius: 6,
  },
});
