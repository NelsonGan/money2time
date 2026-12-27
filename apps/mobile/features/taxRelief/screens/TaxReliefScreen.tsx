import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  History,
  Lock,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '~/components/feedback/EmptyState';
import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import {
  AddIconButton,
  ClayIcon,
  InfoTooltipButton,
  SettingsPageLayout,
  SettingsRow,
  SettingsRowGroup,
  Text,
} from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { useSettingsBottomNavInset } from '~/components/ui/settings';
import { useApp } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { flagEmojiForCountry } from '~/features/albums/lib/flagEmoji';
import { AssetsHeader } from '~/features/items/components/AssetsHeader';
import { MONEY_PAGE_META } from '~/features/money/lib/moneyPages';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { triggerHaptic } from '~/services/haptics';
import { amountMaskOf, MASKED_AMOUNT } from '~/utils/amountMask';

import { TaxFilingHistorySheet } from '../components/TaxFilingHistorySheet';
import { TaxLineRow } from '../components/TaxLineRow';
import { roomy, TaxPill, TaxSectionLabel } from '../components/TaxUi';
import { useSalaryPrefill } from '../hooks/useSalaryPrefill';
import { useSnapReceipt } from '../hooks/useSnapReceipt';
import { type TaxProfileView, useTaxProfileView } from '../hooks/useTaxProfileView';
import {
  countryText,
  formName,
  groupTitle,
  lineTitle,
  profileLabel,
  sectionNote,
} from '../lib/copy';
import { formatTaxDate, formatTaxMoney } from '../lib/format';
import {
  incomeRows,
  OVERVIEW_SECTIONS,
  overviewEntries,
  type TaxIncomeFigureKey,
  type TaxOverviewEntry,
} from '../lib/overview';
import { useSelectedTaxProfile } from '../lib/selectedProfile';
import type { TaxProfile } from '../types';

const SHEET_CLOSE_MS = 350;

/** The income section's typed-in figures, by their row. */
const FIGURE_TITLES: Record<TaxIncomeFigureKey, string> = {
  salary: 'tax_relief.income.salary',
  spouse: 'tax_relief.income.spouse_income',
  other: 'tax_relief.income.other_income',
  paid: 'tax_relief.income.tax_paid',
};

/**
 * Tax Relief: one tax profile at a time (a person's return for a year), with
 * the estimate up top, a nudge for claims missing a receipt, the income rows
 * the profile's income types call for, and every relief of the return as a
 * row with its progress against its limit.
 */
export function TaxReliefScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const themeColors = useThemeColors();
  const bottomNavInset = useSettingsBottomNavInset();
  const insets = useSafeAreaInsets();
  const { taxProfiles, deleteTaxProfile } = useApp();
  const openNewProfile = useNewTaxProfile();
  const [profile, selectProfile] = useSelectedTaxProfile(taxProfiles);
  const view = useTaxProfileView(profile?.id);
  const { maxWidth } = useWideTabColumns();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const startNewProfile = useCallback(() => {
    void triggerHaptic('selection');
    setSwitcherOpen(false);
    openNewProfile();
  }, [openNewProfile]);

  const editProfile = useCallback(() => {
    if (!profile) return;
    navigation.navigate('TaxProfileSetup', { profileId: profile.id });
  }, [navigation, profile]);

  /** Runs once the sheet is gone: iOS shows nothing over one that is closing. */
  const afterSheet = (action: () => void) => {
    setSwitcherOpen(false);
    setTimeout(action, SHEET_CLOSE_MS);
  };
  const confirmDelete = () => {
    if (!profile) return;
    Alert.alert(I18n.t('tax_relief.delete_title'), I18n.t('tax_relief.delete_message'), [
      { text: I18n.t('common.cancel'), style: 'cancel' },
      {
        text: I18n.t('tax_relief.delete_profile'),
        style: 'destructive',
        onPress: () => deleteTaxProfile(profile.id),
      },
    ]);
  };

  const info = (
    <InfoTooltipButton
      title={I18n.t('tax_relief.title')}
      infoTooltip={[
        I18n.t('tax_relief.subtitle'),
        ...(view ? [countryText(view.country, 'disclaimer')] : []),
      ].join('\n\n')}
    />
  );

  return (
    <SettingsPageLayout
      edges={[]}
      // The header is as wide as on the tab's other pages; the rest keeps to a column.
      contentMaxWidth={maxWidth}
    >
      <EstimateHeader
        view={view ?? null}
        picker={
          profile ? (
            <ProfilePill
              profile={profile}
              onPress={() => {
                void triggerHaptic('selection');
                setSwitcherOpen(true);
              }}
            />
          ) : undefined
        }
      />

      <TabletContentContainer style={{ flex: 1 }}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={[{ paddingHorizontal: 20, paddingTop: 4 }, bottomNavInset]}
          showsVerticalScrollIndicator={false}
        >
          {!profile ? (
            <View className="mt-2">
              <View className="items-end">{info}</View>
              <EmptyState
                title={I18n.t('tax_relief.empty_title')}
                message={I18n.t('tax_relief.empty_message')}
                tutorial={MONEY_PAGE_META.taxRelief.tutorial}
                mascotName="tax-relief"
                action={{
                  label: I18n.t('tax_relief.create_profile'),
                  onPress: startNewProfile,
                }}
              />
            </View>
          ) : (
            <>
              {profile.filedAt || view?.rules.status === 'proposed' ? (
                <View className="mb-3 flex-row flex-wrap items-center gap-2">
                  {profile.filedAt ? (
                    <TaxPill label={I18n.t('tax_relief.filed_badge')} tone="success" />
                  ) : null}
                  {view?.rules.status === 'proposed' ? (
                    <View className="flex-row items-center gap-1">
                      <TaxPill label={I18n.t('tax_relief.proposed_badge')} tone="warning" />
                      <InfoTooltipButton
                        title={I18n.t('tax_relief.proposed_badge')}
                        infoTooltip={I18n.t('tax_relief.proposed_info', {
                          year: view.country.yearLabel(profile.year),
                        })}
                      />
                    </View>
                  ) : null}
                </View>
              ) : null}

              {view ? (
                <ProfileBody view={view} />
              ) : (
                <Text variant="body" tone="muted" className="mt-4">
                  {I18n.t('tax_relief.unsupported_profile')}
                </Text>
              )}
            </>
          )}
        </ScrollView>
      </TabletContentContainer>

      <BottomSheetModal
        visible={switcherOpen}
        maxHeight="88%"
        onClose={() => setSwitcherOpen(false)}
        style={{ paddingBottom: Math.max(insets.bottom, 16) + 4 }}
      >
        <View className="items-center pt-2.5">
          <View className="h-1 w-10 rounded-full bg-border/60" />
        </View>
        <ScrollView
          className="shrink grow-0"
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-row items-center gap-2">
            <Text variant="heading">{I18n.t('tax_relief.profiles_title')}</Text>
            {info}
          </View>
          {[
            {
              key: 'to_file',
              list: taxProfiles.filter((candidate) => !candidate.filedAt),
            },
            {
              key: 'filed',
              list: taxProfiles.filter((candidate) => !!candidate.filedAt),
            },
          ]
            .filter((group) => group.list.length > 0)
            .map((group) => (
              <View key={group.key}>
                <TaxSectionLabel title={I18n.t(`tax_relief.switcher.${group.key}`)} />
                <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
                  {[...group.list]
                    .sort((a, b) => b.year - a.year || a.sortOrder - b.sortOrder)
                    .map((candidate, index) => (
                      <Pressable
                        key={candidate.id}
                        onPress={() => {
                          void triggerHaptic('selection');
                          selectProfile(candidate.id);
                          setSwitcherOpen(false);
                        }}
                        accessibilityRole="radio"
                        accessibilityState={{
                          selected: candidate.id === profile?.id,
                        }}
                        className={`flex-row items-center gap-3 px-4 py-3.5 active:opacity-70 ${
                          index > 0 ? 'border-t border-border/20' : ''
                        }`}
                      >
                        <Text className="text-[18px]">
                          {flagEmojiForCountry(candidate.country) ?? '🌐'}
                        </Text>
                        <View className="flex-1">
                          <Text variant="body">{profileLabel(candidate)}</Text>
                          {candidate.filedAt ? (
                            <Text variant="caption" tone="muted">
                              {I18n.t('tax_relief.filing.filed_on', {
                                date: formatTaxDate(candidate.filedAt),
                              })}
                            </Text>
                          ) : null}
                        </View>
                        {candidate.id === profile?.id ? (
                          <Check size={18} color={themeColors.primary} />
                        ) : null}
                      </Pressable>
                    ))}
                </View>
              </View>
            ))}
          <Pressable
            onPress={startNewProfile}
            accessibilityRole="button"
            className="mt-4 flex-row items-center justify-center gap-2 rounded-2xl bg-primary/10 py-3 active:opacity-70"
          >
            <Plus size={18} color={themeColors.primary} />
            <Text variant="bodyStrong" tone="primary">
              {I18n.t('tax_relief.new_profile')}
            </Text>
          </Pressable>
          {profile ? (
            <View className="mt-5">
              <SettingsRowGroup title={profileLabel(profile)}>
                <SettingsRow
                  icon={Pencil}
                  label={I18n.t('tax_relief.edit_profile')}
                  onPress={() => afterSheet(editProfile)}
                />
                <SettingsRow
                  icon={History}
                  label={I18n.t('tax_relief.history.title')}
                  onPress={() => afterSheet(() => setHistoryOpen(true))}
                />
                <SettingsRow
                  danger
                  icon={Trash2}
                  label={I18n.t('tax_relief.delete_profile')}
                  onPress={() => afterSheet(confirmDelete)}
                />
              </SettingsRowGroup>
            </View>
          ) : null}
        </ScrollView>
      </BottomSheetModal>

      <TaxFilingHistorySheet
        visible={historyOpen}
        profiles={taxProfiles}
        selectedId={profile?.id ?? null}
        onSelect={(id) => {
          selectProfile(id);
          setHistoryOpen(false);
        }}
        onClose={() => setHistoryOpen(false)}
      />
    </SettingsPageLayout>
  );
}

function ProfileBody({ view }: { view: TaxProfileView }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const themeColors = useThemeColors();
  const snapReceipt = useSnapReceipt(view.rules.currency);
  const { profile, rules, estimate, filing, missingReceipts } = view;
  const hidesAll = amountMaskOf(useApp().settings) === 'all';
  const money = (amount: number) =>
    hidesAll ? MASKED_AMOUNT : formatTaxMoney(amount, rules.currency);

  const { main, more } = useMemo(
    () =>
      overviewEntries(estimate.lines, estimate.groups, {
        items: (key) => view.claimsByLine.get(key)?.length ?? 0,
        missingReceipt: (key) =>
          (view.claimsByLine.get(key) ?? []).some((claim) => claim.missingReceipt),
      }),
    [estimate.groups, estimate.lines, view.claimsByLine],
  );

  const open = (entry: TaxOverviewEntry) =>
    entry.kind === 'group'
      ? navigation.navigate('TaxGroup', {
          profileId: profile.id,
          groupKey: entry.key,
        })
      : navigation.navigate('TaxLine', {
          profileId: profile.id,
          lineKey: entry.key,
        });

  const renderEntries = (entries: readonly TaxOverviewEntry[]) => (
    <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
      {entries.map((entry, index) => (
        <TaxLineRow
          key={entry.key}
          icon={entry.icon}
          title={entry.kind === 'group' ? groupTitle(entry.key) : lineTitle(entry.first.line)}
          usedLabel={
            entry.cap != null
              ? I18n.t('tax_relief.used_of_cap', {
                  used: money(entry.used),
                  cap: money(entry.cap),
                })
              : money(entry.used)
          }
          ratio={entry.cap ? entry.used / entry.cap : null}
          automatic={entry.automatic}
          full={entry.full}
          assumed={entry.assumed}
          items={entry.items}
          missingReceipt={entry.missingReceipt}
          first={index === 0}
          onPress={() => open(entry)}
        />
      ))}
    </View>
  );

  const income = incomeRows(
    view.country.incomeTypes(profile.answers),
    estimate.lines,
    view.income,
    estimate.paid,
    rules.joint,
  );
  // Until income is saved, Income & tax paid prefills salary from the year's
  // salary entries: the row says what it found rather than RM0.
  const prefill = useSalaryPrefill(view.period, rules.currency, view.claimedAsIncome);
  const salaryFound =
    !view.income.confirmed && view.income.salary === 0 && prefill.count > 0
      ? I18n.t('tax_relief.income.salary_found', { amount: money(prefill.salary) })
      : null;
  const openIncome = () => navigation.navigate('TaxIncome', { profileId: profile.id });

  const sections = OVERVIEW_SECTIONS.map((section) => ({
    section,
    entries: main.filter((entry) => entry.section === section),
  })).filter((group) => group.entries.length > 0);

  return (
    <View>
      <EstimatePrompt view={view} />

      {missingReceipts.length > 0 ? (
        <View className="mt-3 flex-row items-center gap-3 rounded-3xl border border-primary/20 bg-primary/10 py-2.5 pl-3 pr-2.5">
          <ClayIcon name="entry/scan-receipt" size={36} flatSize={20} />
          <Text variant="bodyStrong" className="flex-1">
            {missingReceipts.length === 1
              ? I18n.t('tax_relief.receipts_nudge_one')
              : I18n.t('tax_relief.receipts_nudge', {
                  count: missingReceipts.length,
                })}
          </Text>
          <Pressable
            onPress={() => {
              const next = missingReceipts[0];
              if (next) snapReceipt(next);
            }}
            accessibilityRole="button"
            className="rounded-full bg-primary px-3.5 py-2 active:opacity-80"
          >
            <Text variant="caption" className="font-semibold text-primary-foreground">
              {roomy(I18n.t('tax_relief.snap_now'))}
            </Text>
          </Pressable>
        </View>
      ) : null}

      <TaxSectionLabel
        title={I18n.t('tax_relief.section.income')}
        info={sectionNote('income') || undefined}
      />
      <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
        {income.map((row, index) =>
          row.kind === 'line' ? (
            <TaxLineRow
              key={row.key}
              icon={row.icon}
              title={lineTitle(row.result.line)}
              usedLabel={money(row.result.claimed)}
              ratio={null}
              items={view.claimsByLine.get(row.key)?.length ?? 0}
              missingReceipt={(view.claimsByLine.get(row.key) ?? []).some(
                (claim) => claim.missingReceipt,
              )}
              first={index === 0}
              onPress={() =>
                navigation.navigate('TaxLine', { profileId: profile.id, lineKey: row.key })
              }
            />
          ) : (
            <TaxLineRow
              key={row.key}
              icon={row.icon}
              title={I18n.t(FIGURE_TITLES[row.key])}
              usedLabel={(row.key === 'salary' && salaryFound) || money(row.amount)}
              ratio={null}
              items={0}
              entered={row.amount > 0}
              first={index === 0}
              onPress={openIncome}
            />
          ),
        )}
      </View>

      {sections.map(({ section, entries }) => {
        const key =
          section === 'adjustments'
            ? (view.country.copy.adjustmentsSection.split('.').pop() ?? section)
            : section;
        return (
          <View key={section}>
            <TaxSectionLabel
              title={
                section === 'adjustments'
                  ? countryText(view.country, 'adjustmentsSection')
                  : I18n.t(`tax_relief.section.${section}`)
              }
              info={sectionNote(key) || undefined}
            />
            {renderEntries(entries)}
          </View>
        );
      })}

      {more.length > 0 ? (
        <>
          <TaxSectionLabel
            title={I18n.t('tax_relief.section.more')}
            info={sectionNote('more') || undefined}
          />
          {renderEntries(more)}
        </>
      ) : null}

      <View className="mt-6 overflow-hidden rounded-3xl border border-border/30 bg-card">
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            navigation.navigate('TaxChecklist', { profileId: profile.id });
          }}
          accessibilityRole="button"
          className="flex-row items-center gap-3 px-4 py-3.5 active:opacity-70"
        >
          <ClipboardList size={20} color={themeColors.primary} />
          <View className="flex-1">
            <Text variant="body">
              {I18n.t('tax_relief.checklist_row', { form: formName(filing) })}
            </Text>
            <Text variant="caption" tone="muted">
              {profile.filedAt
                ? I18n.t('tax_relief.filing.filed_on', {
                    date: formatTaxDate(profile.filedAt),
                  })
                : I18n.t('tax_relief.due', {
                    date: formatTaxDate(filing.dueDate),
                  })}
            </Text>
          </View>
          <ChevronRight size={18} color={themeColors.textMuted} />
        </Pressable>
      </View>
    </View>
  );
}

/** Starts a new return, within the free plan's limit. */
function useNewTaxProfile() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { taxProfiles } = useApp();
  const { checkLimit } = useProGate();
  return useCallback(() => {
    if (checkLimit('tax_profiles', taxProfiles.length)) navigation.navigate('TaxProfileSetup');
  }, [checkLimit, navigation, taxProfiles.length]);
}

/** Beside the figure on the Money tab. */
export function AddTaxProfileButton() {
  const openNewProfile = useNewTaxProfile();
  return (
    <AddIconButton onPress={openNewProfile} accessibilityLabel={I18n.t('tax_relief.new_profile')} />
  );
}

/** Whose return, and for which year. Opens the sheet with the others and what can be done to it. */
function ProfilePill({ profile, onPress }: { profile: TaxProfile; onPress: () => void }) {
  const themeColors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={{ top: 8, bottom: 6 }}
      accessibilityRole="button"
      accessibilityLabel={`${I18n.t('tax_relief.profiles_title')}, ${profileLabel(profile)}`}
      className="shrink flex-row items-center gap-1.5 rounded-full bg-secondary/70 pl-2.5 pr-2 active:opacity-70"
      style={{ minHeight: 28 }}
    >
      <Text className="text-[14px]">{flagEmojiForCountry(profile.country) ?? '🌐'}</Text>
      <Text variant="bodyStrong" numberOfLines={1} className="shrink text-[13.5px]">
        {profileLabel(profile)}
      </Text>
      <ChevronDown size={15} color={themeColors.primary} strokeWidth={2.6} />
    </Pressable>
  );
}

/** The refund, or what is still to pay, and what the claims come to. */
function EstimateHeader({
  view,
  picker,
}: {
  view: TaxProfileView | null;
  /** The return the page is on, over the figure. */
  picker?: React.ReactNode;
}) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const isPro = useIsPro();
  const isHidden = amountMaskOf(useApp().settings) !== 'none';
  if (!view) {
    return (
      <AssetsHeader
        label={String(I18n.t('tax_relief.hero.tax'))}
        period={picker}
        labelUnder
        value="–"
        stats={[]}
      />
    );
  }
  const { estimate, rules, profile, country } = view;
  const isKnown = isPro && estimate.hasIncome;
  const figure = (amount: number) =>
    isHidden ? MASKED_AMOUNT : formatTaxMoney(amount, rules.currency, true);
  const showsTaxFirst = !country.withholdsFromPay && estimate.paid === 0;
  // Not known, or not without Pro: the same words as the prompt under it.
  const title = !isKnown
    ? country.withholdsFromPay
      ? 'refund'
      : 'tax'
    : estimate.balance < 0
      ? 'refund'
      : estimate.balance === 0
        ? 'even'
        : showsTaxFirst
          ? 'tax'
          : 'balance';
  return (
    <AssetsHeader
      label={String(I18n.t(`tax_relief.hero.${title}`))}
      period={picker}
      labelUnder
      value={isKnown ? figure(Math.abs(estimate.balance)) : '–'}
      onPress={
        isKnown ? () => navigation.navigate('TaxIncome', { profileId: profile.id }) : undefined
      }
      stats={[
        {
          label: String(I18n.t('tax_relief.hero.claimed')),
          value: figure(estimate.claimedReliefs),
        },
        ...(isKnown
          ? [
              {
                label: String(I18n.t('tax_relief.hero.tax_saved')),
                value: figure(estimate.taxSaved),
              },
            ]
          : []),
      ]}
    />
  );
}

/** What the estimate still needs, Pro or the year's income; nothing once it is there. */
function EstimatePrompt({ view }: { view: TaxProfileView }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const themeColors = useThemeColors();
  const isPro = useIsPro();
  const { requirePro } = useProGate();
  const { estimate, profile, country } = view;
  if (isPro && estimate.hasIncome) return null;
  const withheld = country.withholdsFromPay;
  const message = isPro
    ? withheld
      ? 'add_income'
      : 'add_income_tax'
    : withheld
      ? 'locked'
      : 'locked_tax';
  return (
    <View className="flex-row items-center gap-3 rounded-3xl border border-success/20 bg-success/10 py-3 pl-4 pr-3">
      <Text variant="body" className="flex-1">
        {I18n.t(`tax_relief.hero.${message}`)}
      </Text>
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          if (isPro) navigation.navigate('TaxIncome', { profileId: profile.id });
          else requirePro('tax_estimate');
        }}
        accessibilityRole="button"
        className="flex-row items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 active:opacity-80"
      >
        {isPro ? null : <Lock size={14} color={themeColors.background} />}
        <Text variant="caption" className="font-semibold text-primary-foreground">
          {roomy(I18n.t(isPro ? 'tax_relief.hero.add_income_action' : 'tax_relief.hero.unlock'))}
        </Text>
      </Pressable>
    </View>
  );
}
