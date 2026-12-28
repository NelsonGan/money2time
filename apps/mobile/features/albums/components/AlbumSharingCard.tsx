import { Check, Copy, RefreshCw } from 'lucide-react-native';
import React from 'react';
import { Pressable, Switch, View } from 'react-native';

import { LoadingDots } from '~/components/feedback/LoadingDots';
import { Card, InfoTooltipButton, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';

interface Toggle {
  value: boolean;
  onChange: (next: boolean) => void;
}

interface AlbumSharingCardProps {
  /** "Simplify group debts"; null while the album is not shared. */
  simplify: Toggle | null;
  /** "Share my own spending", the user's alone; left out while there is no group yet. */
  ownSpending?: Toggle | null;
  /** The invite link, for the owner of a shared album; `url` null while it loads. */
  link?: {
    url: string | null;
    /** The link could not be fetched: the field offers Retry instead of loading. */
    failed: boolean;
    copied: boolean;
    disabled: boolean;
    onCopy: () => void;
    onNewLink: () => void;
    onRetry: () => void;
  } | null;
}

/**
 * A group's sharing in one card: the Simplify switch (everyone's), Share my
 * own spending (the user's alone), then the invite link. What a switch does is
 * behind its info button.
 */
export function AlbumSharingCard({ simplify, ownSpending = null, link }: AlbumSharingCardProps) {
  const colors = useThemeColors();
  if (!simplify && !ownSpending && !link) return null;

  const row = (key: string, title: string, info: string, toggle: Toggle, testID: string) => (
    <View key={key}>
      <View className="flex-row items-center gap-3 px-4 py-3">
        <View className="flex-1 flex-row items-center gap-1.5">
          <Text variant="bodyStrong">{title}</Text>
          <InfoTooltipButton title={title} infoTooltip={info} />
        </View>
        <Switch
          testID={testID}
          value={toggle.value}
          onValueChange={toggle.onChange}
          trackColor={{ false: undefined, true: colors.primary }}
        />
      </View>
    </View>
  );

  const sections = [
    simplify
      ? row(
          'simplify',
          I18n.t('albums.simplify.row'),
          I18n.t('albums.simplify.info'),
          simplify,
          'album-simplify-switch',
        )
      : null,
    ownSpending
      ? row(
          'ownSpending',
          I18n.t('albums.own_spending.row'),
          I18n.t('albums.own_spending.info'),
          ownSpending,
          'album-own-spending-switch',
        )
      : null,
    link ? (
      <View key="link" className="gap-2 px-4 py-3">
        <View className="flex-row items-center gap-1.5">
          <Text variant="bodyStrong">{I18n.t('shared_ledgers.invite_link')}</Text>
          <InfoTooltipButton
            title={I18n.t('shared_ledgers.invite_link')}
            infoTooltip={I18n.t('albums.share.link_note')}
          />
        </View>
        <View className="flex-row items-center gap-2">
          <View className="flex-1 rounded-xl bg-secondary/40 px-3 py-2.5">
            {link.url ? (
              <Text variant="caption" numberOfLines={1} selectable testID="album-invite-link">
                {link.url.replace(/^https?:\/\//, '')}
              </Text>
            ) : link.failed ? (
              <Pressable
                onPress={link.onRetry}
                disabled={link.disabled}
                accessibilityRole="button"
                className="active:opacity-70"
              >
                <Text variant="caption" className="text-primary">
                  {I18n.t('common.retry')}
                </Text>
              </Pressable>
            ) : (
              <LoadingDots size="small" />
            )}
          </View>
          <Pressable
            onPress={link.onCopy}
            disabled={!link.url}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.copy')}
            className="h-10 w-10 items-center justify-center rounded-xl bg-secondary/50 active:opacity-70"
          >
            {link.copied ? (
              <Check size={17} color={colors.success} />
            ) : (
              <Copy size={17} color={colors.textMuted} />
            )}
          </Pressable>
          <Pressable
            onPress={link.onNewLink}
            disabled={!link.url || link.disabled}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('shared_ledgers.new_link')}
            className="h-10 w-10 items-center justify-center rounded-xl bg-secondary/50 active:opacity-70"
          >
            <RefreshCw size={16} color={colors.textMuted} />
          </Pressable>
        </View>
      </View>
    ) : null,
  ].filter((section) => section !== null);

  return (
    <Card className="overflow-hidden p-0">
      {sections.map((section, index) => (
        <View key={section.key} className={index > 0 ? 'border-t border-border/15' : ''}>
          {section}
        </View>
      ))}
    </Card>
  );
}
