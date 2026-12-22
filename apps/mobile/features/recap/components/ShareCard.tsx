import { LinearGradient } from 'expo-linear-gradient';
import React, { forwardRef } from 'react';
import { StyleSheet, View, type ViewInstance } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';
import type { UserSettings } from '~/types';

import { BIRD_ART, BIRD_PAD, CLAY } from '../lib/recapArt';
import { countedLabel, monthName, recapValue, wholeNumber } from '../lib/recapFormat';
import type { RecapStats } from '../lib/recapStats';
import { CategoryArt } from './CategoryArt';
import { ClayArt, CLOCK_REST } from './ClayClock';
import { ClayYear } from './ClayYear';
import { HeavyText } from './RecapText';

/** A story-shaped poster: 360 × 640 points is 1080 × 1920 on a 3x phone. */
export const SHARE_CARD = { width: 360, height: 640 } as const;

interface ShareCardProps {
  stats: RecapStats;
  settings: UserSettings;
  /**
   * Whether the total is on the card. Amounts of money never are: with an
   * hourly rate the total is hours, and without one it starts switched off.
   */
  showTotal: boolean;
}

/** The four figures on the card. */
export function shareFacts({ stats, settings, showTotal }: ShareCardProps) {
  const { locale } = settings;
  const counted = (key: Parameters<typeof countedLabel>[0], value: number) => ({
    value: wholeNumber(value),
    label: countedLabel(key, value, locale),
  });
  return [
    showTotal
      ? {
          value: recapValue(stats.spent, stats.unit, settings),
          label: I18n.t(stats.unit === 'hours' ? 'recap.card_work' : 'recap.card_spent'),
        }
      : counted('card_entries', stats.entryCount),
    counted('card_days', stats.loggedDays),
    { value: monthName(stats.peakMonth, locale), label: I18n.t('recap.card_month') },
    counted('card_streak', stats.longestStreak),
  ];
}

/** The picture people share. Notes, accounts and category amounts stay off it. */
export const ShareCard = forwardRef<ViewInstance, ShareCardProps>(function ShareCardImpl(
  { stats, settings, showTotal },
  ref,
) {
  const turn = useSharedValue(CLOCK_REST);
  const facts = shareFacts({ stats, settings, showTotal });

  return (
    // Not collapsed into its parent on Android, or there is no view to capture.
    <View ref={ref} collapsable={false} style={styles.card}>
      <LinearGradient
        colors={['#2A1260', '#8D2A7C', '#F4727A', '#FFA46B']}
        locations={[0, 0.36, 0.68, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.year}>
        <ClayYear year={stats.year} height={86} turn={turn} />
      </View>
      <View style={styles.bird}>
        <ClayArt source={BIRD_ART[stats.bird.id]} size={214} pad={BIRD_PAD} />
      </View>
      <HeavyText size={39} color={CLAY.ink} width={324} style={styles.name}>
        {I18n.t(`recap.bird.${stats.bird.id}.name`)}
      </HeavyText>
      <View style={styles.facts}>
        {facts.map(({ value, label }, index) => (
          <View
            key={label}
            style={[styles.fact, index % 2 === 0 && styles.factLeft, index < 2 && styles.factTop]}
          >
            <HeavyText size={27} color={CLAY.ink} width={144}>
              {value}
            </HeavyText>
            <HeavyText size={12.5} color="rgba(75, 20, 48, 0.8)" width={144}>
              {label}
            </HeavyText>
          </View>
        ))}
      </View>
      <View style={styles.categories}>
        {stats.categories.slice(0, 3).map((category) => (
          <View key={category.id} style={styles.category}>
            <CategoryArt category={category} size={42} />
            <HeavyText size={13} color={CLAY.ink} width={98}>
              {category.label}
            </HeavyText>
          </View>
        ))}
      </View>
      <HeavyText size={14} color="rgba(75, 20, 48, 0.72)" style={styles.brand}>
        Money2Time
      </HeavyText>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { ...SHARE_CARD, alignItems: 'center', overflow: 'hidden' },
  year: { marginTop: 36 },
  bird: { width: 214, height: 214, marginTop: -8 },
  name: { marginTop: 4 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', width: 312, marginTop: 4 },
  fact: {
    width: 156,
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderColor: 'rgba(255, 239, 210, 0.65)',
  },
  factLeft: { borderRightWidth: 1.5 },
  factTop: { borderBottomWidth: 1.5 },
  categories: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 16 },
  category: { width: 98, alignItems: 'center', gap: 2 },
  brand: { position: 'absolute', bottom: 18 },
});
