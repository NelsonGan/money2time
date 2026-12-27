import { CircleCheck, MessageCircle, Search, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { ClayIcon, FatButton, InfoTooltipButton, Text } from '~/components/ui';
import { DISCORD_URL } from '~/constants/community';
import { useApp } from '~/context/AppContext';
import { useIsFlatIcons } from '~/context/ThemeContext';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { getDeviceRegionCode, I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { foldText } from '~/utils/foldText';
import { dayKeyFromDateLocal } from '~/utils/formatters';

import { TaxPill, TaxSectionLabel } from '../components/TaxUi';
import { TAX_COUNTRIES, taxCountry } from '../countries';
import { copyText, countryText, formName, lineTitle, taxText } from '../lib/copy';
import type { TaxSetupStepProps } from '../lib/country';
import { countryChoices, likelyTaxCountry, OTHER_COUNTRY } from '../lib/countryList';
import { answersWithPay, parseIncome } from '../lib/estimate';
import { formatTaxDate, formatTaxMoney } from '../lib/format';
import { isCalendarYear, taxPeriod } from '../lib/period';
import { linesDropped, takesClaims } from '../lib/rules';
import { selectTaxProfile } from '../lib/selectedProfile';

const t = (key: string, params?: Record<string, string | number>) =>
  I18n.t(`tax_relief.setup.${key}`, params);

interface TaxProfileSetupScreenProps {
  /** Edits this profile's answers; without it, sets up a new profile. */
  profileId?: string;
  onClose: () => void;
}

/**
 * Sets up a tax profile one question at a time: country, year and whose
 * return, then the country's own questions (its module's `setupSteps`), then
 * a review. Editing a profile shows its name and every question on one page
 * instead, with Save.
 */
export function TaxProfileSetupScreen({ profileId, onClose }: TaxProfileSetupScreenProps) {
  const insets = useSafeAreaInsets();
  const themeColors = useThemeColors();
  const isFlatIcons = useIsFlatIcons();
  const { settings, taxProfiles, taxClaims, createTaxProfile, updateTaxProfile } = useApp();
  const { checkLimit } = useProGate();
  const existing = profileId ? taxProfiles.find((profile) => profile.id === profileId) : null;
  // Fixed when opened: editing never turns into a new profile mid-way.
  const [editing] = useState(() => !!profileId);
  const gone = editing && !existing;
  // The profile was deleted while open (on another phone): nothing to edit.
  useEffect(() => {
    if (gone) onClose();
  }, [gone, onClose]);

  // Their own country starts picked and leads the list: step one is a Continue.
  const [ownCountry] = useState(() =>
    likelyTaxCountry(TAX_COUNTRIES, getDeviceRegionCode(), settings.currencyCode),
  );
  const [countryCode, setCountryCode] = useState<string | null>(existing?.country ?? ownCountry);
  const country = taxCountry(countryCode);
  // The oldest year still in its filing season: from January to July people
  // file last year's return, not this year's.
  const defaultYear = useMemo(() => {
    const source = country ?? TAX_COUNTRIES[0];
    if (!source) return new Date().getFullYear();
    const today = dayKeyFromDateLocal(new Date());
    const open = source.years.find((option) => source.filingSeasonEnds(option.year) >= today);
    return open?.year ?? source.years[source.years.length - 1]?.year ?? new Date().getFullYear();
  }, [country]);
  const [year, setYear] = useState<number | null>(existing?.year ?? null);
  const activeYear = year ?? defaultYear;
  const [name, setName] = useState(existing?.name ?? '');
  // Pay typed on the income page makes an employee, who is asked more.
  const [answers, setAnswers] = useState<Record<string, unknown>>(() =>
    existing && country
      ? answersWithPay(country, existing.answers, parseIncome(existing.income))
      : (existing?.answers ?? country?.defaultAnswers() ?? {}),
  );
  const [query, setQuery] = useState('');

  // Before a country is picked, count the first supported one's steps, so the
  // progress bar does not grow once one is.
  const setupSteps = useMemo(
    () =>
      (country ?? TAX_COUNTRIES[0])?.setupSteps.filter(
        (step) => step.asks?.(answers, activeYear) ?? true,
      ) ?? [],
    [country, answers, activeYear],
  );
  const steps = ['country', 'year', ...setupSteps.map((step) => step.key), 'review'];
  const [stepIndex, setStepIndex] = useState(0);
  const stepKey = steps[Math.min(stepIndex, steps.length - 1)] ?? 'country';
  const countryStep = country?.setupSteps.find((step) => step.key === stepKey);

  const profileName = name.trim() || t('default_name');
  const yearLabel = (value: number) =>
    (country ?? TAX_COUNTRIES[0])?.yearLabel(value) ?? String(value);
  const nameTaken = taxProfiles.some(
    (profile) =>
      profile.id !== existing?.id &&
      profile.country === countryCode &&
      profile.year === activeYear &&
      profile.name.trim().toLowerCase() === profileName.toLowerCase(),
  );
  const blocker = country?.blocker(answers) ?? null;
  const canContinue =
    stepKey === 'country'
      ? !!country
      : stepKey === 'year'
        ? !nameTaken
        : stepKey === 'review'
          ? !blocker
          : !blocker || stepKey !== country?.setupSteps[0]?.key;

  const choices = useMemo(
    () =>
      countryChoices(
        TAX_COUNTRIES.map((option) => option.code),
        (code) => taxText(`countries.${code}`),
        I18n.locale ?? 'en',
        ownCountry,
      ),
    [ownCountry],
  );
  const filtered = useMemo(() => {
    const typed = foldText(query);
    return typed ? choices.filter((choice) => foldText(choice.name).includes(typed)) : choices;
  }, [choices, query]);

  const pickCountry = (code: string) => {
    void triggerHaptic('selection');
    if (code === countryCode) return;
    setCountryCode(code);
    setYear(null);
    const picked = taxCountry(code);
    if (picked) setAnswers(picked.defaultAnswers());
  };

  const finish = useCallback(() => {
    if (!country || (editing && !existing)) return;
    if (existing) {
      const save = () => {
        updateTaxProfile(existing.id, { answers, name: profileName });
        onClose();
      };
      // Lines these answers drop (unticking Business, say) take their claims
      // out of the overview and the estimate: say so first. The claims stay,
      // and count again if the answers change back.
      const hidden = linesDropped(
        country.rules(existing.year, existing.answers),
        country.rules(existing.year, answers),
        (key) =>
          taxClaims.some((claim) => claim.profileId === existing.id && claim.reliefKey === key),
      );
      if (hidden.length > 0) {
        Alert.alert(
          t('hidden_claims_title'),
          t('hidden_claims_message', { lines: hidden.map((line) => lineTitle(line)).join(', ') }),
          [
            { text: I18n.t('common.cancel'), style: 'cancel' },
            { text: t('save_anyway'), onPress: save },
          ],
        );
        return;
      }
      save();
      return;
    }
    if (!checkLimit('tax_profiles', taxProfiles.length)) return;
    const id = createTaxProfile({
      country: country.code,
      year: activeYear,
      name: profileName,
      answers,
    });
    selectTaxProfile(id);
    const rules = country.rules(activeYear, answers);
    void trackEvent(AnalyticsEvents.TAX_PROFILE_CREATED, {
      country: country.code,
      year: activeYear,
      form: rules?.form ?? null,
      line_count: rules?.lines.filter(takesClaims).length ?? 0,
    });
    onClose();
  }, [
    activeYear,
    answers,
    checkLimit,
    country,
    createTaxProfile,
    editing,
    existing,
    onClose,
    profileName,
    taxClaims,
    taxProfiles.length,
    updateTaxProfile,
  ]);

  const next = () => {
    if (!canContinue) return;
    if (stepKey === 'review') {
      finish();
      return;
    }
    setStepIndex((index) => Math.min(index + 1, steps.length - 1));
  };
  const back = () => setStepIndex((index) => Math.max(index - 1, 0));

  const requestCountry = (code: string) => {
    void trackEvent(AnalyticsEvents.TAX_COUNTRY_REQUESTED, { country: code });
    void Linking.openURL(DISCORD_URL).catch(() => undefined);
  };

  const selectedChoice = choices.find((choice) => choice.code === countryCode);
  const unsupportedName =
    countryCode === OTHER_COUNTRY
      ? t('other_country')
      : selectedChoice && !selectedChoice.supported
        ? selectedChoice.name
        : null;
  const nothingToClaim = selectedChoice?.nothingToClaim ?? null;

  const renderCountry = () => (
    <View className="gap-3">
      <View className="flex-row items-center gap-2 rounded-2xl border border-border/40 bg-card px-3.5 py-2.5">
        <Search size={18} color={themeColors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('search_countries')}
          placeholderTextColor={themeColors.textMuted}
          className="flex-1 text-[16px] text-foreground"
          style={{ color: themeColors.text }}
          autoCorrect={false}
          accessibilityLabel={t('search_countries')}
        />
      </View>
      {[
        ...filtered,
        {
          code: OTHER_COUNTRY,
          name: t('other_country'),
          flag: null,
          supported: false,
        },
      ].map((choice) => {
        const isOn = choice.code === countryCode;
        return (
          <Pressable
            key={choice.code}
            onPress={() => pickCountry(choice.code)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isOn }}
            className={`flex-row items-center gap-3 rounded-2xl border px-4 py-3 active:opacity-80 ${
              isOn ? 'border-primary/60 bg-primary/10' : 'border-border/40 bg-card'
            }`}
          >
            <Text className="w-8 text-center text-[24px]">{choice.flag ?? '🌐'}</Text>
            <Text variant="body" className={`flex-1 ${isOn ? 'font-semibold' : ''}`}>
              {choice.name}
            </Text>
            <View
              className={`h-5 w-5 items-center justify-center rounded-full border-2 ${
                isOn ? 'border-primary' : 'border-border'
              }`}
            >
              {isOn ? <View className="h-2.5 w-2.5 rounded-full bg-primary" /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );

  const renderName = () => (
    <View className="gap-2">
      <Text variant="bodyStrong">{t('name_label')}</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder={t('name_placeholder')}
        placeholderTextColor={themeColors.textMuted}
        maxLength={40}
        returnKeyType="done"
        className="rounded-2xl border border-border/40 bg-card px-4 py-3 text-[16px] text-foreground"
        style={{ color: themeColors.text }}
        accessibilityLabel={t('name_label')}
      />
      {nameTaken ? (
        <Text variant="caption" tone="error">
          {t('year_taken', { name: profileName, year: yearLabel(activeYear) })}
        </Text>
      ) : null}
    </View>
  );

  const yearHint = (value: number) => {
    const period = taxPeriod(country, value);
    return isCalendarYear(period)
      ? t('year_hint', { year: value, next: value + 1 })
      : taxText('year_hint', {
          start: formatTaxDate(period.start),
          end: formatTaxDate(period.end),
        });
  };

  const renderYear = () => {
    const years = country?.years ?? [];
    return (
      <View className="gap-4">
        <View className="gap-2">
          {years.map((option) => {
            const isOn = option.year === activeYear;
            return (
              <Pressable
                key={option.year}
                onPress={() => {
                  void triggerHaptic('selection');
                  setYear(option.year);
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: isOn }}
                className={`flex-row items-center gap-3 rounded-2xl border px-4 py-3.5 active:opacity-80 ${
                  isOn ? 'border-primary/60 bg-primary/10' : 'border-border/40 bg-card'
                }`}
              >
                <View className="flex-1 gap-0.5">
                  <View className="flex-row items-center gap-2">
                    <Text variant="bodyStrong">{yearLabel(option.year)}</Text>
                    {option.status === 'proposed' ? (
                      <TaxPill label={I18n.t('tax_relief.proposed_badge')} tone="warning" />
                    ) : null}
                  </View>
                  <Text variant="caption" tone="muted">
                    {yearHint(option.year)}
                  </Text>
                </View>
                {isOn ? <CircleCheck size={20} color={themeColors.primary} /> : null}
              </Pressable>
            );
          })}
        </View>
        {renderName()}
      </View>
    );
  };

  const renderReview = () => {
    const rules = country?.rules(activeYear, answers);
    const filing = country?.filing(activeYear, answers);
    if (!country || !rules || !filing) return null;
    // What the answers alone give; what depends on income shows once it is in.
    const given = (effect: 'income' | 'tax') =>
      rules.lines
        .filter((line) => line.kind === 'auto' && (line.effect ?? 'income') === effect)
        .reduce((total, line) => total + (line.autoAmount ?? 0), 0);
    const automatic = Math.min(given('income'), rules.reliefCap ?? Infinity);
    const credits = given('tax');
    const rows: [string, string][] = [
      [
        t('review_form', {
          form: formName(filing),
          date: formatTaxDate(filing.dueDate),
        }),
        '',
      ],
      ...(automatic > 0
        ? ([[t('review_automatic'), formatTaxMoney(automatic, rules.currency)]] as const)
        : []),
      ...(credits > 0
        ? ([
            [countryText(country, 'rebatesLabel'), formatTaxMoney(credits, rules.currency)],
          ] as const)
        : []),
    ].map(([label, value]) => [label, value]);
    return (
      <View className="gap-3">
        <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
          {rows.map(([label, value], index) => (
            <View
              key={label}
              className={`flex-row items-center justify-between px-4 py-3.5 ${
                index > 0 ? 'border-t border-border/20' : ''
              }`}
            >
              <Text variant="body" className="flex-1">
                {label}
              </Text>
              {value ? <Text variant="bodyStrong">{value}</Text> : null}
            </View>
          ))}
        </View>
        {rules.status === 'proposed' ? (
          <View className="flex-row items-center gap-1 px-1">
            <TaxPill label={I18n.t('tax_relief.proposed_badge')} tone="warning" />
            <InfoTooltipButton
              title={I18n.t('tax_relief.proposed_badge')}
              infoTooltip={I18n.t('tax_relief.proposed_info', {
                year: yearLabel(activeYear),
              })}
            />
          </View>
        ) : null}
        {blocker ? (
          <View className="rounded-2xl bg-warning/15 px-4 py-3">
            <Text variant="body">{copyText({ key: blocker })}</Text>
          </View>
        ) : null}
        <Text variant="caption" tone="muted" className="px-1">
          {t('review_edit')}
        </Text>
      </View>
    );
  };

  const title =
    stepKey === 'country'
      ? t('country_title')
      : stepKey === 'year'
        ? t('year_title')
        : stepKey === 'review'
          ? t('review_title')
          : countryStep
            ? I18n.t(countryStep.titleKey)
            : '';
  const subtitle =
    stepKey === 'country'
      ? t('country_subtitle')
      : stepKey === 'year'
        ? ''
        : stepKey === 'review'
          ? t('review_subtitle')
          : countryStep
            ? I18n.t(countryStep.subtitleKey)
            : '';
  const StepComponent = countryStep?.Component as
    | React.ComponentType<TaxSetupStepProps>
    | undefined;
  const isLast = stepKey === 'review';

  if (editing) {
    const flag = choices.find((c) => c.code === country?.code);
    return (
      <KeyboardAvoidingView
        className="flex-1 bg-background"
        style={{ paddingTop: insets.top }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TabletContentContainer style={{ flex: 1 }}>
          <View className="flex-row items-center px-5 pb-2 pt-3">
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                onClose();
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('common.close')}
              className="h-9 w-9 items-center justify-center rounded-full bg-secondary/60 active:opacity-70"
            >
              <X size={18} color={themeColors.text} />
            </Pressable>
          </View>
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}
            keyboardShouldPersistTaps="handled"
          >
            {country ? (
              <View className="mb-2 flex-row items-center gap-2">
                <Text className="text-[16px]">{flag?.flag}</Text>
                <Text variant="caption" tone="muted">
                  {`${yearLabel(activeYear)} · ${flag?.name ?? ''}`}
                </Text>
              </View>
            ) : null}
            <Text variant="display">{I18n.t('tax_relief.edit_profile')}</Text>
            <View className="h-5" />
            {renderName()}
            {setupSteps.map((step) => {
              const Step = step.Component as React.ComponentType<TaxSetupStepProps>;
              return (
                <View key={step.key}>
                  <TaxSectionLabel title={I18n.t(step.titleKey)} />
                  <Step year={activeYear} answers={answers} onChange={setAnswers} />
                </View>
              );
            })}
            {blocker ? (
              <View className="mt-4 rounded-2xl bg-warning/15 px-4 py-3">
                <Text variant="body">{copyText({ key: blocker })}</Text>
              </View>
            ) : null}
          </ScrollView>
          <View
            className="border-t border-border/20 bg-background px-5 pt-3"
            style={{ paddingBottom: Math.max(insets.bottom, 12) }}
          >
            <FatButton
              label={t('save')}
              onPress={finish}
              disabled={!!blocker || nameTaken}
              haptic="success"
            />
          </View>
        </TabletContentContainer>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TabletContentContainer style={{ flex: 1 }}>
        <View className="flex-row items-center gap-3 px-5 pb-2 pt-3">
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              onClose();
            }}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.close')}
            className="h-9 w-9 items-center justify-center rounded-full bg-secondary/60 active:opacity-70"
          >
            <X size={18} color={themeColors.text} />
          </Pressable>
          <View className="flex-1 flex-row gap-1.5">
            {steps.map((key, index) => (
              <View
                key={key}
                className="h-1.5 flex-1 rounded-full"
                style={{
                  backgroundColor:
                    index <= stepIndex ? themeColors.primary : themeColors.surfaceMuted,
                }}
              />
            ))}
          </View>
          <Text variant="caption" tone="muted">
            {t('step', { current: stepIndex + 1, total: steps.length })}
          </Text>
        </View>

        <ScrollView
          key={stepKey}
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: 24,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {country && stepKey !== 'country' ? (
            <View className="mb-2 flex-row items-center gap-2">
              <Text className="text-[16px]">
                {choices.find((c) => c.code === country.code)?.flag}
              </Text>
              <Text variant="caption" tone="muted">
                {`${yearLabel(activeYear)} · ${choices.find((c) => c.code === country.code)?.name ?? ''}`}
              </Text>
            </View>
          ) : null}
          {stepKey === 'country' ? (
            <View className="mb-2 items-center">
              {/* Flat line art needs the tinted disc that clay does without. */}
              {isFlatIcons ? (
                <View className="h-20 w-20 items-center justify-center rounded-full border border-primary/15 bg-primary/10">
                  <ClayIcon name="settings/tax-relief" size={40} flatSize={36} />
                </View>
              ) : (
                <ClayIcon name="settings/tax-relief" size={96} />
              )}
            </View>
          ) : null}
          <Text variant="display">{title}</Text>
          {subtitle ? (
            <Text variant="body" tone="muted" className="mt-1">
              {subtitle}
            </Text>
          ) : null}
          <View className="h-5" />
          {stepKey === 'country' ? renderCountry() : null}
          {stepKey === 'year' ? renderYear() : null}
          {StepComponent ? (
            <StepComponent year={activeYear} answers={answers} onChange={setAnswers} />
          ) : null}
          {isLast ? renderReview() : null}
        </ScrollView>

        <View
          className="gap-2 border-t border-border/20 bg-background px-5 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          {stepKey === 'country' && unsupportedName && nothingToClaim ? (
            <View className="mb-1 gap-2 rounded-2xl bg-primary/10 px-4 py-3">
              <Text variant="bodyStrong">
                {taxText(`${nothingToClaim}_title`, { country: unsupportedName })}
              </Text>
              <Text variant="body" tone="muted">
                {taxText(`${nothingToClaim}_body`)}
              </Text>
            </View>
          ) : stepKey === 'country' && unsupportedName ? (
            <View className="mb-1 gap-2 rounded-2xl bg-primary/10 px-4 py-3">
              <Text variant="bodyStrong">
                {t('unsupported_title', { country: unsupportedName })}
              </Text>
              <Text variant="body" tone="muted">
                {t('unsupported_body')}
              </Text>
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  requestCountry(countryCode ?? OTHER_COUNTRY);
                }}
                accessibilityRole="link"
                className="mt-1 flex-row items-center justify-center gap-2 rounded-2xl border border-primary/60 py-2.5 active:opacity-70"
              >
                <MessageCircle size={18} color={themeColors.primary} />
                <Text variant="bodyStrong" tone="primary">
                  {t('request_discord')}
                </Text>
              </Pressable>
            </View>
          ) : null}
          <FatButton
            label={isLast ? t('create') : t('continue')}
            onPress={next}
            disabled={!canContinue}
            haptic={isLast ? 'success' : 'selection'}
          />
          {stepIndex > 0 ? (
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                back();
              }}
              accessibilityRole="button"
              className="items-center py-2 active:opacity-70"
            >
              <Text variant="bodyStrong" tone="primary">
                {t('back')}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </TabletContentContainer>
    </KeyboardAvoidingView>
  );
}
