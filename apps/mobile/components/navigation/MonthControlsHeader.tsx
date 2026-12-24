import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View, type ViewInstance } from 'react-native';

import { useContentFrame } from '~/components/layout/ContentFrame';
import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

import { MonthCapsuleLabel } from './MonthCapsuleLabel';

export function MonthControlsHeader({
  title,
  titleNode,
  subtitle,
  subNavigation,
  monthLabel,
  monthRangeLabel,
  onPrevMonth,
  onNextMonth,
  onMonthPress,
  monthTriggerRef,
  onMonthTriggerLayout,
  variant: _variant = 'default',
  actions,
  summary,
  children,
  hideNavigation = false,
  disableNavArrows = false,
  hideTitleRow = false,
  showAccent = true,
  contentMaxWidth,
}: {
  title?: string;
  titleNode?: React.ReactNode;
  subtitle?: string;
  /** Tabs between the title row and the month capsule (e.g. Insights' Expense / Income). */
  subNavigation?: React.ReactNode;
  monthLabel: string;
  /** The days the month covers, under its name (`monthCycleRangeLabel`). */
  monthRangeLabel?: string | null;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onMonthPress?: () => void;
  monthTriggerRef?: React.Ref<ViewInstance>;
  onMonthTriggerLayout?: () => void;
  variant?: 'default' | 'transactions';
  actions?: React.ReactNode;
  summary?: React.ReactNode;
  children?: React.ReactNode;
  hideNavigation?: boolean;
  /** Render the prev/next chevrons but make them inert and dimmed (e.g. all-time). */
  disableNavArrows?: boolean;
  hideTitleRow?: boolean;
  showAccent?: boolean;
  /** Column width for a page with a wide layout of its own (tablet, open Duo). */
  contentMaxWidth?: number | null;
}) {
  const themeColors = useThemeColors();
  const { width: screenWidth } = useContentFrame();
  const isSmallScreen = screenWidth < 380;

  return (
    <View className="bg-background pb-1.5 pt-1">
      <TabletContentContainer maxWidth={contentMaxWidth}>
        <View className="px-5 pt-1.5 gap-2.5">
          {/* Title row with decorative accent */}
          {!hideTitleRow ? (
            <View className="flex-row items-center justify-between gap-3" style={{ minHeight: 40 }}>
              <View className="min-h-10 flex-1 justify-center">
                {titleNode ? (
                  titleNode
                ) : (
                  <>
                    {title ? (
                      <View className="flex-row items-center gap-2">
                        {showAccent ? (
                          <View
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: themeColors.primary, opacity: 0.5 }}
                          />
                        ) : null}
                        <Text
                          variant={isSmallScreen ? 'subheading' : 'headingSm'}
                          className="tracking-tight"
                          numberOfLines={1}
                        >
                          {title}
                        </Text>
                      </View>
                    ) : null}
                    {subtitle ? (
                      <Text variant="caption" tone="muted" className="mt-0.5">
                        {subtitle}
                      </Text>
                    ) : null}
                  </>
                )}
              </View>
              {actions ? (
                <View className="min-h-10 flex-row items-center justify-end gap-2">{actions}</View>
              ) : null}
            </View>
          ) : null}

          {subNavigation}

          {/* Month navigation — floating capsule style */}
          {!hideNavigation ? (
            <View className="rounded-pill bg-secondary/40 px-1.5 py-1.5">
              <View className="flex-row items-center justify-between">
                <Pressable
                  onPress={() => {
                    void triggerHaptic('selection');
                    onPrevMonth();
                  }}
                  disabled={disableNavArrows}
                  className={cn(
                    'h-9 w-9 rounded-full items-center justify-center bg-card shadow-soft',
                    disableNavArrows ? 'opacity-40' : 'active:scale-95',
                  )}
                >
                  <ChevronLeft size={16} color={themeColors.textSoft} />
                </Pressable>
                <View className="flex-1 items-center">
                  <View ref={monthTriggerRef} onLayout={onMonthTriggerLayout}>
                    <Pressable
                      onPress={() => {
                        if (!onMonthPress) return;
                        void triggerHaptic('selection');
                        onMonthPress();
                      }}
                      disabled={!onMonthPress}
                      accessibilityRole="button"
                      accessibilityLabel={[monthLabel, monthRangeLabel].filter(Boolean).join(', ')}
                      accessibilityHint={
                        onMonthPress ? I18n.t('settings.select_year_month') : undefined
                      }
                      className={cn(onMonthPress ? 'active:opacity-80' : undefined)}
                    >
                      <View className="px-2">
                        <MonthCapsuleLabel label={monthLabel} rangeLabel={monthRangeLabel} />
                      </View>
                    </Pressable>
                  </View>
                </View>
                <Pressable
                  onPress={() => {
                    void triggerHaptic('selection');
                    onNextMonth();
                  }}
                  disabled={disableNavArrows}
                  className={cn(
                    'h-9 w-9 rounded-full items-center justify-center bg-card shadow-soft',
                    disableNavArrows ? 'opacity-40' : 'active:scale-95',
                  )}
                >
                  <ChevronRight size={16} color={themeColors.textSoft} />
                </Pressable>
              </View>
            </View>
          ) : null}

          {summary ? <View className="flex-row flex-wrap gap-2">{summary}</View> : null}

          {children ? <View className="gap-2 pt-0.5">{children}</View> : null}
        </View>
      </TabletContentContainer>
    </View>
  );
}
