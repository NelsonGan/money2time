import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';

import { Appear } from '../components/Appear';
import { PosterText } from '../components/PosterText';
import { TimeCard } from '../components/TimeCard';
import { UnitToggle } from '../components/UnitToggle';
import { useBeats } from '../hooks/useBeats';
import { useEntrance } from '../hooks/useEntrance';
import { INK } from '../lib/palette';
import { layOutPoster } from '../lib/posterText';
import { SHEET_MS, useWrappedStory } from '../story';

const STAMP_AT = 1500;

/** A blank card for the year, and the first stamp on it. */
export function CoverSlide() {
  const { stage, stats, other, settings, still } = useWrappedStory();
  const { u, left, measure } = stage;
  const title = layOutPoster(I18n.t('wrapped.title', { year: stats.year }), {
    width: measure,
    max: 104 * u,
    lines: 3,
  });
  const cardWidth = 330 * u;
  useBeats([[SHEET_MS * 0.6 + STAMP_AT + 110, 'medium']]);

  const slot = useEntrance(still, { delay: 500, duration: 900 });
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - slot.value) * stage.height * 0.7 }, { rotate: '-5deg' }],
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={{ marginTop: stage.top, marginLeft: left, width: measure }}>
        <PosterText layout={title} color={INK.white} delay={0} still={still} />
        {other === null ? null : (
          <Appear delay={450} style={{ marginTop: 34 * u }}>
            <UnitToggle />
          </Appear>
        )}
      </View>
      <Animated.View
        style={[{ marginTop: 38 * u, marginLeft: left + measure - cardWidth + 6 * u }, slide]}
      >
        <TimeCard
          width={cardWidth}
          stats={stats}
          settings={settings}
          stamps={{ in: STAMP_AT, out: null, rows: null }}
          showTotal
          still={still}
        />
      </Animated.View>
    </View>
  );
}
