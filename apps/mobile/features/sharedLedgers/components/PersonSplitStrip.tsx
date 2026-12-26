import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react-native';
import React, { memo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

import type { PersonScope } from '../hooks/usePersonScope';
import { type PersonAmount, sharePercents } from '../lib/personScope';
import { ShareBar } from './ShareBar';

/**
 * Each person's part of an Insights or Budget page's headline figure, under it: a bar
 * in their colours and one line naming each with their share. A tap on the
 * line opens a row per person with their amount; a tap on a row shows the
 * page for them alone. Drawn only while the page shows everyone in a shared
 * ledger with more than one person in the figure.
 *
 * `showBar` off leaves just the line, for a figure that is not a sum of the
 * people's parts (a savings rate): the line then gives each person's own
 * figure rather than a share.
 *
 * `align` "start" suits a card whose figure is left-aligned (Review's Spent):
 * the names start under the bar's left end and the chevron sits at its right.
 */
export const PersonSplitStrip = memo(function PersonSplitStripImpl({
  scope,
  parts,
  formatValue,
  showBar = true,
  align = 'center',
  className,
}: {
  scope: PersonScope;
  parts: readonly PersonAmount[];
  formatValue: (amount: number) => string;
  showBar?: boolean;
  align?: 'center' | 'start';
  className?: string;
}) {
  const themeColors = useThemeColors();
  const [expanded, setExpanded] = useState(false);
  if (scope.selectedKey !== null || parts.length < 2) return null;

  // Each person's share of the figure, adding up to 100%.
  const shares = sharePercents(parts.map((part) => part.amount));
  const total = parts.reduce((sum, part) => sum + part.amount, 0);
  const people = parts.flatMap((part, position) => {
    const style = scope.styleByKey.get(part.personKey);
    if (!style) return [];
    return [
      {
        key: part.personKey,
        style,
        value: formatValue(part.amount),
        share: showBar && total > 0 ? `${shares[position]}%` : null,
      },
    ];
  });
  const Chevron = expanded ? ChevronUp : ChevronDown;

  return (
    <View className={className} style={styles.root}>
      {showBar ? <ShareBar parts={[...parts]} styleByKey={scope.styleByKey} height={8} /> : null}
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setExpanded((open) => !open);
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={people
          .map((person) =>
            I18n.t('household.person_value', {
              name: person.style.person.name,
              value: person.value,
            }),
          )
          .join(', ')}
        accessibilityHint={I18n.t('household.split_toggle_hint')}
        hitSlop={{ top: 6, bottom: 6 }}
        style={align === 'start' ? styles.lineStart : styles.line}
        className="active:opacity-60"
      >
        {people.map((person) => (
          <View key={person.key} style={styles.entry}>
            <View style={[styles.dot, { backgroundColor: person.style.person.color }]} />
            <Text variant="caption" tone="muted" numberOfLines={1} style={styles.name}>
              {person.style.label}
            </Text>
            <Text {...REPLAY_PRIVATE} variant="caption" numberOfLines={1} style={styles.figure}>
              {person.share ?? person.value}
            </Text>
          </View>
        ))}
        {align === 'start' ? <View style={styles.spacer} /> : null}
        <Chevron size={14} color={themeColors.muted} strokeWidth={2.25} />
      </Pressable>
      {expanded ? (
        <View style={[styles.list, { backgroundColor: withColorAlpha(themeColors.text, 0.035) }]}>
          {people.map((person) => (
            <Pressable
              key={person.key}
              onPress={() => {
                void triggerHaptic('selection');
                scope.select(person.key);
              }}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('household.person_value', {
                name: person.style.person.name,
                value: person.value,
              })}
              accessibilityHint={I18n.t('household.show_person_hint')}
              style={styles.row}
              className="active:opacity-60"
            >
              <View style={[styles.dot, { backgroundColor: person.style.person.color }]} />
              <Text variant="caption" numberOfLines={1} style={styles.rowName}>
                {person.style.person.name}
              </Text>
              <Text {...REPLAY_PRIVATE} variant="caption" numberOfLines={1} style={styles.figure}>
                {person.value}
              </Text>
              {person.share ? (
                <Text variant="caption" tone="muted" numberOfLines={1} style={styles.rowShare}>
                  {person.share}
                </Text>
              ) : null}
              <ChevronRight size={14} color={themeColors.muted} strokeWidth={2.25} />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    gap: 8,
  },
  // One line, never wrapped: a long name gives way before a share does.
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    maxWidth: '100%',
    columnGap: 12,
  },
  lineStart: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    columnGap: 12,
  },
  spacer: {
    flex: 1,
    marginLeft: -12,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
    minWidth: 0,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  name: {
    flexShrink: 1,
  },
  figure: {
    flexShrink: 0,
    fontVariant: ['tabular-nums'],
  },
  list: {
    alignSelf: 'stretch',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 34,
  },
  rowName: {
    flex: 1,
  },
  rowShare: {
    width: 36,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
});
