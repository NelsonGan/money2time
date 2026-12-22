import { ChevronDown } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, type TextInputInstance } from 'react-native';

import { CurrencyPickerSheet, Input, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import {
  decimalInputValue,
  formatUnitPrice,
  parseDecimal,
} from '~/features/investments/lib/investmentFormat';
import { priceInCurrency } from '~/features/investments/lib/priceCurrency';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { currencySymbolForCode, resolveRate } from '~/utils/currency';

interface PriceInputProps extends Omit<
  React.ComponentProps<typeof Input>,
  'variant' | 'currencySymbol' | 'leftIcon' | 'helperText' | 'placeholder' | 'ref'
> {
  ref?: React.Ref<TextInputInstance>;
  value: string;
  /** The currency being typed in, and the one the holding is priced in. */
  currency: string;
  onCurrencyChange: (currency: string) => void;
  holdingCurrency: string;
  accountCurrency: string;
  /** The last known figure, in the holding's currency, shown while nothing is typed. */
  known: number;
}

/**
 * A price field whose symbol is a button: a price seen in ringgit can be typed
 * in ringgit for a share priced in dollars, and what it comes to shows below.
 */
export function PriceInput({
  ref,
  value,
  currency,
  onCurrencyChange,
  holdingCurrency,
  accountCurrency,
  known,
  ...input
}: PriceInputProps) {
  const { settings, fxCurrencies, rateTable } = useApp();
  const themeColors = useThemeColors();
  const [open, setOpen] = useState(false);
  const codes = useMemo(
    () =>
      [
        ...new Set([holdingCurrency, accountCurrency, settings.currencyCode, ...fxCurrencies]),
      ].filter((code) => resolveRate(code, holdingCurrency, rateTable) !== null),
    [accountCurrency, fxCurrencies, holdingCurrency, rateTable, settings.currencyCode],
  );

  const typed = parseDecimal(value);
  const converted =
    typed !== null && currency !== holdingCurrency
      ? priceInCurrency(typed, currency, holdingCurrency, rateTable)
      : null;
  const knownHere = priceInCurrency(known, holdingCurrency, currency, rateTable) ?? 0;
  const symbol = (
    <Text variant="bodyStrong" tone={codes.length > 1 ? 'primary' : 'muted'}>
      {currencySymbolForCode(currency)}
    </Text>
  );

  return (
    <>
      <Input
        {...input}
        ref={ref}
        variant="numeric"
        value={value}
        placeholder={
          knownHere > 0
            ? decimalInputValue(knownHere >= 1 ? Math.round(knownHere * 100) / 100 : knownHere)
            : '0.00'
        }
        helperText={
          converted === null ? undefined : `= ${formatUnitPrice(converted, holdingCurrency)}`
        }
        leftIcon={
          codes.length > 1 ? (
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                setOpen(true);
              }}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={`${I18n.t('accounts.currency')}, ${currency}`}
              className="flex-row items-center gap-0.5 active:opacity-60"
            >
              {symbol}
              <ChevronDown size={13} strokeWidth={2.6} color={themeColors.primary} />
            </Pressable>
          ) : (
            symbol
          )
        }
      />
      <CurrencyPickerSheet
        visible={open}
        onClose={() => setOpen(false)}
        onSelect={(code) => {
          onCurrencyChange(code);
          setOpen(false);
        }}
        selectedCode={currency}
        restrictToCodes={codes}
        title={String(I18n.t('accounts.currency'))}
      />
    </>
  );
}
