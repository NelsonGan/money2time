import { GripVertical } from 'lucide-react-native';
import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  FadeInUp,
  FadeOutUp,
  LayoutAnimationConfig,
  useAnimatedStyle,
} from 'react-native-reanimated';
import Sortable, { useItemContext } from 'react-native-sortables';

import { Text } from '~/components/ui/text';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { SmallNote } from './Banknote';
import { FlapAmount } from './Flaps';
import type { Machine, NoteStock } from './noteStock';

const ROW_HEIGHT = 57;
const GRIP = 20;
const NOTE = 42;
const GAP = 10;
const SIDE = 12;
/** What the code and the quote under it always keep. */
const LEAST_TEXT = 114;

/** Without a grip there is a little room instead. */
const startOf = (canReorder: boolean) => (canReorder ? GRIP : SIDE);

interface RateRowProps {
  code: string;
  name: string;
  symbol: string;
  stock: NoteStock;
  /** Under the code: how its rate is quoted, or that it is the main currency. */
  detail: string;
  /** Beside the code: that its rate was typed by the user. */
  tag: string | null;
  /** What the note on the counter is worth in it, or dashes without a rate. */
  figure: string;
  width: number;
  index: number;
  wave: number;
  startAfter: number;
  canReorder: boolean;
  machine: Machine;
  onPress: (code: string) => void;
}

/** Lights up a row while it is being moved, which a shadow on a dark board would not show. */
function Lifted({ color }: { color: string }) {
  const { activationAnimationProgress } = useItemContext();
  const style = useAnimatedStyle(() => ({ opacity: activationAnimationProgress.value }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: color }, style]}
    />
  );
}

/** A line of the board: a currency, and what the note on the counter is worth in it. */
export const RateRow = memo(function RateRowImpl({
  code,
  name,
  symbol,
  stock,
  detail,
  tag,
  figure,
  width,
  index,
  wave,
  startAfter,
  canReorder,
  machine,
  onPress,
}: RateRowProps) {
  const start = startOf(canReorder);
  const spoken = /\d/.test(figure) ? figure : null;
  return (
    <View style={[styles.row, { width, backgroundColor: machine.board }]}>
      {canReorder ? <Lifted color={machine.rule} /> : null}
      {canReorder ? (
        <Sortable.Handle>
          <View
            accessible
            accessibilityRole="button"
            accessibilityLabel={`${I18n.t('common.reorder')} ${code}`}
            style={styles.grip}
          >
            <GripVertical size={14} color={machine.soft} opacity={0.7} />
          </View>
        </Sortable.Handle>
      ) : (
        <View style={{ width: start }} />
      )}
      <Pressable
        onPress={() => {
          void triggerHaptic('medium');
          onPress(code);
        }}
        accessibilityRole="button"
        accessibilityLabel={[code, name, spoken, detail, tag].filter(Boolean).join(', ')}
        className="active:opacity-60"
        style={styles.press}
      >
        {/* A tapped row's note goes up to the counter, and the main one's comes down for it. */}
        <LayoutAnimationConfig skipEntering>
          <View style={styles.note}>
            <Animated.View
              key={code}
              style={StyleSheet.absoluteFill}
              entering={FadeInUp.duration(260).delay(120)}
              exiting={FadeOutUp.duration(180)}
            >
              <SmallNote symbol={symbol} stock={stock} />
            </Animated.View>
          </View>
        </LayoutAnimationConfig>
        <View style={styles.words}>
          <View style={styles.codeLine}>
            <Text variant="bodyStrong" style={[styles.code, { color: machine.digit }]}>
              {code}
            </Text>
            {tag ? (
              <Text
                variant="caption"
                numberOfLines={1}
                style={[styles.tag, { color: machine.mark }]}
              >
                {tag}
              </Text>
            ) : null}
          </View>
          <Text numberOfLines={1} style={[styles.detail, { color: machine.soft }]}>
            {detail}
          </Text>
        </View>
        <FlapAmount
          text={figure}
          maxWidth={width - start - NOTE - GAP * 2 - SIDE - LEAST_TEXT}
          row={index}
          wave={wave}
          startAfter={startAfter}
          machine={machine}
        />
      </Pressable>
      <View pointerEvents="none" style={[styles.rule, { backgroundColor: machine.rule }]} />
    </View>
  );
});

const styles = StyleSheet.create({
  row: { height: ROW_HEIGHT, flexDirection: 'row', alignItems: 'center' },
  grip: {
    width: GRIP,
    height: ROW_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  press: {
    flex: 1,
    height: ROW_HEIGHT,
    paddingRight: SIDE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
  },
  note: { width: NOTE, height: 23 },
  words: { flex: 1, minWidth: 0 },
  codeLine: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  code: { fontSize: 15, lineHeight: 19 },
  tag: { flexShrink: 1, fontSize: 11, lineHeight: 15 },
  detail: { fontSize: 11, lineHeight: 15 },
  rule: { position: 'absolute', left: SIDE, right: SIDE, bottom: 0, height: 1 },
});
