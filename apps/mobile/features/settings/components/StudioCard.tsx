import type React from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { SettingsRow, Text } from '~/components/ui';
import { SettingsLedgeCard } from '~/components/ui/settings';
import { riceCalStoreUrl } from '~/features/news/riceCalLinks';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';

const STUDIO_URL = 'https://hellotinkers.com';
/** Kete is not in the stores yet; its site says when it is. */
const KETE_URL = 'https://kete.my';

const styles = StyleSheet.create({
  // The ledge card's corner, less its border, so the blue does not cut across it.
  // The studio's own blue in both themes: it is their card, not ours.
  studio: {
    backgroundColor: '#1A3AB5',
    borderTopLeftRadius: 21,
    borderTopRightRadius: 21,
    overflow: 'hidden',
  },
  white: { color: '#FFFFFF' },
  // Narrower on a narrow window, where the full size would run under the drawing.
  wordmark: { width: 172, maxWidth: '100%', height: 34 },
  // A point below the edge, which clips it: rounding left a line of blue under it.
  peeker: { position: 'absolute', right: 14, bottom: -1, width: 104, height: 76 },
  appIcon: { width: 44, height: 44, borderRadius: 11 },
});

/**
 * Who makes Money2Time, and their other apps, on the Version page. RiceCal and
 * Kete have the same card. The name is a drawing (`assets/studio`) because no
 * font has the two towers in it.
 */
export function StudioCard(): React.ReactElement {
  const madeBy = I18n.t('settings.version_page.made_by');
  const about = I18n.t('settings.version_page.studio_about');
  return (
    <SettingsLedgeCard className="mt-4 px-0">
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${madeBy} Hello Tinkers. ${about}`}
        onPress={() => {
          void triggerHaptic('selection');
          void Linking.openURL(STUDIO_URL).catch(() => undefined);
        }}
        className="active:opacity-90"
        style={styles.studio}
      >
        <View className="gap-2 py-5 pl-4 pr-[124px]">
          <Text variant="caption" style={styles.white}>
            {madeBy}
          </Text>
          <Image
            source={require('~/assets/studio/wordmark.png')}
            style={styles.wordmark}
            resizeMode="contain"
          />
          <Text variant="caption" style={styles.white}>
            {about}
          </Text>
        </View>
        <Image source={require('~/assets/studio/peeker.png')} style={styles.peeker} />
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
