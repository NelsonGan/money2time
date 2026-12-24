import { ChevronDown } from 'lucide-react-native';
import React from 'react';
import { Pressable } from 'react-native';

import { CategoryEmoji, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { ledgerDisplayName, ledgerIcon } from '../lib/ledgerDisplay';

/** The open ledger in the place of the Settings title; a tap opens the switcher. */
export function LedgerSwitcherTitle({ onPress }: { onPress: () => void }) {
  const { activeLedger } = useApp();
  const themeColors = useThemeColors();
  const name = ledgerDisplayName(activeLedger);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={I18n.t('ledgers.switcher_label', { name })}
      testID="ledger-switcher-title"
      hitSlop={{ top: 4, bottom: 4, right: 8 }}
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      className="min-h-10 flex-row items-center gap-2 self-start active:opacity-60"
      style={{ maxWidth: '100%' }}
    >
      <CategoryEmoji icon={ledgerIcon(activeLedger)} size={26} />
      <Text variant="headingSm" numberOfLines={1} className="shrink tracking-tight">
        {name}
      </Text>
      <ChevronDown size={18} color={themeColors.textMuted} strokeWidth={2.4} />
    </Pressable>
  );
}
