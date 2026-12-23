import { CalendarClock } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';

import {
  InfoTooltipButton,
  Input,
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSwitchRow,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';

interface HourlyValueSettingsScreenProps {
  onBack: () => void;
}

export function HourlyValueSettingsScreen({ onBack }: HourlyValueSettingsScreenProps) {
  const { settings, updateSettings } = useApp();
  const [workingHoursInput, setWorkingHoursInput] = useState(String(settings.workingHoursPerDay));
  const [workingHoursError, setWorkingHoursError] = useState(false);

  useEffect(() => {
    setWorkingHoursInput(String(settings.workingHoursPerDay));
    setWorkingHoursError(false);
  }, [settings.workingHoursPerDay]);

  const handleWorkingHoursChange = (value: string) => {
    setWorkingHoursInput(value);
    if (workingHoursError) setWorkingHoursError(false);
  };

  const commitWorkingHours = () => {
    const parsed = Number(workingHoursInput.trim().replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 24) {
      setWorkingHoursError(true);
      return;
    }
    const next = Number(parsed.toFixed(2));
    setWorkingHoursInput(String(next));
    setWorkingHoursError(false);
    if (next !== settings.workingHoursPerDay) {
      updateSettings({ workingHoursPerDay: next });
    }
  };

  const workdaysInTwentyFourHours = Number((24 / settings.workingHoursPerDay).toFixed(2));
  const workingHoursTooltip = I18n.t('settings.working_hours_per_day_help', {
    days: workdaysInTwentyFourHours,
    hours: settings.workingHoursPerDay,
  });

  return (
    <SettingsRowsPage title={I18n.t('settings.time_display')} onBack={onBack}>
      <SettingsRowGroup>
        <SettingsSwitchRow
          icon={CalendarClock}
          label={I18n.t('settings.workday_display')}
          info={I18n.t('settings.workday_display_help')}
          value={settings.workdayDisplayEnabled}
          onValueChange={(value) => updateSettings({ workdayDisplayEnabled: value })}
        />
      </SettingsRowGroup>
      {settings.workdayDisplayEnabled ? (
        <Input
          label={I18n.t('settings.working_hours_per_day')}
          labelAccessory={
            <InfoTooltipButton
              title={I18n.t('settings.working_hours_per_day')}
              infoTooltip={workingHoursTooltip}
            />
          }
          value={workingHoursInput}
          onChangeText={handleWorkingHoursChange}
          onBlur={commitWorkingHours}
          onSubmitEditing={commitWorkingHours}
          variant="numeric"
          returnKeyType="done"
          maxLength={5}
          error={workingHoursError ? I18n.t('settings.working_hours_per_day_error') : undefined}
        />
      ) : null}
    </SettingsRowsPage>
  );
}
