import { Check, Clock, X } from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TimeOfDayWheels } from '~/components/datePicker/TimeOfDayWheels';
import { Button, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { BILL_DUE_DAYS_BEFORE_OPTIONS } from '~/services/notifications.shared';
import type { BillDueDaysBefore, BillDueSchedule } from '~/types';
import { formatTimeOfDay } from '~/utils/formatters';

import { billDueDaysBeforeLabel } from '../screens/notificationCopy';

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
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  // The wheels' time, kept after the sheet closes so it slides away as it was.
  const [draftTime, setDraftTime] = useState(schedule.hour * 60 + schedule.minute);
  const [picking, setPicking] = useState(false);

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

  const time = formatTimeOfDay(schedule.hour, schedule.minute);

  return (
    <View className="gap-4">
      <View>
        <Text variant="caption" tone="muted" className="mb-2.5 px-1">
          {I18n.t('notifications.bill_due.remind_me')}
        </Text>
        <View className="overflow-hidden rounded-2xl border border-border/30 bg-card">
          {BILL_DUE_DAYS_BEFORE_OPTIONS.map((day, index) => {
            const selected = schedule.daysBefore.includes(day);
            return (
              <Pressable
                key={day}
                accessibilityRole="checkbox"
                accessibilityState={{
                  checked: selected,
                  // The last day chosen cannot be turned off here.
                  disabled: selected && schedule.daysBefore.length === 1,
                }}
                onPress={() => toggleDay(day)}
                className={`min-h-14 flex-row items-center justify-between px-4 py-3 active:opacity-70 ${
                  index > 0 ? 'border-t border-border/20' : ''
                }`}
              >
                <Text variant="body" className="flex-1">
                  {billDueDaysBeforeLabel(day)}
                </Text>
                {selected ? <Check size={20} color={themeColors.primary} /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View>
        <Text variant="caption" tone="muted" className="mb-2.5 px-1">
          {I18n.t('notifications.review.time')}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${I18n.t('notifications.review.time')}, ${time}`}
          onPress={() => {
            void triggerHaptic('selection');
            setDraftTime(schedule.hour * 60 + schedule.minute);
            setPicking(true);
          }}
          className="min-h-14 flex-row items-center justify-between rounded-2xl border border-border/30 bg-card px-4 py-3 active:opacity-70"
        >
          <Text variant="body">{time}</Text>
          <Clock size={18} color={themeColors.muted} />
        </Pressable>
      </View>

      <BottomSheetModal
        visible={picking}
        onClose={() => setPicking(false)}
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <View className="flex-row items-center justify-between px-5 pt-5 pb-2">
          <Text variant="subheading">{I18n.t('notifications.review.time')}</Text>
          <Pressable
            onPress={() => setPicking(false)}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.close')}
            className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60"
          >
            <X size={14} color={themeColors.textSoft} />
          </Pressable>
        </View>
        <View className="gap-4 px-5 pt-2">
          <TimeOfDayWheels value={draftTime} onChange={(change) => setDraftTime(change)} />
          <Button
            onPress={() => {
              void triggerHaptic('selection');
              update({ hour: Math.floor(draftTime / 60), minute: draftTime % 60 });
              setPicking(false);
            }}
          >
            <Text>{I18n.t('common.done')}</Text>
          </Button>
        </View>
      </BottomSheetModal>
    </View>
  );
}
