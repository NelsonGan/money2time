import React from 'react';
import { View } from 'react-native';

import { Button, Text } from '~/components/ui';
import { formatHours } from '~/features/settings/lib/wageMonths';
import { I18n } from '~/lib/i18n';

import { type PanMoney, Scales } from './Scales';

/** The page before any pay is saved: an hour with nothing to weigh against it. */
export function EmptyScales({
  money,
  width,
  isShown,
  onSetPay,
}: {
  money: PanMoney;
  width: number;
  isShown: boolean;
  onSetPay: () => void;
}) {
  return (
    <View className="items-center">
      <Scales
        period="hour"
        payKey=""
        rate={0}
        hours={formatHours(1)}
        pay="?"
        money={money}
        paidMinutes={60}
        hasPay={false}
        width={width}
        isShown={isShown}
      />
      <Text variant="heading" className="mt-8 px-6 text-center">
        {I18n.t('widgets.live.wage_title')}
      </Text>
      <Button variant="default" size="sm" className="mt-6 shadow-glow" onPress={onSetPay}>
        <Text>{I18n.t('widgets.live.wage_action')}</Text>
      </Button>
    </View>
  );
}
