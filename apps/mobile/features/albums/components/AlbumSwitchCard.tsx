import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Switch, View } from 'react-native';

import { Card, InfoTooltipButton, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';

interface AlbumSwitchCardProps {
  icon: LucideIcon;
  title: string;
  /** What the switch does, behind its info button. */
  info: string;
  value: boolean;
  onChange: (next: boolean) => void;
  testID: string;
}

/** One of a group's switches, in a card of its own. */
export function AlbumSwitchCard({
  icon: Icon,
  title,
  info,
  value,
  onChange,
  testID,
}: AlbumSwitchCardProps) {
  const colors = useThemeColors();
  return (
    <Card className="flex-row items-center gap-3 px-4 py-3">
      <Icon size={19} color={colors.textMuted} />
      <View className="flex-1 flex-row items-center gap-1.5">
        <Text variant="bodyStrong" className="shrink">
          {title}
        </Text>
        <InfoTooltipButton title={title} infoTooltip={info} />
      </View>
      <Switch
        testID={testID}
        accessibilityLabel={title}
        value={value}
        onValueChange={onChange}
        trackColor={{ false: undefined, true: colors.primary }}
      />
    </Card>
  );
}
