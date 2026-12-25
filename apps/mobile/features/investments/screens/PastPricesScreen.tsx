import { Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FormScrollView,
  SettingsActionBar,
  SettingsHeader,
  Text,
  useFormValidation,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { DayField } from '~/features/investments/components/InvestmentFields';
import {
  KEYBOARD_FOOTER_OFFSET,
  KeyboardFooter,
} from '~/features/investments/components/KeyboardFooter';
import { PriceInput } from '~/features/investments/components/PriceInput';
import { type HoldingView, useHolding } from '~/features/investments/hooks/useInvestmentAccounts';
import { typedPrice } from '~/features/investments/lib/investmentFormat';
import {
  holdingPosition,
  monthEndsWithoutPrice,
  withTypedPrices,
  worthsTooLow,
} from '~/features/investments/lib/investmentMath';
import { figureInHolding } from '~/features/investments/lib/priceCurrency';
import { saveOrExplain } from '~/features/investments/lib/saveOrExplain';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { dayKeyFromDateLocal, formatShortDate } from '~/utils/formatters';

const SCROLL_CONTENT = { padding: 20, paddingBottom: 40 } as const;
const STARTING_ROWS = 4;

/** What a holding was worth on earlier days, several at a time, so Asset history fills in. */
export function PastPricesScreen({
  holdingId,
  onClose,
}: {
  holdingId: string;
  onClose: () => void;
}) {
  const { isLoading } = useApp();
  const found = useHolding(holdingId);
  useDismissWhenMissing(found === null && !isLoading, onClose);
  return found ? <PastPricesForm item={found.item} onClose={onClose} /> : null;
}

function PastPricesForm({ item, onClose }: { item: HoldingView; onClose: () => void }) {
  const { rateTable, setInvestmentPrices, settings } = useApp();
  const themeColors = useThemeColors();
  const form = useFormValidation();
  const { holding, entries } = item;
  const byValue = holding.unit === 'value';
  // One for the page: past prices are usually read off one chart.
  const [currency, setCurrency] = useState(holding.currency);
  const today = dayKeyFromDateLocal(new Date());
  // Starts on the month-ends still missing, which are the points Asset history needs.
  const [rows, setRows] = useState(() =>
    monthEndsWithoutPrice(entries, today, STARTING_ROWS).map((date) => ({
      id: date,
      date,
      text: '',
    })),
  );
  const change = (id: string, patch: { date?: string; text?: string }) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const filled = rows
    .filter((row) => row.text.trim())
    .map((row) => {
      const typed = typedPrice(holding, row.text, currency);
      return {
        ...row,
        price: typed === null ? null : figureInHolding(typed, currency, holding, rateTable),
      };
    });
  // Judged together: a low worth is fine when a later one here is above it.
  const pricesIn = (typed: typeof filled) =>
    typed.flatMap(({ date, price }) => (price === null ? [] : [{ date, price }]));
  const together = withTypedPrices(entries, pricesIn(filled));
  const tooLow = worthsTooLow(holding, entries, pricesIn(filled));
  const errors = Object.fromEntries(
    filled.map((row) => [
      row.id,
      row.price === null
        ? I18n.t('form_errors.amount_invalid')
        : // A price is the market's on any day; a worth is only of what was held.
          (byValue &&
            holdingPosition(holding, together, row.date).quantity <= 0 &&
            I18n.t('investments.nothing_held')) ||
          (tooLow &&
            worthsTooLow(holding, entries, pricesIn([row])) &&
            I18n.t('investments.move_used')),
    ]),
  );

  const handleSave = () => {
    if (!form.validate(errors)) return;
    setInvestmentPrices(
      filled.flatMap(({ date, price }) =>
        price === null ? [] : [{ holdingId: holding.id, price, date }],
      ),
    );
    void triggerHaptic('success');
    onClose();
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onClose}
        title={I18n.t('investments.past_prices')}
        subtitle={
          <Text variant="caption" tone="muted" className="text-center" numberOfLines={1}>
            {holding.name}
          </Text>
        }
      />
      <FormScrollView
        form={form}
        bottomOffset={KEYBOARD_FOOTER_OFFSET}
        contentContainerStyle={SCROLL_CONTENT}
      >
        <View className="gap-3">
          {rows.map((row) => {
            const known = holdingPosition(holding, entries, row.date);
            return (
              <View key={row.id} className="flex-row items-start gap-2.5">
                <View className="w-[142px]">
                  <DayField
                    value={row.date}
                    onChange={(date) => change(row.id, { date })}
                    labelled={false}
                  />
                </View>
                <View className="flex-1">
                  <PriceInput
                    ref={form.field(row.id)}
                    currency={currency}
                    onCurrencyChange={setCurrency}
                    holdingCurrency={holding.currency}
                    value={row.text}
                    typed={typedPrice(holding, row.text, currency)}
                    onChangeText={(text) => change(row.id, { text })}
                    known={byValue ? known.value : known.price}
                    error={form.errorFor(errors[row.id])}
                    accessibilityLabel={`${I18n.t(
                      byValue ? 'investments.worth_then' : 'investments.price_then',
                    )}, ${formatShortDate(row.date, settings.locale)}`}
                  />
                </View>
              </View>
            );
          })}
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              setRows((current) => [
                ...current,
                ...monthEndsWithoutPrice(
                  entries,
                  today,
                  1,
                  current.map((row) => row.date),
                ).map((date) => ({ id: `${date}-${current.length}`, date, text: '' })),
              ]);
            }}
            accessibilityRole="button"
            className="flex-row items-center gap-2 self-start px-1 py-2.5 active:opacity-70"
          >
            <Plus size={16} strokeWidth={2.6} color={themeColors.primary} />
            <Text variant="caption" tone="primary">
              {I18n.t('investments.add_date')}
            </Text>
          </Pressable>
        </View>
      </FormScrollView>
      <KeyboardFooter>
        <SettingsActionBar
          onCancel={onClose}
          onSave={() => saveOrExplain(handleSave)}
          saveDisabled={filled.length === 0}
        />
      </KeyboardFooter>
    </SafeAreaView>
  );
}
