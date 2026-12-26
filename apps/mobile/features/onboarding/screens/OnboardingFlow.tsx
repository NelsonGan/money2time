import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler, Platform, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import {
  DEFAULT_WAGE_CONFIG,
  ONBOARDING_MINIMAL_EXPENSE_CATEGORIES,
} from '~/constants/appDefaults';
import { useApp } from '~/context/AppContext';
import { DEFAULT_INSTALMENT_CHOICE } from '~/features/instalments/components/InstalmentSheet';
import { type MoneyPage, serializeMoneyPages } from '~/features/money/lib/moneyPages';
import { OnboardingTopBar } from '~/features/onboarding/components/OnboardingTopBar';
import { useApplySetup } from '~/features/onboarding/hooks/useApplySetup';
import { MAX_FEATURES, orderWithPicks } from '~/features/onboarding/lib/features';
import { defaultPayFrom, type SetupDrafts } from '~/features/onboarding/lib/setupDrafts';
import {
  resolveStarterCountry,
  starterAccountSeeds,
  type StarterSelection,
} from '~/features/onboarding/lib/starterAccounts';
import { MAX_STARTER_INVESTMENTS } from '~/features/onboarding/lib/starterInvestments';
import { wageConfigOf } from '~/features/settings/lib/wageMonths';
import { TAX_COUNTRIES } from '~/features/taxRelief/countries';
import { useSaveSoon } from '~/hooks/useSaveSoon';
import { getDeviceRegionCode, I18n, setAppLocale } from '~/lib/i18n';
import { AnalyticsEvents, setUserProperties, trackEvent } from '~/services/analytics';
import {
  ensureGoogleSession,
  isGoogleDriveConfigured,
  isTargetAvailable,
  signInWithGoogle,
} from '~/services/autoBackup';
import { triggerHaptic } from '~/services/haptics';
import { requestPermissions } from '~/services/notifications';
import { type WageConfig } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { isEverydayAccount } from '~/utils/accountBalances';
import { getErrorMessage } from '~/utils/errorHandling';
import { financialMonthKeyForDate, monthCycleOf } from '~/utils/financialMonth';
import { dayKeyFromDateLocal } from '~/utils/formatters';

import { initialStarterSelections, OnboardingAccountsStep } from './OnboardingAccountsStep';
import { OnboardingAutomationsStep } from './OnboardingAutomationsStep';
import { OnboardingBackupStep } from './OnboardingBackupStep';
import { OnboardingBudgetStep } from './OnboardingBudgetStep';
import { OnboardingFeaturesStep } from './OnboardingFeaturesStep';
import { OnboardingGoalStep } from './OnboardingGoalStep';
import { OnboardingIncomeStep } from './OnboardingIncomeStep';
import { OnboardingInstalmentsStep } from './OnboardingInstalmentsStep';
import { OnboardingInvestmentsStep } from './OnboardingInvestmentsStep';
import { OnboardingItemsStep } from './OnboardingItemsStep';
import { OnboardingNotificationsStep } from './OnboardingNotificationsStep';
import { OnboardingPreferencesStep } from './OnboardingPreferencesStep';
import { OnboardingRecurringStep } from './OnboardingRecurringStep';
import { type AcquisitionSource, OnboardingSourceStep } from './OnboardingSourceStep';
import { OnboardingTaxReliefStep } from './OnboardingTaxReliefStep';
import { OnboardingWelcomeStep } from './OnboardingWelcomeStep';

/** Before and after the picked features, which bring a step each. */
const FIRST_STEPS = ['welcome', 'basics', 'wage', 'features'] as const;
const LAST_STEPS = ['automations', 'backup', 'source', 'notifications'] as const;

type OnboardingStepId = (typeof FIRST_STEPS)[number] | MoneyPage | (typeof LAST_STEPS)[number];

interface OnboardingFlowProps {
  onComplete: () => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const {
    settings,
    accounts,
    categories,
    recurringRules,
    budgetTemplates,
    instalmentPlans,
    taxProfiles,
    items,
    currentMonthWage,
    completeOnboarding,
    updateSettings,
    updateWageConfigForMonth,
  } = useApp();

  const [step, setStep] = useState<OnboardingStepId>('welcome');
  // Language and currency show at once, from here, and are saved a moment later.
  const [basics, setBasics] = useState({
    locale: settings.locale,
    currencyCode: settings.currencyCode,
    currencySymbol: settings.currencySymbol,
  });
  const { saveSoon, saveNow } = useSaveSoon(updateSettings);
  const pickBasics = (changes: Partial<typeof basics>) => {
    setBasics((current) => ({ ...current, ...changes }));
    saveSoon(changes);
  };
  const [acquisitionSource, setAcquisitionSource] = useState<AcquisitionSource | null>(null);
  // The financial month, the one `currentMonthWage` and Settings › Hourly
  // value read: with a cycle starting on the 25th, the 20th belongs to the
  // month before.
  const monthCycle = monthCycleOf(settings);
  const currentMonth = useMemo(
    () => financialMonthKeyForDate(new Date(), monthCycle),
    [monthCycle],
  );

  // The income step edits a draft; it is saved when the user continues, never
  // on each keystroke.
  const [wageDraft, setWageDraft] = useState<WageConfig>(() =>
    currentMonthWage && currentMonthWage.wageAmount > 0
      ? wageConfigOf(currentMonthWage)
      : { ...DEFAULT_WAGE_CONFIG },
  );
  const savedHourlyRate = currentMonthWage?.trueHourlyRate ?? 0;

  // The money pages picked, in order, and what their steps hold. Kept here so
  // going back and forth keeps them; saved when onboarding finishes.
  const [storedOrder] = useState(settings.moneyPagesJson);
  const [features, setFeatures] = useState<MoneyPage[]>(['accounts']);
  const [skipped, setSkipped] = useState<ReadonlySet<MoneyPage>>(new Set());
  const [starterSelections, setStarterSelections] =
    useState<StarterSelection[]>(initialStarterSelections);
  const [investmentSelections, setInvestmentSelections] = useState<StarterSelection[]>([]);
  const [drafts, setDrafts] = useState<SetupDrafts>(() => ({
    recurring: [],
    goals: { name: '', icon: '', target: '' },
    budget: {},
    instalments: {
      name: '',
      total: '',
      ...DEFAULT_INSTALMENT_CHOICE,
      firstPayment: dayKeyFromDateLocal(new Date()),
    },
    taxRelief: { country: null, year: null },
    items: [],
  }));
  const setDraft = <Page extends keyof SetupDrafts>(page: Page, draft: SetupDrafts[Page]) =>
    setDrafts((current) => ({ ...current, [page]: draft }));

  // A replay from Settings leaves out the step of what is there already.
  const everydayAccounts = accounts.filter(
    (account) => isEverydayAccount(account) && !isAccountArchived(account),
  );
  const hasData: Record<MoneyPage, boolean> = {
    accounts: everydayAccounts.length > 0,
    investments: accounts.some(({ type }) => type === 'investment'),
    recurring: recurringRules.length > 0,
    goals: accounts.some(({ type }) => type === 'goal'),
    budget: budgetTemplates.length > 0,
    instalments: instalmentPlans.length > 0,
    taxRelief: taxProfiles.length > 0,
    items: items.length > 0,
  };
  const featureSteps = features.filter((page) => !hasData[page]);
  const steps: OnboardingStepId[] = [...FIRST_STEPS, ...featureSteps, ...LAST_STEPS];
  // Both steps open on the user's own country, which follows the currency
  // picked in basics until the flag picks another one.
  const [pickedStarterCountry, setPickedStarterCountry] = useState<string | null>(null);
  const ownCountry = useMemo(
    () =>
      resolveStarterCountry({
        currencyCode: settings.currencyCode,
        regionCode: getDeviceRegionCode(),
      }),
    [settings.currencyCode],
  );
  const starterCountry = pickedStarterCountry ?? ownCountry;
  const handleStarterCountryChange = (country: string) => {
    // Picking the country it already shows keeps it following the currency.
    setPickedStarterCountry(country === ownCountry ? null : country);
  };

  // What subscriptions and instalments are paid from: an account that is there,
  // or one of the accounts step's, which go by name until they are created.
  const seedNames = {
    cash: I18n.t('onboarding.accounts.cash'),
    card: (name: string) => I18n.t('onboarding.accounts.card_name', { name }),
  };
  const starterSeeds = starterAccountSeeds(starterSelections, seedNames);
  const payingAccounts = hasData.accounts
    ? everydayAccounts.map((account) => ({ ...account, value: account.id }))
    : starterSeeds.map((seed) => ({ ...seed, value: seed.name }));
  const [pickedPayFrom, setPickedPayFrom] = useState<string | null>(null);
  const payFrom = {
    options: payingAccounts.map(({ value, name }) => ({ value, label: name })),
    value: payingAccounts.some(({ value }) => value === pickedPayFrom)
      ? pickedPayFrom
      : defaultPayFrom(payingAccounts),
    onChange: setPickedPayFrom,
  };
  const ownExpenseCategories = categories.filter(
    ({ type, parentId }) => type === 'expense' && !parentId,
  );
  const budgetCategories = ownExpenseCategories.length
    ? ownExpenseCategories.map(({ id, name, icon }) => ({ key: id, name, icon }))
    : ONBOARDING_MINIMAL_EXPENSE_CATEGORIES.map(({ name, icon }) => ({ key: name, name, icon }));
  // The tax country follows the money picked in basics, then the phone's region.
  const taxDraft = {
    ...drafts.taxRelief,
    country:
      drafts.taxRelief.country ??
      (
        TAX_COUNTRIES.find(({ currency }) => currency === settings.currencyCode) ??
        TAX_COUNTRIES.find(({ code }) => code === getDeviceRegionCode())
      )?.code ??
      null,
  };

  // The welcome page has no top bar, so the bar counts the steps after it.
  const stepIndex = steps.indexOf(step);
  // Until the features are picked it counts as many as there could be, so a
  // tap on one never moves the bar back.
  const unpicked = stepIndex <= steps.indexOf('features') ? MAX_FEATURES - features.length : 0;
  const goTo = (offset: 1 | -1) => {
    saveNow();
    const next = steps[steps.indexOf(step) + offset];
    if (next) setStep(next);
  };
  const goNext = () => goTo(1);
  const goBackRef = useRef(() => {});
  goBackRef.current = () => goTo(-1);
  const goBack = useCallback(() => goBackRef.current(), []);

  /** Leaves a feature's step, keeping whether it was skipped. */
  const leaveFeature = (page: MoneyPage, properties: Record<string, string | number | boolean>) => {
    const isSkip = properties.skipped === true;
    setSkipped((current) => {
      const next = new Set(current);
      if (isSkip) next.add(page);
      else next.delete(page);
      return next;
    });
    void trackEvent(AnalyticsEvents.ONBOARDING_STEP_COMPLETED, { step: page, ...properties });
    // The logo pickers open on the country the step ended on, so a country
    // browsed before onboarding does not outlive it.
    if (
      (page === 'accounts' || page === 'investments') &&
      settings.accountLogoCountry !== starterCountry
    ) {
      updateSettings({ accountLogoCountry: starterCountry });
    }
    goNext();
  };
  /** What every feature step but Accounts and Investments is given. */
  const setupStep = <Page extends keyof SetupDrafts>(page: Page) => ({
    currency: settings.currencyCode,
    onBack: goBack,
    onContinue: () => leaveFeature(page, { skipped: false }),
    onSkip: () => leaveFeature(page, { skipped: true }),
  });

  // Android's back button and back gesture go to the previous step, as the
  // chevron does; they used to close the app mid-setup. On the welcome page
  // they still leave the app.
  useEffect(() => {
    if (step === 'welcome') return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack();
      return true;
    });
    return () => subscription.remove();
  }, [goBack, step]);

  const handleEnableBackup = useCallback(async () => {
    const target = Platform.OS === 'ios' ? 'icloud' : 'googleDrive';
    try {
      // Whether the destination is ready to receive a backup right now.
      let readyToBackUp = true;

      if (target === 'icloud') {
        // iCloud sign-in is a system-level action the app can't trigger, so we
        // never block onboarding on it. Turn backup on regardless; the
        // foreground auto-backup trigger in AppContext runs the first backup as
        // soon as iCloud Drive becomes available.
        readyToBackUp = await isTargetAvailable('icloud');
      } else {
        if (!isGoogleDriveConfigured()) {
          Alert.alert(
            I18n.t('auto_backup.google_drive_unconfigured_title'),
            I18n.t('auto_backup.google_drive_unconfigured_message'),
          );
          return;
        }
        // Google sign-in IS app-triggerable, so prompt for it inline. Bail only
        // if the user cancels or it errors out.
        if (!(await ensureGoogleSession())) {
          const result = await signInWithGoogle();
          if (!result.ok) {
            if (result.reason !== 'cancelled') {
              Alert.alert(
                I18n.t('auto_backup.google_drive_sign_in_failed_title'),
                result.message ?? '',
              );
            }
            return;
          }
        }
      }

      updateSettings({ autoBackupEnabled: true, autoBackupTarget: target });
      void triggerHaptic('success');
      void trackEvent(AnalyticsEvents.ONBOARDING_BACKUP_ENABLED, {
        target,
        pending: !readyToBackUp,
      });

      // Deliberately no immediate backup here. This step runs before any data
      // exists, so forcing one would upload an empty snapshot and stamp
      // lastAutoBackupAt — suppressing the real first backup for a day. The
      // due-based auto-backup in AppContext picks it up once onboarding leaves
      // the user with data, then follows the daily cadence.
      if (!readyToBackUp) {
        // iCloud not signed in yet — let the user know backup is on and will
        // start once they enable iCloud Drive, then advance anyway.
        Alert.alert(
          I18n.t('onboarding.backup.icloud_pending_title'),
          I18n.t('onboarding.backup.icloud_pending_message'),
        );
      }
      setStep('source');
    } catch (error) {
      void triggerHaptic('error');
      Alert.alert(I18n.t('errors.generic_operation_failed'), getErrorMessage(error));
    }
  }, [updateSettings]);

  const handleSkipBackup = useCallback(() => {
    void trackEvent(AnalyticsEvents.ONBOARDING_BACKUP_SKIPPED, {
      target: Platform.OS === 'ios' ? 'icloud' : 'googleDrive',
    });
    setStep('source');
  }, []);

  const handleSourceContinue = useCallback(() => {
    if (!acquisitionSource) return;
    void trackEvent(AnalyticsEvents.ONBOARDING_SOURCE_SELECTED, { source: acquisitionSource });
    // Stamp the answer on the PostHog person profile so cohorts can be broken
    // down by acquisition channel.
    void setUserProperties({ acquisition_source: acquisitionSource });
    setStep('notifications');
  }, [acquisitionSource]);

  // Enable awaits the permission prompt, so a quick second tap would finish
  // onboarding (and send its events) twice.
  const enablingRef = useRef(false);
  const finishingRef = useRef(false);
  const applySetup = useApplySetup();
  const handleFinish = () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    try {
      const finished = featureSteps.filter((page) => !skipped.has(page));
      const result = completeOnboarding({
        starterAccounts: finished.includes('accounts') ? starterSeeds : undefined,
        starterInvestments: finished.includes('investments')
          ? starterAccountSeeds(investmentSelections, seedNames, MAX_STARTER_INVESTMENTS)
          : undefined,
      });
      applySetup({
        pages: new Set(finished),
        drafts: { ...drafts, taxRelief: taxDraft },
        currency: settings.currencyCode,
        payFrom: payFrom.value,
        accounts: result.accounts,
        categories: result.categories,
      });

      if (result.createdCategories > 0 || result.createdAccounts > 0) {
        void triggerHaptic('success');
      } else {
        void triggerHaptic('selection');
      }
      onComplete();
    } catch (error) {
      finishingRef.current = false;
      void triggerHaptic('error');
      Alert.alert(I18n.t('errors.generic_operation_failed'), getErrorMessage(error));
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <TabletContentContainer style={{ flex: 1 }}>
        {/* The welcome page keeps the bar's height empty, so its title sits
            where every later step's does. */}
        {step === 'welcome' ? (
          <View className="h-12" />
        ) : (
          <OnboardingTopBar step={stepIndex} total={steps.length - 1 + unpicked} onBack={goBack} />
        )}

        <Animated.View entering={FadeIn.duration(300)} className="flex-1" key={`step-${step}`}>
          {step === 'welcome' && (
            <OnboardingWelcomeStep
              currencyCode={settings.currencyCode}
              currencySymbol={settings.currencySymbol}
              onGetStarted={() => {
                void trackEvent(AnalyticsEvents.ONBOARDING_STARTED);
                goNext();
              }}
            />
          )}

          {step === 'basics' && (
            <OnboardingPreferencesStep
              locale={basics.locale}
              currencyCode={basics.currencyCode}
              currencySymbol={basics.currencySymbol}
              themeColor={settings.themeColor}
              onLocaleChange={(locale) => {
                setAppLocale(locale);
                pickBasics({ locale });
              }}
              onCurrencyChange={({ code, symbol }) => {
                pickBasics({ currencyCode: code, currencySymbol: symbol });
              }}
              onThemeColorChange={(themeColor) => {
                // Together with a language still waiting: on its own it would
                // put the page back in the saved one.
                saveSoon({ themeColor });
                saveNow();
              }}
              onBack={goBack}
              onContinue={() => {
                void trackEvent(AnalyticsEvents.ONBOARDING_STEP_COMPLETED, {
                  step: 'basics',
                  currency_code: basics.currencyCode,
                });
                goNext();
              }}
            />
          )}

          {step === 'wage' && (
            <OnboardingIncomeStep
              config={wageDraft}
              currencySymbol={settings.currencySymbol}
              currency={settings.currencyCode}
              onChange={setWageDraft}
              onBack={goBack}
              onContinue={() => {
                updateWageConfigForMonth(currentMonth, wageDraft);
                void trackEvent(AnalyticsEvents.ONBOARDING_STEP_COMPLETED, {
                  step: 'wage',
                  wage_set: true,
                  wage_type: wageDraft.wageType,
                });
                goNext();
              }}
              onSkip={() => {
                void trackEvent(AnalyticsEvents.ONBOARDING_STEP_COMPLETED, {
                  step: 'wage',
                  wage_set: savedHourlyRate > 0,
                });
                goNext();
              }}
            />
          )}

          {step === 'features' && (
            <OnboardingFeaturesStep
              picked={features}
              onChange={setFeatures}
              onBack={goBack}
              onContinue={() => {
                updateSettings({
                  moneyPagesJson: serializeMoneyPages(orderWithPicks(features, storedOrder)),
                });
                void trackEvent(AnalyticsEvents.ONBOARDING_STEP_COMPLETED, {
                  step: 'features',
                  features: features.join(','),
                });
                goNext();
              }}
            />
          )}

          {step === 'accounts' && (
            <OnboardingAccountsStep
              country={starterCountry}
              onCountryChange={handleStarterCountryChange}
              selections={starterSelections}
              onSelectionsChange={setStarterSelections}
              onBack={goBack}
              onContinue={() =>
                leaveFeature('accounts', {
                  accounts_added: starterSelections.length,
                  account_country: starterCountry,
                  skipped: false,
                })
              }
            />
          )}

          {step === 'investments' && (
            <OnboardingInvestmentsStep
              country={starterCountry}
              onCountryChange={handleStarterCountryChange}
              selections={investmentSelections}
              onSelectionsChange={setInvestmentSelections}
              onBack={goBack}
              onContinue={() =>
                leaveFeature('investments', {
                  accounts_added: investmentSelections.length,
                  account_country: starterCountry,
                  skipped: false,
                })
              }
              onSkip={() =>
                leaveFeature('investments', {
                  accounts_added: 0,
                  account_country: starterCountry,
                  skipped: true,
                })
              }
            />
          )}

          {step === 'recurring' && (
            <OnboardingRecurringStep
              {...setupStep('recurring')}
              picks={drafts.recurring}
              onPicksChange={(picks) => setDraft('recurring', picks)}
              payFrom={payFrom}
            />
          )}

          {step === 'goals' && (
            <OnboardingGoalStep
              {...setupStep('goals')}
              draft={drafts.goals}
              onChange={(draft) => setDraft('goals', draft)}
            />
          )}

          {step === 'budget' && (
            <OnboardingBudgetStep
              {...setupStep('budget')}
              categories={budgetCategories}
              draft={drafts.budget}
              onChange={(draft) => setDraft('budget', draft)}
            />
          )}

          {step === 'instalments' && (
            <OnboardingInstalmentsStep
              {...setupStep('instalments')}
              draft={drafts.instalments}
              onChange={(draft) => setDraft('instalments', draft)}
              payFrom={payFrom}
            />
          )}

          {step === 'taxRelief' && (
            <OnboardingTaxReliefStep
              {...setupStep('taxRelief')}
              draft={taxDraft}
              onChange={(draft) => setDraft('taxRelief', draft)}
            />
          )}

          {step === 'items' && (
            <OnboardingItemsStep
              {...setupStep('items')}
              picks={drafts.items}
              onPicksChange={(picks) => setDraft('items', picks)}
            />
          )}

          {step === 'automations' && (
            <OnboardingAutomationsStep
              onBack={goBack}
              onContinue={() => {
                void trackEvent(AnalyticsEvents.ONBOARDING_STEP_COMPLETED, {
                  step: 'automations',
                });
                setStep('backup');
              }}
            />
          )}

          {step === 'backup' && (
            <OnboardingBackupStep
              onEnable={() => {
                void handleEnableBackup();
              }}
              onSkip={handleSkipBackup}
              onBack={goBack}
            />
          )}

          {step === 'source' && (
            <OnboardingSourceStep
              selected={acquisitionSource}
              onSelect={setAcquisitionSource}
              onBack={goBack}
              onContinue={handleSourceContinue}
            />
          )}

          {step === 'notifications' && (
            <OnboardingNotificationsStep
              onEnable={async () => {
                if (enablingRef.current || finishingRef.current) return;
                enablingRef.current = true;
                // Tapping enable is not a grant: the OS prompt that follows can
                // still be declined, and only the answer says who can be reached.
                const permission = await requestPermissions().catch(() => 'error' as const);
                void trackEvent(AnalyticsEvents.ONBOARDING_NOTIFICATIONS_ENABLED, { permission });
                enablingRef.current = false;
                handleFinish();
              }}
              onSkip={() => {
                if (enablingRef.current || finishingRef.current) return;
                void trackEvent(AnalyticsEvents.ONBOARDING_NOTIFICATIONS_SKIPPED);
                handleFinish();
              }}
              onBack={goBack}
            />
          )}
        </Animated.View>
      </TabletContentContainer>
    </SafeAreaView>
  );
}
