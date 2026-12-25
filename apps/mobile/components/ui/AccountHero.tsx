import { Pencil } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui/text';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';

/** Size of the logo at the top of an account's page. */
export const ACCOUNT_HERO_LOGO_SIZE = 64;

/** The top of every account's page, a bank's or an investment's: its logo and what is in it. */
export function AccountHero({
  logo,
  amount,
  amountClassName,
  children,
}: {
  /** Drawn at `ACCOUNT_HERO_LOGO_SIZE`. */
  logo: React.ReactNode;
  amount: string;
  amountClassName?: string;
  /** Lines under the amount. */
  children?: React.ReactNode;
}) {
  return (
    <View className="items-center">
      {logo}
      <Text
        variant="title"
        className={amountClassName ? `mt-3 ${amountClassName}` : 'mt-3'}
        adjustsFontSizeToFit
        numberOfLines={1}
      >
        {amount}
      </Text>
      {children}
    </View>
  );
}

/** The pencil in the corner of every account's page. */
export function AccountEditButton({ label, onPress }: { label: string; onPress: () => void }) {
  const themeColors = useThemeColors();
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      hitSlop={8}
      className="h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card"
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Pencil size={18} color={themeColors.textMuted} />
    </Pressable>
  );
}
