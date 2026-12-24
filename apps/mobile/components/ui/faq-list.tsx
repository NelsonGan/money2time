import { ChevronDown, ChevronUp } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { Text } from './text';

/** A link under an answer, such as the tutorial with the steps. */
export interface FaqLink {
  label: string;
  onPress: () => void;
}

/** Questions with `<scope>.<key>.q` and `.a` in the locales. One open at a time. */
export function FaqList<Key extends string>({
  keys,
  scope,
  testID,
  links,
}: {
  keys: readonly Key[];
  scope: string;
  testID: string;
  links?: Partial<Record<Key, FaqLink>>;
}) {
  const [open, setOpen] = useState<Key | null>(null);
  return (
    <View
      className="overflow-hidden rounded-3xl border border-border/45 bg-card"
      testID={`${testID}-list`}
    >
      {keys.map((key, index) => (
        <FaqItem
          key={key}
          id={key}
          scope={scope}
          testID={`${testID}-${key}`}
          first={index === 0}
          expanded={open === key}
          link={links?.[key]}
          onToggle={() => {
            void triggerHaptic('selection');
            setOpen((current) => (current === key ? null : key));
          }}
        />
      ))}
    </View>
  );
}

function FaqItem({
  id,
  scope,
  testID,
  first,
  expanded,
  link,
  onToggle,
}: {
  id: string;
  scope: string;
  testID: string;
  first: boolean;
  expanded: boolean;
  link?: FaqLink;
  onToggle: () => void;
}) {
  const colors = useThemeColors();
  const question = I18n.t(`${scope}.${id}.q`);
  return (
    <View className={first ? undefined : 'border-t border-border/30'}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={question}
        testID={testID}
        className="flex-row items-center gap-3 px-4 py-3.5 active:opacity-80"
      >
        <Text variant="bodyStrong" className="flex-1">
          {question}
        </Text>
        {expanded ? (
          <ChevronUp size={18} color={colors.textMuted} />
        ) : (
          <ChevronDown size={18} color={colors.textMuted} />
        )}
      </Pressable>
      {expanded ? (
        <Animated.View entering={FadeIn.duration(160)} className="px-4 pb-4">
          <Text variant="body" tone="muted">
            {I18n.t(`${scope}.${id}.a`)}
          </Text>
          {link ? (
            <Pressable
              onPress={link.onPress}
              accessibilityRole="link"
              hitSlop={8}
              testID={`${testID}-link`}
              className="mt-2 self-start active:opacity-80"
            >
              <Text variant="bodyStrong" style={{ color: colors.primary }}>
                {link.label}
              </Text>
            </Pressable>
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}
