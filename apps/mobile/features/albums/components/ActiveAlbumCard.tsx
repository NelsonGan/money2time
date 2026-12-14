import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight } from 'lucide-react-native';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp, useTransactions } from '~/context/AppContext';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { useSelfPerson } from '~/hooks/useSelfPerson';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { getAlbumCoverUri } from '~/services/userAssets';
import type { Album } from '~/types';

import { useAlbumGroup } from '../hooks/useAlbumGroup';
import { albumInitial } from '../lib/albumLines';
import { albumGroupsVersion, subscribeAlbumGroups } from '../services/albumGroupStore';
import { formatAlbumDateRange } from '../utils';
import { AlbumActiveDot } from './AlbumActiveDot';
import { AlbumLineIcon } from './AlbumLineIcon';

/** The people the card shows before "+N". */
const AVATARS = 3;
const HEIGHT = 76;

/**
 * The active album, pinned above Home's list so it is one tap away: a short
 * banner of its cover with its name, dates and people. No totals: the album
 * itself shows those.
 */
export function ActiveAlbumCard({ onOpen }: { onOpen: (albumId: string) => void }) {
  const { albums, activeAlbumId } = useApp();
  const album = albums.find((item) => item.id === activeAlbumId);
  if (!album || album.archivedAt) return null;
  return <ActiveAlbumBanner album={album} onOpen={onOpen} />;
}

function ActiveAlbumBanner({ album, onOpen }: { album: Album; onOpen: (albumId: string) => void }) {
  const { albums, getAlbumStats, rateTable } = useApp();
  const group = useAlbumGroup(album);
  const me = useSelfPerson();
  const coverUri = useMemo(() => getAlbumCoverUri(album.coverPhotoUri), [album.coverPhotoUri]);
  // Skip a uri that failed to load natively; see CategoryEmoji for why.
  const [brokenUri, setBrokenUri] = useState<string | null>(null);
  const effectiveCoverUri = coverUri !== brokenUri ? coverUri : null;
  // `getAlbumStats` keeps one identity; entries, albums (dates/membership),
  // shared group state and rates are what change its dates.
  const { transactions } = useTransactions();
  const groupsVersion = useSyncExternalStore(subscribeAlbumGroups, albumGroupsVersion);
  const stats = useMemo(
    () => getAlbumStats(album.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- see above
    [getAlbumStats, album, albums, transactions, groupsVersion, rateTable],
  );
  const dateRange = formatAlbumDateRange(stats.startDate, stats.endDate);
  const people = group.share !== null || group.others.length > 0 ? group.people : [];

  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onOpen(album.id);
      }}
      accessibilityRole="button"
      accessibilityLabel={[album.name, I18n.t('albums.active_badge')].join(', ')}
      testID="home-active-album"
      className="mb-2 mt-1 overflow-hidden rounded-[20px] bg-primary shadow-soft active:opacity-90"
      style={{ minHeight: HEIGHT }}
    >
      {effectiveCoverUri ? (
        <Image
          {...REPLAY_PRIVATE}
          source={{ uri: effectiveCoverUri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={120}
          onError={() => setBrokenUri(effectiveCoverUri)}
        />
      ) : (
        // The dark theme's primary is a light tint: deepened so white text reads on it.
        <View className="absolute inset-0 dark:bg-black/35" />
      )}
      {/* Darkens the photo under the text on the left, fading out to the right. */}
      <LinearGradient
        colors={
          effectiveCoverUri
            ? ['rgba(0,0,0,0.7)', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.1)']
            : ['rgba(0,0,0,0.12)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)']
        }
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <View className="flex-1 flex-row items-center gap-3 px-4 py-3">
        {effectiveCoverUri ? null : (
          <View className="h-11 w-11 items-center justify-center rounded-full bg-white/20">
            {album.icon ? (
              <AlbumLineIcon album={album} size={24} />
            ) : (
              <Text variant="bodyStrong" className="text-white">
                {albumInitial(album.name)}
              </Text>
            )}
          </View>
        )}
        <View className="min-w-0 flex-1">
          <Text variant="headingSm" numberOfLines={1} className="text-white">
            {album.name}
          </Text>
          {/* A green dot quietly says it is active (the label reads it out);
              the word shows only while the album has no dates yet. */}
          <View className="mt-0.5 flex-row items-center gap-1.5">
            <AlbumActiveDot bare />
            <Text variant="caption" numberOfLines={1} className="shrink text-white/80">
              {dateRange ?? I18n.t('albums.active_badge')}
            </Text>
          </View>
        </View>
        {people.length > 0 ? (
          <View pointerEvents="none" className="shrink-0 flex-row items-center">
            {people.slice(0, AVATARS).map((person, index) => (
              <View
                key={person.id ?? 'me'}
                style={{ marginLeft: index === 0 ? 0 : -8 }}
                className="rounded-full border-2 border-white/80 bg-card"
              >
                <PersonAvatar
                  name={person.name}
                  partyKey={person.isSelf ? null : debtPartyKey(person.name)}
                  size={26}
                  imageUri={person.isSelf ? me.avatarUri : null}
                />
              </View>
            ))}
            {people.length > AVATARS ? (
              <Text variant="caption" className="ml-1 font-semibold text-white">
                +{people.length - AVATARS}
              </Text>
            ) : null}
          </View>
        ) : null}
        <ChevronRight size={18} color="#fff" />
      </View>
    </Pressable>
  );
}
