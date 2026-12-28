import { type NavigationProp, useNavigation } from '@react-navigation/native';
import { ArrowRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

import { useWrappedYear } from '../hooks/useWrapped';
import { INK } from '../lib/palette';
import { BlankCard } from './BlankCard';

/** The way into Wrapped for as long as its season lasts. Nothing the rest of the year. */
export function WrappedBanner({ className }: { className?: string }) {
  const year = useWrappedYear();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  if (year === null) return null;
  const title = I18n.t('wrapped.title', { year });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={() => {
        void triggerHaptic('selection');
        navigation.navigate('YearWrapped', { year });
      }}
      className={cn('active:scale-[0.98] active:opacity-95', className)}
    >
      <View style={styles.banner}>
        <View style={styles.card}>
          <BlankCard year={year} width={74} />
        </View>
        <Text variant="bodyStrong" numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <ArrowRight size={22} color={INK.white} strokeWidth={2.6} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 64,
    paddingRight: 18,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: INK.red,
  },
  card: { position: 'absolute', left: 16, top: 14, transform: [{ rotate: '-7deg' }] },
  title: { flex: 1, marginLeft: 106, color: INK.white },
});
