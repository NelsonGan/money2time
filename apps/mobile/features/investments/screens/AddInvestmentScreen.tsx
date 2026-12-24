import { Plus, RefreshCw, Search, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, SettingsHeader, SettingsPageLayout, Text } from '~/components/ui';
import { type InvestmentAsset, searchInvestmentAssets } from '~/constants/investmentAssets';
import { useApp } from '~/context/AppContext';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import { KeyboardFooter } from '~/features/investments/components/KeyboardFooter';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { INVESTMENT_KINDS, type InvestmentKind } from '~/types';
import { cn } from '~/utils';

/** Kinds with something to pick; the rest are only ever typed in. */
const FILTERS: readonly (InvestmentKind | null)[] = [
  null,
  ...INVESTMENT_KINDS.filter((kind) => searchInvestmentAssets('', { kind }).length > 0),
];

/** Step one of adding an investment: what it is. */
export function AddInvestmentScreen({
  accountId,
  onClose,
  onPick,
}: {
  /** The account it goes in; left out for one that will be an account of its own. */
  accountId?: string;
  onClose: () => void;
  /** An asset from the list, or a name typed for something that is not on it. */
  onPick: (choice: { assetId: string } | { name: string }) => void;
}) {
  const { accounts, settings } = useApp();
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<InvestmentKind | null>(null);
  const currency =
    accounts.find((account) => account.id === accountId)?.currency ?? settings.currencyCode;
  const assets = useMemo(
    () => searchInvestmentAssets(query, { kind, currency }),
    [currency, kind, query],
  );

  const renderAsset = ({ item, index }: { item: InvestmentAsset; index: number }) => (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPick({ assetId: item.id });
      }}
      accessibilityRole="button"
      className={cn(
        'flex-row items-center gap-3 border-x border-border/40 bg-card px-4 active:bg-secondary/40',
        index === 0 && 'rounded-t-[20px] border-t',
        index === assets.length - 1 && 'rounded-b-[20px] border-b',
      )}
    >
      <InvestmentLogo logoId={item.logoId} kind={item.kind} size={40} />
      <View
        className={cn(
          'flex-1 flex-row items-center gap-3',
          item.product && item.logoId ? 'py-2.5' : 'py-4',
          index > 0 && 'border-t border-border/30',
        )}
      >
        <View className="min-w-0 flex-1">
          <Text variant="bodyStrong" numberOfLines={1}>
            {item.name}
          </Text>
          {/* The ones of any bank are named after what they are. */}
          {item.product && item.logoId ? (
            <Text variant="caption" tone="muted" numberOfLines={1}>
              {I18n.t(`investments.product.${item.product}`)}
            </Text>
          ) : null}
        </View>
        {/* Gold's exchange code is for a price feed, not for people. */}
        {item.symbol && item.kind !== 'metal' ? (
          <Text variant="caption" tone="muted">
            {item.symbol}
          </Text>
        ) : null}
        {/* As wide where there is none, so the tickers line up. */}
        <View
          accessible={item.tracked}
          accessibilityLabel={item.tracked ? String(I18n.t('investments.market_price')) : undefined}
          className={cn(
            'h-6 w-6 items-center justify-center rounded-full',
            item.tracked && 'bg-primary/10',
          )}
        >
          {item.tracked ? (
            <RefreshCw size={12} strokeWidth={2.6} color={themeColors.primary} />
          ) : null}
        </View>
      </View>
    </Pressable>
  );

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onClose}
        title={I18n.t('investments.add')}
      />
      <View className="mx-5 h-[50px] flex-row items-center gap-2.5 rounded-[18px] border border-border/40 bg-card px-4">
        <Search size={18} color={themeColors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={String(I18n.t('investments.search_placeholder'))}
          placeholderTextColor={themeColors.textMuted}
          autoCorrect={false}
          returnKeyType="search"
          style={{ flex: 1, fontSize: 16, padding: 0, color: themeColors.text }}
        />
        {query ? (
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              setQuery('');
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={String(I18n.t('common.clear'))}
          >
            <X size={16} color={themeColors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 14, gap: 8 }}
        >
          {FILTERS.map((option) => {
            const selected = option === kind;
            return (
              <Pressable
                key={option ?? 'all'}
                onPress={() => {
                  void triggerHaptic('selection');
                  setKind(option);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={cn(
                  'rounded-full border px-4 py-2',
                  selected ? 'border-primary/50 bg-primary/15' : 'border-border/40 bg-card',
                )}
              >
                <Text variant="caption" tone={selected ? 'primary' : 'muted'}>
                  {I18n.t(option ? `investments.kind.${option}` : 'investments.all')}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <FlatList
        data={assets}
        keyExtractor={(asset) => asset.id}
        renderItem={renderAsset}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        initialNumToRender={14}
      />
      <KeyboardFooter>
        <View
          className="border-t border-border/25 bg-background px-5 pt-3"
          style={{ paddingBottom: insets.bottom + 12 }}
        >
          <Button
            variant="secondary"
            onPress={() => onPick({ name: query.trim() })}
            className="gap-2"
          >
            <Plus size={18} color={themeColors.primary} />
            <Text numberOfLines={1}>
              {query.trim()
                ? I18n.t('investments.add_named', { name: query.trim() })
                : I18n.t('investments.add_other')}
            </Text>
          </Button>
        </View>
      </KeyboardFooter>
    </SettingsPageLayout>
  );
}
