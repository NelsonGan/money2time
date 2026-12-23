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
  Tag,
  TrendingUp,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image as NativeImage,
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
import {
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
import { ClayIcon } from '~/components/ui/ClayIcon';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { DISCORD_URL } from '~/constants/community';
import { FLAT_CLAIM_BACK, FLAT_WEB_DASHBOARD } from '~/constants/flatIcons';
import { useApp, useTransactions } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';
import { useIsFlatIcons } from '~/context/ThemeContext';
import { useAlbumLists } from '~/features/albums/hooks/useAlbumLists';
import { useCloudSyncEnabled, useCloudSyncProTag } from '~/features/cloudSync/CloudSyncContext';
import { CloudSyncProfilePill } from '~/features/cloudSync/components/CloudSyncProfilePill';
import { CloudSyncTileBadge } from '~/features/cloudSync/components/CloudSyncTileBadge';
import { ProfileAccountRow } from '~/features/cloudSync/components/ProfileAccountRow';
import { LedgerSwitcherCard } from '~/features/ledgers/components/LedgerSwitcherCard';
import { LedgerSwitcherSheet } from '~/features/ledgers/components/LedgerSwitcherSheet';
import { riceCalAnnouncement } from '~/features/news/announcements/017_ricecal';
import { FeatureAnnouncementModal } from '~/features/news/components/FeatureAnnouncementModal';
import { ReimbursementTileBadge } from '~/features/reimbursements/components/ReimbursementTileBadge';
import { useLifetimeSale } from '~/features/settings/hooks/useLifetimeSale';
import {
  LIFETIME_SALE_SETTINGS_SOURCE,
  lifetimeSaleLastDay,
} from '~/features/settings/lib/lifetimeSale';
import { profileTransactions } from '~/features/settings/lib/profileTransactions';
import { DisplayModeToggle } from '~/features/transactions/components';
import { SettleUpTileBadge } from '~/features/transactions/components/SettleUpTileBadge';
import { useAppVersionLabel } from '~/hooks/useAppVersionLabel';
import { useThemeColors } from '~/hooks/useThemeColors';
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
import { deleteProfileAvatar, getProfileAvatarUri, saveProfileAvatar } from '~/services/userAssets';
import { cn } from '~/utils';
import { monthCycleOf } from '~/utils/financialMonth';
import { FONT } from '~/utils/fonts';
import { formatMonthDayLong } from '~/utils/formatters';

const DISCORD_BRAND_COLOR = '#5865F2';

interface SettingsScreenProps {
  scrollToTopToken?: number;
  onOpenDisplay: () => void;
  onOpenHourlyValue: () => void;
  onOpenAccountSettings: () => void;
  onOpenAccounts: () => void;
  onOpenInvestments: () => void;
  onOpenItems: () => void;
  onOpenAlbums: () => void;
  onOpenGroups: () => void;
  onOpenSpendingMap: () => void;
  onOpenExchangeRates: () => void;
  onOpenCategories: () => void;
  onOpenTags: () => void;
  onOpenVersion: () => void;
  onOpenRecurring: () => void;
  onOpenInstalments: () => void;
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
  onOpenBudget: () => void;
  /** `source` names the entry point, for the paywall funnel's attribution. */
  onOpenProPaywall: (source: string) => void;
  onOpenProManagement: () => void;
  onOpenShareAndEarn: () => void;
  onOpenSettleUp: () => void;
  onOpenReimbursements: () => void;
  onOpenTaxRelief: () => void;
  onOpenWidgets: () => void;
  onOpenWidgetPreviews?: () => void;
  onCreateLedger: () => void;
  onManageLedgers: () => void;
}

export function SettingsScreen({
  scrollToTopToken = 0,
  onOpenDisplay,
  onOpenHourlyValue,
  onOpenAccountSettings,
  onOpenAccounts,
  onOpenInvestments,
  onOpenItems,
  onOpenAlbums,
  onOpenGroups,
  onOpenSpendingMap,
  onOpenExchangeRates,
  onOpenCategories,
  onOpenTags,
  onOpenVersion,
  onOpenRecurring,
  onOpenInstalments,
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
  onOpenBudget,
  onOpenProPaywall,
  onOpenProManagement,
  onOpenShareAndEarn,
  onOpenSettleUp,
  onOpenReimbursements,
  onOpenTaxRelief,
  onOpenWidgets,
  onOpenWidgetPreviews,
  onCreateLedger,
  onManageLedgers,
}: SettingsScreenProps) {
  const { settings, updateSettings, getLedgerEntryCounts } = useApp();
  const appVersion = useAppVersionLabel();
  const updateReady = useOtaStatus().phase === 'ready';

  const monthCycle = monthCycleOf(settings);
  const { transactions } = useTransactions();
  const { isPro, setDevProOverride } = usePro();
  const lifetimeSale = useLifetimeSale();
  const lifetimeSaleActive = lifetimeSale.eligible && lifetimeSale.availability === 'available';
  const [ledgerSheetVisible, setLedgerSheetVisible] = useState(false);
  // Read when the switcher opens, not on every render, and kept while it
  // fades out so its rows do not flash to zero.
  const [ledgerEntryCounts, setLedgerEntryCounts] = useState<Record<string, number>>({});
  const cloudSyncEnabled = useCloudSyncEnabled();
  const cloudSyncProTag = useCloudSyncProTag();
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

  return (
    <SettingsPageLayout contentMaxWidth={wideColumns.maxWidth}>
      <MonthControlsHeader
        title={I18n.t('settings.title')}
        monthLabel=""
        onPrevMonth={() => {}}
        onNextMonth={() => {}}
        hideNavigation
        showAccent={false}
        actions={<DisplayModeToggle />}
        contentMaxWidth={wideColumns.maxWidth}
      />

      <ScrollView
        ref={scrollViewRef}
        className="flex-1"
        contentContainerStyle={[styles.scrollContent, bottomNavInset]}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <View style={[styles.contentBody, isWide && styles.wideBody]}>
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
                        className="flex-1 flex-row items-center gap-1.5 active:opacity-70"
                      >
                        {settings.profileName ? (
                          <Text
                            variant="heading"
                            numberOfLines={1}
                            className="text-[19px] tracking-tight"
                          >
                            {settings.profileName}
                          </Text>
                        ) : (
                          <>
                            <Text
                              variant="heading"
                              tone="muted"
                              numberOfLines={1}
                              className="text-[19px] tracking-tight"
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

            <View className="mt-3">
              <LedgerSwitcherCard
                onPress={() => {
                  setLedgerEntryCounts(getLedgerEntryCounts());
                  setLedgerSheetVisible(true);
                }}
              />
            </View>

            {!isPro ? (
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  if (lifetimeSaleActive) requestOpenLifetimeSale(LIFETIME_SALE_SETTINGS_SOURCE);
                  else onOpenProPaywall('settings_banner');
                }}
                className="mt-3 flex-row items-center gap-3 rounded-3xl px-4 py-4 active:scale-[0.98] active:opacity-95"
                style={[
                  { backgroundColor: themeColors.primary },
                  coloredCtaShadow(themeColors.primary),
                ]}
              >
                {/* On the coloured CTA the flat crown needs its translucent disc
                  to separate from the fill; clay sits straight on it. */}
                {isFlatIcons ? (
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-white/20">
                    <Crown size={20} color="#fff" fill="#fff" />
                  </View>
                ) : (
                  <ClayIcon name="settings/pro" size={44} />
                )}
                <View className="flex-1">
                  <Text
                    className="text-[15px]"
                    style={{ color: '#fff', fontFamily: FONT.extrabold, fontWeight: '800' }}
                  >
                    {I18n.t(lifetimeSaleActive ? 'pro.lifetime_sale_title' : 'pro.upgrade')}
                  </Text>
                  <Text className="text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
                    {lifetimeSaleActive
                      ? I18n.t('pro.lifetime_sale_ends', {
                          date: formatMonthDayLong(lifetimeSaleLastDay()),
                        })
                      : I18n.t('pro.upgrade_subtitle')}
                  </Text>
                </View>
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
                  className="min-w-0 flex-1 rounded-3xl border border-accent/25 bg-accent/15 p-3.5 active:scale-[0.98] active:opacity-90"
                >
                  <View className="flex-row items-center justify-between">
                    <ClayIcon name="settings/share-earn" size={36} flatSize={22} />
                  </View>
                  <Text
                    variant="bodyStrong"
                    numberOfLines={2}
                    className="mt-2 text-sm leading-[18px]"
                  >
                    {I18n.t('shareEarn.row_label')}
                  </Text>
                  <Text variant="caption" tone="muted" numberOfLines={2} className="mt-0.5">
                    {I18n.t('shareEarn.row_subtitle')}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  testID="settings-ricecal-card"
                  onPress={() => {
                    void triggerHaptic('selection');
                    void trackEvent(AnalyticsEvents.RICECAL_AD_CLICKED, { source: 'settings' });
                    setRiceCalVisible(true);
                  }}
                  className="min-w-0 flex-1 rounded-3xl border border-success/20 bg-success/10 p-3.5 active:scale-[0.98] active:opacity-90"
                >
                  <View className="flex-row items-center justify-between gap-1">
                    <NativeImage
                      accessible={false}
                      source={require('~/assets/brands/ricecal-app-icon.png')}
                      className="h-9 w-9 rounded-xl"
                      resizeMode="cover"
                    />
                    <View className="min-w-0 flex-1 items-end">
                      <Text variant="label" tone="muted" numberOfLines={1}>
                        {I18n.t('news.badge.ad')}
                      </Text>
                    </View>
                  </View>
                  <Text
                    variant="bodyStrong"
                    numberOfLines={2}
                    className="mt-2 text-sm leading-[18px]"
                  >
                    {I18n.t('news.ricecal.title')}
                  </Text>
                  <Text variant="caption" tone="muted" numberOfLines={2} className="mt-0.5">
                    {I18n.t('news.ricecal.card_subtitle')}
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          <View style={isWide ? styles.wideMain : undefined}>
            <SettingsSection
              className="mt-6 gap-2"
              title={I18n.t('settings.section_personal')}
              showAccent={false}
            >
              <SettingsGrid>
                <SettingsGridTile
                  icon={<ClayIcon name="settings/display" size={34} flatSize={20} />}
                  label={I18n.t('settings.display')}
                  onPress={onOpenDisplay}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/hourly-value" size={34} flatSize={20} />}
                  label={I18n.t('settings.hourly_value')}
                  onPress={onOpenHourlyValue}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/notifications" size={34} flatSize={20} />}
                  label={I18n.t('settings.notifications')}
                  onPress={onOpenNotifications}
                />
                {/* The hub holds nothing but the Live Activity today, so on
                  Android it would open an empty page. */}
                {isLiveActivityAvailable ? (
                  <SettingsGridTile
                    icon={<ClayIcon name="nav/grid" size={34} flatSize={20} />}
                    label={I18n.t('widgets.settings_title')}
                    onPress={onOpenWidgets}
                  />
                ) : null}
              </SettingsGrid>
            </SettingsSection>

            <SettingsSection
              className="mt-6 gap-2"
              title={I18n.t('settings.section_money')}
              showAccent={false}
            >
              <SettingsGrid>
                <SettingsGridTile
                  icon={<ClayIcon name="settings/account-settings" size={34} flatSize={20} />}
                  label={I18n.t('settings.account_settings')}
                  onPress={onOpenAccountSettings}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/accounts" size={34} flatSize={20} />}
                  label={I18n.t('settings.accounts')}
                  onPress={onOpenAccounts}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/investments" size={34} flatSize={20} />}
                  label={I18n.t('assets.tab_investments')}
                  onPress={onOpenInvestments}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/items" size={34} flatSize={20} />}
                  label={I18n.t('items.title')}
                  onPress={onOpenItems}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/albums" size={34} flatSize={20} />}
                  label={I18n.t('albums.title')}
                  onPress={onOpenAlbums}
                />
                {/* Beside Albums wherever the Albums page has its Groups tab. */}
                {groupsShown ? (
                  <SettingsGridTile
                    icon={<ClayIcon name="settings/groups" size={34} flatSize={20} />}
                    label={I18n.t('albums.tab_groups')}
                    onPress={onOpenGroups}
                  />
                ) : null}
                <SettingsGridTile
                  icon={<ClayIcon name="ui/map" size={34} flatSize={20} />}
                  label={I18n.t('locations.map_title')}
                  onPress={onOpenSpendingMap}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/receipts" size={34} flatSize={20} />}
                  label={I18n.t('receipts.title')}
                  onPress={onOpenReceipts}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/budget" size={34} flatSize={20} />}
                  label={I18n.t('budget.title')}
                  onPress={onOpenBudget}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/exchange-rates" size={34} flatSize={20} />}
                  label={I18n.t('exchange_rates.title')}
                  onPress={onOpenExchangeRates}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/categories" size={34} flatSize={20} />}
                  label={I18n.t('settings.categories')}
                  onPress={onOpenCategories}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/tags" size={34} flatSize={20} />}
                  label={I18n.t('transactions.tags.title')}
                  onPress={onOpenTags}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/recurring" size={34} flatSize={20} />}
                  label={I18n.t('settings.recurring')}
                  onPress={onOpenRecurring}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/instalments" size={34} flatSize={20} />}
                  label={I18n.t('instalments.title')}
                  onPress={onOpenInstalments}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/quick-entry" size={34} flatSize={20} />}
                  label={I18n.t('settings.quick_entry.title')}
                  onPress={onOpenQuickEntry}
                />
                {/* iOS: the Shortcuts actions and Back Tap. Android: sharing a
                  screenshot to the app from the system share sheet. */}
                <SettingsGridTile
                  icon={<ClayIcon name="settings/auto-log" size={34} flatSize={20} />}
                  label={I18n.t('settings.auto_log.title')}
                  onPress={onOpenAutoLog}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/settle-up" size={34} flatSize={20} />}
                  label={I18n.t('transactions.settleUp.title')}
                  onPress={onOpenSettleUp}
                  badge={<SettleUpTileBadge />}
                />
                <SettingsGridTile
                  icon={
                    <ClayIcon
                      name="money-time/wallet-in"
                      size={34}
                      flatSize={20}
                      flat={FLAT_CLAIM_BACK}
                    />
                  }
                  label={I18n.t('reimbursements.tile_label')}
                  onPress={onOpenReimbursements}
                  badge={<ReimbursementTileBadge />}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/tax-relief" size={34} flatSize={20} />}
                  label={I18n.t('tax_relief.tile_label')}
                  onPress={onOpenTaxRelief}
                />
              </SettingsGrid>
            </SettingsSection>

            <SettingsSection
              className="mt-6 gap-2"
              title={I18n.t('settings.section_data')}
              showAccent={false}
            >
              <SettingsGrid>
                {cloudSyncEnabled ? (
                  <SettingsGridTile
                    icon={<ClayIcon name="settings/cloud-sync" size={34} flatSize={20} />}
                    label={I18n.t('cloud_sync.tile_label')}
                    pro={cloudSyncProTag}
                    badge={<CloudSyncTileBadge />}
                    onPress={onOpenCloudSync}
                  />
                ) : null}
                <SettingsGridTile
                  icon={<ClayIcon name="settings/statement-import" size={34} flatSize={20} />}
                  label={I18n.t('settings.statement_import')}
                  onPress={onOpenStatementImport}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/data-management" size={34} flatSize={20} />}
                  label={I18n.t('settings.data_management')}
                  onPress={onOpenDataManagement}
                />
                <SettingsGridTile
                  icon={
                    <ClayIcon
                      name="insights/growth-analysis"
                      size={34}
                      flatSize={20}
                      flat={FLAT_WEB_DASHBOARD}
                    />
                  }
                  label={I18n.t('settings.web_dashboard')}
                  onPress={onOpenWebDashboard}
                />
                {cloudSyncEnabled ? (
                  <SettingsGridTile
                    icon={<ClayIcon name="settings/mcp" size={34} flatSize={20} />}
                    label="MCP"
                    pro={cloudSyncProTag}
                    onPress={onOpenMcp}
                  />
                ) : null}
                <SettingsGridTile
                  icon={<ClayIcon name="settings/app-lock" size={34} flatSize={20} />}
                  label={I18n.t('settings.app_lock.title')}
                  pro={!isPro}
                  onPress={isPro ? onOpenAppLock : () => onOpenProPaywall('app_lock')}
                />
              </SettingsGrid>
            </SettingsSection>

            <SettingsSection
              className="mt-6 gap-2"
              title={I18n.t('settings.section_support')}
              showAccent={false}
            >
              <SettingsGrid>
                <SettingsGridTile
                  icon={<ClayIcon name="ui/checklist" size={34} flatSize={20} />}
                  label={I18n.t('tutorials.title')}
                  onPress={onOpenTutorials}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/pro" size={34} flatSize={20} />}
                  label={I18n.t('pro.manage_subscription')}
                  onPress={
                    isPro ? onOpenProManagement : () => onOpenProPaywall('settings_subscription')
                  }
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/replay" size={34} flatSize={20} />}
                  label={I18n.t('settings.replay_onboarding')}
                  onPress={() => {
                    Alert.alert(
                      I18n.t('settings.replay_title'),
                      I18n.t('settings.replay_message'),
                      [
                        { text: I18n.t('common.cancel'), style: 'cancel' },
                        {
                          text: I18n.t('settings.replay_action'),
                          onPress: () => {
                            updateSettings({ onboardingCompleted: false });
                          },
                        },
                      ],
                    );
                  }}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/news" size={34} flatSize={20} />}
                  label={I18n.t('settings.news')}
                  onPress={onOpenNews}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/rate" size={34} flatSize={20} />}
                  label={I18n.t('settings.rate_app')}
                  onPress={() => {
                    void openStoreReviewManually();
                  }}
                />
                <SettingsGridTile
                  icon={<ClayIcon name="settings/contact" size={34} flatSize={20} />}
                  label={I18n.t('settings.contact.tile')}
                  onPress={() => {
                    void triggerHaptic('selection');
                    setContactVisible(true);
                  }}
                />
              </SettingsGrid>
            </SettingsSection>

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
        {appVersion ? (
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
