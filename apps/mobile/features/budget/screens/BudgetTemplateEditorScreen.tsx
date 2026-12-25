import { SmilePlus, X } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  CategoryEmoji,
  FormFieldError,
  InfoTooltipButton,
  Input,
  SegmentedToggle,
  SettingsHeader,
  Text,
  useFormValidation,
} from '~/components/ui';
import { useApp, useTransactions } from '~/context/AppContext';
import {
  AllocationCategoryList,
  AllocationFooter,
  AllocationOptionRow,
  allocationSaveErrors,
  useAllocationFormScroller,
} from '~/features/budget/components/AllocationEditor';
import { BudgetTotalField } from '~/features/budget/components/BudgetTotalField';
import {
  type OpenCategoryAllocationParams,
  useAllocationDraft,
} from '~/features/budget/hooks/useAllocationDraft';
import { allocationText } from '~/features/budget/lib/allocationAmount';
import {
  budgetCurrencyOf,
  budgetRateToFreeze,
  storedBudgetCurrency,
  withBudgetCurrency,
} from '~/features/budget/lib/budgetCurrency';
import { computeBackPopulateRange } from '~/features/budget/lib/budgetMath';
import { BUDGET_PERIODS } from '~/features/budget/lib/budgetPeriods';
import {
  budgetPeriodName,
  budgetPeriodStartHint,
  budgetSpanLabels,
} from '~/features/budget/lib/format';
import type { CategoryIconPickerSession } from '~/features/settings/lib/categoryIconPickerBridge';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { BudgetPeriod } from '~/types';
import { monthCycleOf } from '~/utils/financialMonth';

interface BudgetTemplateEditorScreenProps {
  templateId?: string;
  duplicateFromId?: string;
  /** A new template's starting period (the budget page's current one). */
  initialPeriod?: BudgetPeriod;
  /** Pushes the full-page per-category allocation editor. */
  onOpenCategoryAllocation: (params: OpenCategoryAllocationParams) => void;
  /** Pushes the shared icon picker. */
  onOpenIconPicker: (session: CategoryIconPickerSession) => void;
  onClose: () => void;
}

const SCROLL_CONTENT = { paddingBottom: 40 } as const;

export function BudgetTemplateEditorScreen({
  templateId,
  duplicateFromId,
  initialPeriod,
  onOpenCategoryAllocation,
  onOpenIconPicker,
  onClose,
}: BudgetTemplateEditorScreenProps) {
  const {
    settings,
    categories,
    rateTable,
    budgetTemplates,
    getBudgetKeysEverExisted,
    createBudgetTemplate,
    updateBudgetTemplate,
  } = useApp();
  const { transactions } = useTransactions();
  const themeColors = useThemeColors();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  const existing = useMemo(
    () => budgetTemplates.find((template) => template.id === templateId) ?? null,
    [budgetTemplates, templateId],
  );
  const duplicateSource = useMemo(
    () => budgetTemplates.find((template) => template.id === duplicateFromId) ?? null,
    [budgetTemplates, duplicateFromId],
  );
  const isEditing = existing != null;
  const seed = existing ?? duplicateSource;

  const [name, setName] = useState(
    existing?.name ??
      (duplicateSource ? `${duplicateSource.name} ${I18n.t('budget.duplicate_suffix')}` : ''),
  );
  const [emoji, setEmoji] = useState<string | null>(seed?.emoji ?? null);
  const [period, setPeriod] = useState<BudgetPeriod>(seed?.period ?? initialPeriod ?? 'month');
  const [countUnbudgeted, setCountUnbudgeted] = useState(seed?.countUnbudgeted ?? true);
  // The budget's currency, as a code (the main currency when it has none).
  const [currency, setCurrency] = useState(() => budgetCurrencyOf(seed, settings.currencyCode));
  const budgetSettings = useMemo(
    () => withBudgetCurrency(settings, currency),
    [currency, settings],
  );
  // The rate a budget starting today would freeze, for the hint under the total.
  const rateToday = budgetRateToFreeze(
    storedBudgetCurrency(currency, settings.currencyCode),
    rateTable,
  );
  const [backPopulate, setBackPopulate] = useState(false);

  const draft = useAllocationDraft({
    categories,
    initialTotal: seed ? allocationText(seed.totalAmount) : '',
    initialAmounts: () => {
      const initial: Record<string, string> = {};
      for (const allocation of seed?.allocations ?? []) {
        if (allocation.amount > 0)
          initial[allocation.categoryId] = allocationText(allocation.amount);
      }
      return initial;
    },
    initialOrder: () => {
      // The seed's allocations arrive in saved sortOrder; keep the root order so
      // an edited/duplicated template opens in the arrangement it was saved in.
      const parentById = new Map(categories.map((category) => [category.id, category.parentId]));
      return (seed?.allocations ?? [])
        .filter((allocation) => !parentById.get(allocation.categoryId))
        .map((allocation) => allocation.categoryId);
    },
    currency,
    onOpenCategoryAllocation,
  });

  const form = useFormValidation();
  useAllocationFormScroller(form, scrollRef);
  const saveErrors = useMemo(
    () => ({
      name: name.trim().length === 0 && I18n.t('form_errors.name_required'),
      ...allocationSaveErrors(draft, budgetSettings),
    }),
    [budgetSettings, draft, name],
  );

  const monthCycle = monthCycleOf(settings);
  const { weekStartsOn } = settings;

  // Back-populate is only offered on create, and only when there are missing
  // past periods to fill (range copy names the exact span). Tombstoned periods
  // count as existing so the preview matches what the fill will actually skip.
  const backPopulateRange = useMemo(() => {
    if (isEditing) return null;
    return computeBackPopulateRange({
      period,
      transactions,
      existingKeys: getBudgetKeysEverExisted(period),
      clock: { weekStartsOn, monthCycle },
    });
  }, [getBudgetKeysEverExisted, isEditing, monthCycle, period, transactions, weekStartsOn]);

  const periodOptions = useMemo(
    () => BUDGET_PERIODS.map((value) => ({ value, label: budgetPeriodName(value) })),
    [],
  );

  const handleSave = useCallback(() => {
    if (!form.validate(saveErrors)) return;
    if (!draft.allocationsValid) return;
    void triggerHaptic('success');
    const input = {
      name: name.trim(),
      emoji,
      period,
      currency,
      totalAmount: draft.parsedTotal,
      countUnbudgeted,
      allocations: draft.buildAllocations(),
    };
    if (isEditing && existing) {
      updateBudgetTemplate(existing.id, input);
    } else {
      createBudgetTemplate({ ...input, backPopulate: backPopulate && backPopulateRange != null });
    }
    onClose();
  }, [
    backPopulate,
    backPopulateRange,
    countUnbudgeted,
    createBudgetTemplate,
    currency,
    draft,
    emoji,
    existing,
    form,
    isEditing,
    name,
    onClose,
    period,
    saveErrors,
    updateBudgetTemplate,
  ]);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-5">
        <SettingsHeader
          className="px-0 pt-5 pb-3"
          onBack={onClose}
          title={isEditing ? I18n.t('budget.edit_title') : I18n.t('budget.add_title')}
        />
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        contentContainerStyle={SCROLL_CONTENT}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-4 px-5 pt-1">
          <View className="flex-row items-end gap-3">
            <View>
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  onOpenIconPicker({
                    selectedValue: emoji,
                    onSelect: (value) => setEmoji(value),
                  });
                }}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('category_icon.choose_title')}
                className="h-[54px] w-[54px] items-center justify-center rounded-[18px] border border-border/40 bg-secondary/30"
              >
                {emoji ? (
                  <CategoryEmoji icon={emoji} size={26} />
                ) : (
                  <SmilePlus size={22} color={themeColors.textMuted} />
                )}
              </Pressable>
              {emoji ? (
                // Corner badge rather than a sibling button: this tile sits
                // inline with the name field, so there is no row to spare.
                <Pressable
                  onPress={() => {
                    void triggerHaptic('selection');
                    setEmoji(null);
                  }}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('category_icon.clear')}
                  className="absolute -right-1.5 -top-1.5 h-6 w-6 items-center justify-center rounded-full border border-border/40 bg-card active:opacity-70"
                >
                  <X size={13} color={themeColors.textMuted} />
                </Pressable>
              ) : null}
            </View>
            <View className="flex-1">
              <Input
                ref={form.field('name')}
                label={I18n.t('budget.name_label')}
                required
                invalid={!!form.errorFor(saveErrors.name)}
                value={name}
                onChangeText={setName}
                placeholder={I18n.t('budget.name_placeholder')}
              />
            </View>
          </View>
          {/* Under the row, so the icon tile stays level with the field. */}
          <FormFieldError message={form.errorFor(saveErrors.name)} className="-mt-2" />

          <View>
            <View className="mb-2.5 flex-row items-center gap-1.5 px-1">
              <Text variant="label" tone="muted">
                {I18n.t('budget.repeats_label')}
              </Text>
              <InfoTooltipButton
                title={I18n.t('budget.repeats_label')}
                infoTooltip={budgetPeriodStartHint(period, weekStartsOn, settings.locale)}
                iconSize={14}
              />
            </View>
            <SegmentedToggle value={period} options={periodOptions} onChange={setPeriod} />
          </View>

          <BudgetTotalField
            label={I18n.t(`budget.total_label_${period}`)}
            total={draft.total}
            onChangeTotal={draft.setTotal}
            currency={currency}
            onChangeCurrency={setCurrency}
            rate={rateToday}
            hint="template"
            inputRef={form.field('total')}
            error={form.errorFor(saveErrors.total)}
          />

          <AllocationCategoryList
            rootCategories={draft.rootExpenseCategories}
            amounts={draft.amounts}
            childGaps={draft.childGaps}
            onPressCategory={draft.openCategoryAllocation}
            onReorder={draft.reorderRootCategories}
            scrollableRef={scrollRef}
            settings={budgetSettings}
            themeColors={themeColors}
            containerRef={form.field('allocations')}
            error={form.errorFor(saveErrors.allocations)}
          />

          <AllocationOptionRow
            label={I18n.t('budget.count_unbudgeted_title')}
            info={I18n.t(`budget.count_unbudgeted_caption_${period}`)}
            value={countUnbudgeted}
            onValueChange={setCountUnbudgeted}
          />

          {backPopulateRange ? (
            <AllocationOptionRow
              label={I18n.t(`budget.back_populate_title_${period}`)}
              info={I18n.t(
                backPopulateRange.keys.length === 1
                  ? `budget.back_populate_caption_${period}_one`
                  : `budget.back_populate_caption_${period}_other`,
                {
                  ...budgetSpanLabels(
                    period,
                    backPopulateRange.firstKey,
                    backPopulateRange.lastKey,
                    settings.locale,
                    monthCycle,
                  ),
                  count: backPopulateRange.keys.length,
                },
              )}
              value={backPopulate}
              onValueChange={setBackPopulate}
            />
          ) : null}
        </View>
      </Animated.ScrollView>

      {/* The remaining-to-allocate bar sits right above Cancel/Save (and rides
          the keyboard) so the running tally is visible while amounts are
          entered. */}
      <AllocationFooter
        showBar={draft.parsedTotal > 0}
        total={draft.parsedTotal}
        remaining={draft.remaining}
        settings={budgetSettings}
        themeColors={themeColors}
        onCancel={onClose}
        onSave={handleSave}
        saveDisabled={false}
      />
    </SafeAreaView>
  );
}
