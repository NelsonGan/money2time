import React, { forwardRef } from 'react';
import { StyleSheet, Text, View, type ViewInstance } from 'react-native';

import type { UserSettings } from '~/types';
import { FONT } from '~/utils/fonts';

import { INK } from '../lib/palette';
import { layOutPoster } from '../lib/posterText';
import type { WrappedStats } from '../lib/wrappedStats';
import { PosterText } from './PosterText';
import { STAMPED, TimeCard } from './TimeCard';

/** A story-shaped picture: 360 × 640 points is 1080 × 1920 on a 3x phone. */
const SHEET = { width: 360, height: 640 } as const;

/** The picture people share. Notes, accounts and categories stay off it. */
export const SharePicture = forwardRef<
  ViewInstance,
  { stats: WrappedStats; settings: UserSettings; showTotal: boolean }
>(function SharePictureImpl({ stats, settings, showTotal }, ref) {
  return (
    // Not collapsed into its parent on Android, or there is no view to capture.
    <View ref={ref} collapsable={false} style={styles.sheet}>
      <View style={styles.title}>
        <PosterText
          layout={layOutPoster(`${stats.year} Wrapped`, { width: 312, max: 50 })}
          color={INK.white}
        />
      </View>
      <View style={styles.card}>
        <TimeCard
          width={262}
          stats={stats}
          settings={settings}
          stamps={STAMPED}
          showTotal={showTotal}
          still
        />
      </View>
      <Text allowFontScaling={false} style={styles.foot}>
        money2time.com
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  sheet: { ...SHEET, backgroundColor: INK.blue, overflow: 'hidden' },
  title: { marginTop: 34, marginHorizontal: 24 },
  card: { alignSelf: 'center', marginTop: 26, transform: [{ rotate: '-2.5deg' }] },
  foot: {
    position: 'absolute',
    left: 24,
    bottom: 20,
    color: INK.white,
    fontFamily: FONT.semibold,
    fontWeight: '600',
    fontSize: 13,
  },
});
