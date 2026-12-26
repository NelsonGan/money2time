import React, { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

import type { PersonScope } from '../hooks/usePersonScope';
import { PersonAvatar } from './PersonAvatar';

const AVATAR_SIZE = 18;
/** Colour dots in the Everyone chip; more people would only crowd it. */
const EVERYONE_DOTS = 3;

/**
 * The row under an Insights page's or Budget's header in a shared ledger: Everyone, then
 * each person. A tap shows the page for that person alone; Everyone shows
 * the whole ledger again, with each person's part split out.
 */
export const PersonScopeChips = memo(function PersonScopeChipsImpl({
  scope,
}: {
  scope: PersonScope;
}) {
  const themeColors = useThemeColors();
  const { peopleOrder, styleByKey, selectedKey, select } = scope;
  const pick = (key: string | null) => {
    if (key === selectedKey) return;
    void triggerHaptic('selection');
    select(key);
  };
  // Someone who left can still be picked from a split strip: they get a chip
  // while picked, so the row always shows whose page this is.
  const chipKeys =
    selectedKey !== null && !peopleOrder.includes(selectedKey)
      ? [...peopleOrder, selectedKey]
      : peopleOrder;
  const dots = peopleOrder
    .slice(0, EVERYONE_DOTS)
    .map((key) => styleByKey.get(key)?.person.color)
    .filter((color): color is string => !!color);

  const chipStyle = (selected: boolean) => [
    styles.chip,
    selected
      ? {
          backgroundColor: withColorAlpha(themeColors.primary, 0.1),
          borderColor: withColorAlpha(themeColors.primary, 0.45),
        }
      : {
          backgroundColor: themeColors.card,
          borderColor: withColorAlpha(themeColors.border, 0.6),
        },
  ];
  const labelStyle = (selected: boolean) => [
    styles.label,
    { color: selected ? themeColors.primary : themeColors.text },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="tablist"
      accessibilityLabel={I18n.t('household.show_for')}
    >
      <Pressable
        onPress={() => pick(null)}
        accessibilityRole="tab"
        accessibilityState={{ selected: selectedKey === null }}
        accessibilityLabel={I18n.t('household.everyone')}
        hitSlop={{ top: 4, bottom: 4 }}
        style={chipStyle(selectedKey === null)}
      >
        <View style={styles.dots}>
          {dots.map((color, position) => (
            <View
              key={`${color}:${position}`}
              style={[
                styles.dot,
                {
                  backgroundColor: color,
                  borderColor: themeColors.card,
                  marginLeft: position === 0 ? 0 : -8,
                },
              ]}
            />
          ))}
        </View>
        <Text variant="caption" numberOfLines={1} style={labelStyle(selectedKey === null)}>
          {I18n.t('household.everyone')}
        </Text>
      </Pressable>
      {chipKeys.map((key) => {
        const style = styleByKey.get(key);
        if (!style) return null;
        const selected = key === selectedKey;
        return (
          <Pressable
            key={key}
            onPress={() => pick(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={style.person.name}
            hitSlop={{ top: 4, bottom: 4 }}
            style={chipStyle(selected)}
          >
            <PersonAvatar person={style.person} size={AVATAR_SIZE} />
            <Text
              variant="caption"
              numberOfLines={1}
              style={[labelStyle(selected), styles.personLabel]}
            >
              {style.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  row: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingLeft: 5,
    paddingRight: 9,
    borderRadius: 16,
    borderWidth: 1,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
  },
  label: {
    fontSize: 13,
    lineHeight: 17,
  },
  personLabel: {
    maxWidth: 110,
  },
});
