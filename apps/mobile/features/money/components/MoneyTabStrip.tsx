import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, useReducedMotion } from 'react-native-reanimated';

import { ClayIcon, Text } from '~/components/ui';
import { MONEY_PAGE_META, type MoneyPage } from '~/features/money/lib/moneyPages';
import { centeredOffset } from '~/features/money/lib/tabStrip';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';

/** The page's side padding, which the strip scrolls under. */
const EDGE = 16;
/** With this much room every page can show its name. */
const ALL_NAMED_WIDTH = 1100;
const GROW = LinearTransition.duration(220);

interface TabPlace {
  x: number;
  width: number;
  /** Measured with its name beside the icon. */
  isNamed: boolean;
}

/**
 * The pages of the Money tab as a row of icons at the top. The open one grows
 * to hold its name and comes to the middle.
 */
export function MoneyTabStrip({
  pages,
  selected,
  onSelect,
}: {
  pages: readonly MoneyPage[];
  selected: MoneyPage;
  onSelect: (page: MoneyPage) => void;
}) {
  const themeColors = useThemeColors();
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [places, setPlaces] = useState<Partial<Record<MoneyPage, TabPlace>>>({});
  const open = places[selected];
  const namesAll = width >= ALL_NAMED_WIDTH;

  useEffect(() => {
    // Until it has grown to hold its name, its place is the old one.
    if (!open?.isNamed || width === 0) return;
    scrollRef.current?.scrollTo({
      x: centeredOffset({ x: open.x, itemWidth: open.width, width, contentWidth }),
      animated: !reduceMotion,
    });
  }, [contentWidth, open, reduceMotion, width]);

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      style={styles.strip}
      contentContainerStyle={styles.content}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      onContentSizeChange={setContentWidth}
    >
      {pages.map((page) => {
        const { icon, labelKey } = MONEY_PAGE_META[page];
        const isSelected = page === selected;
        const label = String(I18n.t(labelKey));
        return (
          <Animated.View
            key={page}
            layout={reduceMotion ? undefined : GROW}
            onLayout={(event) => {
              const { x, width: itemWidth } = event.nativeEvent.layout;
              const isNamed = isSelected || namesAll;
              setPlaces((known) => {
                const last = known[page];
                return last?.x === x && last.width === itemWidth && last.isNamed === isNamed
                  ? known
                  : { ...known, [page]: { x, width: itemWidth, isNamed } };
              });
            }}
          >
            <Pressable
              onPress={() => onSelect(page)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={label}
              hitSlop={{ top: 4, bottom: 4 }}
              style={styles.tab}
              className="flex-row items-center active:opacity-70"
            >
              {/* Always there and only faded: on Android a colour that comes
                  and goes loses its rounded corners. */}
              <View
                style={[
                  StyleSheet.absoluteFill,
                  styles.fill,
                  {
                    backgroundColor: withColorAlpha(themeColors.primary, 0.14),
                    opacity: isSelected ? 1 : 0,
                  },
                ]}
              />
              <ClayIcon
                name={icon}
                size={30}
                flatSize={21}
                flatColor={isSelected ? themeColors.primary : themeColors.textMuted}
              />
              {isSelected || namesAll ? (
                <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(200)}>
                  <Text
                    variant={isSelected ? 'bodyStrong' : 'body'}
                    numberOfLines={1}
                    style={[
                      styles.label,
                      { color: isSelected ? themeColors.primary : themeColors.mutedForeground },
                    ]}
                  >
                    {label}
                  </Text>
                </Animated.View>
              ) : null}
            </Pressable>
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  strip: { flexGrow: 0 },
  content: { paddingHorizontal: EDGE, paddingTop: 6, paddingBottom: 4, gap: 2 },
  tab: { height: 46, paddingHorizontal: 9 },
  fill: { borderRadius: 23 },
  label: { fontSize: 15, lineHeight: 20, marginLeft: 7, marginRight: 6 },
});
