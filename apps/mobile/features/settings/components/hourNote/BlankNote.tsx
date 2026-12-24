import React, { useMemo } from 'react';
import { View } from 'react-native';

import { Button, Text } from '~/components/ui';
import { useResolvedTheme } from '~/context/ThemeContext';
import { cardStocks } from '~/features/instalments/lib/paymentCard';
import { I18n } from '~/lib/i18n';

import { NoteFace, type NotePrint } from './NoteFace';

/** The page before any pay is saved: a note still waiting for its value. */
export function BlankNote({ width, onSetPay }: { width: number; onSetPay: () => void }) {
  // The first month's note takes this colour.
  const stock = cardStocks(useResolvedTheme() === 'dark')[0]!;
  const words = I18n.t('settings.hourly_note_words');
  const print = useMemo<NotePrint>(
    () => ({ stock, words, serial: '? ? ?', paidMinutes: 0 }),
    [stock, words],
  );
  return (
    <View className="items-center pt-10">
      <View
        style={{ transform: [{ rotate: '-4deg' }] }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <NoteFace print={print} width={Math.round(width * 0.86)} />
      </View>
      <Text variant="heading" className="mt-10 px-6 text-center">
        {I18n.t('widgets.live.wage_title')}
      </Text>
      <Button variant="default" size="sm" className="mt-6 shadow-glow" onPress={onSetPay}>
        <Text>{I18n.t('widgets.live.wage_action')}</Text>
      </Button>
    </View>
  );
}
