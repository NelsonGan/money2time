import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';

import { Text } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { suggestTags, tagKey } from '~/utils/tags';

import { useTagUsage } from '../hooks/useTagUsage';
import { TagChip } from './TagChip';

interface SearchTagStripProps {
  /** What is typed in search ("#jap", "jap" or nothing). */
  query: string;
  onOpenTag: (name: string) => void;
}

/**
 * Above the search results: the tags matching what is typed (the most recent
 * ones before anything is typed), each opening its tag's page.
 */
export function SearchTagStrip({ query, onOpenTag }: SearchTagStripProps) {
  const { usage } = useTagUsage();
  const tags = useMemo(() => suggestTags(usage, query, [], 12), [query, usage]);
  if (tags.length === 0) return null;
  return (
    <View className="gap-2 pb-3 pt-1">
      <Text variant="label" tone="muted">
        {I18n.t('tags.search_section')}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: 8 }}
      >
        {tags.map((tag) => (
          <TagChip
            key={tagKey(tag.name)}
            name={tag.name}
            detail={String(tag.count)}
            onPress={() => {
              void triggerHaptic('selection');
              onOpenTag(tag.name);
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
}
