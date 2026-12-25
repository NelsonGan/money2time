import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryEmoji, InfoTooltipButton, Input, SettingsHeader, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { AllocationFooter } from '~/features/budget/components/AllocationEditor';
import {
  type FilledAllocations,
  isBadAllocation,
  parseAllocationAmount,
} from '~/features/budget/lib/allocationAmount';
import { withBudgetCurrency } from '~/features/budget/lib/budgetCurrency';
import { childAllocationExceedsParent } from '~/features/budget/lib/budgetMath';
import { money } from '~/features/budget/lib/format';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { normalizeMoneyAmount } from '~/utils/formatters';
import { moneyInputText } from '~/utils/typedAmount';

interface CategoryAllocationScreenProps {
  categoryId: string;
  /** Draft amounts for this category and its children, keyed by category id. */
  initialAmounts: Record<string, string>;
  /** The saved amounts among them, which read back exactly while untouched. */
  filled: FilledAllocations;
  /** Unallocated remainder across root categories, excluding this category. */
  remainingExcludingThis: number;
  /** The budget's currency, which the amounts are in. */
  currency: string;
  /** Commits the edited draft slice back into the hosting editor. */
  onDone: (amounts: Record<string, string>) => void;
  onClose: () => void;
}

const SCROLL_CONTENT = { paddingBottom: 40 } as const;

/**
 * Full-page allocation editor for one root category: the amount plus every
 * subcategory. The children-vs-parent tally uses the same status bar as the
 * hosting editor, pinned above Save. Edits stay local until Save commits them
 * back into the hosting template/month editor.
 */
export function CategoryAllocationScreen({
  categoryId,
  initialAmounts,
  filled,
  remainingExcludingThis,
  currency,
  onDone,
  onClose,
}: CategoryAllocationScreenProps) {
  const { settings: appSettings, categories } = useApp();
  const settings = withBudgetCurrency(appSettings, currency);
  const themeColors = useThemeColors();

  const category = categories.find((candidate) => candidate.id === categoryId) ?? null;
  const childCategories = categories.filter((candidate) => candidate.parentId === categoryId);

  const [amounts, setAmounts] = useState<Record<string, string>>(initialAmounts);

  const currencySymbol = settings.currencySymbol;
  const parentAmount = parseAllocationAmount(
    amounts[categoryId] ?? '',
    currency,
    filled[categoryId],
  );
  const childAllocations = childCategories.map((child) => ({
    amount: parseAllocationAmount(amounts[child.id] ?? '', currency, filled[child.id]),
  }));
  const childAllocated = childAllocations.reduce((sum, entry) => sum + entry.amount, 0);
  const childOverAllocated = childAllocationExceedsParent(parentAmount, childAllocations);
  const isBad = (id: string) => isBadAllocation(amounts[id] ?? '', currency);
  const cannotSave =
    childOverAllocated || isBad(categoryId) || childCategories.some((child) => isBad(child.id));
  const remainingLeft = normalizeMoneyAmount(remainingExcludingThis - parentAmount);

  const handleChange = useCallback((id: string, next: string) => {
    setAmounts((previous) => ({ ...previous, [id]: next }));
  }, []);

  const handleSave = useCallback(() => {
    if (cannotSave) return;
    void triggerHaptic('success');
    onDone(amounts);
    onClose();
  }, [amounts, cannotSave, onClose, onDone]);

  if (!category) return null;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-5">
        <SettingsHeader
          className="px-0 pt-5 pb-3"
          onBack={onClose}
          title={category.name}
          rightAccessory={<CategoryEmoji icon={category.icon} size={22} />}
        />
      </View>

      {/* automaticallyAdjustKeyboardInsets keeps a low subcategory input
          scrollable above the keyboard + lifted footer on iOS (Android's
          adjustResize handles it natively). */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={SCROLL_CONTENT}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        automaticallyAdjustKeyboardInsets
      >
        <View className="gap-4 px-5 pt-1">
          <View className="flex-row items-end gap-3">
            <View className="flex-1">
              <Input
                label={I18n.t('transactions.editor.amount')}
                variant="currency"
                currencySymbol={currencySymbol}
                invalid={isBad(categoryId)}
                value={amounts[categoryId] ?? ''}
                onChangeText={(next) => handleChange(categoryId, next)}
                placeholder="0"
              />
            </View>
            {remainingLeft > 0 ? (
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  handleChange(categoryId, moneyInputText(remainingExcludingThis, currency));
                }}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('budget.fill_remainder')}
                className="h-[54px] items-center justify-center rounded-[22px] border border-primary/30 bg-primary/10 px-4 active:opacity-80"
              >
                <Text variant="caption" className="text-primary">
                  + {money(remainingLeft, settings)}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {childCategories.length > 0 ? (
            <View className="pt-2">
              <View className="flex-row items-center gap-1.5">
                <Text variant="label" tone="muted" className="uppercase">
                  {I18n.t('budget.subcategories')}
                </Text>
                <InfoTooltipButton
                  title={I18n.t('budget.subcategories')}
                  infoTooltip={I18n.t('budget.children_hint')}
                  iconSize={14}
                />
              </View>

              <View className="mt-3 gap-2">
                {childCategories.map((child) => (
                  <View key={child.id} className="flex-row items-center gap-2.5">
                    {/* Only a subcategory's own emoji — no parent fallback. */}
                    <CategoryEmoji icon={child.icon} size={16} hidePlaceholder />
                    {/* Label truncates; the input keeps a fixed width so rows
                        never shift or squeeze as names vary. */}
                    <Text variant="body" numberOfLines={1} className="min-w-0 flex-1">
                      {child.name}
                    </Text>
                    <View className="w-[148px] shrink-0">
                      <Input
                        variant="currency"
                        currencySymbol={currencySymbol}
                        invalid={isBad(child.id)}
                        value={amounts[child.id] ?? ''}
                        onChangeText={(next) => handleChange(child.id, next)}
                        placeholder="0"
                        accessibilityLabel={child.name}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Same tally bar as the hosting editor, pinned above Save (and riding
          the keyboard): how much of the parent amount the subcategory
          breakdown has claimed. */}
      <AllocationFooter
        showBar={childCategories.length > 0 && parentAmount > 0}
        total={parentAmount}
        remaining={normalizeMoneyAmount(parentAmount - childAllocated)}
        settings={settings}
        themeColors={themeColors}
        onCancel={onClose}
        onSave={handleSave}
        saveDisabled={cannotSave}
      />
    </SafeAreaView>
  );
}
