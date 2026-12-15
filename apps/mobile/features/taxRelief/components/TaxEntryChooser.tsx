import { Check, Search, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryEmoji, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { TransactionWithRelations } from '~/types';

import { entryClaimLabel } from '../lib/claimMath';
import { formatTaxDate, formatTaxMoney } from '../lib/format';

interface TaxEntryChooserProps {
  visible: boolean;
  /** The entries that can be tagged, newest first. */
  entries: readonly TransactionWithRelations[];
  selectedId: string | null;
  onSelect: (entry: TransactionWithRelations) => void;
  /** Takes the tag off; shown while one is tagged. */
  onClear?: () => void;
  onClose: () => void;
}

/**
 * Picks the one entry to tag to an amount, over the amount sheet (drawn in
 * its `overlay`, so what was typed there stays). Searches titles, categories
 * and amounts.
 */
export function TaxEntryChooser({
  visible,
  entries,
  selectedId,
  onSelect,
  onClear,
  onClose,
}: TaxEntryChooserProps) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const sheetColumnStyle = useSheetColumnStyle();
  const [query, setQuery] = useState('');
  // Each open starts with every entry shown.
  useEffect(() => {
    if (visible) setQuery('');
  }, [visible]);
  const close = () => {
    void triggerHaptic('selection');
    onClose();
  };

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return entries;
    return entries.filter((entry) => {
      const text = [entry.note, entry.details, entry.categoryName, String(Math.abs(entry.amount))]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }, [entries, query]);

  if (!visible) return null;

  return (
    <View style={styles.fill}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} />
        <View style={[styles.sheet, sheetColumnStyle]}>
          <View className="flex-1 rounded-t-[28px] bg-card">
            <View className="flex-row items-center gap-2 px-5 pt-5 pb-3">
              <Text variant="subheading" numberOfLines={1} className="flex-1">
                {I18n.t('tax_relief.line.tag_title')}
              </Text>
              {selectedId && onClear ? (
                <Pressable
                  onPress={() => {
                    void triggerHaptic('selection');
                    onClear();
                  }}
                  accessibilityRole="button"
                  className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 active:opacity-85"
                >
                  <Text variant="caption" className="font-medium text-primary">
                    {I18n.t('tax_relief.line.untag')}
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={close}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('common.close')}
                hitSlop={8}
                className="h-9 w-9 items-center justify-center rounded-full bg-secondary/50 active:opacity-70"
              >
                <X size={18} color={themeColors.textMuted} />
              </Pressable>
            </View>
            <View className="mx-5 mb-2 flex-row items-center gap-2 rounded-2xl border border-border/40 bg-background px-3">
              <Search size={16} color={themeColors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={I18n.t('tax_relief.line.tag_search')}
                placeholderTextColor={themeColors.textMuted}
                className="flex-1 py-2.5 text-[15px]"
                style={{ color: themeColors.text }}
                returnKeyType="search"
                accessibilityLabel={I18n.t('tax_relief.line.tag_search')}
              />
            </View>
            <FlatList
              data={shown}
              keyExtractor={(entry) => entry.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
              ListEmptyComponent={
                <Text variant="body" tone="muted" className="px-6 py-8 text-center">
                  {I18n.t('tax_relief.line.tag_empty')}
                </Text>
              }
              renderItem={({ item: entry, index }) => {
                const selected = entry.id === selectedId;
                const title = entryClaimLabel(entry) ?? '';
                return (
                  <Pressable
                    onPress={() => {
                      void triggerHaptic('selection');
                      onSelect(entry);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    className={`flex-row items-center gap-3 px-5 py-3 active:opacity-70 ${index === 0 ? '' : 'border-t border-border/20'}`}
                  >
                    <View className="h-10 w-10 items-center justify-center rounded-2xl bg-secondary/50">
                      <CategoryEmoji icon={entry.categoryIcon ?? 'document'} size={26} />
                    </View>
                    <View className="flex-1 gap-0.5">
                      <Text variant="body" numberOfLines={1}>
                        {title}
                      </Text>
                      <Text variant="caption" tone="muted" numberOfLines={1}>
                        {formatTaxDate(entry.date)}
                      </Text>
                    </View>
                    <Text variant="bodyStrong" {...REPLAY_PRIVATE}>
                      {formatTaxMoney(Math.abs(entry.amount), entry.currency)}
                    </Text>
                    {selected ? <Check size={18} color={themeColors.primary} /> : null}
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { height: '80%' },
});
