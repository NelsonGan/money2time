import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  History,
  Lock,
  MoreHorizontal,
  Pencil,
  Plus,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '~/components/feedback/EmptyState';
import {
  ClayIcon,
  InfoTooltipButton,
  SettingsHeader,
  SettingsPageLayout,
  Text,
} from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { useSettingsBottomNavInset } from '~/components/ui/settings';
import { useApp } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { flagEmojiForCountry } from '~/features/albums/lib/flagEmoji';
import { taxReliefPage } from '~/features/assistant/lib/pageFacts';
import { type AssistantPage, useAssistantPage } from '~/features/assistant/lib/pages';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { triggerHaptic } from '~/services/haptics';

import { TaxFilingHistorySheet } from '../components/TaxFilingHistorySheet';
import { TaxLineRow } from '../components/TaxLineRow';
import { TaxPill, TaxSectionLabel } from '../components/TaxUi';
import { useSalaryPrefill } from '../hooks/useSalaryPrefill';
import { useSnapReceipt } from '../hooks/useSnapReceipt';
import { type TaxProfileView, useTaxProfileView } from '../hooks/useTaxProfileView';
import { groupTitle, lineTitle, profileLabel, sectionNote } from '../lib/copy';
import { formatTaxDate, formatTaxMoney } from '../lib/format';
import {
  incomeRows,
  OVERVIEW_SECTIONS,
  overviewEntries,
  type TaxIncomeFigureKey,
  type TaxOverviewEntry,
} from '../lib/overview';
import { isReliefLine } from '../lib/rules';
import { useSelectedTaxProfile } from '../lib/selectedProfile';

/** The header buttons sit 8pt apart: sideways slop stays under half that so their taps never overlap. */
const HEADER_BUTTON_SLOP = { top: 8, bottom: 8, left: 4, right: 4 };

/** The income section's typed-in figures, by their row. */
const FIGURE_TITLES: Record<TaxIncomeFigureKey, string> = {
  salary: 'tax_relief.income.salary',
  spouse: 'tax_relief.income.spouse_income',
  other: 'tax_relief.income.other_income',
  paid: 'tax_relief.income.tax_paid',
};

interface TaxReliefScreenProps {
  /** Omitted when the page sits in the bottom bar, which hides the back button. */
  onBack?: () => void;
}

/**
 * Tax Relief: one tax profile at a time (a person's return for a year), with
 * the estimate up top, a nudge for claims missing a receipt, the income rows
 * the profile's income types call for, and every relief of the return as a
 * row with its progress against its limit. Reached from the Settings grid, or
 * as a page in the bottom bar.
 */
export function TaxReliefScreen({ onBack }: TaxReliefScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const themeColors = useThemeColors();
  const bottomNavInset = useSettingsBottomNavInset();
  const insets = useSafeAreaInsets();
  const { taxProfiles, deleteTaxProfile } = useApp();
  const { checkLimit } = useProGate();
  const [profile, selectProfile] = useSelectedTaxProfile(taxProfiles);
  const view = useTaxProfileView(profile?.id);
  const isPro = useIsPro();
  // No tool reads tax relief: the page's own figures go to the Assistant.
  const assistantPage = useMemo<AssistantPage | null>(() => {
    if (!view) return null;
    const { estimate, rules } = view;
    const money = (amount: number) => formatTaxMoney(amount, rules.currency);
    const whole = (amount: number) => formatTaxMoney(amount, rules.currency, true);
    const estimateLine =
      isPro && estimate.hasIncome
        ? estimate.balance < 0
          ? `Estimated refund ${whole(-estimate.balance)}`
          : `Estimated tax still to pay ${whole(estimate.balance)}`
        : undefined;
    return taxReliefPage({
      profile: profileLabel(view.profile),
      country: view.profile.country,
      money,
      totalRelief: whole(estimate.reliefs),
      estimate: estimateLine,
      lines: estimate.lines
        .filter((result) => isReliefLine(result.line))
        .map((result) => ({
          title: lineTitle(result.line),
          claimed: result.claimed,
          limit: result.limit,
        })),
    });
  }, [view, isPro]);
  useAssistantPage('taxRelief', assistantPage);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const startNewProfile = useCallback(() => {
    void triggerHaptic('selection');
    setSwitcherOpen(false);
    if (!checkLimit('tax_profiles', taxProfiles.length)) return;
    navigation.navigate('TaxProfileSetup');
  }, [checkLimit, navigation, taxProfiles.length]);

  const editProfile = useCallback(() => {
    if (!profile) return;
    navigation.navigate('TaxProfileSetup', { profileId: profile.id });
  }, [navigation, profile]);

  const openActions = useCallback(() => {
    if (!profile) return;
    void triggerHaptic('selection');
    Alert.alert(profileLabel(profile), undefined, [
      { text: I18n.t('tax_relief.edit_profile'), onPress: editProfile },
      {
        text: I18n.t('tax_relief.delete_profile'),
        style: 'destructive',
        onPress: () => {
          void triggerHaptic('warning');
          Alert.alert(I18n.t('tax_relief.delete_title'), I18n.t('tax_relief.delete_message'), [
            { text: I18n.t('common.cancel'), style: 'cancel' },
            {
              text: I18n.t('tax_relief.delete_profile'),
              style: 'destructive',
              onPress: () => deleteTaxProfile(profile.id),
            },
          ]);
        },
      },
      { text: I18n.t('common.cancel'), style: 'cancel' },
    ]);
  }, [deleteTaxProfile, editProfile, profile]);

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onBack}
        title={I18n.t('tax_relief.title')}
        infoTooltip={`${I18n.t('tax_relief.subtitle')}\n\n${I18n.t(
          view?.country.copy.disclaimer ?? 'tax_relief.filing.disclaimer',
        )}`}
        rightAccessory={
          profile ? (
            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  setHistoryOpen(true);
                }}
                hitSlop={HEADER_BUTTON_SLOP}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('tax_relief.history.title')}
                className="h-9 w-9 items-center justify-center rounded-full bg-secondary/60 active:opacity-70"
              >
                <History size={18} color={themeColors.textMuted} />
              </Pressable>
              <Pressable
                onPress={openActions}
                hitSlop={HEADER_BUTTON_SLOP}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('tax_relief.more_actions')}
                className="h-9 w-9 items-center justify-center rounded-full bg-secondary/60 active:opacity-70"
              >
                <MoreHorizontal size={18} color={themeColors.textMuted} />
              </Pressable>
            </View>
          ) : undefined
        }
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={[{ paddingHorizontal: 20, paddingTop: 4 }, bottomNavInset]}
        showsVerticalScrollIndicator={false}
      >
        {!profile ? (
          <View className="mt-6">
            <EmptyState
              title={I18n.t('tax_relief.empty_title')}
              message={I18n.t('tax_relief.empty_message')}
              mascotName="tax-relief"
              action={{
                label: I18n.t('tax_relief.create_profile'),
                onPress: startNewProfile,
              }}
            />
          </View>
        ) : (
          <>
            <View className="mb-3 flex-row flex-wrap items-center gap-2">
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  setSwitcherOpen(true);
                }}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('tax_relief.profiles_title')}
                className="flex-row items-center gap-2 self-start rounded-full border border-border/40 bg-card px-3 py-1.5 active:opacity-70"
              >
                <Text className="text-[16px]">{flagEmojiForCountry(profile.country) ?? '🌐'}</Text>
                <Text variant="bodyStrong">{profileLabel(profile)}</Text>
                <ChevronDown size={16} color={themeColors.textMuted} />
              </Pressable>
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
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  editProfile();
                }}
                accessibilityRole="button"
                hitSlop={6}
                className="ml-auto flex-row items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 active:opacity-70"
              >
                <Pencil size={14} color={themeColors.primary} />
                <Text variant="caption" tone="primary" className="font-semibold">
                  {I18n.t('tax_relief.edit_profile')}
                </Text>
              </Pressable>
            </View>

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

      <BottomSheetModal
        visible={switcherOpen}
        onClose={() => setSwitcherOpen(false)}
        style={{ paddingBottom: Math.max(insets.bottom, 16) + 4 }}
      >
        <View className="items-center pt-2.5">
          <View className="h-1 w-10 rounded-full bg-border/60" />
        </View>
        <View className="px-6 pt-4">
          <Text variant="heading">{I18n.t('tax_relief.profiles_title')}</Text>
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
        </View>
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
  const money = (amount: number) => formatTaxMoney(amount, rules.currency);

  const { main, more } = useMemo(
    () =>
      overviewEntries(estimate.lines, rules.groups, {
        items: (key) => view.claimsByLine.get(key)?.length ?? 0,
        missingReceipt: (key) =>
          (view.claimsByLine.get(key) ?? []).some((claim) => claim.missingReceipt),
      }),
    [estimate.lines, rules.groups, view.claimsByLine],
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
  const prefill = useSalaryPrefill(profile.year, rules.currency, view.claimedAsIncome);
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
      <EstimateHero view={view} />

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
              {I18n.t('tax_relief.snap_now')}
            </Text>
          </Pressable>
        </View>
      ) : null}

      <TaxSectionLabel
        title={I18n.t('tax_relief.section.income')}
        subtitle={sectionNote('income') || undefined}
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
              title={I18n.t(
                section === 'adjustments'
                  ? view.country.copy.adjustmentsSection
                  : `tax_relief.section.${section}`,
              )}
              subtitle={sectionNote(key) || undefined}
            />
            {renderEntries(entries)}
          </View>
        );
      })}

      {more.length > 0 ? (
        <>
          <TaxSectionLabel
            title={I18n.t('tax_relief.section.more')}
            subtitle={sectionNote('more') || undefined}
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
            <Text variant="body">{I18n.t('tax_relief.checklist_row', { form: filing.form })}</Text>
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

function EstimateHero({ view }: { view: TaxProfileView }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const themeColors = useThemeColors();
  const isPro = useIsPro();
  const { requirePro } = useProGate();
  const { estimate, rules, profile, country } = view;
  const whole = (amount: number) => formatTaxMoney(amount, rules.currency, true);
  const hidden = formatTaxMoney(0, rules.currency).replace(/0/, '•,•••');
  const refund = estimate.balance < 0;
  const known = isPro && estimate.hasIncome;
  const openIncome = () => {
    void triggerHaptic('selection');
    navigation.navigate('TaxIncome', { profileId: profile.id });
  };
  const showsTaxFirst = !country.withholdsFromPay && estimate.paid === 0;

  const title = !estimate.hasIncome
    ? I18n.t(country.withholdsFromPay ? 'tax_relief.hero.refund' : 'tax_relief.hero.tax')
    : refund
      ? I18n.t('tax_relief.hero.refund')
      : estimate.balance === 0
        ? I18n.t('tax_relief.hero.even')
        : I18n.t(showsTaxFirst ? 'tax_relief.hero.tax' : 'tax_relief.hero.balance');

  let figure: React.ReactNode;
  let action: React.ReactNode = null;
  if (!isPro) {
    figure = (
      <Text variant="hero" tone="muted" numberOfLines={1}>
        {hidden}
      </Text>
    );
    action = (
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          requirePro('tax_estimate');
        }}
        accessibilityRole="button"
        accessibilityLabel={I18n.t(
          country.withholdsFromPay ? 'tax_relief.hero.locked' : 'tax_relief.hero.locked_tax',
        )}
        className="flex-row items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 active:opacity-80"
      >
        <Lock size={14} color={themeColors.background} />
        <Text variant="caption" className="font-semibold text-primary-foreground">
          {I18n.t('tax_relief.hero.unlock')}
        </Text>
      </Pressable>
    );
  } else if (!estimate.hasIncome) {
    figure = (
      <Text variant="body" className="mt-1">
        {I18n.t(
          country.withholdsFromPay
            ? 'tax_relief.hero.add_income'
            : 'tax_relief.hero.add_income_tax',
        )}
      </Text>
    );
    action = (
      <Pressable
        onPress={openIncome}
        accessibilityRole="button"
        className="rounded-full bg-primary px-3.5 py-2 active:opacity-80"
      >
        <Text variant="caption" className="font-semibold text-primary-foreground">
          {I18n.t('tax_relief.hero.add_income_action')}
        </Text>
      </Pressable>
    );
  } else {
    figure = (
      <>
        <Text
          variant="hero"
          style={{ color: refund ? themeColors.success : themeColors.text }}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {whole(Math.abs(estimate.balance))}
        </Text>
        <Text variant="caption" tone="muted">
          {showsTaxFirst
            ? I18n.t('tax_relief.hero.chargeable_detail', {
                chargeable: whole(estimate.chargeableIncome),
              })
            : I18n.t('tax_relief.hero.detail', {
                payable: whole(estimate.taxPayable),
                paid: whole(estimate.paid),
              })}
        </Text>
      </>
    );
  }

  // Only a known estimate opens the income page from anywhere on the card.
  // Otherwise the card is a plain View: a disabled Pressable is still one
  // accessibility element, which hid its Add income / Unlock button from
  // VoiceOver and TalkBack.
  const Card = known ? Pressable : View;
  return (
    <Card
      {...(known ? { onPress: openIncome, accessibilityRole: 'button' as const } : {})}
      className="overflow-hidden rounded-3xl border border-success/20 bg-success/10 px-4 pb-4 pt-4"
    >
      <View className="flex-row items-start gap-3">
        <View className="flex-1">
          <Text variant="bodyStrong">{title}</Text>
          {figure}
        </View>
        {action}
        {known ? <ChevronRight size={18} color={themeColors.textMuted} /> : null}
      </View>
      <View className="mt-4 flex-row border-t border-success/15 pt-3">
        <View className="flex-1">
          <Text variant="caption" tone="muted">
            {I18n.t('tax_relief.hero.claimed')}
          </Text>
          <Text variant="heading">{whole(estimate.claimedReliefs)}</Text>
        </View>
        <View className="mx-3 w-px bg-success/15" />
        <View className="flex-1">
          <Text variant="caption" tone="muted">
            {I18n.t('tax_relief.hero.tax_saved')}
          </Text>
          <Text variant="heading" tone={known ? 'default' : 'muted'}>
            {known ? whole(estimate.taxSaved) : hidden}
          </Text>
        </View>
      </View>
    </Card>
  );
}
