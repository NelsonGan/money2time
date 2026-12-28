import { useFocusEffect } from '@react-navigation/native';
import {
  CalendarRange,
  Clock,
  EyeOff,
  Palette,
  SquarePlus,
  Sun,
  Target,
} from 'lucide-react-native';
import { useCallback, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';

import {
  buildCategoryPickerOptions,
  CategoryEmoji,
  CategoryPickerSheet,
  ClayIcon,
  SettingsRow,
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSelectRow,
  SettingsSwitchRow,
} from '~/components/ui';
import { ThemeColorSwatches } from '~/components/ui/theme-color-swatches';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { ThemeSegments } from '~/features/settings/components/ThemeSegments';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { getCurrentLiveActivity, isLiveActivityAvailable } from '~/services/liveActivity';
import {
  changedWidgetPrefs,
  MOST_QUICK_CATEGORIES,
  pickedCategories,
  type WidgetPrefs,
  widgetPrefsOf,
} from '~/services/widgets/prefs';
import type { BudgetPeriod } from '~/types';

import { PricesRow } from '../components/PricesRow';
import type { WidgetDeckHandle } from '../components/WidgetDeck';
import { WidgetPreviews } from '../components/WidgetPreviews';
import { useWidgetChoices } from '../hooks/useWidgetChoices';

interface WidgetsScreenProps {
  onBack: () => void;
  onOpenLiveEarnings: () => void;
}

/** Stands for no goal of the user's own choosing, in a list of their ids. */
const AUTOMATIC = 'automatic';
/** Wider than a phone's column the widget would not look like itself. */
const PREVIEW_MAX_WIDTH = 400;
/** The card that shows what each choice does. The others are on all of them. */
const CARD_OF: Partial<Record<keyof WidgetPrefs, string>> = {
  showHours: 'monthly',
  categoryIds: 'quickAdd',
  goalId: 'goal',
  prices: 'small',
  budget: 'small',
};
const QUICK_ICON = 20;

/** How the home screen widgets look, and what they show. Every change is on the home screen at once. */
export function WidgetsScreen({ onBack, onOpenLiveEarnings }: WidgetsScreenProps) {
  const { settings, updateSettings, categories } = useApp();
  const { contentWidth } = useDeviceLayout();
  const { hourlyRate, hasPrices, goals, budgetPeriods, budgetPeriod } = useWidgetChoices();
  const [liveRunning, setLiveRunning] = useState(false);
  const prefs = widgetPrefsOf(settings);

  // What is saved, also between a change and the render that shows it: a second
  // one that quick must not undo the first.
  const saved = useRef(settings);
  const previews = useRef<WidgetDeckHandle>(null);
  saved.current = settings;
  const change = <K extends keyof WidgetPrefs>(key: K, value: WidgetPrefs[K]) => {
    if (JSON.stringify(value) === JSON.stringify(widgetPrefsOf(saved.current)[key])) return;
    const widgetPrefsJson = changedWidgetPrefs(saved.current, { [key]: value });
    saved.current = { ...saved.current, widgetPrefsJson };
    updateSettings({ widgetPrefsJson });
    const card = CARD_OF[key];
    if (card) previews.current?.show(card);
    void trackEvent(AnalyticsEvents.WIDGETS_CUSTOMIZED, { setting: key });
  };

  // Saved as the sheet closes, not tap by tap: each change redraws the widgets.
  const [picking, setPicking] = useState<string[] | null>(null);
  const quickAdd = pickedCategories(categories, prefs.categoryIds);
  const categoryOptions = useMemo(
    () => buildCategoryPickerOptions(categories.filter(({ type }) => type === 'expense')),
    [categories],
  );

  // Read-only: the detail screen owns the activity, so this only asks ActivityKit
  // whether one is on. Asked again on focus, so coming back from starting or
  // stopping one lands on the truth.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      void getCurrentLiveActivity().then((session) => {
        if (active) setLiveRunning(session !== null);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <SettingsRowsPage
      title={I18n.t('widgets.settings_title')}
      info={I18n.t('widgets.add_info')}
      onBack={onBack}
      overlay={
        <CategoryPickerSheet
          visible={picking !== null}
          parents={categoryOptions.parents}
          childByParent={categoryOptions.childByParent}
          allowParentSelection
          selectedCategoryIds={picking ?? prefs.categoryIds}
          limit={MOST_QUICK_CATEGORIES}
          onToggleSelect={(id) =>
            setPicking((ids) =>
              ids?.includes(id) ? ids.filter((other) => other !== id) : [...(ids ?? []), id],
            )
          }
          onClear={() => setPicking([])}
          onClose={() => {
            if (picking) change('categoryIds', picking);
            setPicking(null);
          }}
        />
      }
    >
      <WidgetPreviews
        ref={previews}
        width={Math.min(contentWidth - 2 * spacing.screenHorizontal, PREVIEW_MAX_WIDTH)}
      />

      <SettingsRowGroup title={I18n.t('settings.display_section_appearance')}>
        <SettingsRow icon={Sun} label={I18n.t('settings.theme')}>
          <ThemeSegments value={prefs.theme} onChange={(theme) => change('theme', theme)} />
        </SettingsRow>
        <SettingsRow icon={Palette} label={I18n.t('settings.theme_color')}>
          <ThemeColorSwatches
            value={prefs.color ?? settings.themeColor}
            // The app's own is no choice: the widgets then change with it.
            onChange={(color) => change('color', color === settings.themeColor ? null : color)}
          />
        </SettingsRow>
        <SettingsSwitchRow
          icon={EyeOff}
          label={I18n.t('widgets.hide_amounts')}
          info={I18n.t('widgets.hide_amounts_info')}
          value={prefs.hideAmounts}
          onValueChange={(value) => change('hideAmounts', value)}
        />
        {hourlyRate > 0 ? (
          <SettingsSwitchRow
            icon={Clock}
            label={I18n.t('widgets.hours_of_work')}
            info={I18n.t('widgets.hours_of_work_info')}
            value={prefs.showHours}
            onValueChange={(value) => change('showHours', value)}
          />
        ) : null}
      </SettingsRowGroup>

      <SettingsRowGroup title={I18n.t('widgets.section_content')}>
        <SettingsRow
          icon={SquarePlus}
          label={I18n.t('widgets.quick_add')}
          value={quickAdd.length > 0 ? undefined : I18n.t('widgets.most_used')}
          accessibilityValue={
            quickAdd.map(({ name }) => name).join(', ') || I18n.t('widgets.most_used')
          }
          onPress={() => setPicking(quickAdd.map(({ id }) => id))}
        >
          {quickAdd.length > 0 ? (
            <View
              className="flex-row flex-wrap justify-end gap-1"
              // On a narrow phone they take two lines, or their label would be cut.
              style={{ maxWidth: contentWidth < 390 ? 4 * (QUICK_ICON + 4) : undefined }}
            >
              {quickAdd.map(({ id, icon, parentId }) => (
                <CategoryEmoji
                  key={id}
                  icon={icon}
                  parentIcon={categories.find((parent) => parent.id === parentId)?.icon}
                  size={QUICK_ICON}
                />
              ))}
            </View>
          ) : null}
        </SettingsRow>
        {hasPrices ? (
          <PricesRow
            prices={prefs.prices}
            hourlyRate={hourlyRate}
            settings={settings}
            onChange={(prices) => change('prices', prices)}
          />
        ) : null}
        {goals.length > 1 ? (
          <SettingsSelectRow
            icon={Target}
            label={I18n.t('widgets.goal')}
            value={goals.some(({ id }) => id === prefs.goalId) ? prefs.goalId : AUTOMATIC}
            options={[
              { value: AUTOMATIC, label: I18n.t('widgets.automatic') },
              ...goals.map(({ id, name, goalEmoji }) => ({
                value: id,
                label: name,
                icon: <CategoryEmoji icon={goalEmoji} size={QUICK_ICON} />,
              })),
            ]}
            optionsLayout="list"
            onChange={(id) => change('goalId', id === AUTOMATIC ? null : id)}
          />
        ) : null}
        {budgetPeriods.length > 1 ? (
          <SettingsSelectRow
            icon={CalendarRange}
            label={I18n.t('widgets.budget')}
            value={budgetPeriod}
            options={budgetPeriods.map((period) => ({
              value: period,
              label: I18n.t(`budget.period_${period}`),
            }))}
            onChange={(period) => change('budget', period as BudgetPeriod)}
          />
        ) : null}
      </SettingsRowGroup>

      {isLiveActivityAvailable ? (
        <SettingsRowGroup>
          <SettingsRow
            leading={<ClayIcon name="money-time/alarm-clock-coin" size={28} flatSize={20} />}
            label={I18n.t('widgets.live.title')}
            info={I18n.t('widgets.live.subtitle')}
            value={liveRunning ? I18n.t('widgets.live.badge_on') : undefined}
            onPress={onOpenLiveEarnings}
          />
        </SettingsRowGroup>
      ) : null}
    </SettingsRowsPage>
  );
}
