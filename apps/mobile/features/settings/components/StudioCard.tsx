import type React from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { SettingsRow, Text } from '~/components/ui';
import { SettingsLedgeCard } from '~/components/ui/settings';
import { useResolvedTheme } from '~/context/ThemeContext';
import { riceCalStoreUrl } from '~/features/news/riceCalLinks';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';

const STUDIO_URL = 'https://hellotinkers.com';
/** Kete is not in the stores yet; its site says when it is. */
const KETE_URL = 'https://kete.my';

/** The clock the studio's peeker sits in: its box, and a tick for every half hour. */
const ART = { width: 140, height: 112 };
const TICKS = Array.from({ length: 25 }, (_, i) => {
  const angle = Math.PI * (1 + i / 24);
  const at = (radius: number) =>
    `${(70 + radius * Math.cos(angle)).toFixed(1)} ${(112 + radius * Math.sin(angle)).toFixed(1)}`;
  return `M${at(i % 2 === 0 ? 54 : 57)}L${at(62)}`;
}).join('');

const styles = StyleSheet.create({
  // The ledge card's corner, less its border, so the panel does not cut across it.
  studio: {
    borderTopLeftRadius: 21,
    borderTopRightRadius: 21,
    overflow: 'hidden',
  },
  // Narrower on a narrow window, where the full size would run under the drawing.
  wordmark: { width: 172, maxWidth: '100%', height: 34 },
  // A point below the edge, which clips it: rounding left a line under it.
  art: { position: 'absolute', right: 8, bottom: -1, ...ART },
  peeker: { position: 'absolute', ...ART },
  appIcon: { width: 44, height: 44, borderRadius: 11 },
});

/**
 * Who makes Money2Time, and their other apps, on the Version page. RiceCal and
 * Kete have the same card, each in its own look: here it takes the user's theme
 * colour, and the studio's peeker sits in a clock. The name is a drawing
 * (`assets/studio`) because no font has the two towers in it.
 */
export function StudioCard(): React.ReactElement {
  const colors = useThemeColors();
  // At night the theme's colour is light, and a white peeker would be lost on a disc of it.
  const night = useResolvedTheme() === 'dark';
  const madeBy = I18n.t('settings.version_page.made_by');
  const about = I18n.t('settings.version_page.studio_about');
  return (
    <SettingsLedgeCard className="mt-4 px-0">
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${madeBy} Hello Tinkers. ${about}. hellotinkers.com`}
        onPress={() => {
          void triggerHaptic('selection');
          void Linking.openURL(STUDIO_URL).catch(() => undefined);
        }}
        className="active:opacity-90"
        style={[styles.studio, { backgroundColor: colors.primarySoft }]}
      >
        <View className="gap-2 py-5 pl-4 pr-[152px]">
          <Text variant="caption" style={{ color: colors.text }}>
            {madeBy}
          </Text>
          <Image
            source={require('~/assets/studio/wordmark.png')}
            style={[styles.wordmark, { tintColor: colors.text }]}
            resizeMode="contain"
          />
          <Text variant="caption" style={{ color: colors.text }}>
            {about}
          </Text>
          <Text variant="caption" className="underline" style={{ color: colors.text }}>
            hellotinkers.com
          </Text>
        </View>
        <View style={styles.art}>
          <Svg {...ART}>
            <Circle cx={70} cy={112} r={68} fill={night ? colors.primaryMuted : colors.primary} />
            <Path
              d={TICKS}
              stroke={night ? colors.primary : colors.primarySoft}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          </Svg>
          <Image source={require('~/assets/studio/peeker.png')} style={styles.peeker} />
        </View>
      </Pressable>
      <View className="px-4 py-1.5">
        {/* Each row draws a line above itself, the first one's pushed out of sight as in SettingsRowGroup. */}
        <View className="overflow-hidden">
          <View className="-mt-px">
            <SettingsRow
              leading={
                <Image
                  accessible={false}
                  source={require('~/assets/brands/ricecal-app-icon.png')}
                  style={styles.appIcon}
                />
              }
              label={I18n.t('news.ricecal.title')}
              detail={I18n.t('news.ricecal.card_subtitle')}
              onPress={() => {
                void trackEvent(AnalyticsEvents.RICECAL_AD_CLICKED, { source: 'version' });
                void Linking.openURL(riceCalStoreUrl(Platform.OS)).catch(() => undefined);
              }}
            />
            <SettingsRow
              leading={
                <Image
                  accessible={false}
                  source={require('~/assets/studio/kete.png')}
                  style={styles.appIcon}
                />
              }
              label="Kete"
              detail={I18n.t('settings.version_page.studio_kete')}
              onPress={() => void Linking.openURL(KETE_URL).catch(() => undefined)}
            />
          </View>
        </View>
      </View>
    </SettingsLedgeCard>
  );
}
