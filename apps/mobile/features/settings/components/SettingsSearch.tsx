import { ChevronRight, Search, X } from 'lucide-react-native';
import React, { useRef } from 'react';
import { Pressable, StyleSheet, TextInput, type TextInputInstance, View } from 'react-native';

import { SETTINGS_ROW_CLASS, SettingsRowGroup, Text } from '~/components/ui';
import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import type { SettingsSearchEntry } from '~/features/settings/lib/settingsSearch';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';
import { FONT } from '~/utils/fonts';

/** The search bar that takes the place of the Settings title until Cancel. */
export function SettingsSearchField({
  value,
  onChangeText,
  onCancel,
}: {
  value: string;
  onChangeText: (text: string) => void;
  onCancel: () => void;
}) {
  const themeColors = useThemeColors();
  const inputRef = useRef<TextInputInstance>(null);
  const placeholder = String(I18n.t('settings.search_placeholder'));
  return (
    <View className="flex-row items-center gap-3">
      <View
        className="h-10 flex-1 flex-row items-center gap-2 rounded-full border bg-card px-3.5"
        style={{ borderColor: themeColors.primary }}
      >
        <Search size={17} color={themeColors.primary} />
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          autoFocus
          placeholder={placeholder}
          accessibilityLabel={placeholder}
          placeholderTextColor={themeColors.muted}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          style={[SINGLE_LINE_TEXT_INPUT_STYLE, styles.input, { color: themeColors.text }]}
        />
        {value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.clear')}
            hitSlop={12}
            onPress={() => {
              onChangeText('');
              inputRef.current?.focus();
            }}
          >
            <X size={16} color={themeColors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        hitSlop={8}
        onPress={() => {
          inputRef.current?.blur();
          onCancel();
        }}
      >
        <Text variant="body" tone="primary">
          {I18n.t('common.cancel')}
        </Text>
      </Pressable>
    </View>
  );
}

/** What the search found, each with its page's icon and where it is. */
export function SettingsSearchResults({
  results,
  query,
  iconOf,
  isPro,
  onOpen,
}: {
  results: readonly SettingsSearchEntry[];
  query: string;
  iconOf: (entry: SettingsSearchEntry) => React.ReactNode;
  /** Whether it opens the Pro page, or part of it is Pro. */
  isPro: (entry: SettingsSearchEntry) => boolean;
  onOpen: (entry: SettingsSearchEntry) => void;
}) {
  const themeColors = useThemeColors();
  if (results.length === 0) {
    return (
      <Text variant="body" tone="muted" className="mt-8 text-center">
        {I18n.t('category_icon.no_results')}
      </Text>
    );
  }
  return (
    <SettingsRowGroup>
      {results.map((entry) => (
        <Pressable
          key={`${entry.page} ${entry.id}`}
          accessibilityRole="button"
          accessibilityLabel={`${entry.label}, ${entry.path}`}
          onPress={() => {
            void triggerHaptic('selection');
            onOpen(entry);
          }}
          className={cn(
            SETTINGS_ROW_CLASS,
            'flex-none border-t border-border/40 active:opacity-60',
          )}
        >
          <View className="w-8 items-center">{iconOf(entry)}</View>
          <View className="min-w-0 flex-1">
            <Text variant="body" numberOfLines={2}>
              <Matched text={entry.label} query={query} />
            </Text>
            <Text variant="caption" tone="muted" numberOfLines={1}>
              {entry.path}
            </Text>
          </View>
          {isPro(entry) ? (
            <View className="rounded-full bg-accent/20 px-2 py-0.5">
              <Text variant="label" className="text-[10px]">
                PRO
              </Text>
            </View>
          ) : null}
          <ChevronRight size={16} color={themeColors.textMuted} />
        </Pressable>
      ))}
    </SettingsRowGroup>
  );
}

/** The name with the letters typed picked out, when they are in it as typed. */
function Matched({ text, query }: { text: string; query: string }) {
  const typed = query.trim().toLowerCase();
  // Lower case can be longer (İ), so where each of its letters came from is kept.
  const from: number[] = [];
  let lower = '';
  for (let index = 0; index < text.length; index += 1) {
    const letter = text[index].toLowerCase();
    lower += letter;
    for (let part = 0; part < letter.length; part += 1) from.push(index);
  }
  const found = typed ? lower.indexOf(typed) : -1;
  if (found < 0) return text;
  const start = from[found];
  const end = from[found + typed.length - 1] + 1;
  return (
    <>
      {text.slice(0, start)}
      <Text variant="body" tone="primary" style={styles.match}>
        {text.slice(start, end)}
      </Text>
      {text.slice(end)}
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    fontFamily: FONT.medium,
    fontWeight: '500',
  },
  match: { fontFamily: FONT.bold, fontWeight: '700' },
});
