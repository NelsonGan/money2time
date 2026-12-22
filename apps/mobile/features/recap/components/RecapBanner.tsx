import { type NavigationProp, useNavigation } from '@react-navigation/native';
import { Play } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

import { useRecapYear } from '../hooks/useRecap';
import { RecapSheetsContext, useRecapSheetsLoader } from '../hooks/useRecapSheets';
import { CLAY } from '../lib/recapArt';
import type { RecapSource } from '../screens/RecapScreen';
import { ClayYear } from './ClayYear';
import { RecapNight, useRunningClock } from './RecapPoster';

/** The recap's way in for as long as its season lasts. Nothing the rest of the year. */
export function RecapBanner({ source, className }: { source: RecapSource; className?: string }) {
  const year = useRecapYear();
  if (year === null) return null;
  return <Banner year={year} source={source} className={className} />;
}

function Banner({
  year,
  source,
  className,
}: {
  year: number;
  source: RecapSource;
  className?: string;
}) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { canUseTimeDisplayMode } = useApp();
  const turn = useRunningClock();
  const sheets = useRecapSheetsLoader();
  const title = I18n.t('recap.title', { year });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={() => {
        void triggerHaptic('selection');
        navigation.navigate('YearRecap', { year, source });
      }}
      className={cn('active:scale-[0.98] active:opacity-95', className)}
    >
      <RecapNight style={styles.banner}>
        <RecapSheetsContext.Provider value={sheets}>
          <ClayYear year={year} height={34} turn={turn} />
        </RecapSheetsContext.Provider>
        <View style={styles.copy}>
          <Text variant="bodyStrong" numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          <Text variant="caption" numberOfLines={2} style={styles.body}>
            {I18n.t(canUseTimeDisplayMode ? 'recap.banner_hours' : 'recap.banner_money')}
          </Text>
        </View>
        <View style={styles.play}>
          <Play size={16} color={CLAY.ink} fill={CLAY.ink} />
        </View>
      </RecapNight>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  copy: { flex: 1, gap: 1 },
  title: { color: '#FFF6E3' },
  body: { color: 'rgba(255, 246, 227, 0.75)' },
  play: {
    width: 36,
    height: 36,
    borderRadius: 18,
    paddingLeft: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CLAY.mustard,
  },
});
