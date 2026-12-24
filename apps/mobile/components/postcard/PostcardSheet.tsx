import React from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { InfoTooltipButton } from '~/components/ui/info-tooltip';
import { TurningText } from '~/components/ui/turning-text';
import { useResolvedTheme } from '~/context/ThemeContext';
import { translateIn } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { Postcard } from './Postcard';
import type { PlaceId } from './scenes.generated';

const GRABBER_ROOM = 12;

/**
 * A sheet whose top is a postcard: what is picked in the list below it shows on
 * the card at once. The card runs to the sheet's edges.
 */
export function PostcardSheet({
  visible,
  onClose,
  title,
  info,
  place,
  locale,
  currencyCode,
  currencySymbol,
  low = false,
  fit = false,
  action,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  /** Explains the choice behind an info button beside the title. */
  info?: string;
  place: PlaceId;
  /** The language of the card and of the sheet's own words. */
  locale: string;
  currencyCode: string;
  currencySymbol: string;
  /** Only the foot of the card, to leave room above the keyboard. */
  low?: boolean;
  /** As tall as what is in it, for a short list. */
  fit?: boolean;
  /** In place of Done. */
  action?: { label: string; onPress: () => void };
  children: React.ReactNode;
}) {
  const { height: windowHeight } = useWindowDimensions();
  const night = useResolvedTheme() === 'dark';
  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      style={{ [fit ? 'maxHeight' : 'height']: Math.min(windowHeight * 0.88, 780) }}
      avoidKeyboard
    >
      <Postcard
        place={place}
        locale={locale}
        currencyCode={currencyCode}
        currencySymbol={currencySymbol}
        topInset={GRABBER_ROOM}
        low={low}
      />
      {low ? null : (
        <View pointerEvents="none" style={styles.grabber}>
          <View
            className="h-1.5 w-11 rounded-full"
            style={{ backgroundColor: night ? 'rgba(255,255,255,0.34)' : 'rgba(26,34,56,0.2)' }}
          />
        </View>
      )}
      <View className="flex-row items-center justify-between gap-3 px-5 pb-2 pt-3.5">
        <View className="min-w-0 shrink flex-row items-center gap-1.5">
          <TurningText variant="subheading" numberOfLines={1} containerStyle={styles.title}>
            {title}
          </TurningText>
          {info ? <InfoTooltipButton title={title} infoTooltip={info} /> : null}
        </View>
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            (action?.onPress ?? onClose)();
          }}
          hitSlop={8}
          accessibilityRole="button"
          className="rounded-full bg-secondary px-3.5 py-2 active:opacity-70"
        >
          <TurningText variant="caption" tone="muted">
            {action?.label ?? translateIn(locale, 'common.done')}
          </TurningText>
        </Pressable>
      </View>
      {children}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  grabber: { position: 'absolute', top: 8, left: 0, right: 0, alignItems: 'center' },
  title: { flexShrink: 1 },
});
