import { Plus, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';

type TagChipSize = 'sm' | 'md';

interface TagChipProps {
  name: string;
  /** Shows an × that calls this. */
  onRemove?: () => void;
  /** Makes the whole chip a button. */
  onPress?: () => void;
  /** Filled in the accent (a picked suggestion), else tinted. */
  selected?: boolean;
  /** Trailing detail in a lighter weight ("18"). */
  detail?: string;
  size?: TagChipSize;
}

/** A "#tag" pill in the accent colour, removable or pressable. */
export function TagChip({
  name,
  onRemove,
  onPress,
  selected = false,
  detail,
  size = 'md',
}: TagChipProps) {
  const colors = useThemeColors();
  const height = size === 'sm' ? 26 : 32;
  const textColor = selected ? '#FFFFFF' : colors.primary;
  const body = (
    <>
      <Text
        variant="caption"
        numberOfLines={1}
        className={size === 'sm' ? 'text-[12px] leading-[16px]' : undefined}
        style={{ color: textColor, flexShrink: 1 }}
      >
        {`#${name}`}
      </Text>
      {detail ? (
        <Text
          variant="caption"
          numberOfLines={1}
          className="text-[12px] leading-[16px] font-medium"
          style={{ color: selected ? withColorAlpha('#FFFFFF', 0.8) : colors.textMuted }}
        >
          {detail}
        </Text>
      ) : null}
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={I18n.t('tags.remove_tag', { tag: name })}
          className="active:opacity-60"
        >
          <X size={size === 'sm' ? 12 : 14} color={textColor} strokeWidth={2.4} />
        </Pressable>
      ) : null}
    </>
  );
  const style = {
    height,
    paddingLeft: size === 'sm' ? 9 : 11,
    paddingRight: onRemove ? 8 : size === 'sm' ? 9 : 11,
    borderRadius: height / 2,
    borderWidth: 1,
    borderColor: selected ? colors.primary : withColorAlpha(colors.primary, 0.28),
    backgroundColor: selected ? colors.primary : withColorAlpha(colors.primary, 0.08),
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 5,
    maxWidth: 240,
  };
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`#${name}`}
        style={style}
        className="active:opacity-70"
      >
        {body}
      </Pressable>
    );
  }
  return (
    <View style={style} accessibilityLabel={`#${name}`}>
      {body}
    </View>
  );
}

/** The dashed "+ Tag" pill that opens tag editing. */
export function AddTagChip({
  onPress,
  label,
  size = 'md',
}: {
  onPress: () => void;
  label?: string;
  size?: TagChipSize;
}) {
  const colors = useThemeColors();
  const height = size === 'sm' ? 26 : 32;
  const text = label ?? I18n.t('tags.add_short');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={I18n.t('tags.add')}
      className="active:opacity-70"
      style={{
        height,
        paddingHorizontal: size === 'sm' ? 9 : 11,
        borderRadius: height / 2,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: withColorAlpha(colors.textMuted, 0.6),
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
      }}
    >
      <Plus size={size === 'sm' ? 12 : 14} color={colors.textMuted} strokeWidth={2.4} />
      <Text
        variant="caption"
        className={size === 'sm' ? 'text-[12px] leading-[16px]' : undefined}
        style={{ color: colors.textMuted }}
      >
        {text}
      </Text>
    </Pressable>
  );
}
