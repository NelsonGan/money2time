import { Check, Copy, Link2, RefreshCw } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { LoadingDots } from '~/components/feedback/LoadingDots';
import { InfoTooltipButton, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';

interface AlbumInviteRowProps {
  /** The link, or null while it loads. */
  url: string | null;
  /** The link could not be fetched: the row offers Retry instead of loading. */
  failed: boolean;
  copied: boolean;
  disabled: boolean;
  onCopy: () => void;
  onNewLink: () => void;
  onRetry: () => void;
}

/** The owner's invite link, the last row of the group's members: copy it, or replace it. */
export function AlbumInviteRow({
  url,
  failed,
  copied,
  disabled,
  onCopy,
  onNewLink,
  onRetry,
}: AlbumInviteRowProps) {
  const colors = useThemeColors();
  const title = I18n.t('shared_ledgers.invite_link');
  const button =
    'h-10 w-10 items-center justify-center rounded-full bg-primary/15 active:opacity-70';
  return (
    <View className="flex-row items-center gap-3 border-t border-border/15 px-4 py-3">
      <View className="h-[38px] w-[38px] items-center justify-center rounded-full bg-primary/15">
        <Link2 size={18} color={colors.primary} />
      </View>
      <View className="flex-1 flex-row items-center gap-1.5">
        <Text variant="bodyStrong" className="shrink text-primary">
          {title}
        </Text>
        <InfoTooltipButton title={title} infoTooltip={I18n.t('albums.share.link_note')} />
      </View>
      {url ? (
        <>
          <Pressable
            testID="album-invite-copy"
            onPress={onCopy}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.copy')}
            className={button}
          >
            {copied ? (
              <Check size={17} color={colors.success} />
            ) : (
              <Copy size={17} color={colors.primary} />
            )}
          </Pressable>
          <Pressable
            onPress={onNewLink}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('shared_ledgers.new_link')}
            className={button}
          >
            <RefreshCw size={16} color={colors.primary} />
          </Pressable>
        </>
      ) : failed ? (
        <Pressable
          onPress={onRetry}
          disabled={disabled}
          accessibilityRole="button"
          hitSlop={8}
          className="rounded-full bg-primary/15 px-3 py-1.5 active:opacity-70"
        >
          <Text variant="caption" className="font-semibold text-primary">
            {I18n.t('common.retry')}
          </Text>
        </Pressable>
      ) : (
        <LoadingDots size="small" />
      )}
    </View>
  );
}
