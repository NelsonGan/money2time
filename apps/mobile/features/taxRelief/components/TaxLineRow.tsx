import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { CategoryEmoji, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { taxText } from '../lib/copy';
import { roomy, TaxPill, TaxProgressBar } from './TaxUi';

export interface TaxLineRowProps {
  icon: string;
  title: string;
  /** What counts so far, already formatted. */
  usedLabel: string;
  /** Used against the limit, 0 to 1; null for a line with no limit. */
  ratio: number | null;
  /** Given by the answers: no bar, no action. */
  automatic?: boolean;
  /** The limit (or the limit it shares) has nothing left. */
  full?: boolean;
  /** Worked out from pay, until the real figure is added. */
  assumed?: boolean;
  /** Claims on it. */
  items: number;
  /** A claim on it is missing its receipt. */
  missingReceipt?: boolean;
  /** A typed-in figure (salary, tax paid) is already there: no Add. */
  entered?: boolean;
  first: boolean;
  onPress: () => void;
}

/**
 * One row of the overview (a line, a group of lines sharing a limit, or an
 * income figure): its icon, name, what counts against its limit, and its
 * claims or Add.
 */
export function TaxLineRow({
  icon,
  title,
  usedLabel,
  ratio,
  automatic = false,
  full = false,
  assumed = false,
  items,
  missingReceipt = false,
  entered = false,
  first,
  onPress,
}: TaxLineRowProps) {
  const themeColors = useThemeColors();

  let trailing: React.ReactNode;
  if (automatic) trailing = <TaxPill label={I18n.t('tax_relief.automatic_badge')} tone="success" />;
  else if (assumed) trailing = <TaxPill label={taxText('estimated')} />;
  else if (full) trailing = <TaxPill label={I18n.t('tax_relief.full_badge')} tone="success" />;
  else if (items > 0)
    trailing = (
      <Text variant="caption" tone="muted">
        {roomy(
          items === 1
            ? I18n.t('tax_relief.item_count_one')
            : I18n.t('tax_relief.item_count', { count: items }),
        )}
      </Text>
    );
  else if (entered) trailing = null;
  else
    trailing = (
      <Text variant="caption" tone="primary" className="font-semibold">
        {I18n.t('tax_relief.add')}
      </Text>
    );

  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${usedLabel}`}
      className={`flex-row items-center gap-3 px-4 py-3 active:opacity-70 ${
        first ? '' : 'border-t border-border/20'
      }`}
    >
      <View className="h-10 w-10 items-center justify-center rounded-2xl bg-secondary/50">
        <CategoryEmoji icon={icon} size={26} />
      </View>
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text variant="body" numberOfLines={2} className="flex-shrink">
            {roomy(title)}
          </Text>
          {missingReceipt ? <View className="h-2 w-2 rounded-full bg-warning" /> : null}
        </View>
        <Text variant="caption" tone="muted">
          {usedLabel}
        </Text>
        {ratio != null && !automatic ? <TaxProgressBar ratio={ratio} /> : null}
      </View>
      <View className="items-end">{trailing}</View>
      <ChevronRight size={16} color={themeColors.textMuted} />
    </Pressable>
  );
}
