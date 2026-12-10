import { Image } from 'expo-image';
import { ChevronRight } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { getAlbumCoverUri } from '~/services/userAssets';
import { currencySymbolForCode } from '~/utils/currency';
import { formatAmount, formatCurrency, formatHours } from '~/utils/formatters';

import { type GroupSummary, useGroupSummary } from '../hooks/useGroupSummary';
import type { GroupNet } from '../lib/groupNet';
import { AlbumActiveDot } from './AlbumActiveDot';
import { AlbumLineIcon } from './AlbumLineIcon';

/** "You spent RM96.07", in the display mode's unit. */
function useSpentText(summary: GroupSummary | null): string {
  const { settings } = useApp();
  if (!summary) return '';
  const value =
    settings.displayMode === 'time'
      ? formatHours(summary.spent, settings)
      : formatAmount(summary.spent, settings, { showSign: false });
  return I18n.t('albums.bill.spent', { amount: value });
}

/** "You're owed RM98.42", "You owe ₫50,000", "All settled up": money, whatever the mode. */
function netText(net: GroupNet): string {
  const amount = `${net.approx ? '≈ ' : ''}${formatCurrency(
    Math.abs(net.amount),
    currencySymbolForCode(net.currency),
  )}`;
  if (net.amount > 0) return I18n.t('albums.bill.owed_line', { amount });
  if (net.amount < 0) return I18n.t('albums.bill.owe_line', { amount });
  return I18n.t('albums.bill.all_settled');
}

const netToneClass = (net: GroupNet) =>
  net.amount > 0 ? 'text-success' : net.amount < 0 ? 'text-destructive' : 'text-muted-foreground';

/**
 * The top of a shared album's Transactions tab: what the user spent in it,
 * and what they are owed or owe, which opens the Balances.
 */
export function GroupSummaryHeader({
  albumId,
  onOpenBalances,
}: {
  albumId: string;
  onOpenBalances: () => void;
}) {
  const colors = useThemeColors();
  const summary = useGroupSummary(albumId);
  const spentText = useSpentText(summary);
  if (!summary) return null;
  const { net } = summary;
  return (
    <View className="px-5 pb-1 pt-4" testID="group-summary">
      <Text variant="heading" className="text-foreground" numberOfLines={1} adjustsFontSizeToFit>
        {spentText}
      </Text>
      {net ? (
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            onOpenBalances();
          }}
          accessibilityRole="button"
          hitSlop={8}
          className="mt-1 flex-row items-center gap-1 self-start active:opacity-70"
          testID="group-summary-net"
        >
          <Text variant="bodyStrong" className={netToneClass(net)} numberOfLines={1}>
            {netText(net)}
          </Text>
          <ChevronRight
            size={16}
            color={
              net.amount > 0 ? colors.success : net.amount < 0 ? colors.error : colors.textMuted
            }
          />
        </Pressable>
      ) : null}
      <View className="mt-3 h-px bg-border/40" />
    </View>
  );
}

/**
 * The active album (the one new entries go into) on Home, one tap from its
 * page: its cover, name and the user's figures in it.
 */
export function ActiveAlbumCard({ onOpen }: { onOpen: (albumId: string) => void }) {
  const { albums, activeAlbumId } = useApp();
  const colors = useThemeColors();
  const album = albums.find((item) => item.id === activeAlbumId);
  const shown = album && !album.archivedAt ? album : null;
  const summary = useGroupSummary(shown?.id ?? null);
  const spentText = useSpentText(summary);
  const coverUri = useMemo(() => (shown ? getAlbumCoverUri(shown.coverPhotoUri) : null), [shown]);
  const [brokenUri, setBrokenUri] = useState<string | null>(null);
  if (!shown || !summary) return null;
  const effectiveCoverUri = coverUri !== brokenUri ? coverUri : null;
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onOpen(shown.id);
      }}
      accessibilityRole="button"
      accessibilityLabel={[shown.name, I18n.t('albums.active_badge')].join(', ')}
      testID="home-active-album"
      className="mb-2 mt-1 flex-row items-center gap-3 rounded-[18px] border border-border/30 bg-card py-2 pl-2 pr-3 shadow-soft active:opacity-85"
    >
      <View className="h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-primary/15">
        {effectiveCoverUri ? (
          <Image
            {...REPLAY_PRIVATE}
            source={{ uri: effectiveCoverUri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            onError={() => setBrokenUri(effectiveCoverUri)}
          />
        ) : shown.icon ? (
          <AlbumLineIcon album={shown} size={22} />
        ) : (
          <Text variant="bodyStrong" className="text-primary">
            {shown.name.slice(0, 1).toUpperCase()}
          </Text>
        )}
      </View>
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text variant="bodyStrong" className="shrink text-foreground" numberOfLines={1}>
            {shown.name}
          </Text>
          <AlbumActiveDot bare />
        </View>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {spentText}
        </Text>
        {summary.net ? (
          <Text variant="caption" className={netToneClass(summary.net)} numberOfLines={1}>
            {netText(summary.net)}
          </Text>
        ) : null}
      </View>
      <ChevronRight size={16} color={colors.textMuted} />
    </Pressable>
  );
}
