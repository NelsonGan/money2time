import { ChevronDown, ChevronUp } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ClayIcon, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

interface TaxRuleGuideCardProps {
  allowed: readonly string[];
  notAllowed: readonly string[];
  /** Optional concise rule reminder shown at the bottom of the card. */
  footer?: string;
  /** Starts expanded so users immediately see what counts; can be folded away. */
  defaultExpanded?: boolean;
  className?: string;
}

/**
 * Compact "What counts" guide card showing concrete examples of what is
 * allowed and what is not allowed for a tax relief line or shared-limit group.
 */
export function TaxRuleGuideCard({
  allowed,
  notAllowed,
  footer,
  defaultExpanded = true,
  className = 'mt-4',
}: TaxRuleGuideCardProps) {
  const themeColors = useThemeColors();
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (allowed.length === 0 && notAllowed.length === 0 && !footer) return null;

  const title = I18n.t('tax_relief.line.guide_title');

  return (
    <View className={`${className} rounded-3xl border border-border/30 bg-card p-4`}>
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setExpanded((open) => !open);
        }}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={title}
        className="flex-row items-center justify-between gap-2 active:opacity-70"
      >
        <Text variant="subheading">{title}</Text>
        {expanded ? (
          <ChevronUp size={18} color={themeColors.textMuted} />
        ) : (
          <ChevronDown size={18} color={themeColors.textMuted} />
        )}
      </Pressable>

      {expanded ? (
        <View className="mt-3 gap-2.5">
          {allowed.length > 0 ? (
            <View className="rounded-2xl bg-success/10 px-3.5 py-3">
              <View className="flex-row items-center gap-2">
                <ClayIcon name="status/success" size={20} flatSize={16} />
                <Text variant="bodyStrong" tone="success" className="text-[14px] leading-5">
                  {I18n.t('tax_relief.line.allowed_label')}
                </Text>
              </View>
              <View className="mt-1.5 gap-1.5">
                {allowed.map((item) => (
                  <View key={item} className="flex-row items-start gap-2">
                    <View className="mt-[7px] h-1.5 w-1.5 rounded-full bg-success/70" />
                    <Text
                      variant="caption"
                      className="flex-1 font-normal leading-[19px] text-foreground"
                    >
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {notAllowed.length > 0 ? (
            <View className="rounded-2xl bg-destructive/10 px-3.5 py-3">
              <View className="flex-row items-center gap-2">
                <ClayIcon name="status/not-allowed" size={20} flatSize={16} />
                <Text variant="bodyStrong" tone="error" className="text-[14px] leading-5">
                  {I18n.t('tax_relief.line.not_allowed_label')}
                </Text>
              </View>
              <View className="mt-1.5 gap-1.5">
                {notAllowed.map((item) => (
                  <View key={item} className="flex-row items-start gap-2">
                    <View className="mt-[7px] h-1.5 w-1.5 rounded-full bg-destructive/70" />
                    <Text
                      variant="caption"
                      className="flex-1 font-normal leading-[19px] text-foreground"
                    >
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {footer ? (
            <Text
              variant="caption"
              tone="muted"
              className="px-0.5 pt-0.5 font-normal leading-[18px]"
            >
              {footer}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
