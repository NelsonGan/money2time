import { Repeat } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import {
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSwitchRow,
  ShownSetting,
  Text,
} from '~/components/ui';
import { SETTINGS_HORIZONTAL_PADDING } from '~/components/ui/settings';
import {
  isFreeCalendarDesign,
  type RecurringCalendarDesign,
} from '~/constants/recurringCalendarDesigns';
import { useApp } from '~/context/AppContext';
import { CalendarDesignPicker } from '~/features/settings/components/CalendarDesignPicker';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';

/**
 * Preferences for recurring rules, reached from the gear on the Recurring
 * page: whether the entries rules make get a tinted background, and which
 * calendar the page shows.
 */
export function RecurringSettingsScreen({ onBack }: { onBack: () => void }) {
  const { settings, updateSettings } = useApp();
  const { contentWidth } = useDeviceLayout();
  const { isPro, requirePro } = useProGate();
  const design = settings.recurringCalendarDesign;

  const handleDesign = (next: RecurringCalendarDesign) => {
    if (next === design) return;
    if (!isFreeCalendarDesign(next) && !requirePro('calendar_designs')) return;
    void triggerHaptic('selection');
    updateSettings({ recurringCalendarDesign: next });
    void trackEvent(AnalyticsEvents.RECURRING_CALENDAR_DESIGN_CHANGED, { design: next });
  };

  return (
    <SettingsRowsPage title={I18n.t('recurring.settings_title')} onBack={onBack}>
      <SettingsRowGroup>
        <SettingsSwitchRow
          icon={Repeat}
          label={I18n.t('recurring.highlight_label')}
          info={I18n.t('recurring.highlight_hint')}
          value={settings.highlightRecurringTransactions}
          onValueChange={(value) => {
            updateSettings({ highlightRecurringTransactions: value });
            void trackEvent(AnalyticsEvents.RECURRING_HIGHLIGHT_TOGGLED, { enabled: value });
          }}
        />
      </SettingsRowGroup>
      {/* Not on a card: each design is one of its own. */}
      <ShownSetting label={I18n.t('recurring.calendar_design')} litClassName="-inset-2 rounded-2xl">
        <View className="mb-2.5 px-1">
          <Text variant="label" tone="muted" className="text-[12px] tracking-widest">
            {I18n.t('recurring.calendar_design')}
          </Text>
        </View>
        <CalendarDesignPicker
          value={design}
          width={contentWidth - SETTINGS_HORIZONTAL_PADDING * 2}
          weekStartsOn={settings.weekStartsOn}
          isPro={isPro}
          onChange={handleDesign}
        />
      </ShownSetting>
    </SettingsRowsPage>
  );
}
