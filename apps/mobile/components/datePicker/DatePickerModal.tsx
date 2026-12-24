import { Clock, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Text } from '~/components/ui';
import { useReportOverlay } from '~/hooks/useReportOverlay';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { formatTimeOfDay } from '~/utils/formatters';

import { InlineDatePicker } from './InlineDatePicker';
import { TimeOfDayWheels } from './TimeOfDayWheels';

interface DatePickerModalProps {
  visible: boolean;
  value: string;
  title?: string;
  showQuickDays?: boolean;
  /** Render as an absolute-fill View instead of a native Modal (for use inside another modal). */
  overlay?: boolean;
  onSelect: (date: string) => void;
  onClose: () => void;
  /**
   * With `onTimeChange`, the sheet also sets a clock time: a Time row under
   * the calendar opens hour and minute wheels. Minutes after midnight, or
   * null when there is no time.
   */
  time?: number | null;
  onTimeChange?: (minutes: number | null) => void;
  /** The wheels' "No time" button, for an entry that can be saved without one. */
  canClearTime?: boolean;
}

function minutesNow(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

const CARD_MIN_HEIGHT = 480;
const CARD_MAX_HEIGHT = 580;
const CARD_HEIGHT_RATIO = 0.78;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  card: {
    width: '100%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  absoluteFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
});

export function DatePickerModal({
  visible,
  value,
  title,
  showQuickDays = true,
  overlay = false,
  onSelect,
  onClose,
  time = null,
  onTimeChange,
  canClearTime = false,
}: DatePickerModalProps) {
  useReportOverlay(visible);
  // Showing the time wheels instead of the calendar, and the time on them.
  const [draftTime, setDraftTime] = useState<number | null>(null);
  useEffect(() => {
    if (!visible) setDraftTime(null);
  }, [visible]);
  const editingTime = draftTime !== null;
  const insets = useSafeAreaInsets();
  const themeColors = useThemeColors();
  const { height: screenHeight } = useWindowDimensions();
  // A readable column on a wide screen (iPad, the open iPhone Duo).
  const sheetColumnStyle = useSheetColumnStyle();
  const cardHeight = Math.min(
    CARD_MAX_HEIGHT,
    Math.max(CARD_MIN_HEIGHT, screenHeight * CARD_HEIGHT_RATIO),
  );

  const handleClose = () => {
    void triggerHaptic('selection');
    onClose();
  };

  // Mount the inline picker only while the modal is open so it always starts
  // fresh from the current `value`'s month, instead of carrying stale
  // baseAnchor / scroll / swipe state from a previous session. Gating on
  // `visible` (rather than remounting a render later via a token bump) avoids
  // the double-mount that briefly showed the previous month before jumping to
  // the correct one — the source of the quick-row "flash" on open.
  const body = (
    <View style={styles.backdrop}>
      {/* A sibling under the card, not its parent: a pressable around the
          card would hold the touches the time wheels scroll with. */}
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={handleClose}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <View
        style={[
          styles.card,
          { height: cardHeight, paddingBottom: Math.max(insets.bottom, 16) },
          sheetColumnStyle,
        ]}
        className="bg-card"
      >
        <View className="px-5 pt-5 pb-2 flex-row items-center justify-between">
          <Text variant="subheading">
            {editingTime
              ? I18n.t('transactions.editor.time')
              : (title ?? I18n.t('transactions.editor.date'))}
          </Text>
          <Pressable
            onPress={handleClose}
            accessibilityLabel={I18n.t('common.close')}
            className="w-8 h-8 rounded-full items-center justify-center bg-secondary/60"
          >
            <X size={14} color={themeColors.textSoft} />
          </Pressable>
        </View>
        {visible && editingTime ? (
          <View className="flex-1 px-5 pb-2">
            <View className="flex-1 justify-center">
              <TimeOfDayWheels
                value={draftTime}
                onChange={(update) => setDraftTime((current) => update(current ?? 0))}
              />
            </View>
            <View className="flex-row gap-3">
              {canClearTime ? (
                <Button
                  variant="secondary"
                  className="flex-1"
                  onPress={() => {
                    onTimeChange?.(null);
                    onClose();
                  }}
                >
                  <Text>{I18n.t('transactions.editor.no_time')}</Text>
                </Button>
              ) : null}
              <Button
                className="flex-1"
                onPress={() => {
                  onTimeChange?.(draftTime);
                  onClose();
                }}
              >
                <Text>{I18n.t('common.done')}</Text>
              </Button>
            </View>
          </View>
        ) : visible ? (
          <>
            <InlineDatePicker value={value} onSelect={onSelect} showQuickDays={showQuickDays} />
            {onTimeChange ? (
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  setDraftTime(time ?? minutesNow());
                }}
                accessibilityRole="button"
                accessibilityLabel={`${I18n.t('transactions.editor.time')}, ${
                  time === null
                    ? I18n.t('transactions.editor.no_time')
                    : formatTimeOfDay(Math.floor(time / 60), time % 60)
                }`}
                className="mx-5 flex-row items-center justify-between border-t border-border/20 pt-3"
              >
                <View className="flex-row items-center gap-2">
                  <View className="h-7 w-7 items-center justify-center rounded-full bg-secondary/60">
                    <Clock size={13} color={themeColors.textMuted} />
                  </View>
                  <Text variant="caption" tone="muted">
                    {I18n.t('transactions.editor.time')}
                  </Text>
                </View>
                <View className="rounded-pill bg-primary/10 px-3 py-1.5">
                  <Text variant="bodyStrong" className="text-primary">
                    {time === null
                      ? I18n.t('transactions.editor.add_time')
                      : formatTimeOfDay(Math.floor(time / 60), time % 60)}
                  </Text>
                </View>
              </Pressable>
            ) : null}
          </>
        ) : null}
      </View>
    </View>
  );

  if (overlay) {
    if (!visible) return null;
    return <View style={styles.absoluteFill}>{body}</View>;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      {body}
    </Modal>
  );
}
