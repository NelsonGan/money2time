import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import type React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

interface ChartCardProps {
  title?: string;
  /** "Open in Insights": where the same data lives in the app. */
  openLabel?: string;
  /** That page's icon, before the label. */
  openIcon?: LucideIcon;
  onOpen?: () => void;
  children: React.ReactNode;
  /**
   * Lists whose rows are cards of their own (entries, as on Calendar): no card
   * around them, just the title above, so it is not a card in a card.
   */
  flush?: boolean;
}

/**
 * One chart of an answer: a card with its title, and under the chart the same
 * footer on every card, leading to the page that holds the data.
 */
export function ChartCard({
  title,
  openLabel,
  openIcon: Icon,
  onOpen,
  children,
  flush,
}: ChartCardProps) {
  const colors = useThemeColors();
  const footer =
    onOpen && openLabel ? (
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={openLabel}
        onPress={() => {
          void triggerHaptic('selection');
          onOpen();
        }}
        className={cn(
          'min-h-11 flex-row items-center gap-2.5 py-2.5 active:opacity-60',
          flush ? 'px-1' : 'px-4',
        )}
        style={{
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: withColorAlpha(colors.border, 0.8),
        }}
      >
        {Icon ? <Icon size={17} color={colors.primary} strokeWidth={2.2} /> : null}
        <Text
          variant="bodyStrong"
          numberOfLines={1}
          className="min-w-0 flex-1 text-[15px] leading-5"
          style={{ color: colors.primary, fontFamily: FONT.semibold, fontWeight: '600' }}
        >
          {openLabel}
        </Text>
        <ChevronRight size={17} color={colors.primary} />
      </Pressable>
    ) : null;
  return (
    <View
      className={flush ? 'gap-2' : 'overflow-hidden rounded-3xl border border-border/45 bg-card'}
    >
      {title ? (
        <Text
          variant="bodyStrong"
          numberOfLines={2}
          className={cn('text-[15px] leading-5', flush ? 'px-1' : 'px-4 pt-3.5')}
          style={{ fontFamily: FONT.semibold, fontWeight: '600' }}
        >
          {title}
        </Text>
      ) : null}
      <View className={flush ? undefined : 'px-4 pb-4 pt-3'}>{children}</View>
      {footer}
    </View>
  );
}
