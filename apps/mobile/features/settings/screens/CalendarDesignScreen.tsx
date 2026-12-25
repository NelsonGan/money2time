import React from 'react';

import { SettingsRowsPage } from '~/components/ui';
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

/** Which calendar the Recurring page shows, from the Money settings. */
export function CalendarDesignScreen({ onBack }: { onBack: () => void }) {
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
    <SettingsRowsPage title={I18n.t('recurring.calendar_design')} onBack={onBack}>
      <CalendarDesignPicker
        value={design}
        width={contentWidth - SETTINGS_HORIZONTAL_PADDING * 2}
        weekStartsOn={settings.weekStartsOn}
        isPro={isPro}
        onChange={handleDesign}
      />
    </SettingsRowsPage>
  );
}
