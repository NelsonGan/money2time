import { ChevronRight, Pencil } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, type TextInputInstance, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import type { PlaceId } from '~/components/postcard/scenes.generated';
import { Text } from '~/components/ui/text';
import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import { FONT } from '~/utils/fonts';

import { Banknote, noteHeight } from './Banknote';
import type { NoteStock } from './noteStock';

/** From the machine's side to the note's. */
export const NOTE_INSET = 14;
/** How much of the note stays in the slot. */
const TUCK = 18;
/** Room over the note for its shadow, and for the little it jumps up as it comes out. */
export const NOTE_HEADROOM = 18;
/** The note its words are placed for. */
const DRAWN_WIDTH = 334;

const OUT_MS = 210;
/** The next note starts while the last one is still going in. */
const HANDOVER_MS = 150;
/** After the page has slid in. */
const FIRST_MS = 180;
const FEED = { mass: 1, stiffness: 150, damping: 17 };

const FIGURE_SIZE = 44;
const LEAST_FIGURE_SIZE = 18;

/** How much of a note `width` of the machine shows above the slot. */
export function shownNoteHeight(machineWidth: number): number {
  return noteHeight(machineWidth - NOTE_INSET * 2) - TUCK;
}

/** Everything printed on a note. */
export interface NoteFace {
  code: string;
  name: string;
  symbol: string;
  figure: string;
  place: PlaceId;
  stock: NoteStock;
  /** On its button: that it is the main currency, or its rate. */
  action: string;
  actionIcon: 'open' | 'edit' | null;
  /** After its name: that its rate was typed by the user. */
  tag: string | null;
}

/** Typing an amount straight onto the note. */
export interface FigureEditor {
  inputRef: React.RefObject<TextInputInstance | null>;
  /** What has been typed so far, or null when nobody is typing. */
  draft: string | null;
  label: string;
  onStart: () => void;
  onChange: (text: string) => void;
  onEnd: () => void;
}

function figureSize(text: string, maxWidth: number, most: number): number {
  let ems = 0;
  for (const char of text) ems += /[.,\s]/.test(char) ? 0.3 : /\d/.test(char) ? 0.64 : 0.78;
  return Math.max(LEAST_FIGURE_SIZE, Math.min(most, Math.floor(maxWidth / Math.max(ems, 1))));
}

function NoteWords({
  face,
  width,
  editor,
  onAction,
}: {
  face: NoteFace;
  width: number;
  /** Only on the note that is out. */
  editor: FigureEditor | null;
  onAction?: () => void;
}) {
  const { stock, symbol, figure } = face;
  const scale = width / DRAWN_WIDTH;
  const draft = editor?.draft ?? null;
  const written = draft || figure;
  const size = figureSize(`${symbol}${written}`, width * 0.6, FIGURE_SIZE * scale);
  const line = Math.round(52 * scale);
  const ink = { color: stock.ink };
  const figureStyle = {
    ...ink,
    fontSize: size,
    height: line,
    letterSpacing: size > 30 ? -0.8 : 0,
  };
  const Icon = face.actionIcon === 'edit' ? Pencil : ChevronRight;
  return (
    <View style={[StyleSheet.absoluteFill, { paddingLeft: 26 * scale, paddingTop: 21 * scale }]}>
      <View style={styles.name}>
        <Text variant="title" style={[styles.code, ink]}>
          {face.code}
        </Text>
        <Text numberOfLines={1} style={[styles.fullName, ink]}>
          {face.name}
        </Text>
        {face.tag ? (
          <Text variant="caption" style={[styles.tag, ink]}>
            {face.tag}
          </Text>
        ) : null}
      </View>
      <View style={[styles.figure, { height: line }]}>
        <Text variant="title" style={[figureStyle, { lineHeight: line }]}>
          {symbol}
        </Text>
        <TextInput
          ref={editor?.inputRef}
          value={draft ?? figure}
          editable={editor !== null}
          onFocus={editor?.onStart}
          onChangeText={editor?.onChange}
          onBlur={editor?.onEnd}
          keyboardType="decimal-pad"
          // The last amount stays, faded, until the first digit of the next.
          placeholder={figure}
          placeholderTextColor={`${stock.ink}66`}
          selectionColor={stock.ink}
          accessibilityLabel={editor?.label}
          allowFontScaling={false}
          style={[
            SINGLE_LINE_TEXT_INPUT_STYLE,
            styles.input,
            { fontFamily: FONT.extrabold },
            figureStyle,
          ]}
        />
      </View>
      <Pressable
        onPress={onAction}
        disabled={!onAction}
        hitSlop={8}
        accessibilityRole={onAction ? 'button' : 'text'}
        className="active:opacity-80"
        style={[styles.action, { marginTop: 3 * scale, backgroundColor: stock.ink }]}
      >
        <Text
          variant="caption"
          numberOfLines={1}
          style={[styles.actionText, { color: stock.paper[0] }]}
        >
          {face.action}
        </Text>
        {face.actionIcon ? (
          <Icon
            size={face.actionIcon === 'edit' ? 11 : 13}
            color={stock.paper[0]}
            strokeWidth={2.6}
          />
        ) : null}
      </Pressable>
    </View>
  );
}

/** One note, from coming out of the machine until it is back in. */
function NoteLayer({
  id,
  isLeaving,
  after,
  height,
  onGone,
  children,
}: {
  id: number;
  isLeaving: boolean;
  /** Before it starts to come out, in ms. */
  after: number;
  height: number;
  onGone: (id: number) => void;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  /** 1 all the way in, 0 out. */
  const inside = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion) {
      inside.set(
        withTiming(isLeaving ? 1 : 0, { duration: 180, reduceMotion: ReduceMotion.Never }),
      );
    } else if (isLeaving) {
      inside.set(withTiming(1, { duration: OUT_MS, easing: Easing.in(Easing.quad) }));
    } else {
      inside.set(withDelay(after, withSpring(0, FEED)));
    }
    if (!isLeaving) return undefined;
    const timer = setTimeout(() => onGone(id), OUT_MS + 40);
    return () => clearTimeout(timer);
  }, [after, id, inside, isLeaving, onGone, reduceMotion]);
  const style = useAnimatedStyle(() =>
    reduceMotion
      ? { opacity: 1 - inside.get(), transform: [] }
      : { opacity: 1, transform: [{ translateY: inside.get() * height }] },
  );
  return (
    <Animated.View
      pointerEvents={isLeaving ? 'none' : 'box-none'}
      accessibilityElementsHidden={isLeaving}
      importantForAccessibility={isLeaving ? 'no-hide-descendants' : 'auto'}
      style={[styles.note, style]}
    >
      {children}
    </Animated.View>
  );
}

/**
 * The note on the counter, standing in the machine's slot. For another currency
 * it goes back in and that one's note comes out.
 */
export function NoteCounter({
  face,
  machineWidth,
  editor,
  onAction,
}: {
  /** Keep it the same object until something on it changes. */
  face: NoteFace;
  machineWidth: number;
  editor: FigureEditor;
  onAction?: () => void;
}) {
  const [stack, setStack] = useState([{ id: 0, face }]);
  const top = stack[stack.length - 1]!;
  if (top.face !== face) {
    setStack(
      top.face.code === face.code
        ? [...stack.slice(0, -1), { id: top.id, face }]
        : [top, { id: top.id + 1, face }],
    );
  }
  const handleGone = useCallback(
    (gone: number) => setStack((current) => current.filter(({ id }) => id !== gone)),
    [],
  );
  const width = machineWidth - NOTE_INSET * 2;
  const height = noteHeight(width);
  return (
    <View
      pointerEvents="box-none"
      style={[styles.window, { width: machineWidth, height: NOTE_HEADROOM + height - TUCK }]}
    >
      {stack.map((layer, index) => {
        const isOut = index === stack.length - 1;
        return (
          <NoteLayer
            key={layer.id}
            id={layer.id}
            isLeaving={!isOut}
            after={layer.id === 0 ? FIRST_MS : HANDOVER_MS}
            height={height}
            onGone={handleGone}
          >
            <Banknote stock={layer.face.stock} place={layer.face.place} width={width} />
            <NoteWords
              face={layer.face}
              width={width}
              editor={isOut ? editor : null}
              onAction={isOut ? onAction : undefined}
            />
          </NoteLayer>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  window: {
    marginTop: -NOTE_HEADROOM,
    overflow: 'hidden',
  },
  note: {
    position: 'absolute',
    top: NOTE_HEADROOM,
    left: NOTE_INSET,
  },
  name: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    maxWidth: '88%',
  },
  code: { fontSize: 13, lineHeight: 19, letterSpacing: 0.6 },
  fullName: { flexShrink: 1, fontSize: 13, lineHeight: 19, opacity: 0.86 },
  tag: { fontSize: 12, lineHeight: 19 },
  figure: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, padding: 0, fontWeight: '800' },
  action: {
    alignSelf: 'flex-start',
    maxWidth: '66%',
    height: 27,
    borderRadius: 14,
    marginLeft: -2,
    paddingLeft: 11,
    paddingRight: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: { flexShrink: 1, fontSize: 12, lineHeight: 16 },
});
