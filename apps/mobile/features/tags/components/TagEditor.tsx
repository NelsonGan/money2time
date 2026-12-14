import { Hash } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { Pressable, TextInput, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';
import {
  editTags,
  hasTag,
  MAX_TAG_LENGTH,
  MAX_TAGS_PER_ENTRY,
  normalizeTagName,
  snapTagCasing,
  suggestTags,
  tagKey,
} from '~/utils/tags';

import { useTagUsage } from '../hooks/useTagUsage';
import { TagChip } from './TagChip';

interface TagEditorProps {
  value: readonly string[];
  onChange: (tags: string[]) => void;
  autoFocus?: boolean;
  /** Placeholder for the field; "Add a tag" by default. */
  placeholder?: string;
  /** How many suggestions to offer. */
  suggestionLimit?: number;
  /** Called when the keyboard's return key is pressed on an empty field. */
  onDone?: () => void;
  /**
   * The tag typed but not yet added (no space or return after it), or null,
   * so a Done or Apply can add it too.
   */
  onPendingChange?: (pending: string | null) => void;
}

/**
 * Picks an entry's tags: the ones it has (each with an ×), a field to type a
 * new one (space, comma or return adds it), and the tags already in use to
 * tap, filtered by what is typed. A typed tag that is already in use takes
 * that tag's spelling, so "Japan2026" and "japan2026" stay one tag.
 */
export function TagEditor({
  value,
  onChange,
  autoFocus = false,
  placeholder,
  suggestionLimit = 12,
  onDone,
  onPendingChange,
}: TagEditorProps) {
  const colors = useThemeColors();
  const { usage, spellings } = useTagUsage();
  const [draft, setDraft] = useState('');
  const inputRef = useRef<TextInputInstance | null>(null);
  const full = value.length >= MAX_TAGS_PER_ENTRY;

  const add = useCallback(
    (...raw: string[]) => {
      if (full) return false;
      const names = snapTagCasing(
        raw.map(normalizeTagName).filter((name): name is string => name !== null),
        spellings,
      ).filter((name) => !hasTag(value, name));
      if (names.length === 0) return false;
      void triggerHaptic('selection');
      onChange(editTags(value, names));
      return true;
    },
    [full, onChange, spellings, value],
  );

  const remove = useCallback(
    (name: string) => {
      void triggerHaptic('selection');
      onChange(editTags(value, [], [name]));
    },
    [onChange, value],
  );

  const handleChangeText = (text: string) => {
    // A space, comma or "#" ends a tag, so typing "trip " adds it and pasting
    // "trip, work" adds "trip" and leaves "work" to finish.
    const parts = text.split(/[\s,，、#＃]+/u);
    const typing = parts.pop() ?? '';
    if (parts.length > 0) add(...parts);
    setDraft(typing.slice(0, MAX_TAG_LENGTH + 1));
  };

  const query = draft.trim();
  const normalizedQuery = normalizeTagName(query);
  const pending =
    normalizedQuery && !full && !hasTag(value, normalizedQuery)
      ? (snapTagCasing([normalizedQuery], spellings)[0] ?? null)
      : null;
  useEffect(() => {
    onPendingChange?.(pending);
  }, [onPendingChange, pending]);
  const suggestions = useMemo(
    () => suggestTags(usage, query, value, suggestionLimit),
    [query, suggestionLimit, usage, value],
  );
  const exactMatch =
    normalizedQuery !== null &&
    (spellings.has(tagKey(normalizedQuery)) || hasTag(value, normalizedQuery));
  const canCreate = normalizedQuery !== null && !exactMatch && !full;

  return (
    <View className="gap-3">
      <View
        className="flex-row items-center rounded-2xl border bg-card pl-3.5 pr-2"
        style={{ borderColor: withColorAlpha(colors.border, 0.6) }}
      >
        <Hash size={16} color={colors.primary} strokeWidth={2.4} />
        <TextInput
          ref={inputRef}
          value={draft}
          onChangeText={handleChangeText}
          placeholder={
            full
              ? I18n.t('tags.limit_reached', { count: MAX_TAGS_PER_ENTRY })
              : (placeholder ?? I18n.t('tags.input_placeholder'))
          }
          placeholderTextColor={colors.textMuted}
          editable={!full}
          autoFocus={autoFocus}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
          returnKeyType="done"
          submitBehavior="submit"
          onSubmitEditing={() => {
            if (query && add(query)) {
              setDraft('');
              return;
            }
            setDraft('');
            onDone?.();
          }}
          accessibilityLabel={I18n.t('tags.input_placeholder')}
          style={{
            flex: 1,
            paddingVertical: 11,
            paddingLeft: 8,
            fontFamily: FONT.medium,
            fontSize: 16,
            color: colors.text,
          }}
        />
      </View>

      {value.length > 0 ? (
        <View className="flex-row flex-wrap gap-2">
          {value.map((name) => (
            <TagChip key={tagKey(name)} name={name} selected onRemove={() => remove(name)} />
          ))}
        </View>
      ) : null}

      {canCreate || suggestions.length > 0 ? (
        <View className="gap-2">
          <Text variant="label" tone="muted">
            {query ? I18n.t('tags.matching') : I18n.t('tags.recent')}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {canCreate && normalizedQuery ? (
              <Pressable
                onPress={() => {
                  if (add(normalizedQuery)) setDraft('');
                }}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('tags.create', { tag: normalizedQuery })}
                className="h-8 flex-row items-center rounded-full border px-3 active:opacity-70"
                style={{
                  borderStyle: 'dashed',
                  borderColor: withColorAlpha(colors.primary, 0.6),
                }}
              >
                <Text variant="caption" style={{ color: colors.primary }} numberOfLines={1}>
                  {I18n.t('tags.create', { tag: normalizedQuery })}
                </Text>
              </Pressable>
            ) : null}
            {suggestions.map((tag) => (
              <TagChip
                key={tagKey(tag.name)}
                name={tag.name}
                onPress={() => {
                  if (add(tag.name)) setDraft('');
                }}
              />
            ))}
          </View>
        </View>
      ) : value.length === 0 && !query ? (
        <Text variant="caption" tone="muted">
          {I18n.t('tags.empty_hint')}
        </Text>
      ) : null}
    </View>
  );
}
