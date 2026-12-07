import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

import type { PersonScope } from '../hooks/usePersonScope';
import type { PersonAmount } from '../lib/personScope';
import { ShareBar } from './ShareBar';

/**
 * Each person's part of an Insights page's headline figure, under it: a bar
 * in their colours and a line naming each with their amount. A tap on a
 * person shows the page for them alone. Drawn only while the page shows
 * everyone in a shared ledger with more than one person in the figure.
 *
 * `showBar` off leaves just the line, for a figure that is not a sum of the
 * people's parts (a savings rate).
 */
export const PersonSplitStrip = memo(function PersonSplitStripImpl({
  scope,
  parts,
  formatValue,
  showBar = true,
  className,
}: {
  scope: PersonScope;
  parts: readonly PersonAmount[];
  formatValue: (amount: number) => string;
  showBar?: boolean;
  className?: string;
}) {
  if (scope.selectedKey !== null || parts.length < 2) return null;
  return (
    <View className={className} style={styles.root}>
      {showBar ? (
        <View style={styles.bar}>
          <ShareBar parts={[...parts]} styleByKey={scope.styleByKey} height={8} />
        </View>
      ) : null}
      <View style={styles.legend}>
        {parts.map((part) => {
          const style = scope.styleByKey.get(part.personKey);
          if (!style) return null;
          const value = formatValue(part.amount);
          return (
            <Pressable
              key={part.personKey}
              onPress={() => {
                void triggerHaptic('selection');
                scope.select(part.personKey);
              }}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('household.person_value', {
                name: style.person.name,
                value,
              })}
              accessibilityHint={I18n.t('household.show_person_hint')}
              hitSlop={{ top: 6, bottom: 6 }}
              style={[
                styles.entry,
                // Without the bar, each person's figure sits in a pill of their colour.
                showBar
                  ? null
                  : [styles.pill, { backgroundColor: withColorAlpha(style.person.color, 0.14) }],
              ]}
              className="active:opacity-60"
            >
              <View style={[styles.dot, { backgroundColor: style.person.color }]} />
              <Text variant="caption" tone="muted" numberOfLines={1} style={styles.name}>
                {style.label}
              </Text>
              <Text {...REPLAY_PRIVATE} variant="caption" numberOfLines={1} style={styles.value}>
                {value}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    gap: 8,
  },
  bar: {
    alignSelf: 'stretch',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 14,
    rowGap: 4,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  name: {
    maxWidth: 96,
  },
  value: {
    fontVariant: ['tabular-nums'],
  },
});
