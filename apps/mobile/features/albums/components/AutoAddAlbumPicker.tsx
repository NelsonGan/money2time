import { Image } from 'expo-image';
import { Ban, Check, ChevronRight, Lock, Search, Sparkles } from 'lucide-react-native';
import { memo, type ReactNode, useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FLOATING_ROW_HEIGHT } from '~/components/navigation/AddFab';
import { CategoryEmoji, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import { useApp } from '~/context/AppContext';
import { useSharedAlbums } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { getAlbumCoverUri } from '~/services/userAssets';
import type { Album } from '~/types';
import { cn } from '~/utils';

import { albumInitial } from '../lib/albumLines';
import type { AlbumKind } from '../lib/albumTabs';
import { formatAlbumMonthYear } from '../utils';

/** From this many albums and groups the sheet offers a search field. */
const SEARCH_FROM = 6;
const TILE = 40;
/** The floating Auto-add pill: as tall as the floating row the + sits on. */
const CARD_HEIGHT = FLOATING_ROW_HEIGHT;
const CARD_TILE = 34;

/**
 * An album's tile in the album pickers: the icon the user picked for it,
 * else its cover photo, else its first letter, on a tinted rounded square.
 */
export const AlbumTile = memo(function AlbumTileImpl({
  album,
  size = TILE,
}: {
  album: Pick<Album, 'name' | 'icon' | 'coverPhotoUri'>;
  size?: number;
}) {
  // A file check: only when the cover changes, not on every keystroke in search.
  const coverUri = useMemo(
    () => (album.icon ? null : getAlbumCoverUri(album.coverPhotoUri)),
    [album.icon, album.coverPhotoUri],
  );
  const radius = Math.round(size * 0.3);
  return (
    <View
      className="items-center justify-center overflow-hidden bg-primary/10"
      style={{ width: size, height: size, borderRadius: radius }}
    >
      {album.icon ? (
        <CategoryEmoji icon={album.icon} size={Math.round(size * 0.6)} />
      ) : coverUri ? (
        <Image
          source={{ uri: coverUri }}
          style={{ width: size, height: size }}
          contentFit="cover"
        />
      ) : (
        <Text
          className="font-bold text-primary"
          style={{ fontSize: Math.round(size * 0.45), lineHeight: Math.round(size * 0.6) }}
          allowFontScaling={false}
        >
          {albumInitial(album.name)}
        </Text>
      )}
    </View>
  );
});

interface AutoAddAlbumCardProps {
  /** The album new transactions go to, or null when auto-add is off. */
  album: Album | null;
  onPress: () => void;
}

/**
 * "Auto-add new transactions": which album new entries go to, as one
 * tappable card above the tab bar. It opens `AutoAddAlbumSheet`.
 */
export function AutoAddAlbumCard({ album, onPress }: AutoAddAlbumCardProps) {
  const themeColors = useThemeColors();
  const on = album !== null;
  const value = album?.name ?? I18n.t('albums.auto_add_off');
  return (
    <Pressable
      testID="albums-auto-add"
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`${I18n.t('albums.auto_add_title')}, ${value}`}
      className={cn(
        'flex-row items-center gap-2.5 rounded-full border py-1 pl-2 pr-3.5 shadow-soft active:opacity-80',
        on ? 'border-primary/25 bg-card' : 'border-border/40 bg-card',
      )}
      style={{ minHeight: CARD_HEIGHT }}
    >
      <View>
        {album ? (
          <AlbumTile album={album} size={CARD_TILE} />
        ) : (
          <View
            className="items-center justify-center rounded-[10px] bg-secondary/60"
            style={{ width: CARD_TILE, height: CARD_TILE }}
          >
            <Sparkles size={16} color={themeColors.textMuted} />
          </View>
        )}
        {on ? (
          <View className="absolute -right-1 -top-1 h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-card bg-primary">
            <Sparkles size={9} color="#FFFFFF" strokeWidth={2.5} />
          </View>
        ) : null}
      </View>
      <View className="min-w-0 flex-1">
        {/* Two lines: most languages' wording is far longer than English's
            and would be cut off on one (as the old label wrapped too). */}
        <Text variant="caption" tone="muted" numberOfLines={2}>
          {I18n.t('albums.auto_add_title')}
        </Text>
        <Text
          variant="bodyStrong"
          tone={on ? 'default' : 'muted'}
          numberOfLines={1}
          className="text-[15px] leading-5"
        >
          {value}
        </Text>
      </View>
      <ChevronRight size={18} color={themeColors.textMuted} />
    </Pressable>
  );
}

interface AutoAddAlbumSheetProps {
  visible: boolean;
  /** The album new transactions go to, or null when auto-add is off. */
  value: string | null;
  /** Each kind's albums that can be picked (not archived), in the user's order. */
  albums: Record<AlbumKind, readonly Album[]>;
  onChange: (albumId: string | null) => void;
  onClose: () => void;
}

/** Where new transactions are auto-added: Off, or one of the albums and groups. */
export function AutoAddAlbumSheet(props: AutoAddAlbumSheetProps) {
  return (
    <AlbumPickerSheet
      {...props}
      testID="albums-auto-add"
      title={I18n.t('albums.active_label')}
      noneLabel={I18n.t('albums.auto_add_off')}
    />
  );
}

interface AlbumPickerSheetProps extends AutoAddAlbumSheetProps {
  /** Prefix of the rows' test IDs: `<testID>-off`, `<testID>-<album id>`. */
  testID: string;
  title: string;
  /** The first row, which picks no album. Left out when null. */
  noneLabel: string | null;
  /** Shown with a lock and not picked here: a tap calls `onLockedPress`. */
  isLocked?: (album: Album) => boolean;
  onLockedPress?: (album: Album) => void;
}

/**
 * Picks one album: a "none" row, then the user's albums and their groups in
 * sections, each with its icon, searchable once there are a few of them.
 * Auto-add and the transaction editor's options both pick with it.
 */
export function AlbumPickerSheet({
  visible,
  value,
  albums,
  onChange,
  onClose,
  testID,
  title,
  noneLabel,
  isLocked,
  onLockedPress,
}: AlbumPickerSheetProps) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const searchable = albums.albums.length + albums.groups.length >= SEARCH_FROM;

  const close = () => {
    setQuery('');
    onClose();
  };
  const pick = (albumId: string | null) => {
    void triggerHaptic('selection');
    // Picking the one already chosen only closes the sheet.
    if (albumId !== value) onChange(albumId);
    close();
  };
  const pickAlbum = (album: Album) => {
    if (!isLocked?.(album)) {
      pick(album.id);
      return;
    }
    void triggerHaptic('selection');
    onLockedPress?.(album);
  };

  const key = query.trim().toLowerCase();
  const sections = (['albums', 'groups'] as const)
    .map((kind) => ({
      kind,
      items: key
        ? albums[kind].filter((album) => album.name.toLowerCase().includes(key))
        : albums[kind],
    }))
    .filter((section) => section.items.length > 0);

  return (
    <BottomSheetModal
      visible={visible}
      onClose={close}
      maxHeight="85%"
      // With search, a fixed height: filtering never resizes the sheet, and
      // its top (title, search, first matches) stays above the keyboard.
      style={[
        { paddingBottom: Math.max(insets.bottom, 16) },
        searchable ? { height: Math.round(windowHeight * 0.8) } : null,
      ]}
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <View className="flex-row items-center gap-3 px-5 pb-3 pt-4">
        <Text variant="subheading" className="flex-1">
          {title}
        </Text>
        <Pressable
          onPress={close}
          accessibilityRole="button"
          hitSlop={8}
          className="rounded-full bg-primary/10 px-4 py-1.5 active:opacity-70"
        >
          <Text variant="label" tone="primary" className="normal-case tracking-normal">
            {I18n.t('common.done')}
          </Text>
        </Pressable>
      </View>

      {searchable ? (
        <View className="mx-4 mb-3 h-11 flex-row items-center gap-2 rounded-2xl border border-border/30 bg-secondary/40 px-3">
          <Search size={16} color={themeColors.textMuted} />
          <TextInput
            testID={`${testID}-search`}
            value={query}
            onChangeText={setQuery}
            placeholder={I18n.t('albums.auto_add_search')}
            placeholderTextColor={`${themeColors.mutedForeground}99`}
            autoCorrect={false}
            returnKeyType="search"
            className="flex-1"
            style={[SINGLE_LINE_TEXT_INPUT_STYLE, { color: themeColors.text, fontSize: 15 }]}
          />
        </View>
      ) : null}

      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        className={searchable ? 'flex-1' : 'shrink'}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8, gap: 16 }}
      >
        {key || noneLabel === null ? null : (
          <View className="overflow-hidden rounded-2xl border border-border/40 bg-card">
            <AutoAddRow
              testID={`${testID}-off`}
              selected={value === null}
              title={noneLabel}
              tile={
                <View
                  className="items-center justify-center rounded-xl bg-secondary/60"
                  style={{ width: TILE, height: TILE }}
                >
                  <Ban size={18} color={themeColors.textMuted} />
                </View>
              }
              onPress={() => pick(null)}
            />
          </View>
        )}
        {sections.map((section) => (
          <AlbumPickerSection
            key={section.kind}
            testID={testID}
            kind={section.kind}
            items={section.items}
            value={value}
            isLocked={isLocked}
            onPick={pickAlbum}
          />
        ))}
        {key && sections.length === 0 ? (
          <Text variant="body" tone="muted" className="px-2 py-4 text-center">
            {I18n.t('albums.auto_add_no_matches')}
          </Text>
        ) : null}
      </ScrollView>
    </BottomSheetModal>
  );
}

function AlbumPickerSection({
  testID,
  kind,
  items,
  value,
  isLocked,
  onPick,
}: {
  testID: string;
  kind: AlbumKind;
  items: readonly Album[];
  value: string | null;
  isLocked?: (album: Album) => boolean;
  onPick: (album: Album) => void;
}) {
  const { getAlbumStats } = useApp();
  const shares = useSharedAlbums();
  const subtitle = (album: Album): string | null => {
    if (album.shareEndedAt) return I18n.t('albums.ended.label');
    if (album.archivedAt) return I18n.t('albums.archive.label');
    if (kind === 'groups') {
      const count = shares.find((share) => share.ledgerId === album.id)?.memberCount;
      if (!count) return null;
      return I18n.t(count === 1 ? 'shared_ledgers.people_one' : 'shared_ledgers.people_other', {
        count,
      });
    }
    return formatAlbumMonthYear(getAlbumStats(album.id).startDate);
  };
  return (
    <View>
      <Text variant="label" tone="primary" className="mb-2 px-1">
        {I18n.t(kind === 'groups' ? 'albums.tab_groups' : 'albums.title')}
      </Text>
      <View className="overflow-hidden rounded-2xl border border-border/40 bg-card">
        {items.map((album, index) => (
          <AutoAddRow
            key={album.id}
            testID={`${testID}-${album.id}`}
            selected={album.id === value}
            locked={isLocked?.(album) ?? false}
            divider={index > 0}
            title={album.name}
            subtitle={subtitle(album)}
            tile={<AlbumTile album={album} />}
            onPress={() => onPick(album)}
          />
        ))}
      </View>
    </View>
  );
}

/** One album or group of an album picker, ticked when chosen. */
function AutoAddRow({
  testID,
  selected,
  divider = false,
  title,
  subtitle,
  tile,
  onPress,
  locked = false,
}: {
  testID: string;
  selected: boolean;
  divider?: boolean;
  title: string;
  subtitle?: string | null;
  tile: ReactNode;
  onPress: () => void;
  /** Ticked, and not changed from here: a lock in place of the tick. */
  locked?: boolean;
}) {
  const themeColors = useThemeColors();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="radio"
      // Not `disabled` when locked: a tap explains why, which a screen
      // reader must still be able to activate.
      accessibilityState={{ checked: selected }}
      accessibilityLabel={title}
      className={cn(
        'flex-row items-center gap-3 px-3 py-2.5 active:opacity-70',
        selected ? 'bg-primary/10' : '',
      )}
    >
      {tile}
      <View className="min-w-0 flex-1 flex-row items-center gap-3">
        <View className="min-w-0 flex-1 justify-center">
          <Text variant="friendly" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text variant="caption" tone="muted" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {locked ? (
          <Lock size={16} color={themeColors.textMuted} />
        ) : selected ? (
          <Check size={20} strokeWidth={2.5} color={themeColors.primary} />
        ) : null}
      </View>
      {divider ? (
        <View
          pointerEvents="none"
          className="absolute right-0 top-0 h-px bg-border/40"
          style={{ left: 12 + TILE + 12 }}
        />
      ) : null}
    </Pressable>
  );
}
