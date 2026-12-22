import { RotateCcw, Share as ShareIcon } from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View, type ViewInstance } from 'react-native';

import { FatButton } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { reportError } from '~/services/errorReporting';
import { triggerHaptic } from '~/services/haptics';

import { Enter } from '../components/Enter';
import { Sparkles, type SparkleSpot } from '../components/Party';
import { HeavyText } from '../components/RecapText';
import { SHARE_CARD, ShareCard, shareFacts } from '../components/ShareCard';
import { CLAY } from '../lib/recapArt';
import { skyInk } from '../lib/recapSky';
import { shareViewImage } from '../lib/shareImage';
import { useRecapStory } from '../story';

const SPARKLES: SparkleSpot[] = [
  { x: 0.07, y: 0.17, size: 34, kind: 'ribbon' },
  { x: 0.93, y: 0.2, size: 26 },
  { x: 0.05, y: 0.42, size: 20 },
  { x: 0.95, y: 0.46, size: 34, kind: 'crescent' },
  { x: 0.06, y: 0.66, size: 30, kind: 'ribbon' },
  { x: 0.94, y: 0.7, size: 20 },
];

const SWITCH_OFF = 'rgba(255, 255, 255, 0.28)';

/** The end: a poster to share, a say in what is on it, and the way back round. */
export function ShareSlide() {
  const { stage, stats, settings, replay, claimTouch } = useRecapStory();
  const { column } = stage;
  const ink = skyInk('share');
  const [showTotal, setShowTotal] = useState(stats.unit === 'hours');
  const [busy, setBusy] = useState(false);
  const cardRef = useRef<ViewInstance>(null);

  const controls = 172;
  const room = stage.height - stage.top - stage.bottom - controls;
  const scale = Math.max(
    0.1,
    Math.min((column * 0.76) / SHARE_CARD.width, (room - 34) / SHARE_CARD.height),
  );
  const spoken = [
    I18n.t('recap.title', { year: stats.year }),
    I18n.t(`recap.bird.${stats.bird.id}.name`),
    ...shareFacts({ stats, settings, showTotal }).map(({ value, label }) => `${value} ${label}`),
    ...stats.categories.slice(0, 3).map(({ label }) => label),
  ].join(', ');
  const frame = 7;

  const share = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const shared = await shareViewImage(
        cardRef,
        `money2time-recap-${stats.year}`,
        I18n.t('recap.title', { year: stats.year }),
      );
      if (shared) trackEvent(AnalyticsEvents.YEAR_RECAP_SHARED, { show_total: showTotal });
      else Alert.alert(I18n.t('errors.generic_operation_failed'));
    } catch (error) {
      reportError(error, { scope: 'year_recap_share' });
      Alert.alert(I18n.t('errors.generic_operation_failed'));
    } finally {
      setBusy(false);
    }
  }, [busy, showTotal, stats.year]);

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.slide,
        { paddingTop: stage.top, paddingBottom: stage.bottom },
      ]}
    >
      <Sparkles spots={SPARKLES} />
      <View style={styles.preview}>
        <Enter kind="lift" delay={250}>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={spoken}
            style={[
              styles.frame,
              {
                width: SHARE_CARD.width * scale + frame * 2,
                height: SHARE_CARD.height * scale + frame * 2,
                borderRadius: 26,
                padding: frame,
              },
            ]}
          >
            <View style={styles.window}>
              {/* Laid out at the picture's own size and only shown smaller, so
                  the capture comes out sharp. */}
              <View style={{ transform: [{ scale }] }}>
                <ShareCard ref={cardRef} stats={stats} settings={settings} showTotal={showTotal} />
              </View>
            </View>
          </View>
        </Enter>
      </View>
      <Enter
        delay={800}
        style={[styles.controls, { height: controls, width: Math.min(column * 0.84, 420) }]}
      >
        <View style={styles.row} onTouchStart={claimTouch}>
          <HeavyText size={16} color={ink}>
            {I18n.t(stats.unit === 'hours' ? 'recap.show_hours' : 'recap.show_total')}
          </HeavyText>
          <Switch
            value={showTotal}
            onValueChange={(value) => {
              void triggerHaptic('selection');
              setShowTotal(value);
            }}
            accessibilityLabel={I18n.t(
              stats.unit === 'hours' ? 'recap.show_hours' : 'recap.show_total',
            )}
            trackColor={{ true: CLAY.teal, false: SWITCH_OFF }}
            ios_backgroundColor={SWITCH_OFF}
            thumbColor="#fff"
          />
        </View>
        <View style={styles.full} onTouchStart={claimTouch}>
          <FatButton
            label={I18n.t('recap.share')}
            onPress={() => void share()}
            loading={busy}
            color={CLAY.mustard}
            textColor={CLAY.ink}
            height={56}
            leading={<ShareIcon size={19} color={CLAY.ink} strokeWidth={2.8} />}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          onPressIn={claimTouch}
          onPress={replay}
          hitSlop={8}
          className="active:opacity-60"
          style={[styles.row, styles.replay]}
        >
          <RotateCcw size={15} color={ink} strokeWidth={2.8} />
          <HeavyText size={15} color={ink}>
            {I18n.t('recap.replay')}
          </HeavyText>
        </Pressable>
      </Enter>
    </View>
  );
}

const styles = StyleSheet.create({
  slide: { alignItems: 'center' },
  preview: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: {
    backgroundColor: CLAY.cream,
    boxShadow: [
      { offsetX: 0, offsetY: 14, blurRadius: 34, color: 'rgba(10, 2, 30, 0.55)' },
      { inset: true, offsetX: -2, offsetY: -3, blurRadius: 6, color: 'rgba(120, 70, 30, 0.35)' },
    ],
  },
  window: {
    flex: 1,
    borderRadius: 19,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: { alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  full: { width: '100%' },
  replay: { gap: 7, paddingVertical: 6, paddingHorizontal: 14 },
});
