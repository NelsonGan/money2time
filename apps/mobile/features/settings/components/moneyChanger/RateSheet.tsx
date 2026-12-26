import { ArrowUpDown, RefreshCw, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Button, SettingsRow, SettingsRowGroup, SettingsSwitchRow, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { currencyNameForCode, currencySymbolForCode } from '~/utils/currency';
import { FONT } from '~/utils/fonts';
import { filledRate, parseTypedRate } from '~/utils/typedAmount';

import { SmallNote } from './Banknote';
import { keyLabel, quoteOf, rateOfQuote } from './board';
import { noteStock } from './noteStock';

interface RateSheetProps {
  /** The currency whose rate is shown, or null when closed. */
  code: string | null;
  main: string;
  /** How much of it one of the main currency buys. */
  rate: number | null;
  /** Typed by the user, so an update leaves it alone. */
  isManual: boolean;
  canUseAutomatic: boolean;
  canRemove: boolean;
  /** Puts its note on the counter; null while it is there. */
  onConvert: ((code: string) => void) | null;
  onClose: () => void;
  onSave: (code: string, rate: number) => void;
  /** False when the rate could not be fetched. */
  onUseAutomatic: (code: string, stillWanted: () => boolean) => Promise<boolean>;
  onRemove: (code: string) => void;
}

/** A currency's rate, the way a money changer writes it: "100 JPY = 2.59 MYR". */
export function RateSheet({ code, ...props }: RateSheetProps) {
  const insets = useStableSafeAreaInsets();
  // Closing the sheet gives up on its fetch, which must then replace no rate. The form
  // itself stays up while the sheet slides away, so it cannot tell.
  const opening = useRef(0);
  useEffect(
    () => () => {
      opening.current += 1;
    },
    [code],
  );
  return (
    <BottomSheetModal
      visible={code !== null}
      onClose={props.onClose}
      avoidKeyboard
      style={{ paddingBottom: Math.max(insets.bottom, 16) }}
    >
      {code ? <RateForm key={code} code={code} opening={opening} {...props} /> : null}
    </BottomSheetModal>
  );
}

function RateForm({
  code,
  main,
  rate,
  isManual,
  canUseAutomatic,
  canRemove,
  onConvert,
  onClose,
  onSave,
  onUseAutomatic,
  onRemove,
  opening,
}: RateSheetProps & {
  code: string;
  /** Counted up when the sheet closes. */
  opening: React.RefObject<number>;
}) {
  const themeColors = useThemeColors();
  const isDark = useResolvedTheme() === 'dark';
  const quote = quoteOf(rate);
  // The unit stays what it was when the sheet opened, whatever is typed.
  const [unit] = useState(quote?.unit ?? 1);
  const filled = quote ? filledRate(unit / rate!) : null;
  const known = filled?.text ?? '';
  /** Null until something is typed: saving an untouched rate must not make it a manual one. */
  const [draft, setDraft] = useState<string | null>(null);
  const [isFetching, setFetching] = useState(false);
  const [hasFailed, setFailed] = useState(false);

  const typed = draft === null ? null : parseTypedRate(draft, filled);
  const isAutomatic = canUseAutomatic && draft === null && !isManual && rate !== null;

  const canSave = !isFetching && (draft === null || typed !== null);

  const save = () => {
    if (!canSave) return;
    if (typed !== null) onSave(code, rateOfQuote({ unit, figure: typed }));
    onClose();
  };

  const goAutomatic = async () => {
    setFailed(false);
    if (!isManual && rate !== null) {
      // Only what was typed just now has to go.
      setDraft(null);
      return;
    }
    setFetching(true);
    const current = opening.current;
    const isStillOpen = () => opening.current === current;
    const isRestored = await onUseAutomatic(code, isStillOpen);
    if (!isStillOpen()) return;
    setFetching(false);
    if (isRestored) setDraft(null);
    else setFailed(true);
  };

  return (
    <View className="px-5 pt-5">
      <View className="flex-row items-center gap-3">
        <SmallNote
          symbol={currencySymbolForCode(code)}
          stock={noteStock(code, isDark)}
          scale={1.3}
        />
        <View className="min-w-0 flex-1">
          <Text variant="subheading" numberOfLines={1}>
            {code}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {currencyNameForCode(code)}
          </Text>
        </View>
        <Pressable
          onPress={onClose}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={I18n.t('common.close')}
          className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60"
        >
          <X size={14} color={themeColors.textSoft} />
        </Pressable>
      </View>

      <View className="mt-5 flex-row items-center gap-2 rounded-2xl border border-border/30 bg-card px-4">
        <Text variant="body" tone="muted" className="shrink-0">
          {keyLabel(unit)} {code} =
        </Text>
        <TextInput
          value={draft ?? known}
          editable={!isFetching}
          onChangeText={(text) => {
            setFailed(false);
            setDraft(text);
          }}
          onSubmitEditing={save}
          selectTextOnFocus
          keyboardType="decimal-pad"
          accessibilityLabel={I18n.t('exchange_rates.edit_rate_title')}
          placeholder="0"
          placeholderTextColor={themeColors.textMuted}
          selectionColor={themeColors.primary}
          allowFontScaling={false}
          style={[
            SINGLE_LINE_TEXT_INPUT_STYLE,
            {
              flex: 1,
              height: 64,
              textAlign: 'right',
              color: themeColors.text,
              fontFamily: FONT.extrabold,
              fontWeight: '800',
              fontSize: 28,
            },
          ]}
        />
        <Text variant="body" tone="muted" className="shrink-0">
          {main}
        </Text>
      </View>
      {hasFailed ? (
        <Text variant="caption" tone="error" accessibilityLiveRegion="polite" className="mt-2 px-1">
          {I18n.t('errors.generic_operation_failed')}
        </Text>
      ) : null}

      <View className="mt-3">
        <SettingsRowGroup>
          {onConvert ? (
            <SettingsRow
              icon={ArrowUpDown}
              label={I18n.t('exchange_rates.convert_from', { code })}
              disabled={!canSave}
              onPress={() => {
                // With the rate that was just typed, which is what it is for.
                onConvert(code);
                save();
              }}
            />
          ) : null}
          {canUseAutomatic ? (
            <SettingsSwitchRow
              icon={RefreshCw}
              label={I18n.t('exchange_rates.use_automatic')}
              value={isAutomatic || isFetching}
              disabled={isFetching}
              onValueChange={(isOn) => {
                if (isOn) void goAutomatic();
                else setDraft(known);
              }}
            />
          ) : null}
          {canRemove ? (
            <SettingsRow
              icon={Trash2}
              label={I18n.t('exchange_rates.remove_currency')}
              danger
              onPress={() => {
                onRemove(code);
                onClose();
              }}
            />
          ) : null}
        </SettingsRowGroup>
      </View>

      <Button className="mt-5" haptic="selection" disabled={!canSave} onPress={save}>
        <Text>{I18n.t('common.done')}</Text>
      </Button>
    </View>
  );
}
