import { Check, Plus, Search, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { cn } from '~/utils';

import { ONBOARDING_CARD, ONBOARDING_CARD_SELECTED } from '../constants/styles';

const COLUMNS = 3;
const TILE_GAP = 8;

/**
 * A tile takes a third of its row: a 30% basis puts three on a line, and
 * growing shares out the rest, so a line always adds up to exactly the grid.
 * Tiles measured to a third of the grid wrapped the third one onto its own
 * line whenever the grid came out a hair narrower (the 430 pt iPhone Pro Max).
 */
const TILE_STYLE = { flexBasis: '30%', flexGrow: 1 } as const;

/** Tiles, three on a line. The last line is padded, so its tiles keep a third of the width. */
export function PickGrid({ children }: { children: React.ReactNode[] }) {
  const tiles = children.filter((item) => item != null && item !== false);
  const spacers = (COLUMNS - (tiles.length % COLUMNS)) % COLUMNS;
  for (let index = 0; index < spacers; index++) {
    tiles.push(<View key={`spacer-${index}`} style={TILE_STYLE} />);
  }
  return (
    <View className="flex-row flex-wrap" style={{ gap: TILE_GAP }}>
      {tiles}
    </View>
  );
}

/** The filled circle on what is picked: a tick, or its place in the order. */
export function PickBadge({ place }: { place?: number }) {
  const themeColors = useThemeColors();
  return (
    <View className="absolute right-1.5 top-1.5 h-5 w-5 items-center justify-center rounded-full bg-primary">
      {place == null ? (
        <Check size={12} strokeWidth={3} color={themeColors.card} />
      ) : (
        <Text className="text-[12px] font-bold leading-[16px]" style={{ color: themeColors.card }}>
          {place}
        </Text>
      )}
    </View>
  );
}

/** One thing to tap: a picture and its name. */
export function PickTile({
  icon,
  label,
  selected,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={TILE_STYLE}
      className={cn(
        'items-center gap-2 px-1.5 pb-2.5 pt-3',
        selected ? ONBOARDING_CARD_SELECTED : ONBOARDING_CARD,
      )}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
    >
      {icon}
      <Text
        variant="caption"
        numberOfLines={2}
        className={cn('text-center text-[12px] leading-[16px]', selected && 'text-primary')}
      >
        {label}
      </Text>
      {selected ? <PickBadge /> : null}
    </Pressable>
  );
}

/** Adds the name typed in the search as it is. */
export function AddTypedTile({ name, onPress }: { name: string; onPress: () => void }) {
  const themeColors = useThemeColors();
  const label = I18n.t('onboarding.accounts.add_typed', { name });
  return (
    <Pressable
      onPress={onPress}
      style={TILE_STYLE}
      className={cn('items-center gap-2 px-1.5 pb-2.5 pt-3', ONBOARDING_CARD, 'border-dashed')}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
        <Plus size={20} color={themeColors.primary} />
      </View>
      <Text
        variant="caption"
        numberOfLines={2}
        className="text-center text-[12px] leading-[16px] text-primary"
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function PickSearchField({
  value,
  onChange,
  placeholder,
  onSubmit,
  leading,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  onSubmit: () => void;
  /** In front of the magnifier: the country of the account logos. */
  leading?: React.ReactNode;
}) {
  const themeColors = useThemeColors();
  return (
    <View className={cn('h-12 flex-row items-center gap-2 px-3.5', ONBOARDING_CARD, 'rounded-2xl')}>
      {leading}
      <Search size={16} color={themeColors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={themeColors.textMuted}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="done"
        onSubmitEditing={onSubmit}
        className="flex-1 text-[16px] text-foreground"
        style={{ paddingVertical: 0 }}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChange('')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={I18n.t('common.clear')}
        >
          <X size={16} color={themeColors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}
