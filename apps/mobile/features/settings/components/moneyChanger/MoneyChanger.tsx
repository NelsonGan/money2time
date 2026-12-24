import { LinearGradient } from 'expo-linear-gradient';
import { Check, Pencil, Plus, RefreshCw } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Text } from '~/components/ui/text';
import { springPresets } from '~/constants/motion';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { darkenColor } from '~/utils/color';

import { keyLabel } from './board';
import { FlapAmount } from './Flaps';
import { NOTE_INSET, shownNoteHeight } from './NoteCounter';
import { type Machine, machineOf } from './noteStock';

/** The widest it gets: on a tablet it stays a machine on a counter. */
export const MACHINE_MAX_WIDTH = 460;
/** From the casing's sides to the board. */
const BOARD_INSET = 10;
/** The casing behind the note, over the slot. */
const LIP = 18;
const SLOT_HEIGHT = 9;
const KEY_HEIGHT = 38;
/** How far a key stands out of the casing, and what is left of that pressed in. */
const KEY_TRAVEL = 4;
const KEY_DOWN = 3;

export function boardWidth(machineWidth: number): number {
  return machineWidth - BOARD_INSET * 2;
}

/** The theme's colour on the machine, dark enough for white print, as on the app's buttons. */
function useAccent(): { face: string; edge: string } {
  const { primary } = useThemeColors();
  const face = useResolvedTheme() === 'dark' ? darkenColor(primary, 0.32) : primary;
  return { face, edge: darkenColor(face, 0.3) };
}

/** A key that goes down under the finger, and stays down while it is on. */
function MachineKey({
  label,
  isOn,
  isAccent = isOn,
  isRadio = false,
  isBusy = false,
  round = false,
  onPress,
  children,
}: {
  label: string;
  isOn: boolean;
  isAccent?: boolean;
  /** One of the amounts, of which one is on. */
  isRadio?: boolean;
  isBusy?: boolean;
  round?: boolean;
  onPress: () => void;
  children: (ink: string) => React.ReactNode;
}) {
  const machine = machineOf(useResolvedTheme() === 'dark');
  const accent = useAccent();
  const down = useSharedValue(isOn ? 1 : 0);
  // A quick tap is let go of only after `onPress`, by the handler from before it, so the
  // handler has to look up whether the key is on now.
  const isOnNow = useRef(isOn);
  useEffect(() => {
    isOnNow.current = isOn;
    down.set(withSpring(isOn ? 1 : 0, springPresets.snappy));
  }, [down, isOn]);
  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: down.get() * KEY_DOWN }],
  }));
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => down.set(withSpring(1, springPresets.pressIn))}
      onPressOut={() => down.set(withSpring(isOnNow.current ? 1 : 0, springPresets.pressOut))}
      disabled={isBusy}
      hitSlop={round ? 8 : { top: 6, bottom: 6, left: 3, right: 3 }}
      accessibilityRole={isRadio ? 'radio' : 'button'}
      accessibilityLabel={label}
      accessibilityState={isRadio ? { checked: isOn } : { busy: isBusy, disabled: isBusy }}
      style={[
        round ? styles.roundKey : styles.key,
        { backgroundColor: isAccent ? accent.edge : machine.keyEdge },
      ]}
    >
      <Animated.View
        style={[
          round ? styles.roundFace : styles.face,
          { backgroundColor: isAccent ? accent.face : machine.key },
          faceStyle,
        ]}
      >
        {children(isAccent ? '#FFFFFF' : machine.keyInk)}
      </Animated.View>
    </Pressable>
  );
}

/** The round amounts to put on the counter, and a key for typing any other. */
export function AmountKeys({
  amounts,
  amount,
  isTyping,
  onPick,
  onType,
}: {
  amounts: readonly number[];
  amount: number;
  isTyping: boolean;
  onPick: (amount: number) => void;
  /** Starts typing, or ends it. */
  onType: () => void;
}) {
  const isOwn = isTyping || !amounts.includes(amount);
  const TypeIcon = isTyping ? Check : Pencil;
  return (
    <View style={styles.keys}>
      {amounts.map((value) => (
        <MachineKey
          key={value}
          label={keyLabel(value)}
          isRadio
          isOn={!isTyping && value === amount}
          onPress={() => onPick(value)}
        >
          {(ink) => (
            <Text variant="bodyStrong" numberOfLines={1} style={[styles.keyText, { color: ink }]}>
              {keyLabel(value)}
            </Text>
          )}
        </MachineKey>
      ))}
      <MachineKey
        label={String(I18n.t(isTyping ? 'common.done' : 'form_errors.amount_required'))}
        isOn={isOwn}
        onPress={onType}
      >
        {(ink) => <TypeIcon size={16} color={ink} strokeWidth={2.5} />}
      </MachineKey>
    </View>
  );
}

function RefreshKey({ isBusy, onPress }: { isBusy: boolean; onPress: () => void }) {
  const turn = useSharedValue(0);
  useEffect(() => {
    if (!isBusy) return undefined;
    turn.set(0);
    turn.set(withRepeat(withTiming(360, { duration: 850, easing: Easing.linear }), -1));
    return () => {
      // On to the end of the turn it is in.
      cancelAnimation(turn);
      turn.set(withTiming(360, { duration: 320, easing: Easing.out(Easing.quad) }));
    };
  }, [isBusy, turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotateZ: `${turn.get()}deg` }] }));
  return (
    <MachineKey
      round
      label={String(I18n.t('exchange_rates.update_rates'))}
      isOn={isBusy}
      isAccent
      isBusy={isBusy}
      onPress={onPress}
    >
      {(ink) => (
        <Animated.View style={style}>
          <RefreshCw size={17} color={ink} strokeWidth={2.4} />
        </Animated.View>
      )}
    </MachineKey>
  );
}

/** What the board shows before there is a currency on it. */
export function EmptyBoard({
  width,
  machine,
  onAdd,
}: {
  width: number;
  machine: Machine;
  onAdd: () => void;
}) {
  const accent = useAccent();
  return (
    <View style={styles.empty}>
      <FlapAmount
        text="00.00"
        maxWidth={width}
        row={0}
        wave={0}
        startAfter={260}
        machine={{ ...machine, digit: `${machine.digit}40` }}
      />
      <Text style={[styles.emptyText, { color: machine.soft }]}>
        {I18n.t('exchange_rates.no_foreign_accounts')}
      </Text>
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          onAdd();
        }}
        accessibilityRole="button"
        className="active:opacity-80"
        style={[styles.emptyAction, { backgroundColor: accent.face }]}
      >
        <Plus size={16} color="#FFFFFF" strokeWidth={2.6} />
        <Text variant="bodyStrong" style={styles.emptyLabel}>
          {I18n.t('exchange_rates.add_currency')}
        </Text>
      </Pressable>
    </View>
  );
}

/**
 * A money changer's machine: the note on the counter stands in the slot at its
 * top, the keys set how much it is, and the board says what that is worth in
 * the other currencies.
 */
export function MoneyChanger({
  width,
  counter,
  keys,
  updated,
  isUpdating,
  onUpdate,
  children,
}: {
  width: number;
  /** The note, drawn over the slot. */
  counter: React.ReactNode;
  keys: React.ReactNode;
  /** When its rates are from. */
  updated: string;
  isUpdating: boolean;
  onUpdate: () => void;
  /** The rows of the board. */
  children: React.ReactNode;
}) {
  const machine = machineOf(useResolvedTheme() === 'dark');
  return (
    <View style={{ width, paddingTop: shownNoteHeight(width) - LIP }}>
      <View
        style={[
          styles.casing,
          {
            boxShadow: `0 14px 28px rgba(58, 44, 24, 0.14), inset 0 1.5px 0 ${machine.rim}, inset 0 -3px 0 ${machine.base}`,
          },
        ]}
      >
        <LinearGradient
          colors={machine.casing}
          style={[StyleSheet.absoluteFill, styles.casingFill]}
        />
        <View style={[styles.slot, { backgroundColor: machine.slot }]} />
        {keys}
        <View style={[styles.board, { backgroundColor: machine.board }]}>
          {children}
          {/* Over the rows, which are as wide as the board. */}
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              styles.recess,
              { boxShadow: `inset 0 1.5px 4px ${machine.recess}` },
            ]}
          />
        </View>
        <View style={styles.foot}>
          <Text
            variant="caption"
            numberOfLines={1}
            style={[styles.updated, { color: machine.print }]}
          >
            {updated}
          </Text>
          <RefreshKey isBusy={isUpdating} onPress={onUpdate} />
        </View>
      </View>
      <View pointerEvents="box-none" style={styles.counter}>
        {counter}
      </View>
    </View>
  );
}

const CASING_RADIUS = 30;
const BOARD_RADIUS = 20;

const styles = StyleSheet.create({
  casing: {
    borderRadius: CASING_RADIUS,
    paddingTop: LIP + SLOT_HEIGHT / 2 + 12,
    paddingBottom: 12,
  },
  casingFill: { borderRadius: CASING_RADIUS },
  counter: { position: 'absolute', top: 0, left: 0 },
  slot: {
    position: 'absolute',
    top: LIP - SLOT_HEIGHT / 2,
    left: NOTE_INSET - 5,
    right: NOTE_INSET - 5,
    height: SLOT_HEIGHT,
    borderRadius: SLOT_HEIGHT / 2,
  },
  keys: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: BOARD_INSET + 4,
    paddingBottom: 12,
  },
  key: {
    flex: 1,
    height: KEY_HEIGHT + KEY_TRAVEL,
    borderRadius: 13,
  },
  face: {
    height: KEY_HEIGHT,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundKey: { width: 38, height: 38 + KEY_TRAVEL, borderRadius: 20 },
  roundFace: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: { fontSize: 15, lineHeight: 20 },
  board: {
    marginHorizontal: BOARD_INSET,
    borderRadius: BOARD_RADIUS,
    overflow: 'hidden',
  },
  recess: { borderRadius: BOARD_RADIUS },
  foot: {
    paddingTop: 11,
    paddingLeft: BOARD_INSET + 12,
    paddingRight: BOARD_INSET + 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  updated: { flexShrink: 1 },
  empty: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 26, paddingBottom: 24 },
  emptyText: { marginTop: 16, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  emptyAction: {
    marginTop: 16,
    height: 42,
    paddingLeft: 14,
    paddingRight: 18,
    borderRadius: 21,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  emptyLabel: { color: '#FFFFFF', fontSize: 15, lineHeight: 20 },
});
