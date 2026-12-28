import { X } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';

const SEGMENT_HEIGHT = 3;

/** One bar per slide, and the way out. */
export function StoryHeader({
  count,
  index,
  progress,
  playing,
  waits,
  ink,
  top,
  left,
  width,
  onClose,
}: {
  count: number;
  index: number;
  progress: SharedValue<number>;
  /** The slide `progress` belongs to: a moment behind `index` when that changes. */
  playing: SharedValue<number>;
  /** The slide does not run out, so its bar is simply full. */
  waits: boolean;
  ink: string;
  top: number;
  left: number;
  width: number;
  onClose: () => void;
}) {
  return (
    <View style={[styles.header, { top, left, width }]} pointerEvents="box-none">
      <View style={styles.bars} pointerEvents="none" accessible={false}>
        {Array.from({ length: count }, (_, slot) => (
          <View key={slot} style={styles.track}>
            <View style={[styles.rail, { backgroundColor: ink }]} />
            {slot < index || (slot === index && waits) ? (
              <View style={[styles.fill, { backgroundColor: ink, width: '100%' }]} />
            ) : slot === index ? (
              <RunningBar slot={slot} playing={playing} progress={progress} color={ink} />
            ) : null}
          </View>
        ))}
      </View>
      <Pressable
        onPress={onClose}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={I18n.t('common.close')}
        className="active:opacity-60"
        style={styles.close}
      >
        <X size={24} color={ink} strokeWidth={3} strokeLinecap="butt" />
      </Pressable>
    </View>
  );
}

function RunningBar({
  slot,
  playing,
  progress,
  color,
}: {
  slot: number;
  playing: SharedValue<number>;
  progress: SharedValue<number>;
  color: string;
}) {
  // Empty until its own slide runs, or it would flash full from the last one's end.
  const style = useAnimatedStyle(() => ({
    width: `${playing.value === slot ? progress.value * 100 : 0}%`,
  }));
  return <Animated.View style={[styles.fill, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  bars: { flex: 1, flexDirection: 'row', gap: 4 },
  track: { flex: 1, height: SEGMENT_HEIGHT },
  rail: { ...StyleSheet.absoluteFill, opacity: 0.3 },
  fill: { height: SEGMENT_HEIGHT },
  close: { width: 28, height: 36, alignItems: 'flex-end', justifyContent: 'center' },
});
