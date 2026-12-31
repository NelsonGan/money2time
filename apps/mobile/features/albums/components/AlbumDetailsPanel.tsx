import { ChevronRight, Lock, Pencil, Trash2 } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import {
  Button,
  CategoryEmoji,
  FormScrollView,
  Input,
  SETTINGS_HORIZONTAL_PADDING,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { CategoryIconField } from '~/components/ui/CategoryIconField';
import { useApp } from '~/context/AppContext';
import type { CategoryIconPickerSession } from '~/features/settings/lib/categoryIconPickerBridge';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { Album, AlbumLocation } from '~/types';

import { useAlbumCategories } from '../hooks/useAlbumCategories';
import { albumCategoryIconOf } from '../lib/albumCategories';
import { albumIconAfterLocationChange } from '../lib/flagEmoji';
import { AlbumDateRangeFields } from './AlbumDateRangeFields';
import { AlbumLocationField } from './AlbumLocationField';
import { AlbumRatesCard } from './AlbumRatesCard';

interface AlbumDetailsPanelProps {
  album: Album;
  shared: boolean;
  onEditTransactions: (albumId: string) => void;
  onOpenIconPicker: (session: CategoryIconPickerSession) => void;
  /** A shared album's categories, the same for everyone in it. */
  onOpenCategories: (albumId: string) => void;
  onDelete: () => void;
}

/** What an album is: its icon, name, dates and place, its entries, and a group's categories and rates. */
export function AlbumDetailsPanel({
  album,
  shared,
  onEditTransactions,
  onOpenIconPicker,
  onOpenCategories,
  onDelete,
}: AlbumDetailsPanelProps) {
  const { updateAlbum, setAlbumLocation } = useApp();
  const { isPro, requirePro } = useProGate();
  const albumId = album.id;
  // A shared album's categories are everyone's: changing them is Pro.
  const groupCategories = useAlbumCategories(shared ? albumId : null);
  const themeColors = useThemeColors();
  const bottomInset = useSettingsBottomNavInset();

  // The name while it is typed. Saved once typing ends: on blur, or when the
  // page closes first, which can skip the blur. A blank one is not saved.
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const saveName = () => {
    if (nameDraft === null) return;
    const name = nameDraft.trim();
    if (!name) return;
    setNameDraft(null);
    if (name !== album.name) updateAlbum(albumId, { name });
  };
  const saveNameRef = useRef(saveName);
  saveNameRef.current = saveName;
  useEffect(() => () => saveNameRef.current(), []);

  const location: AlbumLocation | null =
    album.latitude != null && album.longitude != null
      ? {
          latitude: album.latitude,
          longitude: album.longitude,
          placeId: album.placeId,
          placeName: album.placeName ?? '',
          placeAdmin: album.placeAdmin,
          countryCode: album.countryCode,
        }
      : null;

  const icon = album.icon ?? '';
  const changeIcon = useCallback(
    (next: string) => {
      if (next !== icon) updateAlbum(albumId, { icon: next });
    },
    [albumId, icon, updateAlbum],
  );
  // A new place gives the album its country's flag as its icon when it has
  // none or had the old place's flag; an icon the user picked stays.
  const changeLocation = (next: AlbumLocation | null) => {
    setAlbumLocation(albumId, next);
    changeIcon(albumIconAfterLocationChange(icon, location?.countryCode, next?.countryCode));
  };

  return (
    <FormScrollView
      className="flex-1"
      keyboardDismissMode="on-drag"
      contentContainerStyle={[{ paddingHorizontal: SETTINGS_HORIZONTAL_PADDING }, bottomInset]}
    >
      {/* Icon and name share a row, as in the category and goal editors:
              the icon is the album's line in the category lists. */}
      <View className="flex-row items-end gap-3">
        <CategoryIconField
          label={null}
          value={icon}
          onChange={changeIcon}
          onOpenIconPicker={onOpenIconPicker}
        />
        <View className="flex-1">
          <Input
            testID="album-name"
            label={I18n.t('albums.name_label')}
            required
            error={
              nameDraft !== null && !nameDraft.trim()
                ? I18n.t('form_errors.name_required')
                : undefined
            }
            placeholder={I18n.t('albums.name_placeholder')}
            value={nameDraft ?? album.name}
            onChangeText={setNameDraft}
            onBlur={saveName}
            returnKeyType="done"
            style={{ height: 'auto' }}
          />
        </View>
      </View>

      <Text variant="label" tone="muted" className="mb-2 mt-5 px-1">
        {I18n.t('albums.dates_optional')}
      </Text>
      <AlbumDateRangeFields
        startDate={album.startDate}
        endDate={album.endDate}
        onChangeStart={(startDate) => updateAlbum(albumId, { startDate })}
        onChangeEnd={(endDate) => updateAlbum(albumId, { endDate })}
      />

      <AlbumLocationField location={location} onChange={changeLocation} />

      <Text variant="label" tone="muted" className="mb-2 mt-5 px-1">
        {I18n.t('albums.tab_transactions')}
      </Text>
      <Pressable
        onPress={() => onEditTransactions(albumId)}
        accessibilityRole="button"
        accessibilityLabel={I18n.t('albums.edit_transactions_title')}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        className="flex-row items-center gap-3 rounded-2xl border border-border/30 bg-card px-4 py-3.5"
      >
        <Pencil size={18} color={themeColors.textMuted} />
        <Text variant="body" numberOfLines={1} className="flex-1">
          {I18n.t('albums.edit_transactions_title')}
        </Text>
        <ChevronRight size={18} color={themeColors.textMuted} />
      </Pressable>

      {shared ? (
        <>
          <Text variant="label" tone="muted" className="mb-2 mt-5 px-1">
            {I18n.t('albums.category_list.title')}
          </Text>
          <Pressable
            onPress={() => {
              if (!requirePro('album_categories')) return;
              onOpenCategories(albumId);
            }}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('albums.category_list.edit')}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            className="flex-row items-center gap-3 rounded-2xl border border-border/30 bg-card px-4 py-3.5"
          >
            <View className="flex-row">
              {groupCategories.slice(0, 4).map((category) => (
                <CategoryEmoji
                  key={category.key}
                  icon={albumCategoryIconOf(category)}
                  size={18}
                  style={{ marginRight: 2 }}
                />
              ))}
            </View>
            <Text variant="body" numberOfLines={1} className="flex-1">
              {I18n.t('albums.category_list.edit')}
            </Text>
            {isPro ? (
              <ChevronRight size={18} color={themeColors.textMuted} />
            ) : (
              <Lock size={16} color={themeColors.primary} />
            )}
          </Pressable>
          <AlbumRatesCard albumId={albumId} />
        </>
      ) : null}

      <Button variant="ghost" onPress={onDelete} testID="album-delete" className="mt-6">
        <View className="flex-row items-center gap-2">
          <Trash2 size={16} color={themeColors.error} />
          <Text className="text-destructive">{I18n.t('common.delete')}</Text>
        </View>
      </Button>
    </FormScrollView>
  );
}
