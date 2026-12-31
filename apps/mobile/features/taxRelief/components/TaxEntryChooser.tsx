import { Check, Search, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryEmoji, FatButton, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { KeyboardFooter } from '~/features/investments/components/KeyboardFooter';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { TransactionWithRelations } from '~/types';
import { cn } from '~/utils';

import { entryClaimLabel } from '../lib/claimMath';
import { formatTaxDate, formatTaxMoney } from '../lib/format';

interface TaxEntryChooserProps {
  visible: boolean;
  /** The entries that can be tagged, newest first. */
  entries: readonly TransactionWithRelations[];
  selectedId: string | null;
  /** Picks one entry; with `many` too, several at once. */
  onSelect: (entry: TransactionWithRelations) => void;
  /**
   * Lets several be ticked, each to become an amount of its own. Left out while
   * the amount already has something typed, which belongs to one entry.
   */
  many?: {
    /** The ones ticked when it opens. */
    initialIds: readonly string[];
    /** An entry's value in the profile's currency; null when it has none. */
    valueOf: (entryId: string) => number | null | undefined;
    currency: string;
    onAdd: (entryIds: string[]) => void;
  };
  /** Takes the tag off; shown while one is tagged. */
  onClear?: () => void;
  onClose: () => void;
}

/**
 * Picks the entry to tag to an amount, over the amount sheet (drawn in its
 * `overlay`, so what was typed there stays), or several at once (`many`).
 * Searches titles, categories and amounts, so a whole category is a search and
 * Select all.
 */
export function TaxEntryChooser({
  visible,
  entries,
  selectedId,
  onSelect,
  many,
  onClear,
  onClose,
}: TaxEntryChooserProps) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const sheetColumnStyle = useSheetColumnStyle();
  const [query, setQuery] = useState('');
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  // Each open starts with every entry shown.
  useEffect(() => {
    if (!visible) return;
    setQuery('');
    setTicked(new Set(many?.initialIds));
    // What it was opened with, not a later render's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const allShownTicked = shown.length > 0 && shown.every((entry) => ticked.has(entry.id));
  const toggleShown = () => {
    void triggerHaptic('selection');
    setTicked((current) => {
      const next = new Set(current);
      for (const { id } of shown) {
        if (allShownTicked) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  };
  const press = (entry: TransactionWithRelations) => {
    void triggerHaptic('selection');
    if (!many) {
      onSelect(entry);
      return;
    }
    setTicked((current) => {
      const next = new Set(current);
      if (!next.delete(entry.id)) next.add(entry.id);
      return next;
    });
  };
  // In the list's order; one no longer in it (deleted meanwhile) is left out.
  const tickedEntries = entries.filter((entry) => ticked.has(entry.id));
  const tickedTotal = tickedEntries.reduce(
    (total, entry) => total + (many?.valueOf(entry.id) ?? 0),
    0,
  );
  const confirm = () => {
    const [first] = tickedEntries;
    if (!many || !first) return;
    // One is tagged to the amount being typed; several are an amount each.
    if (tickedEntries.length === 1) onSelect(first);
    else many.onAdd(tickedEntries.map((entry) => entry.id));
  };

  return (
    <View style={styles.fill}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} />
        <View style={[styles.sheet, sheetColumnStyle]}>
          <View className="flex-1 rounded-t-[28px] bg-card">
            <View className="flex-row items-center gap-2 px-5 pt-5 pb-3">
              <Text variant="subheading" numberOfLines={1} className="flex-1">
                {I18n.t(many ? 'tax_relief.line.tag_many_title' : 'tax_relief.line.tag_title')}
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
            {many && shown.length > 0 ? (
              <View className="flex-row items-center justify-between px-5 pb-1.5">
                <Text variant="caption" tone="muted">
                  {I18n.t('tax_relief.line.tag_found', { count: shown.length })}
                </Text>
                <Pressable
                  onPress={toggleShown}
                  accessibilityRole="button"
                  hitSlop={10}
                  testID="tax-entries-all"
                  className="active:opacity-70"
                >
                  <Text variant="caption" tone="primary" className="font-semibold">
                    {I18n.t(
                      allShownTicked ? 'tax_relief.line.tag_none' : 'tax_relief.line.tag_all',
                    )}
                  </Text>
                </Pressable>
              </View>
            ) : null}
            <FlatList
              className="flex-1"
              data={shown}
              extraData={ticked}
              keyboardDismissMode="on-drag"
              keyExtractor={(entry) => entry.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: many ? 8 : Math.max(insets.bottom, 16) + 8 }}
              ListEmptyComponent={
                <Text variant="body" tone="muted" className="px-6 py-8 text-center">
                  {I18n.t('tax_relief.line.tag_empty')}
                </Text>
              }
              renderItem={({ item: entry, index }) => {
                const selected = many ? ticked.has(entry.id) : entry.id === selectedId;
                const title = entryClaimLabel(entry) ?? '';
                return (
                  <Pressable
                    onPress={() => press(entry)}
                    accessibilityRole={many ? 'checkbox' : 'button'}
                    accessibilityState={many ? { checked: selected } : { selected }}
                    className={cn(
                      'flex-row items-center gap-3 px-5 py-3 active:opacity-70',
                      index > 0 && 'border-t border-border/20',
                      many && selected && 'bg-primary/5',
                    )}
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
                    {many ? (
                      <View
                        className={cn(
                          'h-6 w-6 items-center justify-center rounded-full',
                          selected ? 'bg-primary' : 'border-2 border-border',
                        )}
                      >
                        {selected ? <Check size={14} color="#fff" strokeWidth={3} /> : null}
                      </View>
                    ) : selected ? (
                      <Check size={18} color={themeColors.primary} />
                    ) : null}
                  </Pressable>
                );
              }}
            />
            {many ? (
              // Over the search keyboard, so it can be reached while typing.
              <KeyboardFooter>
                <View
                  className="border-t border-border/20 bg-card px-5 pt-3"
                  style={{ paddingBottom: Math.max(insets.bottom, 12) }}
                >
                  <FatButton
                    label={String(
                      tickedEntries.length > 1
                        ? I18n.t('tax_relief.line.tag_add', {
                            count: tickedEntries.length,
                            amount: formatTaxMoney(tickedTotal, many.currency),
                          })
                        : I18n.t('tax_relief.line.tag_title'),
                    )}
                    disabled={tickedEntries.length === 0}
                    onPress={confirm}
                    testID="tax-entries-add"
                  />
                </View>
              </KeyboardFooter>
            ) : null}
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
