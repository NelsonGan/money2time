import React, { useCallback, useRef } from 'react';

import { SettingsCheckRow, SettingsRowGroup } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { BILL_DUE_DAYS_BEFORE_OPTIONS } from '~/services/notifications.shared';
import type { BillDueDaysBefore, BillDueSchedule } from '~/types';

import { billDueDaysBeforeLabel } from '../screens/notificationCopy';
import { TimeOfDayRow } from './TimeOfDayRow';

interface BillDueScheduleFieldsProps {
  schedule: BillDueSchedule;
  onChange: (next: BillDueSchedule) => void;
}

/**
 * Which days before a card bill to be reminded (any of the offered ones, at
 * least one) and at what exact time: the default for every card, or one
 * card's own.
 */
export function BillDueScheduleFields({ schedule, onChange }: BillDueScheduleFieldsProps) {
  // What the last change asked for: two taps a render apart would otherwise
  // both start from the same days and the second would undo the first.
  const latest = useRef(schedule);
  latest.current = schedule;
  const update = useCallback(
    (changes: Partial<BillDueSchedule>) => {
      latest.current = { ...latest.current, ...changes };
      onChange(latest.current);
    },
    [onChange],
  );

  const toggleDay = (day: BillDueDaysBefore) => {
    const { daysBefore } = latest.current;
    const chosen = daysBefore.includes(day);
    // The switch on the list turns reminders off; here one day always stays.
    if (chosen && daysBefore.length === 1) {
      void triggerHaptic('warning');
      return;
    }
    void triggerHaptic('selection');
    update({
      daysBefore: BILL_DUE_DAYS_BEFORE_OPTIONS.filter((option) =>
        option === day ? !chosen : daysBefore.includes(option),
      ),
    });
  };

  return (
    <>
      <SettingsRowGroup title={I18n.t('notifications.bill_due.remind_me')}>
        {BILL_DUE_DAYS_BEFORE_OPTIONS.map((day) => (
          <SettingsCheckRow
            key={day}
            many
            label={billDueDaysBeforeLabel(day)}
            selected={schedule.daysBefore.includes(day)}
            // One day always stays; the switch on the list turns reminders off.
            locked={schedule.daysBefore.length === 1 && schedule.daysBefore[0] === day}
            onPress={() => toggleDay(day)}
          />
        ))}
      </SettingsRowGroup>
      <SettingsRowGroup>
        <TimeOfDayRow
          label={I18n.t('notifications.review.time')}
          hour={schedule.hour}
          minute={schedule.minute}
          onChange={update}
        />
      </SettingsRowGroup>
    </>
  );
}
