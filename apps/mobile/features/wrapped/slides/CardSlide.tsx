import React, { useCallback, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View, type ViewInstance } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { reportError } from '~/services/errorReporting';
import { triggerHaptic } from '~/services/haptics';
import { FONT } from '~/utils/fonts';

import { PosterSwitch } from '../components/PosterSwitch';
import { PosterText } from '../components/PosterText';
import { SharePicture } from '../components/SharePicture';
import { TimeCard, timeCardHeight } from '../components/TimeCard';
import { useBeats } from '../hooks/useBeats';
import { useEntrance } from '../hooks/useEntrance';
import { INK } from '../lib/palette';
import { layOutPoster } from '../lib/posterText';
import { shareViewImage } from '../lib/shareImage';
import { useWrappedStory } from '../story';

const ROWS = { from: 700, step: 120 };
const OUT_AT = ROWS.from + 12 * ROWS.step + 450;

/** Clocked out: the card from the cover, filled in, to keep or to share. */
export function CardSlide() {
  const { stage, stats, settings, still, replay, claimTouch } = useWrappedStory();
  const { u, left, measure } = stage;
  const [showTotal, setShowTotal] = useState(stats.unit === 'hours');
  const [busy, setBusy] = useState(false);
  const pictureRef = useRef<ViewInstance>(null);
  useBeats([
    ...Array.from({ length: 6 }, (_, index): [number, 'light'] => [
      ROWS.from + 250 + index * ROWS.step * 2,
      'light',
    ]),
    [OUT_AT + 350, 'heavy'],
  ]);

  const button = 58 * u;
  const controls = button + 116 * u;
  const room = stage.height - stage.top - stage.bottom - controls - 20 * u;
  const width = Math.max(80, Math.min(300 * u, room / timeCardHeight(1)));
  const up = useEntrance(still, { duration: 800 });
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - up.value) * stage.height * 0.6 }, { rotate: '-2deg' }],
  }));

  const ready = useEntrance(still, { delay: 550, duration: 500 });
  const appear = useAnimatedStyle(() => ({ opacity: ready.value }));

  const share = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const shared = await shareViewImage(
        pictureRef,
        `money2time-wrapped-${stats.year}`,
        I18n.t('wrapped.title', { year: stats.year }),
      );
      if (shared) trackEvent(AnalyticsEvents.YEAR_WRAPPED_SHARED, { show_total: showTotal });
      else Alert.alert(I18n.t('errors.generic_operation_failed'));
    } catch (error) {
      reportError(error, { scope: 'year_wrapped_share' });
      Alert.alert(I18n.t('errors.generic_operation_failed'));
    } finally {
      setBusy(false);
    }
  }, [busy, showTotal, stats.year]);

  const switchLabel = I18n.t(stats.unit === 'hours' ? 'wrapped.show_hours' : 'wrapped.show_total');
  const small = { fontSize: 17 * u };
  return (
    <View style={StyleSheet.absoluteFill}>
      {/* The picture itself, laid out at its own size under the slide's colour. */}
      <View
        style={styles.under}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <SharePicture ref={pictureRef} stats={stats} settings={settings} showTotal={showTotal} />
      </View>
      <View style={[StyleSheet.absoluteFill, styles.paper]} />

      <Animated.View style={[styles.card, { marginTop: stage.top + 4 * u }, slide]}>
        <TimeCard
          width={width}
          stats={stats}
          settings={settings}
          stamps={{ in: 0, out: OUT_AT, rows: ROWS }}
          showTotal={showTotal}
          still={still}
        />
      </Animated.View>

      <Animated.View
        onTouchStart={claimTouch}
        style={[
          styles.controls,
          { left, width: measure, bottom: stage.bottom, height: controls },
          appear,
        ]}
      >
        <PosterSwitch
          label={switchLabel}
          value={showTotal}
          u={u}
          onChange={(value) => {
            void triggerHaptic('selection');
            setShowTotal(value);
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy }}
          onPress={() => void share()}
          className="active:opacity-80"
          style={[styles.button, { height: button }]}
        >
          <PosterText
            layout={layOutPoster(I18n.t('wrapped.share'), { width: measure * 0.8, max: 34 * u })}
            color={INK.black}
            align="center"
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={replay}
          hitSlop={8}
          className="active:opacity-60"
          style={styles.replay}
        >
          <Text allowFontScaling={false} style={[styles.small, small]}>
            {I18n.t('wrapped.replay')}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  under: { position: 'absolute', left: 0, top: 0 },
  paper: { backgroundColor: INK.blue },
  card: { alignSelf: 'center' },
  controls: { position: 'absolute', justifyContent: 'space-between' },
  small: { color: INK.white, fontFamily: FONT.semibold, fontWeight: '600' },
  button: { backgroundColor: INK.yellow, justifyContent: 'center' },
  replay: { alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 4 },
});
