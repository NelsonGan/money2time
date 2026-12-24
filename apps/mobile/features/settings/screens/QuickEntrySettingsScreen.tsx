import { Coins, Hand, Landmark, Mic, Plus, Pointer } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { AddActionSheet } from '~/components/navigation/AddActionSheet';
import {
  AccountPickerSheet,
  buildCategoryPickerOptions,
  CategoryEmoji,
  CategoryPickerSheet,
  CurrencyPickerSheet,
  SettingsRow,
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSwitchRow,
  Text,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { pickDefaultAccountId } from '~/features/transactions/lib/entryDefaults';
import {
  type KeywordCategoryKey,
  resolveBucketCategoryIds,
} from '~/features/transactions/utils/categoryKeywords';
import { I18n } from '~/lib/i18n';
import { isSpeechRecognitionAvailable } from '~/services/speechRecognition';
import type { AddButtonAction, Category } from '~/types';
import { isEverydayAccount } from '~/utils/accountBalances';
import { enabledEntryCurrencies, resolvePinnedCurrency } from '~/utils/currency';

interface QuickEntrySettingsScreenProps {
  onBack: () => void;
}

// Icon shown in a default-category row when no category has been chosen yet.
const QUICK_ENTRY_DEFAULT_ICON = 'question-mark';

const BUCKET_KEYS: KeywordCategoryKey[] = [
  'food',
  'groceries',
  'transport',
  'housing',
  'bills',
  'healthcare',
  'shopping',
  'entertainment',
  'education',
  'pets',
  'travel',
  'fitness',
  'gifts',
  'salary',
  'investment',
  'refund',
];

function bucketLabel(key: KeywordCategoryKey): string {
  return I18n.t(`settings.quick_entry.bucket_labels.${key}`);
}

export function QuickEntrySettingsScreen({ onBack }: QuickEntrySettingsScreenProps) {
  const {
    settings,
    accounts: allAccounts,
    accountGroups,
    categories,
    fxCurrencies,
    quickEntryPrefs,
    updateQuickEntryPrefs,
  } = useApp();
  // Quick entries are expenses/income; goals, loans and investments are fed by
  // transfers and make no sense as the default entry account.
  const accounts = useMemo(() => allAccounts.filter(isEverydayAccount), [allAccounts]);
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories],
  );
  const incomeCategories = useMemo(
    () => categories.filter((c) => c.type === 'income'),
    [categories],
  );

  const expensePicker = useMemo(
    () => buildCategoryPickerOptions(expenseCategories),
    [expenseCategories],
  );
  const incomePicker = useMemo(
    () => buildCategoryPickerOptions(incomeCategories),
    [incomeCategories],
  );

  const bucketResolution = useMemo(() => {
    // Resolve per bucket against all categories (some buckets are income-flavored)
    const fromAll = resolveBucketCategoryIds(categories, quickEntryPrefs.categoryMap);
    return fromAll;
  }, [categories, quickEntryPrefs.categoryMap]);

  const categoryById = useMemo(() => {
    const m = new Map<string, Category>();
    categories.forEach((c) => m.set(c.id, c));
    return m;
  }, [categories]);

  const [activeBucket, setActiveBucket] = useState<KeywordCategoryKey | null>(null);
  const [activeDefault, setActiveDefault] = useState<'expense' | 'income' | null>(null);
  const [defaultAccountPickerVisible, setDefaultAccountPickerVisible] = useState(false);
  const [currencyPickerVisible, setCurrencyPickerVisible] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  // Which + gesture (tap = primary, hold = secondary) the action picker maps.
  const [actionPickerSlot, setActionPickerSlot] = useState<'primary' | 'secondary' | null>(null);

  // Currencies the user can pin quick-entry to: reporting + sub-currencies +
  // any currency an account already uses. Only worth showing when there's a
  // real choice (more than one available currency).
  const enabledCurrencies = useMemo(
    () => enabledEntryCurrencies(settings.currencyCode, fxCurrencies, accounts),
    [accounts, fxCurrencies, settings.currencyCode],
  );
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const ok = await isSpeechRecognitionAvailable();
      if (!cancelled) setVoiceSupported(ok);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const isIncomeBucket = (bucket: KeywordCategoryKey) =>
    bucket === 'salary' || bucket === 'investment' || bucket === 'refund';

  const handlePickBucketCategory = useCallback(
    (categoryId: string) => {
      if (!activeBucket) return;
      const nextMap = { ...quickEntryPrefs.categoryMap, [activeBucket]: categoryId };
      updateQuickEntryPrefs({ categoryMap: nextMap });
      setActiveBucket(null);
    },
    [activeBucket, quickEntryPrefs.categoryMap, updateQuickEntryPrefs],
  );

  const handlePickDefault = useCallback(
    (categoryId: string) => {
      if (activeDefault === 'expense') {
        updateQuickEntryPrefs({ defaultExpenseCategoryId: categoryId });
      } else if (activeDefault === 'income') {
        updateQuickEntryPrefs({ defaultIncomeCategoryId: categoryId });
      }
      setActiveDefault(null);
    },
    [activeDefault, updateQuickEntryPrefs],
  );

  const handlePickDefaultAccount = useCallback(
    (accountId: string) => {
      updateQuickEntryPrefs({ defaultAccountId: accountId });
      setDefaultAccountPickerVisible(false);
    },
    [updateQuickEntryPrefs],
  );

  const handlePickDefaultCurrency = useCallback(
    (code: string) => {
      updateQuickEntryPrefs({ defaultCurrency: code });
      setCurrencyPickerVisible(false);
    },
    [updateQuickEntryPrefs],
  );

  const handlePickAddAction = useCallback(
    (action: AddButtonAction | 'none') => {
      if (actionPickerSlot === 'primary') {
        // The tap gesture always runs an action, so 'none' isn't offered there.
        if (action !== 'none') updateQuickEntryPrefs({ addPrimaryAction: action });
      } else if (actionPickerSlot === 'secondary') {
        updateQuickEntryPrefs({ addSecondaryAction: action });
      }
      setActionPickerSlot(null);
    },
    [actionPickerSlot, updateQuickEntryPrefs],
  );

  const pinnedCurrency = resolvePinnedCurrency(quickEntryPrefs.defaultCurrency, enabledCurrencies);

  // The same account the entry flows resolve at runtime (the saved default
  // unless it was archived, else the first live account), so the row displays
  // the account that will actually be charged.
  const defaultAccount = useMemo(() => {
    const id = pickDefaultAccountId(accounts, quickEntryPrefs.defaultAccountId);
    return id ? (accounts.find((a) => a.id === id) ?? null) : null;
  }, [accounts, quickEntryPrefs.defaultAccountId]);

  const defaultExpenseCategory = quickEntryPrefs.defaultExpenseCategoryId
    ? (categoryById.get(quickEntryPrefs.defaultExpenseCategoryId) ?? null)
    : null;
  const defaultIncomeCategory = quickEntryPrefs.defaultIncomeCategoryId
    ? (categoryById.get(quickEntryPrefs.defaultIncomeCategoryId) ?? null)
    : null;

  const renderRow = (
    title: string,
    mapped: Category | null,
    fallbackLabel: string,
    onPress: () => void,
    badge?: string,
    /** A fallback too long for the end of the row goes under the title. */
    fallbackBelow = false,
  ) => {
    const parent = mapped?.parentId ? (categoryById.get(mapped.parentId) ?? null) : null;
    const categoryLabel = mapped
      ? parent
        ? `${parent.name} • ${mapped.name}`
        : mapped.name
      : fallbackLabel;
    return (
      <SettingsRow
        key={title}
        leading={
          <CategoryEmoji
            icon={mapped?.icon || QUICK_ENTRY_DEFAULT_ICON}
            parentIcon={parent?.icon}
            size={20}
          />
        }
        label={title}
        value={!mapped && fallbackBelow ? undefined : categoryLabel}
        detail={!mapped && fallbackBelow ? fallbackLabel : undefined}
        onPress={onPress}
      >
        {badge ? (
          <View className="rounded-lg bg-primary/15 px-1.5 py-0.5">
            <Text variant="label" tone="primary" className="text-[10px]">
              {badge}
            </Text>
          </View>
        ) : null}
      </SettingsRow>
    );
  };

  return (
    <SettingsRowsPage
      title={I18n.t('settings.quick_entry.title')}
      onBack={onBack}
      overlay={
        <>
          <CategoryPickerSheet
            visible={activeBucket !== null}
            parents={
              activeBucket && isIncomeBucket(activeBucket)
                ? incomePicker.parents
                : expensePicker.parents
            }
            childByParent={
              activeBucket && isIncomeBucket(activeBucket)
                ? incomePicker.childByParent
                : expensePicker.childByParent
            }
            selectedCategoryId={activeBucket ? (bucketResolution.get(activeBucket) ?? null) : null}
            onSelect={handlePickBucketCategory}
            onClose={() => setActiveBucket(null)}
            allowParentSelection
          />

          <CategoryPickerSheet
            visible={activeDefault !== null}
            parents={activeDefault === 'income' ? incomePicker.parents : expensePicker.parents}
            childByParent={
              activeDefault === 'income' ? incomePicker.childByParent : expensePicker.childByParent
            }
            selectedCategoryId={
              activeDefault === 'expense'
                ? quickEntryPrefs.defaultExpenseCategoryId
                : activeDefault === 'income'
                  ? quickEntryPrefs.defaultIncomeCategoryId
                  : null
            }
            onSelect={handlePickDefault}
            onClose={() => setActiveDefault(null)}
            allowParentSelection
          />

          <AccountPickerSheet
            visible={defaultAccountPickerVisible}
            accounts={accounts}
            accountGroups={accountGroups}
            selectedAccountId={defaultAccount?.id ?? null}
            onSelect={handlePickDefaultAccount}
            onClose={() => setDefaultAccountPickerVisible(false)}
          />

          <CurrencyPickerSheet
            visible={currencyPickerVisible}
            onClose={() => setCurrencyPickerVisible(false)}
            onSelect={handlePickDefaultCurrency}
            selectedCode={pinnedCurrency ?? settings.currencyCode}
            restrictToCodes={enabledCurrencies}
            title={I18n.t('settings.quick_entry.default_currency_label')}
            footer={
              pinnedCurrency ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    updateQuickEntryPrefs({ defaultCurrency: null });
                    setCurrencyPickerVisible(false);
                  }}
                  className="min-h-[44px] items-center justify-center active:opacity-60"
                >
                  <Text variant="bodyStrong" tone="primary">
                    {I18n.t('settings.quick_entry.default_currency_auto')}
                  </Text>
                </Pressable>
              ) : null
            }
          />

          <AddActionSheet
            visible={actionPickerSlot !== null}
            onClose={() => setActionPickerSlot(null)}
            mode="pick"
            voiceAvailable={voiceSupported}
            title={I18n.t(
              actionPickerSlot === 'secondary'
                ? 'settings.quick_entry.add_button.hold_label'
                : 'settings.quick_entry.add_button.tap_label',
            )}
            pickAllowNone={actionPickerSlot === 'secondary'}
            pickSelected={
              actionPickerSlot === 'secondary'
                ? quickEntryPrefs.addSecondaryAction
                : quickEntryPrefs.addPrimaryAction
            }
            onPickAction={handlePickAddAction}
          />
        </>
      }
    >
      <SettingsRowGroup title={I18n.t('settings.quick_entry.add_button.section_title')}>
        <SettingsSwitchRow
          icon={Plus}
          label={I18n.t('settings.quick_entry.add_button.sheet_label')}
          info={I18n.t('settings.quick_entry.add_button.sheet_subtitle')}
          value={quickEntryPrefs.addUseActionSheet}
          onValueChange={(value) => updateQuickEntryPrefs({ addUseActionSheet: value })}
        />
        {quickEntryPrefs.addUseActionSheet ? null : (
          <SettingsRow
            icon={Pointer}
            label={I18n.t('settings.quick_entry.add_button.tap_label')}
            value={I18n.t(
              `settings.quick_entry.add_button.action_${quickEntryPrefs.addPrimaryAction}`,
            )}
            onPress={() => setActionPickerSlot('primary')}
          />
        )}
        {quickEntryPrefs.addUseActionSheet ? null : (
          <SettingsRow
            icon={Hand}
            label={I18n.t('settings.quick_entry.add_button.hold_label')}
            value={I18n.t(
              `settings.quick_entry.add_button.action_${quickEntryPrefs.addSecondaryAction}`,
            )}
            onPress={() => setActionPickerSlot('secondary')}
          />
        )}
      </SettingsRowGroup>

      <SettingsRowGroup title={I18n.t('settings.quick_entry.default_account_section')}>
        <SettingsRow
          icon={Landmark}
          label={I18n.t('settings.quick_entry.default_account_label')}
          value={defaultAccount?.name}
          onPress={() => setDefaultAccountPickerVisible(true)}
        />
        {enabledCurrencies.length > 1 ? (
          <SettingsRow
            icon={Coins}
            label={I18n.t('settings.quick_entry.default_currency_label')}
            value={pinnedCurrency ?? undefined}
            detail={
              pinnedCurrency ? undefined : I18n.t('settings.quick_entry.default_currency_auto')
            }
            onPress={() => setCurrencyPickerVisible(true)}
          />
        ) : null}
      </SettingsRowGroup>

      {voiceSupported ? (
        <SettingsRowGroup title={I18n.t('settings.quick_entry.voice.section_title')}>
          <SettingsSwitchRow
            icon={Mic}
            label={I18n.t('settings.quick_entry.voice.skip_confirmation_label')}
            info={I18n.t('settings.quick_entry.voice.skip_confirmation_subtitle')}
            value={quickEntryPrefs.voiceSkipConfirmation}
            onValueChange={(value) => updateQuickEntryPrefs({ voiceSkipConfirmation: value })}
          />
        </SettingsRowGroup>
      ) : null}

      {(['expense', 'income'] as const).map((section) => {
        const isIncome = section === 'income';
        return (
          <SettingsRowGroup
            key={section}
            title={I18n.t(
              isIncome
                ? 'settings.quick_entry.section_income'
                : 'settings.quick_entry.section_expense',
            )}
          >
            {renderRow(
              I18n.t('settings.quick_entry.default_row'),
              isIncome ? defaultIncomeCategory : defaultExpenseCategory,
              I18n.t('settings.quick_entry.no_default'),
              () => setActiveDefault(section),
              undefined,
              true,
            )}
            {BUCKET_KEYS.filter((key) => isIncomeBucket(key) === isIncome).map((bucketKey) => {
              const resolvedId = bucketResolution.get(bucketKey) ?? null;
              const isOverride = quickEntryPrefs.categoryMap[bucketKey] != null;
              return renderRow(
                bucketLabel(bucketKey),
                resolvedId ? (categoryById.get(resolvedId) ?? null) : null,
                I18n.t('settings.quick_entry.unmapped'),
                () => setActiveBucket(bucketKey),
                isOverride ? I18n.t('settings.quick_entry.custom_badge') : undefined,
              );
            })}
          </SettingsRowGroup>
        );
      })}
    </SettingsRowsPage>
  );
}
