import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CategoryEmoji, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { flagEmojiForCountry } from '~/features/albums/lib/flagEmoji';
import { TaxPill, TaxProgressBar } from '~/features/taxRelief/components/TaxUi';
import { formatTaxMoney } from '~/features/taxRelief/lib/format';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

interface ShowcaseProps {
  width: number;
}

type CountryKey = 'MY' | 'SG';

interface SampleReliefRow {
  key: string;
  icon: string;
  titleKey: string;
  used: number;
  cap: number;
  items?: number;
  full?: boolean;
}

interface CountrySample {
  code: CountryKey;
  fallbackName: string;
  currency: 'MYR' | 'SGD';
  heroLabelKey: 'tax_relief.hero.refund' | 'tax_relief.hero.tax';
  heroAmount: number;
  heroIsRefund: boolean;
  claimed: number;
  taxSaved: number;
  rows: readonly SampleReliefRow[];
}

const COUNTRY_SAMPLES: Record<CountryKey, CountrySample> = {
  MY: {
    code: 'MY',
    fallbackName: 'Malaysia',
    currency: 'MYR',
    heroLabelKey: 'tax_relief.hero.refund',
    heroAmount: 1420,
    heroIsRefund: true,
    claimed: 14850,
    taxSaved: 2140,
    rows: [
      {
        key: 'lifestyle',
        icon: 'laptop',
        titleKey: 'tax_relief.lines.lifestyle.title',
        used: 1850,
        cap: 2500,
        items: 3,
      },
      {
        key: 'sports',
        icon: 'badminton',
        titleKey: 'tax_relief.lines.sports.title',
        used: 1000,
        cap: 1000,
        full: true,
      },
    ],
  },
  SG: {
    code: 'SG',
    fallbackName: 'Singapore',
    currency: 'SGD',
    heroLabelKey: 'tax_relief.hero.tax',
    heroAmount: 1840,
    heroIsRefund: false,
    claimed: 21300,
    taxSaved: 1490,
    rows: [
      {
        key: 'cpf',
        icon: 'savings-jar',
        titleKey: 'tax_relief.lines.sg_cpf_topup_self.title',
        used: 6000,
        cap: 8000,
        items: 2,
      },
      {
        key: 'srs',
        icon: 'piggy-bank',
        titleKey: 'tax_relief.lines.sg_srs.title',
        used: 15300,
        cap: 15300,
        full: true,
      },
    ],
  },
};

const COUNTRY_ORDER: readonly CountryKey[] = ['MY', 'SG'];

function localizedCountryName(code: CountryKey, locale: string): string {
  try {
    const names = new Intl.DisplayNames([locale], { type: 'region' });
    const resolved = names.of(code);
    return resolved && resolved !== code ? resolved : COUNTRY_SAMPLES[code].fallbackName;
  } catch {
    return COUNTRY_SAMPLES[code].fallbackName;
  }
}

/** A miniature Tax Relief overview with a Malaysia / Singapore switcher,
 *  estimated refund or tax card, and two relief progress rows. */
export function TaxReliefShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const [country, setCountry] = useState<CountryKey>(() =>
    settings.currencyCode === 'SGD' ? 'SG' : 'MY',
  );
  const sample = COUNTRY_SAMPLES[country];
  const locale = settings.locale || I18n.locale;

  const countryNames = useMemo(
    () => ({
      MY: localizedCountryName('MY', locale),
      SG: localizedCountryName('SG', locale),
    }),
    [locale],
  );

  const money = (amount: number) => formatTaxMoney(amount, sample.currency, true);

  return (
    <View
      className="gap-2.5 rounded-[20px] border border-border/30 bg-background p-3"
      style={{ width }}
    >
      {/* Country switcher showing both supported tax systems. Uses static
          styles instead of dynamic NativeWind classes so toggling inside a
          Modal never hits NativeWind's navigation-context interop path. */}
      <View className="flex-row rounded-full bg-secondary/70 p-1">
        {COUNTRY_ORDER.map((code) => {
          const active = country === code;
          return (
            <Pressable
              key={code}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => {
                if (active) return;
                void triggerHaptic('selection');
                setCountry(code);
              }}
              style={[
                styles.countryPill,
                active ? [styles.countryPillActive, { backgroundColor: colors.card }] : null,
              ]}
            >
              <Text style={styles.flagText}>{flagEmojiForCountry(code) ?? '🌐'}</Text>
              <Text
                variant="caption"
                numberOfLines={1}
                style={{
                  flexShrink: 1,
                  color: active ? colors.text : colors.textMuted,
                  fontWeight: active ? '600' : '400',
                }}
              >
                {countryNames[code]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Estimate summary card matching TaxReliefScreen's EstimateHero */}
      <View className="rounded-2xl border border-success/20 bg-success/10 px-3 py-2.5">
        <Text
          variant="caption"
          className="text-center font-medium text-foreground"
          numberOfLines={1}
        >
          {I18n.t(sample.heroLabelKey)}
        </Text>
        <Text
          className="mt-0.5 text-center text-[24px] font-extrabold leading-7"
          style={{ color: sample.heroIsRefund ? colors.success : colors.text }}
          numberOfLines={1}
        >
          {money(sample.heroAmount)}
        </Text>
        <View className="mt-2 flex-row border-t border-success/15 pt-2">
          <View className="flex-1 items-center">
            <Text className="text-[11px] leading-[14px] text-muted-foreground" numberOfLines={1}>
              {I18n.t('tax_relief.hero.claimed')}
            </Text>
            <Text variant="caption" className="mt-0.5 font-bold text-foreground" numberOfLines={1}>
              {money(sample.claimed)}
            </Text>
          </View>
          <View className="mx-2 w-px bg-success/15" />
          <View className="flex-1 items-center">
            <Text className="text-[11px] leading-[14px] text-muted-foreground" numberOfLines={1}>
              {I18n.t('tax_relief.hero.tax_saved')}
            </Text>
            <Text variant="caption" className="mt-0.5 font-bold text-foreground" numberOfLines={1}>
              {money(sample.taxSaved)}
            </Text>
          </View>
        </View>
      </View>

      {/* Two miniature relief rows with progress bars */}
      <View className="overflow-hidden rounded-2xl border border-border/30 bg-card">
        {sample.rows.map((row, index) => (
          <View
            key={row.key}
            style={[
              styles.reliefRow,
              index > 0
                ? {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: withColorAlpha(colors.border, 0.25),
                  }
                : null,
            ]}
          >
            <View
              className="h-8 w-8 items-center justify-center rounded-full"
              style={{
                backgroundColor: withColorAlpha(
                  row.full ? colors.success : colors.primary,
                  row.full ? 0.14 : 0.12,
                ),
              }}
            >
              <CategoryEmoji icon={row.icon} size={18} />
            </View>
            <View className="min-w-0 flex-1 gap-1">
              <View className="flex-row items-center justify-between gap-2">
                <Text
                  variant="caption"
                  numberOfLines={1}
                  className="flex-1 font-semibold text-foreground"
                >
                  {I18n.t(row.titleKey)}
                </Text>
                <TaxPill
                  label={
                    row.full
                      ? I18n.t('tax_relief.full_badge')
                      : I18n.t('tax_relief.item_count', { count: row.items ?? 1 })
                  }
                  tone={row.full ? 'success' : 'muted'}
                />
              </View>
              <Text className="text-[11px] leading-[14px] text-muted-foreground" numberOfLines={1}>
                {I18n.t('tax_relief.used_of_cap', {
                  used: money(row.used),
                  cap: money(row.cap),
                })}
              </Text>
              <TaxProgressBar ratio={row.used / row.cap} height={5} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  countryPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  countryPillActive: {
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  flagText: {
    fontSize: 13,
    lineHeight: 16,
  },
  reliefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
