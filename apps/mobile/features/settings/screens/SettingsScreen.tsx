import { useIsFocused } from '@react-navigation/native';
import { Image } from 'expo-image';
import {
  CalendarDays,
  Camera,
  ChevronRight,
  Code2,
  Crown,
  Pencil,
  ReceiptText,
  RefreshCcw,
  Search,
  Tag,
  TrendingUp,
} from 'lucide-react-native';
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  Image as NativeImage,
  Keyboard,
  Linking,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { DiscordIcon } from '~/components/icons/SocialIcons';
import { useContentFrame } from '~/components/layout/ContentFrame';
import { useBottomNavScrollReporter } from '~/components/navigation/BottomNavMinimize';
import { MonthControlsHeader } from '~/components/navigation/MonthControlsHeader';
import { TabActiveContext } from '~/components/navigation/TabActiveContext';
import {
  HeaderIconButton,
  SETTINGS_FORM_BOTTOM_PADDING,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsGrid,
  SettingsGridTile,
  SettingsPageLayout,
  SettingsSection,
  SettingsStatTile,
  Text,
  ThemeModal,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { ClayIcon, type ClayIconName } from '~/components/ui/ClayIcon';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { DISCORD_URL } from '~/constants/community';
import { FLAT_CLAIM_BACK, FLAT_WEB_DASHBOARD } from '~/constants/flatIcons';
import { useApp, useTransactions } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';
import { useIsFlatIcons } from '~/context/ThemeContext';
import { useAlbumLists } from '~/features/albums/hooks/useAlbumLists';
import { useCloudSyncEnabled, useCloudSyncProTag } from '~/features/cloudSync/CloudSyncContext';
import { CloudSyncProfilePill } from '~/features/cloudSync/components/CloudSyncProfilePill';
import { useCloudSyncState } from '~/features/cloudSync/components/CloudSyncStateIcon';
import { CloudSyncTileBadge } from '~/features/cloudSync/components/CloudSyncTileBadge';
import { ProfileAccountRow } from '~/features/cloudSync/components/ProfileAccountRow';
import { listAlbumShares } from '~/features/cloudSync/services/sharedLedgerStore';
import { LedgerSwitcherSheet } from '~/features/ledgers/components/LedgerSwitcherSheet';
import { LedgerSwitcherTitle } from '~/features/ledgers/components/LedgerSwitcherTitle';
import { MoneyCard } from '~/features/money/components/MoneyCard';
import { MONEY_PAGE_META, type MoneyPage, parseMoneyPages } from '~/features/money/lib/moneyPages';
import { riceCalAnnouncement } from '~/features/news/announcements/017_ricecal';
import { FeatureAnnouncementModal } from '~/features/news/components/FeatureAnnouncementModal';
import { ReimbursementTileBadge } from '~/features/reimbursements/components/ReimbursementTileBadge';
import {
  SettingsSearchField,
  SettingsSearchResults,
} from '~/features/settings/components/SettingsSearch';
import { useLifetimeSale } from '~/features/settings/hooks/useLifetimeSale';
import {
  LIFETIME_SALE_SETTINGS_SOURCE,
  lifetimeSaleLastDay,
} from '~/features/settings/lib/lifetimeSale';
import { profileTransactions } from '~/features/settings/lib/profileTransactions';
import {
  MONEY_SEARCH_LABEL_KEYS,
  searchSettings,
  type SettingsPageId,
  settingsSearchEntries,
  type SettingsSearchEntry,
} from '~/features/settings/lib/settingsSearch';
import { useSharedLedgers } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import { DisplayModeToggle } from '~/features/transactions/components';
import { SettleUpTileBadge } from '~/features/transactions/components/SettleUpTileBadge';
import { WrappedBanner } from '~/features/wrapped/components/WrappedBanner';
import { useAppVersionLabel } from '~/hooks/useAppVersionLabel';
import { useThemeColors } from '~/hooks/useThemeColors';
import { useTotalsCurrency } from '~/hooks/useTotalsCurrency';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { resetCloudBackupPromptState } from '~/services/cloudBackupPrompt';
import { triggerHaptic } from '~/services/haptics';
import { pickLibraryImage } from '~/services/libraryImagePicker';
import { isLiveActivityAvailable } from '~/services/liveActivity';
import { useOtaStatus } from '~/services/otaStatus';
import { requestOpenLifetimeSale } from '~/services/paywallNavigation';
import { openStoreReviewManually } from '~/services/reviewPrompt';
import type { OpenableSettingsScreen } from '~/services/settingsNavigation';
import { setSettingToShow } from '~/services/settingToShow';
import { isSpeechRecognitionAvailable } from '~/services/speechRecognition';
import { deleteProfileAvatar, getProfileAvatarUri, saveProfileAvatar } from '~/services/userAssets';
import { cn } from '~/utils';
import { isEverydayAccount } from '~/utils/accountBalances';
import { enabledEntryCurrencies } from '~/utils/currency';
import { monthCycleOf } from '~/utils/financialMonth';
import { FONT } from '~/utils/fonts';
import { formatMonthDayLong } from '~/utils/formatters';

const DISCORD_BRAND_COLOR = '#5865F2';

interface SettingsTile extends Pick<
  React.ComponentProps<typeof SettingsGridTile>,
  'label' | 'onPress' | 'badge' | 'pro'
> {
  id: SettingsPageId;
  icon: ClayIconName;
  flat?: React.ComponentProps<typeof ClayIcon>['flat'];
}

interface SettingsScreenProps {
  scrollToTopToken?: number;
  /** Opens the screen of one setting, for the search. */
  onOpenScreen: (screen: OpenableSettingsScreen) => void;
  onOpenDisplay: () => void;
  onOpenHourlyValue: () => void;
  onOpenMoneyPage: (page: MoneyPage) => void;
  onOpenMoneySettings: () => void;
  onOpenAlbums: () => void;
  onOpenGroups: () => void;
  onOpenSpendingMap: () => void;
  onOpenExchangeRates: () => void;
  onOpenCategories: () => void;
  onOpenTags: () => void;
  onOpenVersion: () => void;
  onOpenNotifications: () => void;
  onOpenDataManagement: () => void;
  onOpenMcp: () => void;
  onOpenWebDashboard: () => void;
  onOpenCloudSync: () => void;
  onOpenAccount: () => void;
  onOpenNews: () => void;
  onOpenTutorials: () => void;
  onOpenStatementImport: () => void;
  onOpenQuickEntry: () => void;
  onOpenAutoLog: () => void;
  onOpenAppLock: () => void;
  onOpenReceipts: () => void;
  /** `source` names the entry point, for the paywall funnel's attribution. */
  onOpenProPaywall: (source: string) => void;
  onOpenProManagement: () => void;
  onOpenShareAndEarn: () => void;
  onOpenSettleUp: () => void;
  onOpenReimbursements: () => void;
  onOpenWidgets: () => void;
  onOpenWidgetPreviews?: () => void;
  onCreateLedger: () => void;
  onManageLedgers: () => void;
}

/** The two lines of a small promo card. */
function PromoText({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View className="min-w-0 flex-1">
      <Text variant="bodyStrong" numberOfLines={1} className="text-[13px] leading-[17px]">
        {title}
      </Text>
      <Text variant="caption" tone="muted" numberOfLines={1} className="text-[11px] leading-[15px]">
        {subtitle}
      </Text>
    </View>
  );
}

export function SettingsScreen({
  scrollToTopToken = 0,
  onOpenScreen,
  onOpenDisplay,
  onOpenHourlyValue,
  onOpenMoneyPage,
  onOpenMoneySettings,
  onOpenAlbums,
  onOpenGroups,
  onOpenSpendingMap,
  onOpenExchangeRates,
  onOpenCategories,
  onOpenTags,
  onOpenVersion,
  onOpenNotifications,
  onOpenDataManagement,
  onOpenMcp,
  onOpenWebDashboard,
  onOpenCloudSync,
  onOpenAccount,
  onOpenNews,
  onOpenTutorials,
  onOpenStatementImport,
  onOpenQuickEntry,
  onOpenAutoLog,
  onOpenAppLock,
  onOpenReceipts,
  onOpenProPaywall,
  onOpenProManagement,
  onOpenShareAndEarn,
  onOpenSettleUp,
  onOpenReimbursements,
  onOpenWidgets,
  onOpenWidgetPreviews,
  onCreateLedger,
  onManageLedgers,
}: SettingsScreenProps) {
  const { settings, updateSettings, getLedgerEntryCounts, accounts, fxCurrencies } = useApp();
  const appVersion = useAppVersionLabel();
  const updateReady = useOtaStatus().phase === 'ready';

  const monthCycle = monthCycleOf(settings);
  const { transactions } = useTransactions();
  const { isPro, setDevProOverride } = usePro();
  const { active: lifetimeSaleActive } = useLifetimeSale();
  const [ledgerSheetVisible, setLedgerSheetVisible] = useState(false);
  // Read when the switcher opens, not on every render, and kept while it
  // fades out so its rows do not flash to zero.
  const [ledgerEntryCounts, setLedgerEntryCounts] = useState<Record<string, number>>({});
  const cloudSyncEnabled = useCloudSyncEnabled();
  const cloudSyncProTag = useCloudSyncProTag();
  const cloudSyncOnCard = useCloudSyncState() !== null;
  const { groupsShown } = useAlbumLists();
  const themeColors = useThemeColors();
  const isFlatIcons = useIsFlatIcons();
  const bottomNavInset = useSettingsBottomNavInset();
  const reportBottomNavScroll = useBottomNavScrollReporter();
  const scrollViewRef = useRef<ScrollViewInstance | null>(null);
  // iPad: the profile column beside the tile sections. On the open Duo the
  // two columns are equal, so they meet on the fold.
  const wideColumns = useWideTabColumns();
  const isWide = wideColumns.columns > 1;
  const { onFold = false } = useContentFrame();

  const profileStats = useMemo(() => {
    // Anchor "days tracking" on the earliest transaction, falling back to the
    // account creation date when nothing has been logged yet.
    const { earliestMs: firstEntry, thisMonthCount } = profileTransactions(
      transactions,
      monthCycle,
      new Date(),
    );
    const earliestMs = Number.isFinite(firstEntry) ? firstEntry : Date.parse(settings.createdAt);

    const hasAnchor = Number.isFinite(earliestMs);
    const anchor = hasAnchor ? new Date(earliestMs) : null;
    const daysTracking = anchor
      ? Math.max(1, Math.floor((Date.now() - earliestMs) / 86_400_000) + 1)
      : 1;
    const memberSince = anchor
      ? anchor.toLocaleDateString(settings.locale, { month: 'short', year: 'numeric' })
      : null;

    return {
      daysTracking,
      memberSince,
      totalCount: transactions.length,
      thisMonthCount,
    };
  }, [settings.createdAt, settings.locale, monthCycle, transactions]);

  const resolvedAvatarUri = useMemo(
    () => getProfileAvatarUri(settings.profileAvatarUri),
    [settings.profileAvatarUri],
  );
  // Skip a uri that failed to load natively; see CategoryEmoji for why.
  const [brokenAvatarUri, setBrokenAvatarUri] = useState<string | null>(null);
  const avatarUri = resolvedAvatarUri !== brokenAvatarUri ? resolvedAvatarUri : null;
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [contactVisible, setContactVisible] = useState(false);
  const [riceCalVisible, setRiceCalVisible] = useState(false);
  // Kept while a result is open, so coming back returns to the results.
  const [searching, setSearching] = useState(false);
  const [search, setSearch] = useState('');
  const { options: currencyOptions } = useTotalsCurrency();
  const hasSharedLedger = useSharedLedgers().length > 0;
  const entryCurrencyCount = useMemo(
    () =>
      enabledEntryCurrencies(
        settings.currencyCode,
        fxCurrencies,
        accounts.filter(isEverydayAccount),
      ).length,
    [accounts, fxCurrencies, settings.currencyCode],
  );
  const [voiceSupported, setVoiceSupported] = useState(false);
  useEffect(() => {
    if (searching) void isSpeechRecognitionAvailable().then(setVoiceSupported);
  }, [searching]);
  const showsResults = searching && search.trim().length > 0;
  const closeSearch = useCallback(() => {
    setSearching(false);
    setSearch('');
  }, []);
  // Android's back leaves the search before it leaves the page.
  // A hidden tab stays mounted and focused, so it must not take it then.
  const isFocused = useIsFocused();
  const isTabActive = useContext(TabActiveContext);
  useEffect(() => {
    if (!searching || !isFocused || !isTabActive) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeSearch();
      return true;
    });
    return () => subscription.remove();
  }, [closeSearch, isFocused, isTabActive, searching]);

  const handleJoinDiscord = useCallback(() => {
    void triggerHaptic('selection');
    void Linking.openURL(DISCORD_URL).catch(() => undefined);
    setContactVisible(false);
  }, []);

  const handleEditName = useCallback(() => {
    void triggerHaptic('selection');
    setNameDraft(settings.profileName ?? '');
    setEditingName(true);
  }, [settings.profileName]);

  const handleCommitName = useCallback(() => {
    const trimmed = nameDraft.trim();
    updateSettings({ profileName: trimmed.length > 0 ? trimmed : null });
    setEditingName(false);
  }, [nameDraft, updateSettings]);

  const handlePickAvatar = useCallback(async () => {
    void triggerHaptic('selection');
    await pickLibraryImage(
      (uri) => {
        const previous = settings.profileAvatarUri;
        const relativePath = saveProfileAvatar(uri);
        updateSettings({ profileAvatarUri: relativePath });
        if (previous) deleteProfileAvatar(previous);
      },
      { aspect: [1, 1], kind: 'avatar' },
    );
  }, [settings.profileAvatarUri, updateSettings]);

  useEffect(() => {
    if (scrollToTopToken <= 0) return;
    const frame = requestAnimationFrame(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    });
    return () => cancelAnimationFrame(frame);
  }, [scrollToTopToken]);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      reportBottomNavScroll(event);
    },
    [reportBottomNavScroll],
  );

  const openLedgers = () => {
    setLedgerEntryCounts(getLedgerEntryCounts());
    setLedgerSheetVisible(true);
  };
  const tile = (
    id: SettingsPageId,
    icon: ClayIconName,
    label: string,
    onPress: () => void,
    more?: Pick<SettingsTile, 'flat' | 'badge' | 'pro'>,
  ): SettingsTile => ({ id, icon, label: String(I18n.t(label)), onPress, ...more });
  const moneyPages = parseMoneyPages(settings.moneyPagesJson);
  const moneyTitle = String(I18n.t('settings.section_money'));
  // The grid below and the search are both drawn from this.
  const sections: { title: string; tiles: SettingsTile[] }[] = [
    {
      title: String(I18n.t('settings.display_section_transactions')),
      tiles: [
        tile('categories', 'settings/categories', 'settings.categories', onOpenCategories),
        tile('tags', 'settings/tags', 'transactions.tags.title', onOpenTags),
        tile('receipts', 'settings/receipts', 'receipts.title', onOpenReceipts),
        tile('quickEntry', 'settings/quick-entry', 'settings.quick_entry.title', onOpenQuickEntry),
        // iOS: the Shortcuts actions and Back Tap. Android: sharing a
        // screenshot to the app from the system share sheet.
        tile('automation', 'settings/auto-log', 'settings.auto_log.title', onOpenAutoLog),
        tile(
          'exchangeRates',
          'settings/exchange-rates',
          'exchange_rates.title',
          onOpenExchangeRates,
        ),
      ],
    },
    {
      title: String(I18n.t('settings.section_trips')),
      tiles: [
        tile('albums', 'settings/albums', 'albums.title', onOpenAlbums),
        // Beside Albums wherever the Albums page has its Groups tab.
        ...(groupsShown
          ? [tile('groups', 'settings/groups', 'albums.tab_groups', onOpenGroups)]
          : []),
        tile('map', 'ui/map', 'locations.map_title', onOpenSpendingMap),
        tile('settleUp', 'settings/settle-up', 'transactions.settleUp.title', onOpenSettleUp, {
          badge: <SettleUpTileBadge />,
        }),
        tile(
          'reimbursements',
          'money-time/wallet-in',
          'reimbursements.tile_label',
          onOpenReimbursements,
          { flat: FLAT_CLAIM_BACK, badge: <ReimbursementTileBadge /> },
        ),
      ],
    },
    {
      title: String(I18n.t('settings.section_personal')),
      tiles: [
        tile('display', 'settings/display', 'settings.display', onOpenDisplay),
        tile('hourlyValue', 'settings/hourly-value', 'settings.hourly_value', onOpenHourlyValue),
        tile(
          'notifications',
          'settings/notifications',
          'settings.notifications',
          onOpenNotifications,
        ),
        tile(
          'appLock',
          'settings/app-lock',
          'settings.app_lock.title',
          isPro ? onOpenAppLock : () => onOpenProPaywall('app_lock'),
          { pro: !isPro },
        ),
        // The hub holds nothing but the Live Activity today, so on Android it
        // would open an empty page.
        ...(isLiveActivityAvailable
          ? [tile('widgets', 'nav/grid', 'widgets.settings_title', onOpenWidgets)]
          : []),
      ],
    },
    {
      title: String(I18n.t('settings.section_data')),
      tiles: [
        // On the user card once its state is known.
        ...(cloudSyncEnabled && !cloudSyncOnCard
          ? [
              tile('cloudSync', 'settings/cloud-sync', 'cloud_sync.tile_label', onOpenCloudSync, {
                pro: cloudSyncProTag,
                badge: <CloudSyncTileBadge />,
              }),
            ]
          : []),
        tile(
          'statementImport',
          'settings/statement-import',
          'settings.statement_import',
          onOpenStatementImport,
        ),
        tile(
          'dataManagement',
          'settings/data-management',
          'settings.data_management',
          onOpenDataManagement,
        ),
        tile(
          'webDashboard',
          'insights/growth-analysis',
          'settings.web_dashboard',
          onOpenWebDashboard,
          { flat: FLAT_WEB_DASHBOARD },
        ),
        ...(cloudSyncEnabled
          ? [
              {
                id: 'mcp' as const,
                icon: 'settings/mcp' as const,
                label: 'MCP',
                onPress: onOpenMcp,
                pro: cloudSyncProTag,
              },
            ]
          : []),
      ],
    },
    {
      title: String(I18n.t('settings.section_support')),
      tiles: [
        tile('tutorials', 'ui/checklist', 'tutorials.title', onOpenTutorials),
        tile('contact', 'settings/contact', 'settings.contact.tile', () => setContactVisible(true)),
        tile(
          'pro',
          'settings/pro',
          'pro.manage_subscription',
          isPro ? onOpenProManagement : () => onOpenProPaywall('settings_subscription'),
        ),
        tile('news', 'settings/news', 'settings.news', onOpenNews),
        tile('replay', 'settings/replay', 'settings.replay_onboarding', () => {
          Alert.alert(I18n.t('settings.replay_title'), I18n.t('settings.replay_message'), [
            { text: I18n.t('common.cancel'), style: 'cancel' },
            {
              text: I18n.t('settings.replay_action'),
              onPress: () => updateSettings({ onboardingCompleted: false }),
            },
          ]);
        }),
        tile('rate', 'settings/rate', 'settings.rate_app', () => void openStoreReviewManually()),
      ],
    },
  ];

  // On the Money card, not tiles; the search calls each what the page does.
  const money: SettingsTile[] = [
    ...moneyPages.map((page) =>
      tile(page, MONEY_PAGE_META[page].icon, MONEY_SEARCH_LABEL_KEYS[page], () =>
        onOpenMoneyPage(page),
      ),
    ),
    tile('money', 'settings/accounts', 'settings.section_money', onOpenMoneySettings),
  ];
  // What the search opens besides the tiles.
  const settingsTitle = String(I18n.t('settings.title'));
  const others: SettingsTile[] = [
    tile('ledger', 'nav/home', 'ledgers.label', openLedgers),
    ...(cloudSyncEnabled
      ? [tile('account', 'settings/profile', 'settings.account_title', onOpenAccount)]
      : []),
    ...(cloudSyncEnabled && cloudSyncOnCard
      ? [
          tile('cloudSync', 'settings/cloud-sync', 'cloud_sync.tile_label', onOpenCloudSync, {
            pro: cloudSyncProTag,
          }),
        ]
      : []),
    tile('profile', 'settings/profile', 'settings.profile_edit_name', () => {
      closeSearch();
      handleEditName();
    }),
    tile('photo', 'settings/profile', 'settings.profile_edit_photo', () => void handlePickAvatar()),
    tile('shareEarn', 'settings/share-earn', 'shareEarn.row_label', onOpenShareAndEarn),
    tile('version', 'settings/news', 'settings.version_page.title', onOpenVersion),
  ];
  const tilesById = new Map(
    [...money, ...sections.flatMap(({ tiles }) => tiles), ...others].map((item) => [item.id, item]),
  );
  const results = search
    ? searchSettings(
        settingsSearchEntries(
          [
            { title: moneyTitle, tiles: money },
            ...sections,
            { title: settingsTitle, tiles: others },
          ].flatMap(({ title, tiles }) =>
            tiles.map(({ id, label }) => ({ id, label, section: title })),
          ),
          {
            ios: Platform.OS === 'ios',
            currencies: currencyOptions.length > 1,
            entryCurrencies: entryCurrencyCount > 1,
            people: hasSharedLedger,
            groups: listAlbumShares().length > 0,
            voice: voiceSupported,
          },
          (key) => String(I18n.t(key)),
          settings.locale,
        ),
        search,
      )
    : [];
  const openResult = ({ id, page, label, screen }: SettingsSearchEntry) => {
    Keyboard.dismiss();
    if (id !== page) setSettingToShow(label);
    if (screen) onOpenScreen(screen);
    else tilesById.get(page)?.onPress();
  };

  return (
    <SettingsPageLayout contentMaxWidth={wideColumns.maxWidth}>
      <MonthControlsHeader
        monthLabel=""
        onPrevMonth={() => {}}
        onNextMonth={() => {}}
        hideNavigation
        showAccent={false}
        titleNode={
          searching ? (
            <SettingsSearchField
              value={search}
              onChangeText={(text) => {
                setSearch(text);
                // The best match is at the top, wherever the page was.
                scrollViewRef.current?.scrollTo({ y: 0, animated: false });
              }}
              onCancel={closeSearch}
            />
          ) : (
            <LedgerSwitcherTitle onPress={openLedgers} />
          )
        }
        actions={
          searching ? undefined : (
            <>
              <HeaderIconButton
                onPress={() => setSearching(true)}
                icon={<Search size={18} color={themeColors.textSoft} />}
                label={String(I18n.t('settings.search_placeholder'))}
              />
              <DisplayModeToggle />
            </>
          )
        }
        contentMaxWidth={wideColumns.maxWidth}
      />

      <ScrollView
        ref={scrollViewRef}
        className="flex-1"
        contentContainerStyle={[styles.scrollContent, bottomNavInset]}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {showsResults ? (
          <View className="pt-2" style={styles.contentBody}>
            <SettingsSearchResults
              results={results}
              query={search}
              iconOf={({ page }) => {
                const found = tilesById.get(page);
                return found ? (
                  <ClayIcon name={found.icon} size={28} flatSize={20} flat={found.flat} />
                ) : null;
              }}
              isPro={({ page }) => tilesById.get(page)?.pro === true}
              onOpen={openResult}
            />
          </View>
        ) : null}
        <View
          style={[styles.contentBody, isWide && styles.wideBody, showsResults && styles.hidden]}
        >
          {/* Two columns (iPad, the open Duo): the profile and its cards in a
              column of their own, the tile sections beside it. Stacked
              everywhere else. */}
          <View style={isWide ? (onFold ? styles.foldAside : styles.wideAside) : undefined}>
            <View className="mt-3 rounded-[28px] border border-border/40 bg-card p-5 shadow-soft">
              <View className="flex-row items-center gap-4">
                <Pressable
                  onPress={() => void handlePickAvatar()}
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('settings.profile_edit_photo')}
                  className={cn(
                    'h-16 w-16 items-center justify-center rounded-full active:opacity-80',
                    // The clay bust is the visual on its own; a tinted disc behind
                    // it would read as a second container. Only the uploaded photo
                    // needs the plate to clip against, and the flat bust needs it
                    // as its own container.
                    avatarUri || isFlatIcons ? 'border border-primary/15 bg-primary/10' : null,
                  )}
                  style={avatarUri || isFlatIcons ? styles.ctaShadow : undefined}
                >
                  {avatarUri ? (
                    <Image
                      {...REPLAY_PRIVATE}
                      source={{ uri: avatarUri }}
                      style={{ height: 64, width: 64, borderRadius: 32 }}
                      contentFit="cover"
                      onError={() => setBrokenAvatarUri(avatarUri)}
                    />
                  ) : (
                    <ClayIcon name="settings/profile" size={64} flatSize={30} />
                  )}
                  <View
                    className="absolute -bottom-0.5 -right-0.5 h-6 w-6 items-center justify-center rounded-full border-2 border-card"
                    style={{ backgroundColor: themeColors.primary }}
                  >
                    <Camera size={12} color="#fff" />
                  </View>
                </Pressable>
                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    {editingName ? (
                      <TextInput
                        autoFocus
                        value={nameDraft}
                        onChangeText={setNameDraft}
                        onBlur={handleCommitName}
                        onSubmitEditing={handleCommitName}
                        returnKeyType="done"
                        maxLength={40}
                        placeholder={I18n.t('settings.profile_name_add')}
                        placeholderTextColor={themeColors.textMuted}
                        selectionColor={themeColors.primary}
                        style={{
                          flex: 1,
                          paddingVertical: 0,
                          color: themeColors.text,
                          fontFamily: FONT.bold,
                          fontSize: 19,
                        }}
                      />
                    ) : (
                      <Pressable
                        onPress={handleEditName}
                        accessibilityRole="button"
                        accessibilityLabel={I18n.t('settings.profile_edit_name')}
                        className="min-w-0 flex-1 flex-row items-center gap-1.5 active:opacity-70"
                      >
                        {settings.profileName ? (
                          <Text
                            variant="heading"
                            numberOfLines={1}
                            className="shrink text-[19px] tracking-tight"
                          >
                            {settings.profileName}
                          </Text>
                        ) : (
                          <>
                            <Text
                              variant="heading"
                              tone="muted"
                              numberOfLines={1}
                              className="shrink text-[19px] tracking-tight"
                            >
                              {I18n.t('settings.profile_name_add')}
                            </Text>
                            <Pencil size={14} color={themeColors.textMuted} />
                          </>
                        )}
                      </Pressable>
                    )}
                    {!editingName ? (
                      isPro ? (
                        <View
                          className="rounded-full px-2 py-[3px]"
                          style={{ backgroundColor: themeColors.primary }}
                        >
                          <Text
                            className="text-[10px] tracking-[1.5px]"
                            style={{ color: '#fff', fontFamily: FONT.extrabold, fontWeight: '800' }}
                          >
                            PRO
                          </Text>
                        </View>
                      ) : (
                        <View
                          className="rounded-full border px-2 py-[3px]"
                          style={{
                            borderColor: themeColors.border,
                            backgroundColor: 'transparent',
                          }}
                        >
                          <Text
                            className="text-[10px] tracking-[1.5px]"
                            style={{
                              color: themeColors.textMuted,
                              fontFamily: FONT.semibold,
                              fontWeight: '600',
                            }}
                          >
                            FREE
                          </Text>
                        </View>
                      )
                    ) : null}
                  </View>
                  <Text variant="friendly" tone="muted" className="mt-0.5 text-xs">
                    {profileStats.memberSince
                      ? I18n.t('settings.profile_member_since', { date: profileStats.memberSince })
                      : I18n.t('settings.profile_member_new')}
                  </Text>
                  <CloudSyncProfilePill onPress={onOpenCloudSync} />
                </View>
              </View>

              <View className="my-4 h-px bg-border/40" />

              <View className="flex-row items-center">
                <SettingsStatTile
                  icon={<CalendarDays size={16} color={themeColors.textMuted} />}
                  value={String(profileStats.daysTracking)}
                  label={I18n.t('settings.stat_days')}
                />
                <View className="h-9 w-px bg-border/40" />
                <SettingsStatTile
                  icon={<ReceiptText size={16} color={themeColors.textMuted} />}
                  value={String(profileStats.totalCount)}
                  label={I18n.t('settings.stat_transactions')}
                />
                <View className="h-9 w-px bg-border/40" />
                <SettingsStatTile
                  icon={<TrendingUp size={16} color={themeColors.textMuted} />}
                  value={String(profileStats.thisMonthCount)}
                  label={I18n.t('settings.stat_this_month')}
                />
              </View>

              <ProfileAccountRow onOpenAccount={onOpenAccount} />
            </View>

            <WrappedBanner className="mt-2" />

            {!isPro ? (
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  if (lifetimeSaleActive) requestOpenLifetimeSale(LIFETIME_SALE_SETTINGS_SOURCE);
                  else onOpenProPaywall('settings_banner');
                }}
                className="mt-2 min-h-[48px] flex-row items-center gap-2.5 rounded-2xl px-3.5 active:scale-[0.98] active:opacity-95"
                style={[
                  { backgroundColor: themeColors.primary },
                  coloredCtaShadow(themeColors.primary),
                ]}
              >
                {isFlatIcons ? (
                  <Crown size={20} color="#fff" fill="#fff" />
                ) : (
                  <ClayIcon name="settings/pro" size={30} />
                )}
                <Text
                  numberOfLines={1}
                  className="max-w-[60%] shrink-0 text-[15px]"
                  style={{ color: '#fff', fontFamily: FONT.extrabold, fontWeight: '800' }}
                >
                  {I18n.t(lifetimeSaleActive ? 'pro.lifetime_sale_title' : 'pro.upgrade')}
                </Text>
                <Text
                  numberOfLines={1}
                  className="min-w-0 flex-1 text-right text-xs"
                  style={{ color: 'rgba(255,255,255,0.85)' }}
                >
                  {lifetimeSaleActive
                    ? I18n.t('pro.lifetime_sale_ends', {
                        date: formatMonthDayLong(lifetimeSaleLastDay()),
                      })
                    : I18n.t('pro.upgrade_subtitle')}
                </Text>
                <ChevronRight size={16} color="#fff" />
              </Pressable>
            ) : null}

            {!isPro ? (
              <View className="mt-2 flex-row gap-2">
                <Pressable
                  accessibilityRole="button"
                  testID="settings-share-earn-card"
                  onPress={() => {
                    void triggerHaptic('selection');
                    onOpenShareAndEarn();
                  }}
                  className="min-h-[52px] min-w-0 flex-1 flex-row items-center gap-2.5 rounded-2xl border border-accent/25 bg-accent/15 px-3 py-1.5 active:scale-[0.98] active:opacity-90"
                >
                  <ClayIcon name="settings/share-earn" size={30} flatSize={20} />
                  <PromoText
                    title={I18n.t('shareEarn.row_label')}
                    subtitle={I18n.t('shareEarn.row_subtitle')}
                  />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  testID="settings-ricecal-card"
                  onPress={() => {
                    void triggerHaptic('selection');
                    void trackEvent(AnalyticsEvents.RICECAL_AD_CLICKED, { source: 'settings' });
                    setRiceCalVisible(true);
                  }}
                  className="min-h-[52px] min-w-0 flex-1 flex-row items-center gap-2.5 rounded-2xl border border-success/20 bg-success/10 px-3 py-1.5 active:scale-[0.98] active:opacity-90"
                >
                  <NativeImage
                    accessible={false}
                    source={require('~/assets/brands/ricecal-app-icon.png')}
                    className="h-[30px] w-[30px] rounded-lg"
                    resizeMode="cover"
                  />
                  <PromoText
                    title={I18n.t('news.ricecal.title')}
                    subtitle={I18n.t('news.ricecal.card_subtitle')}
                  />
                </Pressable>
              </View>
            ) : null}
          </View>

          <View style={isWide ? styles.wideMain : undefined}>
            <MoneyCard
              pages={moneyPages}
              onOpenPage={onOpenMoneyPage}
              onOpenSettings={onOpenMoneySettings}
            />
            {sections.map(({ title, tiles }) => (
              <SettingsSection key={title} className="mt-6 gap-2" title={title} showAccent={false}>
                <SettingsGrid>
                  {tiles.map(({ id, icon, flat, ...rest }) => (
                    <SettingsGridTile
                      key={id}
                      icon={<ClayIcon name={icon} size={34} flatSize={20} flat={flat} />}
                      {...rest}
                    />
                  ))}
                </SettingsGrid>
              </SettingsSection>
            ))}

            {__DEV__ ? (
              <SettingsSection className="mt-6 gap-2" title="Developer" showAccent={false}>
                <SettingsGrid>
                  <SettingsGridTile
                    icon={
                      <Crown
                        size={20}
                        color={isPro ? themeColors.primary : themeColors.textMuted}
                      />
                    }
                    label={isPro ? 'Pro: ON' : 'Pro: OFF'}
                    onPress={() => setDevProOverride(!isPro)}
                  />
                  {onOpenWidgetPreviews ? (
                    <SettingsGridTile
                      icon={<Code2 size={20} color={themeColors.primary} />}
                      label="Widget previews"
                      onPress={onOpenWidgetPreviews}
                    />
                  ) : null}
                  <SettingsGridTile
                    icon={<RefreshCcw size={20} color={themeColors.primary} />}
                    label="Reset cloud prompt"
                    onPress={() => {
                      void triggerHaptic('success');
                      void resetCloudBackupPromptState();
                    }}
                  />
                </SettingsGrid>
              </SettingsSection>
            ) : null}
          </View>
        </View>
        {appVersion && !showsResults ? (
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              onOpenVersion();
            }}
            accessibilityRole="button"
            accessibilityHint={I18n.t('settings.version_page.open_hint')}
            className="mx-5 mt-6 flex-row items-center self-center gap-2 rounded-full border border-border bg-card px-4 py-2 active:opacity-70"
          >
            <Tag size={15} color={themeColors.primary} />
            <Text variant="caption" tone="muted" className="shrink text-center">
              {I18n.t('settings.app_version', { version: appVersion })}
            </Text>
            {/* A staged update waits for a restart: the dot says there is
                something on the Version page. */}
            {updateReady ? (
              <View
                className="h-2 w-2 rounded-full bg-primary"
                accessibilityLabel={I18n.t('settings.version_page.status_ready')}
              />
            ) : null}
            <ChevronRight size={14} color={themeColors.textMuted} />
          </Pressable>
        ) : null}
      </ScrollView>

      <FeatureAnnouncementModal
        announcement={riceCalVisible ? riceCalAnnouncement : null}
        visible={!isPro && riceCalVisible}
        onDismiss={() => setRiceCalVisible(false)}
      />

      <ThemeModal
        visible={contactVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setContactVisible(false)}
      >
        <Pressable
          onPress={() => setContactVisible(false)}
          className="flex-1 items-center justify-center px-6"
          style={styles.modalBackdrop}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] items-center rounded-[28px] border border-border/40 bg-card px-6 pb-6 pt-7"
          >
            <View
              className="h-16 w-16 items-center justify-center rounded-3xl"
              style={{ backgroundColor: DISCORD_BRAND_COLOR }}
            >
              <DiscordIcon size={34} color="#fff" />
            </View>
            <Text
              variant="subheading"
              className="mt-4 text-center text-lg"
              style={{ fontFamily: FONT.extrabold, fontWeight: '800' }}
            >
              {I18n.t('settings.contact.title')}
            </Text>
            <Text variant="friendly" tone="muted" className="mt-2 text-center text-sm leading-5">
              {I18n.t('settings.contact.body')}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={handleJoinDiscord}
              className="mt-5 w-full flex-row items-center justify-center gap-2 rounded-2xl px-5 py-3.5 active:scale-[0.98] active:opacity-90"
              style={{ backgroundColor: DISCORD_BRAND_COLOR }}
            >
              <DiscordIcon size={18} color="#fff" />
              <Text
                className="text-sm"
                style={{ color: '#fff', fontFamily: FONT.extrabold, fontWeight: '800' }}
              >
                {I18n.t('settings.contact.button')}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setContactVisible(false)}
              className="mt-2 w-full items-center justify-center rounded-2xl px-5 py-3 active:opacity-70"
            >
              <Text variant="friendly" tone="muted" className="text-sm">
                {I18n.t('settings.contact.close')}
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </ThemeModal>
      <LedgerSwitcherSheet
        visible={ledgerSheetVisible}
        entryCounts={ledgerEntryCounts}
        onClose={() => setLedgerSheetVisible(false)}
        onOpenProPaywall={onOpenProPaywall}
        onCreateLedger={onCreateLedger}
        onManageLedgers={onManageLedgers}
      />
    </SettingsPageLayout>
  );
}

/** Soft shadow tinted to a CTA's own color — reads far nicer on the warm UI
 *  than a generic dark drop shadow. */
function coloredCtaShadow(color: string) {
  return Platform.OS === 'ios'
    ? {
        shadowColor: color,
        shadowOpacity: 0.35,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
      }
    : { elevation: 5 };
}

/** Width of the profile column beside the tile sections on iPad. */
const WIDE_ASIDE_WIDTH = 380;
const WIDE_COLUMN_GAP = 24;

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  scrollContent: {
    paddingBottom: SETTINGS_FORM_BOTTOM_PADDING,
  },
  contentBody: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
  },
  wideBody: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: WIDE_COLUMN_GAP,
  },
  wideAside: {
    width: WIDE_ASIDE_WIDTH,
  },
  foldAside: {
    flex: 1,
  },
  wideMain: {
    flex: 1,
    // The first section's mt-6 less the profile card's mt-3, so the section
    // title lines up with the top of the card beside it.
    marginTop: -12,
  },
  modalBackdrop: {
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
  },
  ctaShadow: {
    ...(Platform.OS === 'ios'
      ? {
          shadowColor: '#0F172A',
          shadowOpacity: 0.12,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
        }
      : { elevation: 2 }),
  },
});
