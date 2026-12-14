import { Archive, ChevronDown, ChevronRight } from 'lucide-react-native';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  View,
} from 'react-native';
import Animated, { type AnimatedRef, useAnimatedRef } from 'react-native-reanimated';
import Sortable from 'react-native-sortables';

import { EmptyState } from '~/components/feedback/EmptyState';
import { useContentFrame } from '~/components/layout/ContentFrame';
import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { useFollowFloatingNavStyle } from '~/components/navigation/BottomNav';
import {
  useBottomNavContentInset,
  useBottomNavMinimize,
  useBottomNavScrollReporter,
} from '~/components/navigation/BottomNavMinimize';
import { AddIconButton, Text } from '~/components/ui';
import { useApp, useTransactions } from '~/context/AppContext';
import { AssistantFab } from '~/features/assistant/components/AssistantFab';
import { ASSISTANT_FAB_ROW_GAP } from '~/features/assistant/lib/fabInset';
import { albumsPage } from '~/features/assistant/lib/pageFacts';
import { type AssistantPage, useAssistantPage } from '~/features/assistant/lib/pages';
import { useProGate } from '~/hooks/useProGate';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { useThemeColors } from '~/hooks/useThemeColors';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import {
  consumePendingAlbumsTab,
  loadRememberedAlbumsTab,
  rememberAlbumsTab,
  rememberedAlbumsTab,
  subscribeAlbumsTabRequest,
} from '~/services/albumsNavigation';
import { triggerHaptic } from '~/services/haptics';
import type { Album } from '~/types';
import { cn } from '~/utils';
import { formatAmount, formatHours } from '~/utils/formatters';

import { AlbumCard } from '../components/AlbumCard';
import { AlbumMapPanel } from '../components/AlbumMapPanel';
import { AutoAddAlbumCard, AutoAddAlbumSheet } from '../components/AutoAddAlbumPicker';
import { useAlbumLists } from '../hooks/useAlbumLists';
import { type AlbumKind, type AlbumList, reorderWithin } from '../lib/albumTabs';
import { albumGroupsVersion, subscribeAlbumGroups } from '../services/albumGroupStore';

interface AlbumsScreenProps {
  scrollToTopToken?: number;
  /** New Album: one of the user's own. */
  onOpenCreateAlbum: () => void;
  /** New Group: a shared album, from the Groups tab. */
  onOpenCreateGroup: () => void;
  onOpenAlbumDetail: (albumId: string) => void;
}

type AlbumsTab = AlbumKind | 'map';

const GRID_GAP = 14;
const SCREEN_PADDING = 18;
/** The tab bar's side padding, kept clear when a tab is scrolled into view. */
const TAB_BAR_PADDING = 20;

export function AlbumsScreen({
  scrollToTopToken,
  onOpenCreateAlbum,
  onOpenCreateGroup,
  onOpenAlbumDetail,
}: AlbumsScreenProps) {
  const {
    albums,
    activeAlbumId,
    setActiveAlbum,
    reorderAlbums,
    getAlbumStats,
    settings,
    rateTable,
    monthlyWages,
  } = useApp();
  // Album totals are read through the identity-stable `getAlbumStats`; the
  // transaction list, the shared albums' groups (a card counts the user's
  // share of their bills), the rates and monthly wages (time mode) are what
  // tell the cards and pins to re-read them.
  const { transactions } = useTransactions();
  const groupsVersion = useSyncExternalStore(subscribeAlbumGroups, albumGroupsVersion);
  const statsVersion = useMemo(
    () => [transactions, groupsVersion, rateTable, monthlyWages],
    [groupsVersion, monthlyWages, rateTable, transactions],
  );
  const { checkLimit } = useProGate();
  const themeColors = useThemeColors();
  // Match the accounts/items page's top inset exactly.
  const topInset = useStableSafeAreaInsets().top;
  const { resetMinimize } = useBottomNavMinimize();
  const { width: windowWidth } = useContentFrame();
  const albumsScrollRef = useAnimatedRef<Animated.ScrollView>();
  const groupsScrollRef = useAnimatedRef<Animated.ScrollView>();

  // Groups are shared albums. The Groups tab shows wherever a group can be
  // made or one is already here.
  const { lists, groupsOffered, groupsShown } = useAlbumLists();
  const tabs = useMemo<AlbumsTab[]>(
    () => (groupsShown ? ['albums', 'groups', 'map'] : ['albums', 'map']),
    [groupsShown],
  );

  // A request from elsewhere (What's New's Open Groups) picks the first tab,
  // else the list the page was last left on.
  const [pendingTab] = useState(consumePendingAlbumsTab);
  const [tabChoice, setTabChoice] = useState<AlbumsTab>(
    () => pendingTab ?? rememberedAlbumsTab() ?? 'albums',
  );
  // Whether a tab was picked here (tapped, swiped to, or asked for, also
  // before the page mounted).
  const tabPickedRef = useRef(pendingTab !== null);
  const setTab = useCallback((value: AlbumsTab) => {
    tabPickedRef.current = true;
    setTabChoice(value);
  }, []);
  // Albums or Groups, kept for the next time the page opens (not Map). The
  // opening default is no choice while the remembered list is still being read.
  useEffect(() => {
    if (tabChoice === 'map') return;
    if (!tabPickedRef.current && tabChoice === 'albums' && rememberedAlbumsTab() === null) return;
    rememberAlbumsTab(tabChoice);
  }, [tabChoice]);
  // A tab that went away (the ledger changed) falls back to Albums.
  const tab = tabs.includes(tabChoice) ? tabChoice : 'albums';
  const tabIndex = tabs.indexOf(tab);
  const mapIndex = tabs.indexOf('map');
  const pagerRef = useRef<ScrollViewInstance | null>(null);
  // The page a tapped tab is scrolling the pager to, until it gets there. iOS
  // reports a programmatic scroll's end late (often only as the next one
  // starts), with the offset it had then, which would put the tab bar back
  // on the page being left.
  const scrollingToRef = useRef<number | null>(null);
  // iPad and the open Duo: album cards in two columns, and the page (and its
  // map) as wide as the tab header above it.
  const wideColumns = useWideTabColumns();
  // The first frame's estimate, until the page measures itself.
  const [pageWidth, setPageWidth] = useState(Math.min(windowWidth, wideColumns.maxWidth ?? 640));
  // A finger on the Assistant button: the pager holds still so the button gets the swipe.
  const [assistantHeld, setAssistantHeld] = useState(false);
  const [pageHeight, setPageHeight] = useState(0);
  // Defer mounting the (native, GL-backed) map until the user first swipes
  // toward or taps the Map tab, then keep it mounted. Avoids paying the map's
  // cost just for viewing the album list.
  const [mapMounted, setMapMounted] = useState(false);
  // Measured height of the floating header, so the albums list can clear it
  // (the map tab renders full-bleed behind it).
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    if (scrollToTopToken === undefined) return;
    albumsScrollRef.current?.scrollTo({ y: 0, animated: false });
    groupsScrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [albumsScrollRef, groupsScrollRef, scrollToTopToken]);

  const contentWidth = pageWidth - SCREEN_PADDING * 2;
  const isTwoColumn = wideColumns.columns > 1;
  const cardWidth = (contentWidth - GRID_GAP * (wideColumns.columns - 1)) / wideColumns.columns;

  // Archived albums sit in their own section below the others, out of the
  // reorderable list, the free-plan count and the active-album picker.
  // Both tabs count toward the free plan.
  const current = useMemo(() => albums.filter((album) => !album.archivedAt), [albums]);

  // The auto-add picker lists each tab's current albums under its own heading.
  const [autoAddOpen, setAutoAddOpen] = useState(false);
  const autoAddAlbums = useMemo(
    () => ({ albums: lists.albums.current, groups: lists.groups.current }),
    [lists],
  );
  const activeAlbum = useMemo(
    () => current.find((album) => album.id === activeAlbumId) ?? null,
    [activeAlbumId, current],
  );

  // The tab on screen and what each of its albums cost, biggest first (the Map
  // tab is about the albums too).
  const assistantPage = useMemo<AssistantPage>(() => {
    const kind = tab === 'groups' ? 'groups' : 'albums';
    const isTimeMode = settings.displayMode === 'time';
    const totals = lists[kind].current
      .map((album) => ({ album, total: getAlbumStats(album.id).totalSpent }))
      .sort((a, b) => b.total - a.total);
    return albumsPage(
      kind,
      totals.map(({ album, total }) => ({
        name: album.name,
        total: isTimeMode
          ? formatHours(total, settings)
          : formatAmount(total, settings, { showSign: false }),
      })),
    );
    // statsVersion: the album totals change with the entries.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, lists, getAlbumStats, settings, statsVersion]);
  useAssistantPage('albums', assistantPage);

  // A drag reorders one tab's albums among the places they hold in the one
  // order both tabs share.
  const reorderTab = useCallback(
    (ids: string[]) => {
      reorderAlbums(
        reorderWithin(
          current.map((album) => album.id),
          ids,
        ),
      );
      void triggerHaptic('selection');
    },
    [current, reorderAlbums],
  );

  // Tap a tab → animate the pager to that page (swipe is handled by the pager).
  const selectTab = useCallback(
    (value: AlbumsTab) => {
      if (value !== tab) {
        void triggerHaptic('selection');
        resetMinimize();
      }
      if (value === 'map') setMapMounted(true);
      setTab(value);
      const index = tabs.indexOf(value);
      scrollingToRef.current = index;
      pagerRef.current?.scrollTo({ x: index * pageWidth, animated: true });
    },
    [pageWidth, resetMinimize, setTab, tab, tabs],
  );

  // Asked to show a list while mounted (What's New's Open Groups, the Settings
  // tiles), usually while the page is still hidden behind another tab: it
  // jumps there without animating, so no late scroll-end event can move the
  // tab bar after it. The jump waits for the commit that shows the page: a
  // scroll sent to the hidden page can be lost, leaving the tab bar on one
  // list and the pager on another.
  const [jump, setJump] = useState<{ index: number } | null>(null);
  const showTabRef = useRef<(value: AlbumsTab) => void>(() => undefined);
  showTabRef.current = (value: AlbumsTab) => {
    const index = tabs.indexOf(value);
    if (index < 0) return;
    scrollingToRef.current = null;
    setTab(value);
    setJump({ index });
  };
  useEffect(() => subscribeAlbumsTabRequest((value) => showTabRef.current(value)), []);
  // Opened before the remembered list was read (it is read as the app
  // starts, so rarely): it moves there once read, unless a tab was picked.
  useEffect(() => {
    if (rememberedAlbumsTab() !== null || tabPickedRef.current) return;
    let cancelled = false;
    void loadRememberedAlbumsTab().then((value) => {
      if (!cancelled && value === 'groups' && !tabPickedRef.current) showTabRef.current(value);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (!jump) return;
    // Like a tapped tab: scroll-end events wait until it lands.
    scrollingToRef.current = jump.index;
    pagerRef.current?.scrollTo({ x: jump.index * pageWidth, animated: false });
  }, [jump, pageWidth]);

  // Swipe settles on a page → sync the active tab.
  const handlePagerMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = Math.round(e.nativeEvent.contentOffset.x / Math.max(1, pageWidth));
      // A tapped tab's scroll: done once it lands, and nothing to sync.
      if (scrollingToRef.current !== null) {
        if (scrollingToRef.current === index) scrollingToRef.current = null;
        return;
      }
      const value = tabs[Math.min(Math.max(index, 0), tabs.length - 1)];
      if (value === tab) return;
      void triggerHaptic('selection');
      resetMinimize();
      setTab(value);
    },
    [pageWidth, resetMinimize, setTab, tab, tabs],
  );

  // Keep the pager on the active tab when the page width or the tabs change
  // (tablet layout correction, orientation change, Groups showing up or
  // going away under the user, which falls back to Albums). Not on a tab
  // change: a tapped tab animates there itself.
  const tabIndexRef = useRef(tabIndex);
  tabIndexRef.current = tabIndex;
  // Where the pager opens, fixed as it mounts: a changed `contentOffset` prop
  // moves a native scroll view at once, which would cut a tapped tab's
  // animated scroll short. Later moves scroll it themselves.
  const pagerStartRef = useRef<{ x: number; y: number } | null>(null);
  if (pageHeight > 0 && !pagerStartRef.current) {
    pagerStartRef.current = { x: tabIndex * pageWidth, y: 0 };
  }
  useEffect(() => {
    scrollingToRef.current = null;
    pagerRef.current?.scrollTo({ x: tabIndexRef.current * pageWidth, animated: false });
  }, [pageWidth, tabs]);

  const tabLabel = (value: AlbumsTab) =>
    value === 'albums'
      ? I18n.t('albums.title')
      : value === 'groups'
        ? I18n.t('albums.tab_groups')
        : I18n.t('albums.tab_map');

  // + makes what the open tab lists: a group on Groups, an album elsewhere.
  const creatingGroup = tab === 'groups';
  // Three tabs can be wider than the bar in a longer language (Filipino,
  // Turkish): the bar scrolls, and brings the chosen tab fully into view, so
  // Map never sits half under the + while it is the open tab.
  const tabsScrollRef = useRef<ScrollViewInstance | null>(null);
  const tabsViewportRef = useRef({ width: 0, x: 0 });
  const tabLayoutsRef = useRef<Partial<Record<AlbumsTab, { x: number; width: number }>>>({});
  const revealTab = useCallback((value: AlbumsTab) => {
    const layout = tabLayoutsRef.current[value];
    const viewport = tabsViewportRef.current;
    if (!layout || viewport.width <= 0) return;
    const left = layout.x - TAB_BAR_PADDING;
    const right = layout.x + layout.width + TAB_BAR_PADDING;
    let x = viewport.x;
    if (left < x) x = left;
    else if (right > x + viewport.width) x = right - viewport.width;
    if (x !== viewport.x) tabsScrollRef.current?.scrollTo({ x: Math.max(0, x), animated: true });
  }, []);
  useEffect(() => revealTab(tab), [revealTab, tab]);

  const tabsBar = (
    <View className="flex-row items-center justify-between pr-5 pt-2">
      <ScrollView
        ref={tabsScrollRef}
        horizontal
        className="flex-1"
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => {
          tabsViewportRef.current.x = e.nativeEvent.contentOffset.x;
        }}
        onLayout={(e) => {
          tabsViewportRef.current.width = e.nativeEvent.layout.width;
          revealTab(tab);
        }}
        contentContainerStyle={{ gap: 24, paddingHorizontal: TAB_BAR_PADDING, paddingTop: 8 }}
      >
        {tabs.map((value) => {
          const active = tab === value;
          return (
            <Pressable
              key={value}
              testID={`albums-tab-${value}`}
              onLayout={(e) => {
                const { x, width } = e.nativeEvent.layout;
                tabLayoutsRef.current[value] = { x, width };
                if (value === tab) revealTab(value);
              }}
              onPress={() => selectTab(value)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              className="pb-2"
            >
              <Text
                variant={windowWidth < 380 ? 'subheading' : 'headingSm'}
                className={cn(
                  'tracking-tight',
                  active ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {tabLabel(value)}
              </Text>
              <View
                className="h-0.5 mt-1.5 rounded-full"
                style={{ backgroundColor: active ? themeColors.primary : 'transparent' }}
              />
            </Pressable>
          );
        })}
      </ScrollView>
      {creatingGroup && !groupsOffered ? null : (
        <AddIconButton
          onPress={() => {
            if (!checkLimit('albums', current.length)) return;
            if (creatingGroup) onOpenCreateGroup();
            else onOpenCreateAlbum();
          }}
          accessibilityLabel={I18n.t(
            creatingGroup ? 'albums.groups.create_title' : 'albums.create_title',
          )}
        />
      )}
    </View>
  );

  // The album new entries go to, under both lists: a group can be the active one too.
  const activeFooter = (
    <ActiveAlbumFooter
      width={isTwoColumn ? cardWidth : undefined}
      album={activeAlbum}
      onPress={() => setAutoAddOpen(true)}
      onAssistantHold={setAssistantHeld}
    />
  );

  // The Map page has no Auto-add row: the Assistant button floats alone in
  // the same spot.
  const bottomNavInset = useBottomNavContentInset();
  const followNav = useFollowFloatingNavStyle();

  const listPage = (kind: AlbumKind, scrollRef: AnimatedRef<Animated.ScrollView>) => (
    // Clipped, so a tucked Assistant button never shows on the page beside it.
    <View key={kind} style={{ width: pageWidth, height: pageHeight, overflow: 'hidden' }}>
      <AlbumListPage
        kind={kind}
        list={lists[kind]}
        scrollRef={scrollRef}
        headerHeight={headerHeight}
        isTwoColumn={isTwoColumn}
        cardWidth={cardWidth}
        activeAlbumId={activeAlbumId}
        statsVersion={statsVersion}
        onOpenAlbumDetail={onOpenAlbumDetail}
        onReorder={reorderTab}
        footer={activeFooter}
      />
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <TabletContentContainer style={{ flex: 1 }} maxWidth={wideColumns.maxWidth}>
        <View
          className="flex-1"
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            if (width > 0 && width !== pageWidth) setPageWidth(width);
            if (height > 0 && height !== pageHeight) setPageHeight(height);
          }}
        >
          {pageHeight > 0 ? (
            <ScrollView
              ref={pagerRef}
              horizontal
              // Opens on the chosen tab; later moves scroll there themselves.
              contentOffset={pagerStartRef.current ?? undefined}
              pagingEnabled
              // A swipe on the Assistant button tucks it; the pages hold still.
              scrollEnabled={!assistantHeld}
              directionalLockEnabled
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={32}
              onScroll={(e) => {
                // Heading for the map from the page before it: mount it.
                if (e.nativeEvent.contentOffset.x > (mapIndex - 1) * pageWidth + 1) {
                  setMapMounted(true);
                }
              }}
              onScrollBeginDrag={() => {
                // A swipe takes over from a tapped tab's scroll.
                scrollingToRef.current = null;
              }}
              onMomentumScrollEnd={handlePagerMomentumEnd}
            >
              {listPage('albums', albumsScrollRef)}
              {tabs.includes('groups') ? listPage('groups', groupsScrollRef) : null}

              {/* Map page — mounted lazily on first approach (see mapMounted). */}
              <View style={{ width: pageWidth, height: pageHeight, overflow: 'hidden' }}>
                {mapMounted ? (
                  <AlbumMapPanel
                    onOpenAlbumDetail={onOpenAlbumDetail}
                    active={tab === 'map'}
                    headerHeight={headerHeight}
                    statsVersion={statsVersion}
                  />
                ) : null}
                <Animated.View
                  pointerEvents="box-none"
                  style={[
                    {
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: 0,
                      flexDirection: 'row',
                      paddingBottom: bottomNavInset,
                      paddingHorizontal: SCREEN_PADDING,
                    },
                    followNav,
                  ]}
                >
                  {/* In two columns the page's edge is not always the screen's: no tucking. */}
                  <AssistantFab
                    tab="albums"
                    edgeInset={isTwoColumn ? undefined : SCREEN_PADDING}
                    onHoldChange={setAssistantHeld}
                  />
                </Animated.View>
              </View>
            </ScrollView>
          ) : null}
        </View>
      </TabletContentContainer>

      {/* Floating header — solid on the lists, transparent over the map so
          the map reads full-bleed behind the tabs and create button. */}
      <View
        pointerEvents="box-none"
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height;
          if (h > 0 && h !== headerHeight) setHeaderHeight(h);
        }}
        className={cn('absolute left-0 right-0 top-0', tab === 'map' ? '' : 'bg-background')}
        style={{ paddingTop: topInset }}
      >
        <TabletContentContainer maxWidth={wideColumns.maxWidth}>{tabsBar}</TabletContentContainer>
      </View>

      <AutoAddAlbumSheet
        visible={autoAddOpen}
        value={activeAlbum?.id ?? null}
        albums={autoAddAlbums}
        onChange={setActiveAlbum}
        onClose={() => setAutoAddOpen(false)}
      />
    </View>
  );
}

interface AlbumListPageProps {
  kind: AlbumKind;
  list: AlbumList;
  scrollRef: AnimatedRef<Animated.ScrollView>;
  headerHeight: number;
  isTwoColumn: boolean;
  cardWidth: number;
  activeAlbumId: string | null;
  statsVersion: unknown;
  onOpenAlbumDetail: (albumId: string) => void;
  /** The tab's current albums in their new order. */
  onReorder: (ids: string[]) => void;
  footer: ReactNode;
}

/** One tab's albums: the reorderable cards, then its Archived section. */
function AlbumListPage({
  kind,
  list,
  scrollRef,
  headerHeight,
  isTwoColumn,
  cardWidth,
  activeAlbumId,
  statsVersion,
  onOpenAlbumDetail,
  onReorder,
  footer,
}: AlbumListPageProps) {
  const themeColors = useThemeColors();
  const reportBottomNavScroll = useBottomNavScrollReporter();
  const [showArchived, setShowArchived] = useState(false);
  // The Auto-add row floats over the list's end: the list scrolls under it
  // and keeps room to bring its last card above it.
  const [footerHeight, setFooterHeight] = useState(0);
  // It moves down with the tab bar as the bar minimizes on scroll.
  const followNav = useFollowFloatingNavStyle();
  const floatingFooter = (
    <Animated.View
      pointerEvents="box-none"
      style={[{ position: 'absolute', left: 0, right: 0, bottom: 0 }, followNav]}
      onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}
    >
      {footer}
    </Animated.View>
  );
  const { current, archived } = list;
  const empty =
    kind === 'groups' ? (
      <EmptyState
        title={I18n.t('albums.groups.empty_title')}
        message={I18n.t('albums.groups.empty_message')}
        mascotMood="happy"
      />
    ) : (
      <EmptyState
        title={I18n.t('albums.empty_title')}
        message={I18n.t('albums.empty_message')}
        mascotMood="curious"
      />
    );

  if (current.length === 0 && archived.length === 0) {
    return (
      <>
        {/* Kept clear of the floating Auto-add row, which no longer takes room. */}
        <View className="flex-1" style={{ paddingTop: headerHeight, paddingBottom: footerHeight }}>
          {empty}
        </View>
        {floatingFooter}
      </>
    );
  }

  return (
    <>
      <Animated.ScrollView
        ref={scrollRef}
        className="flex-1"
        onScroll={reportBottomNavScroll}
        scrollEventThrottle={32}
        contentContainerStyle={{
          paddingHorizontal: SCREEN_PADDING,
          paddingTop: headerHeight + 6,
          paddingBottom: footerHeight + 16,
        }}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
      >
        {current.length === 0 ? empty : null}
        <Sortable.Flex
          activeItemScale={1.02}
          activeItemShadowOpacity={0.12}
          customHandle
          dragActivationDelay={0}
          flexDirection={isTwoColumn ? 'row' : 'column'}
          flexWrap={isTwoColumn ? 'wrap' : 'nowrap'}
          gap={GRID_GAP}
          inactiveItemOpacity={1}
          onDragEnd={({ fromIndex, order, toIndex }) => {
            if (fromIndex === toIndex) return;
            onReorder(order(current).map((album) => album.id));
          }}
          scrollableRef={scrollRef}
          width="fill"
        >
          {current.map((album) => (
            <AlbumCard
              key={album.id}
              album={album}
              width={cardWidth}
              isActive={album.id === activeAlbumId}
              onPress={onOpenAlbumDetail}
              statsVersion={statsVersion}
            />
          ))}
        </Sortable.Flex>
        {archived.length > 0 ? (
          <View style={{ marginTop: current.length > 0 ? 22 : 0 }}>
            <Pressable
              testID={`${kind}-archived-toggle`}
              onPress={() => {
                void triggerHaptic('selection');
                setShowArchived((open) => !open);
              }}
              accessibilityRole="button"
              accessibilityState={{ expanded: showArchived }}
              className="flex-row items-center gap-2 py-2"
            >
              <Archive size={16} color={themeColors.textMuted} />
              <Text variant="label" tone="muted" className="flex-1">
                {I18n.t('albums.archive.section', { count: archived.length })}
              </Text>
              {showArchived ? (
                <ChevronDown size={18} color={themeColors.textMuted} />
              ) : (
                <ChevronRight size={18} color={themeColors.textMuted} />
              )}
            </Pressable>
            {showArchived ? (
              <View
                className="mt-2"
                style={{
                  flexDirection: isTwoColumn ? 'row' : 'column',
                  flexWrap: isTwoColumn ? 'wrap' : 'nowrap',
                  gap: GRID_GAP,
                }}
              >
                {archived.map((album) => (
                  <AlbumCard
                    key={album.id}
                    album={album}
                    width={cardWidth}
                    isActive={false}
                    onPress={onOpenAlbumDetail}
                    statsVersion={statsVersion}
                    sortable={false}
                  />
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </Animated.ScrollView>
      {floatingFooter}
    </>
  );
}

interface ActiveAlbumFooterProps {
  /** Two columns: as wide as the left column, so the open Duo's fold misses it. */
  width?: number;
  album: Album | null;
  onPress: () => void;
  /** While a finger is on the Assistant button. */
  onAssistantHold?: (held: boolean) => void;
}

/**
 * "Auto-add new transactions", floating over the end of a list, with the
 * Assistant button before it.
 */
function ActiveAlbumFooter({ width, album, onPress, onAssistantHold }: ActiveAlbumFooterProps) {
  const bottomNavInset = useBottomNavContentInset();
  return (
    // Just above the tab bar, on its own clearance, like the floating buttons.
    <View
      pointerEvents="box-none"
      className="pt-2"
      style={{ paddingBottom: bottomNavInset, paddingHorizontal: SCREEN_PADDING }}
    >
      <View
        className="flex-row items-center"
        style={[{ gap: ASSISTANT_FAB_ROW_GAP }, width ? { width } : undefined]}
      >
        {/* In two columns the page's edge is not always the screen's: no tucking. */}
        <AssistantFab
          tab="albums"
          edgeInset={width ? undefined : SCREEN_PADDING}
          onHoldChange={onAssistantHold}
        />
        <View className="min-w-0 flex-1">
          <AutoAddAlbumCard album={album} onPress={onPress} />
        </View>
      </View>
    </View>
  );
}
