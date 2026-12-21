import { Hash, Plus, Search, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Keyboard, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import { useTransactions } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { TransactionType } from '~/types';
import { FONT } from '~/utils/fonts';

import { tagsFromInput, toggleTag } from '../lib/tags';
import { entryTagSuggestions } from '../lib/tagSuggestions';

export function TagChip({
  tag,
  count,
  selected,
  onPress,
}: {
  tag: string;
  count?: number;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`max-w-64 min-h-10 flex-row items-center gap-1.5 rounded-full px-3 active:opacity-70 ${selected ? 'bg-primary/10' : 'bg-secondary'}`}
    >
      <Text
        variant="caption"
        tone={selected ? 'primary' : 'default'}
        className="shrink"
        numberOfLines={1}
      >
        {tag}
      </Text>
      {count != null ? (
        <Text variant="caption" tone={selected ? 'primary' : 'muted'}>
          {count}
        </Text>
      ) : null}
      {selected ? <X size={14} color={colors.primary} /> : null}
    </Pressable>
  );
}

export function AllTagsSheet({
  visible,
  tags,
  counts,
  selected,
  onToggle,
  onClose,
}: {
  visible: boolean;
  tags: readonly string[];
  counts?: ReadonlyMap<string, number>;
  selected: readonly string[];
  onToggle: (tag: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const needle = query.trim().normalize().toLowerCase().replace(/^#/, '');
  const matching = useMemo(
    () => tags.filter((tag) => !selected.includes(tag) && (!needle || tag.includes(needle))),
    [tags, selected, needle],
  );
  const close = () => {
    setQuery('');
    onClose();
  };
  return (
    <BottomSheetModal
      visible={visible}
      onClose={close}
      avoidKeyboard
      maxHeight="90%"
      className="bg-card px-5"
      style={{ paddingBottom: Math.max(insets.bottom, 20) }}
    >
      <View className="mt-2 mb-3 h-1 w-10 self-center rounded-full bg-border" />
      <View className="mb-3 flex-row items-center justify-between">
        <Text variant="headingSm">{I18n.t('transactions.tags.title')}</Text>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={close}>
          <Text variant="bodyStrong" tone="primary">
            {I18n.t('common.done')}
          </Text>
        </Pressable>
      </View>
      <View className="h-12 flex-row items-center gap-2 rounded-2xl bg-secondary px-3">
        <Search size={17} color={colors.textMuted} />
        <TextInput
          style={[
            SINGLE_LINE_TEXT_INPUT_STYLE,
            { flex: 1, fontFamily: FONT.medium, fontSize: 16, color: colors.text },
          ]}
          placeholder={I18n.t('transactions.tags.search')}
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        className="shrink"
        contentContainerClassName="gap-4 pb-3 pt-4"
      >
        {selected.length > 0 ? (
          <View className="flex-row flex-wrap gap-2">
            {selected.map((tag) => (
              <TagChip
                key={tag}
                tag={tag}
                count={counts ? (counts.get(tag) ?? 0) : undefined}
                selected
                onPress={() => onToggle(tag)}
              />
            ))}
          </View>
        ) : null}
        {matching.length > 0 ? (
          <View className="flex-row flex-wrap gap-2">
            {matching.map((tag) => (
              <TagChip
                key={tag}
                tag={tag}
                count={counts ? (counts.get(tag) ?? 0) : undefined}
                selected={false}
                onPress={() => onToggle(tag)}
              />
            ))}
          </View>
        ) : needle.length > 0 ? (
          <Text variant="caption" tone="muted">
            {I18n.t('transactions.empty_search_title')}
          </Text>
        ) : null}
      </ScrollView>
    </BottomSheetModal>
  );
}

export function TagPicker({
  type,
  note,
  categoryId,
  editingId,
  value,
  onChange,
}: {
  type: TransactionType;
  note: string;
  categoryId: string | null;
  editingId?: string;
  value: string | null;
  onChange: (tags: string | null) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const { transactions } = useTransactions();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const selected = value?.split(' ') ?? [];
  const choices = useMemo(
    () => (visible ? entryTagSuggestions(transactions, { type, note, categoryId, editingId }) : []),
    [visible, transactions, type, note, categoryId, editingId],
  );
  const candidates = tagsFromInput(query);
  const invalid = !!query.trim() && !candidates.length;
  const additions = candidates.filter((tag) => !selected.includes(tag));
  const needle = query.trim().normalize().toLowerCase().replace(/^#/, '');
  const options: string[] = choices.length
    ? choices
    : I18n.t('transactions.tags.examples').split(' ');
  const matching = options.filter((tag) => !selected.includes(tag) && tag.includes(needle));
  const toggle = (tag: string) => {
    onChange(toggleTag(selected, tag).join(' ') || null);
    setQuery('');
  };
  const close = () => {
    setVisible(false);
    setQuery('');
  };
  const add = () => {
    if (invalid) return;
    if (additions.length) onChange([...selected, ...additions].join(' '));
    setQuery('');
  };
  const title = I18n.t('transactions.tags.title');
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? `${title}, ${value}` : title}
        hitSlop={6}
        className="max-w-[45%] flex-row items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1.5 active:opacity-70"
        onPress={() => {
          Keyboard.dismiss();
          setVisible(true);
        }}
      >
        {!value ? <Hash size={14} color={colors.primary} /> : null}
        <Text variant="caption" tone="primary" className="shrink" numberOfLines={1}>
          {selected[0] ?? title}
        </Text>
        {selected.length > 1 ? (
          <Text variant="caption" tone="primary">
            +{selected.length - 1}
          </Text>
        ) : null}
      </Pressable>
      <BottomSheetModal
        visible={visible}
        onClose={close}
        avoidKeyboard
        maxHeight="90%"
        className="bg-card px-5"
        style={{ paddingBottom: Math.max(insets.bottom, 20) }}
      >
        <View className="mt-2 mb-3 h-1 w-10 self-center rounded-full bg-border" />
        <View className="mb-3 flex-row items-center justify-between">
          <Text variant="headingSm">{title}</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            disabled={invalid}
            className={invalid ? 'opacity-40' : undefined}
            onPress={() => {
              add();
              close();
            }}
          >
            <Text variant="bodyStrong" tone="primary">
              {I18n.t('common.done')}
            </Text>
          </Pressable>
        </View>
        <View className="h-12 flex-row items-center gap-2 rounded-2xl bg-secondary px-3">
          <Search size={17} color={colors.textMuted} />
          <TextInput
            style={[
              SINGLE_LINE_TEXT_INPUT_STYLE,
              { flex: 1, fontFamily: FONT.medium, fontSize: 16, color: colors.text },
            ]}
            placeholder={I18n.t('transactions.tags.create')}
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={add}
            returnKeyType="done"
          />
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          className="shrink"
          contentContainerClassName="gap-4 pb-3 pt-4"
        >
          {additions.length && (additions.length > 1 || !options.includes(additions[0])) ? (
            <Pressable
              accessibilityRole="button"
              onPress={add}
              className="min-h-10 flex-row items-center gap-2"
            >
              <Plus size={18} color={colors.primary} />
              <Text variant="bodyStrong" tone="primary" className="shrink">
                {additions.join(' ')}
              </Text>
            </Pressable>
          ) : null}
          {selected.length ? (
            <View className="flex-row flex-wrap gap-2">
              {selected.map((tag) => (
                <TagChip key={tag} tag={tag} selected onPress={() => toggle(tag)} />
              ))}
            </View>
          ) : null}
          {matching.length ? (
            <View className="gap-2">
              <Text variant="caption" tone="muted">
                {I18n.t('transactions.tags.suggested')}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {matching.map((tag) => (
                  <TagChip key={tag} tag={tag} selected={false} onPress={() => toggle(tag)} />
                ))}
              </View>
            </View>
          ) : null}
          {invalid && !matching.length ? (
            <Text variant="caption" tone="muted">
              {I18n.t('transactions.tags.examples')}
            </Text>
          ) : null}
        </ScrollView>
      </BottomSheetModal>
    </>
  );
}
