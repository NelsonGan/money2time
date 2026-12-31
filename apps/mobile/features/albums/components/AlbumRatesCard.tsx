import { ChevronRight } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { InfoTooltipButton, Text, ThemeModal } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { currencyNameForCode, formatFxRate, resolveRate } from '~/utils/currency';
import { type Filled, filledRate, parseTypedRate } from '~/utils/typedAmount';

import { albumRatesInto } from '../lib/albumRates';
import { groupCurrenciesInUse } from '../lib/groupCurrencies';
import {
  listGroupExpenses,
  listGroupSettlements,
  subscribeAlbumGroups,
} from '../services/albumGroupStore';

interface AlbumRatesCardProps {
  albumId: string;
}

/**
 * A shared album's exchange rates, in its Settings: one row for each currency
 * its bills use besides the main one, at the app's rate ("Default") or the
 * user's own for this album. Tapping a row sets the rate or puts the app's
 * back (`setAlbumExchangeRate`). Nothing shows while every bill is in the
 * main currency.
 */
export function AlbumRatesCard({ albumId }: AlbumRatesCardProps) {
  const { albums, settings, rateTable, setAlbumExchangeRate } = useApp();
  const colors = useThemeColors();
  const main = settings.currencyCode;
  const expenses = useSyncExternalStore(subscribeAlbumGroups, () => listGroupExpenses(albumId));
  const settlements = useSyncExternalStore(subscribeAlbumGroups, () =>
    listGroupSettlements(albumId),
  );
  const codes = useMemo(
    () => groupCurrenciesInUse(expenses, settlements).filter((code) => code !== main),
    [expenses, settlements, main],
  );
  const album = albums.find((item) => item.id === albumId);
  const own = albumRatesInto(album?.fxRates, main);
  const [editing, setEditing] = useState<string | null>(null);

  if (!codes.length) return null;
  const defaultRate = (code: string) => resolveRate(main, code, rateTable);

  return (
    <>
      <View className="mb-2 mt-5 flex-row items-center gap-1.5 px-1">
        <Text variant="label" tone="muted">
          {I18n.t('albums.rates.title')}
        </Text>
        <InfoTooltipButton
          title={I18n.t('albums.rates.title')}
          infoTooltip={I18n.t('albums.rates.info', { currency: main })}
        />
      </View>
      <View className="overflow-hidden rounded-2xl border border-border/30 bg-card">
        {codes.map((code, index) => {
          const custom = own[code] ?? null;
          const rate = custom ?? defaultRate(code);
          return (
            <Pressable
              key={code}
              testID={`album-rate-${code}`}
              onPress={() => {
                void triggerHaptic('selection');
                setEditing(code);
              }}
              accessibilityRole="button"
              accessibilityLabel={`${code}, ${
                rate === null
                  ? I18n.t('albums.rates.no_rate')
                  : `1 ${main} = ${formatFxRate(rate)} ${code}`
              }, ${I18n.t(custom === null ? 'albums.rates.default_tag' : 'albums.rates.custom')}`}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              className={`flex-row items-center gap-3 px-4 py-3 ${
                index > 0 ? 'border-t border-border/15' : ''
              }`}
            >
              <View className="min-w-0 flex-1">
                <Text variant="bodyStrong">{code}</Text>
                <Text variant="caption" tone="muted" numberOfLines={1}>
                  {currencyNameForCode(code)}
                </Text>
              </View>
              <View className="items-end">
                <Text variant="body" numberOfLines={1}>
                  {rate === null
                    ? I18n.t('albums.rates.no_rate')
                    : `1 ${main} = ${formatFxRate(rate)} ${code}`}
                </Text>
                {custom === null ? (
                  <View className="mt-1 rounded-full bg-secondary/60 px-2 py-0.5">
                    <Text variant="label" tone="muted">
                      {I18n.t('albums.rates.default_tag')}
                    </Text>
                  </View>
                ) : (
                  <View className="mt-1 rounded-full bg-primary/15 px-2 py-0.5">
                    <Text variant="label" className="text-primary">
                      {I18n.t('albums.rates.custom')}
                    </Text>
                  </View>
                )}
              </View>
              <ChevronRight size={18} color={colors.textMuted} />
            </Pressable>
          );
        })}
      </View>
      <AlbumRateModal
        code={editing}
        main={main}
        current={editing ? (own[editing] ?? null) : null}
        fallback={editing ? defaultRate(editing) : null}
        onClose={() => setEditing(null)}
        onSave={(code, rate) => {
          void triggerHaptic('success');
          setAlbumExchangeRate(albumId, code, rate);
          setEditing(null);
        }}
      />
    </>
  );
}

interface AlbumRateModalProps {
  code: string | null;
  main: string;
  /** The album's own rate for `code`, or null while it uses the app's. */
  current: number | null;
  /** The app's rate, or null without one. */
  fallback: number | null;
  onClose: () => void;
  /** A rate, or null to use the app's again. */
  onSave: (code: string, rate: number | null) => void;
}

function AlbumRateModal({ code, main, current, fallback, onClose, onSave }: AlbumRateModalProps) {
  const colors = useThemeColors();
  const [draft, setDraft] = useState('');
  const [filled, setFilled] = useState<Filled | null>(null);
  // Shown as Settings › Exchange rates shows a rate.
  const shown = current ?? fallback;
  // Filled in once per opening: a rate refresh while the box is open must
  // not wipe what the user is typing. `seeded` is the currency it was filled for.
  const seeded = useRef<string | null>(null);
  useEffect(() => {
    if (!code) {
      seeded.current = null;
    } else if (seeded.current !== code) {
      seeded.current = code;
      const initial = filledRate(shown);
      setFilled(initial);
      setDraft(initial?.text ?? '');
    }
  }, [code, shown]);
  const parsed = parseTypedRate(draft, filled);

  return (
    <ThemeModal visible={!!code} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 items-center justify-center bg-black/40 px-6" onPress={onClose}>
        <Pressable
          className="w-full max-w-[340px] rounded-[28px] border border-border/30 bg-card p-5"
          onPress={(event) => event.stopPropagation()}
        >
          <Text variant="heading" className="text-primary">
            {code ?? ''}
          </Text>
          <Text variant="caption" tone="muted">
            {code ? currencyNameForCode(code) : ''}
          </Text>

          <View className="mt-4 flex-row items-center gap-2">
            <Text variant="body" tone="muted">
              1 {main} =
            </Text>
            <TextInput
              testID="album-rate-input"
              value={draft}
              onChangeText={setDraft}
              keyboardType="decimal-pad"
              selectTextOnFocus
              placeholder="0"
              placeholderTextColor={colors.textMuted}
              allowFontScaling={false}
              accessibilityLabel={I18n.t('albums.rates.title')}
              style={{
                flex: 1,
                color: colors.text,
                borderColor: colors.border,
                backgroundColor: colors.card,
                borderWidth: 1,
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 10,
                textAlign: 'right',
                fontSize: 16,
              }}
            />
            <Text variant="body" tone="muted">
              {code}
            </Text>
          </View>
          {fallback !== null ? (
            <Text variant="caption" tone="muted" className="mt-2">
              {I18n.t('albums.rates.default_rate', { rate: formatFxRate(fallback) })}
            </Text>
          ) : null}

          <View className="mt-5 flex-row items-center justify-end gap-2.5">
            {current !== null && fallback !== null ? (
              <Pressable
                testID="album-rate-use-default"
                onPress={() => code && onSave(code, null)}
                className="mr-auto rounded-pill px-3 py-2.5 active:opacity-70"
                accessibilityRole="button"
              >
                <Text variant="caption" tone="muted">
                  {I18n.t('albums.rates.use_default')}
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={onClose}
                className="mr-auto rounded-pill px-3 py-2.5 active:opacity-70"
                accessibilityRole="button"
              >
                <Text variant="caption" tone="muted">
                  {I18n.t('common.cancel')}
                </Text>
              </Pressable>
            )}
            <Pressable
              testID="album-rate-save"
              onPress={() => {
                if (!code || parsed === null) return;
                // The app's rate left as it was is no rate of the album's.
                if (current === null && draft === filled?.text) {
                  onClose();
                  return;
                }
                onSave(code, parsed);
              }}
              disabled={parsed === null}
              style={{ opacity: parsed === null ? 0.4 : 1 }}
              className="rounded-pill bg-primary px-6 py-2.5 active:opacity-80"
              accessibilityRole="button"
            >
              <Text variant="caption" tone="inverse">
                {I18n.t('common.save')}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </ThemeModal>
  );
}
