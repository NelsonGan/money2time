import { ChevronRight } from 'lucide-react-native';
import type React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';

interface ChartCardProps {
  title?: string;
  /** "Open in Insights": where the same data lives in the app. */
  openLabel?: string;
  onOpen?: () => void;
  children: React.ReactNode;
  /** Charts that bring their own padding (lists of rows) set this. */
  flush?: boolean;
}

/** One chart of an answer: a card with its title and a link to the page it comes from. */
export function ChartCard({ title, openLabel, onOpen, children, flush }: ChartCardProps) {
  const colors = useThemeColors();
  const header = title || (onOpen && openLabel);
  return (
    <View className="overflow-hidden rounded-3xl border border-border/40 bg-card">
      {header ? (
        <View className="flex-row items-center gap-2 px-4 pt-3.5">
          <Text variant="bodyStrong" numberOfLines={2} className="min-w-0 flex-1">
            {title ?? ''}
          </Text>
          {onOpen && openLabel ? (
            <Pressable
              accessibilityRole="link"
              onPress={onOpen}
              hitSlop={8}
              className="flex-row items-center"
            >
              <Text variant="caption" style={{ color: colors.primary }}>
                {openLabel}
              </Text>
              <ChevronRight size={14} color={colors.primary} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <View className={flush ? 'pb-1 pt-1' : 'px-4 pb-4 pt-3'}>{children}</View>
    </View>
  );
}
