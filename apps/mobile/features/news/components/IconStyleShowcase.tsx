import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { IconStylePreview } from '~/features/settings/components/IconStylePreview';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';

interface IconStyleShowcaseProps {
  width: number;
}

/** The two icon styles side by side, each a card with its name under it. */
export function IconStyleShowcase({ width }: IconStyleShowcaseProps) {
  const colors = useThemeColors();
  const border = withColorAlpha(colors.text, 0.08);

  return (
    <View style={[styles.row, { width }]}>
      {(['clay', 'flat'] as const).map((iconStyle) => (
        <View
          key={iconStyle}
          style={[styles.column, { backgroundColor: colors.card, borderColor: border }]}
        >
          <IconStylePreview iconStyle={iconStyle} />
          <Text variant="caption" tone="muted">
            {I18n.t(iconStyle === 'clay' ? 'settings.icon_style_clay' : 'settings.icon_style_flat')}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 18,
  },
});
