import { ChevronRight, History } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { useApp } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { flagEmojiForCountry } from '~/features/albums/lib/flagEmoji';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { amountMaskOf, MASKED_AMOUNT } from '~/utils/amountMask';

import { useTaxProfileViews } from '../hooks/useTaxProfileView';
import { profileLabel } from '../lib/copy';
import { formatTaxDate, formatTaxMoney } from '../lib/format';
import { filedTaxProfiles, taxHistoryFigure } from '../lib/history';
import type { TaxProfile } from '../types';

interface TaxFilingHistorySheetProps {
  visible: boolean;
  profiles: readonly TaxProfile[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
}

/**
 * The returns marked as filed, newest year first, each with its refund or
 * tax due (the reliefs claimed without Pro). Opened from Tax Relief's profile
 * sheet; picking one shows it on the page.
 */
export function TaxFilingHistorySheet({
  visible,
  profiles,
  selectedId,
  onSelect,
  onClose,
}: TaxFilingHistorySheetProps) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const isPro = useIsPro();
  const hidesAmounts = amountMaskOf(useApp().settings) !== 'none';
  const filed = useMemo(() => filedTaxProfiles(profiles), [profiles]);
  const views = useTaxProfileViews(filed);

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      style={{ paddingBottom: Math.max(insets.bottom, 16) + 4 }}
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <View className="px-6 pt-4">
        <Text variant="heading">{I18n.t('tax_relief.history.title')}</Text>
        {views.length === 0 ? (
          <View className="items-center gap-3 py-10">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <History size={26} color={themeColors.primary} />
            </View>
            <Text variant="body" tone="muted" className="text-center">
              {I18n.t('tax_relief.history.empty')}
            </Text>
          </View>
        ) : (
          <View className="mt-4 overflow-hidden rounded-3xl border border-border/30 bg-card">
            {views.map(({ profile, estimate, rules }, index) => {
              const figure = taxHistoryFigure(estimate, isPro);
              return (
                <Pressable
                  key={profile.id}
                  onPress={() => {
                    void triggerHaptic('selection');
                    onSelect(profile.id);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: profile.id === selectedId }}
                  className={`flex-row items-center gap-3 px-4 py-3.5 active:opacity-70 ${
                    index > 0 ? 'border-t border-border/20' : ''
                  }`}
                >
                  <Text className="text-[18px]">
                    {flagEmojiForCountry(profile.country) ?? '🌐'}
                  </Text>
                  <View className="flex-1">
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {profileLabel(profile)}
                    </Text>
                    {profile.filedAt ? (
                      <Text variant="caption" tone="muted">
                        {I18n.t('tax_relief.filing.filed_on', {
                          date: formatTaxDate(profile.filedAt),
                        })}
                      </Text>
                    ) : null}
                  </View>
                  <View className="items-end">
                    <Text
                      variant="bodyStrong"
                      tone={figure.kind === 'refund' && !hidesAmounts ? 'success' : 'default'}
                    >
                      {hidesAmounts
                        ? MASKED_AMOUNT
                        : formatTaxMoney(figure.amount, rules.currency, true)}
                    </Text>
                    <Text variant="caption" tone="muted">
                      {I18n.t(`tax_relief.history.${figure.kind}`)}
                    </Text>
                  </View>
                  <ChevronRight size={18} color={themeColors.textMuted} />
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </BottomSheetModal>
  );
}
