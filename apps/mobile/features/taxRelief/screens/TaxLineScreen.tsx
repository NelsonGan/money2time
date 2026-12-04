import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Camera, ChevronRight, CircleCheck, Plus } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { CategoryEmoji, FatButton, SettingsHeader, Text } from '~/components/ui';
import { useApp, useTransactions } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import type { TransactionWithRelations } from '~/types';

import { TaxAmountSheet } from '../components/TaxAmountSheet';
import { TaxPill, TaxProgressBar, TaxSectionLabel } from '../components/TaxUi';
import { useSnapReceipt } from '../hooks/useSnapReceipt';
import { useTaxClaimCount } from '../hooks/useTaxClaimCount';
import { type TaxClaimView, useTaxProfileView } from '../hooks/useTaxProfileView';
import { lineCopy, lineTitle } from '../lib/copy';
import { taxSavingFor } from '../lib/estimate';
import { formatTaxDate, formatTaxMoney } from '../lib/format';
import { isReliefLine } from '../lib/rules';
import { suggestEntries } from '../lib/suggest';

interface TaxLineScreenProps {
  profileId: string;
  lineKey: string;
  onClose: () => void;
}

type AmountSheet = { mode: 'manual' } | { mode: 'edit'; claim: TaxClaimView } | null;

/**
 * One line of a tax profile: how much of its limit is used, what counts (behind
 * the ⓘ), the year's entries that look like it, and every claim with its
 * receipt status, a Snap button for one missing its receipt.
 */
export function TaxLineScreen({ profileId, lineKey, onClose }: TaxLineScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const themeColors = useThemeColors();
  const isPro = useIsPro();
  const { checkLimit } = useProGate();
  const { claimTaxTransactions, addManualTaxClaim, updateTaxClaim, removeTaxClaims } = useApp();
  const { transactions } = useTransactions();
  const view = useTaxProfileView(profileId);
  const snapReceipt = useSnapReceipt();
  const claimCount = useTaxClaimCount();
  const [amountSheet, setAmountSheet] = useState<AmountSheet>(null);

  const line = view?.lineByKey.get(lineKey) ?? null;
  const result = view?.resultByLine.get(lineKey) ?? null;
  const claims = useMemo(() => view?.claimsByLine.get(lineKey) ?? [], [lineKey, view]);
  const suggestions = useMemo(
    () =>
      view && line && line.kind !== 'auto'
        ? suggestEntries(transactions, line, view.profile.year, view.claimedIds)
        : [],
    [line, transactions, view],
  );

  if (!view || !line || !result) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <SettingsHeader
          className="px-5 pt-5 pb-3"
          title={I18n.t('tax_relief.title')}
          onBack={onClose}
        />
      </View>
    );
  }

  const currency = view.rules.currency;
  const money = (amount: number) => formatTaxMoney(amount, currency);
  const relief = isReliefLine(line);
  const auto = line.kind === 'auto';
  const cap = line.cap;
  const sharedCap = line.group
    ? view.rules.groups.find((group) => group.key === line.group)?.cap
    : null;
  const saving =
    isPro && result.remaining
      ? taxSavingFor(view.rules, view.estimate, view.income, line.key, result.remaining)
      : 0;
  const examples = lineCopy(line, 'examples');
  const statementLine = line.kind === 'statement';

  const info = [
    lineCopy(line, 'info'),
    statementLine ? I18n.t(view.country.copy.statementHint) : '',
    sharedCap && sharedCap !== cap
      ? I18n.t('tax_relief.line.shared_limit', { cap: money(sharedCap) })
      : '',
    line.limitNote ? I18n.t(`tax_relief.line.${line.limitNote}`) : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const claimOne = (transaction: TransactionWithRelations) => {
    if (!checkLimit('tax_claims', claimCount)) return;
    void triggerHaptic('success');
    claimTaxTransactions(profileId, line.key, [transaction.id]);
    void trackEvent(AnalyticsEvents.TAX_CLAIMS_ADDED, {
      line: line.key,
      count: 1,
      source: 'suggestion',
    });
  };

  const openPicker = (suggestedOnly: boolean) =>
    navigation.navigate('TaxClaimPicker', { profileId, lineKey: line.key, suggestedOnly });

  const openClaimActions = (claimView: TaxClaimView) => {
    void triggerHaptic('selection');
    const { claim, transaction } = claimView;
    const remove = () =>
      Alert.alert(
        I18n.t('tax_relief.line.remove_title'),
        I18n.t('tax_relief.line.remove_message'),
        [
          { text: I18n.t('common.cancel'), style: 'cancel' },
          {
            text: I18n.t('tax_relief.line.remove'),
            style: 'destructive',
            onPress: () => removeTaxClaims([claim.id]),
          },
        ],
      );
    if (!transaction) {
      Alert.alert(claim.label ?? lineTitle(line), undefined, [
        {
          text: I18n.t('tax_relief.line.edit_amount'),
          onPress: () => setAmountSheet({ mode: 'edit', claim: claimView }),
        },
        { text: I18n.t('tax_relief.line.remove'), style: 'destructive', onPress: remove },
        { text: I18n.t('common.cancel'), style: 'cancel' },
      ]);
      return;
    }
    Alert.alert(
      transaction.note?.trim() || transaction.categoryName || lineTitle(line),
      undefined,
      [
        {
          text: I18n.t('tax_relief.line.open_transaction'),
          onPress: () => navigation.navigate('EditTransaction', { transactionId: transaction.id }),
        },
        claim.amount != null
          ? {
              text: I18n.t('tax_relief.line.claim_all'),
              onPress: () => updateTaxClaim(claim.id, { amount: null }),
            }
          : {
              text: I18n.t('tax_relief.line.claim_part'),
              onPress: () => setAmountSheet({ mode: 'edit', claim: claimView }),
            },
        { text: I18n.t('tax_relief.line.remove'), style: 'destructive', onPress: remove },
        { text: I18n.t('common.cancel'), style: 'cancel' },
      ],
    );
  };

  const summaryTitle =
    relief && cap != null
      ? I18n.t('tax_relief.line.of_cap', { used: money(result.allowed), cap: money(cap) })
      : I18n.t('tax_relief.line.total', { amount: money(result.claimed) });
  const summaryCaption = auto
    ? I18n.t('tax_relief.line.automatic_hint')
    : relief && cap != null
      ? result.remaining === 0
        ? I18n.t('tax_relief.line.limit_reached')
        : [
            I18n.t('tax_relief.line.left', { amount: money(result.remaining ?? 0) }),
            saving > 0
              ? I18n.t('tax_relief.line.saves', { amount: formatTaxMoney(saving, currency, true) })
              : '',
          ]
            .filter(Boolean)
            .join(' · ')
      : '';

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <TabletContentContainer style={{ flex: 1 }}>
        <SettingsHeader
          className="px-5 pt-5 pb-3"
          title={lineTitle(line)}
          infoTooltip={info || undefined}
          onBack={onClose}
        />
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-row items-center gap-4 rounded-3xl border border-primary/15 bg-primary/10 p-4">
            <View className="h-16 w-16 items-center justify-center rounded-3xl bg-card">
              <CategoryEmoji icon={line.icon} size={44} />
            </View>
            <View className="flex-1 gap-1.5">
              <Text variant="title" numberOfLines={1} adjustsFontSizeToFit>
                {summaryTitle}
              </Text>
              {relief && cap != null ? (
                <TaxProgressBar ratio={cap > 0 ? result.allowed / cap : 0} height={8} />
              ) : null}
              {summaryCaption ? (
                <Text variant="caption" tone="muted">
                  {summaryCaption}
                </Text>
              ) : null}
            </View>
          </View>

          {examples ? (
            <Text variant="caption" tone="muted" className="mt-3 px-1">
              {examples}
            </Text>
          ) : null}

          {!auto && suggestions.length > 0 ? (
            <View className="mt-4 rounded-3xl border border-primary/15 bg-primary/5 px-4 pb-2 pt-3.5">
              <Text variant="bodyStrong" className="mb-1">
                {I18n.t('tax_relief.line.suggested_title')}
              </Text>
              {suggestions.slice(0, 2).map((transaction, index) => (
                <View
                  key={transaction.id}
                  className={`flex-row items-center gap-3 py-2.5 ${index > 0 ? 'border-t border-border/20' : ''}`}
                >
                  <CategoryEmoji icon={transaction.categoryIcon} size={26} />
                  <View className="flex-1">
                    <Text variant="body" numberOfLines={1}>
                      {transaction.note?.trim() || transaction.categoryName || lineTitle(line)}
                    </Text>
                    <Text variant="caption" tone="muted">
                      {`${formatTaxDate(transaction.date)} · ${formatTaxMoney(Math.abs(transaction.amount), transaction.currency)}`}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => claimOne(transaction)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`${I18n.t('tax_relief.add')} ${transaction.note ?? ''}`}
                    className="h-9 w-9 items-center justify-center rounded-full bg-primary active:opacity-80"
                  >
                    <Plus size={18} color={themeColors.background} />
                  </Pressable>
                </View>
              ))}
              {suggestions.length > 2 ? (
                <Pressable
                  onPress={() => openPicker(true)}
                  accessibilityRole="button"
                  className="py-2.5"
                >
                  <Text variant="bodyStrong" tone="primary">
                    {I18n.t('tax_relief.line.review_more', { count: suggestions.length - 2 })}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {!auto ? (
            <>
              <TaxSectionLabel title={`${I18n.t('tax_relief.line.claimed')} · ${claims.length}`} />
              {claims.length === 0 ? (
                <View className="items-center rounded-3xl border border-dashed border-border/60 px-6 py-6">
                  <Text variant="body" tone="muted">
                    {I18n.t('tax_relief.line.no_claims')}
                  </Text>
                </View>
              ) : (
                <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
                  {claims.map((claimView, index) => (
                    <ClaimRow
                      key={claimView.claim.id}
                      view={claimView}
                      first={index === 0}
                      currency={currency}
                      needsReceipt={line.needsReceipt}
                      fallbackTitle={lineTitle(line)}
                      onPress={() => openClaimActions(claimView)}
                      onSnap={() => claimView.transaction && snapReceipt(claimView.transaction)}
                    />
                  ))}
                </View>
              )}
            </>
          ) : null}
        </ScrollView>

        {!auto ? (
          <View
            className="gap-1 border-t border-border/20 bg-background px-5 pt-3"
            style={{ paddingBottom: Math.max(insets.bottom, 12) }}
          >
            {/* A statement's figure is typed in; spending is picked from entries. */}
            <FatButton
              label={I18n.t(
                statementLine ? 'tax_relief.line.add_amount' : 'tax_relief.line.add_transactions',
              )}
              onPress={() =>
                statementLine ? setAmountSheet({ mode: 'manual' }) : openPicker(false)
              }
              haptic="selection"
            />
            <Pressable
              onPress={() =>
                statementLine ? openPicker(false) : setAmountSheet({ mode: 'manual' })
              }
              accessibilityRole="button"
              className="items-center py-2"
            >
              <Text variant="bodyStrong" tone="primary">
                {I18n.t(
                  statementLine ? 'tax_relief.line.add_transactions' : 'tax_relief.line.add_amount',
                )}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </TabletContentContainer>

      <TaxAmountSheet
        visible={!!amountSheet}
        currency={currency}
        withLabel={
          amountSheet?.mode === 'manual' ||
          (amountSheet?.mode === 'edit' && !amountSheet.claim.transaction)
        }
        initialAmount={amountSheet?.mode === 'edit' ? amountSheet.claim.value : null}
        initialLabel={amountSheet?.mode === 'edit' ? amountSheet.claim.claim.label : null}
        onClose={() => setAmountSheet(null)}
        onSave={(amount, label) => {
          const sheet = amountSheet;
          setAmountSheet(null);
          if (!sheet) return;
          if (sheet.mode === 'manual') {
            addManualTaxClaim(profileId, {
              reliefKey: line.key,
              amount,
              label,
              date: `${view.profile.year}-12-31`,
            });
            void trackEvent(AnalyticsEvents.TAX_CLAIMS_ADDED, {
              line: line.key,
              count: 1,
              source: 'amount',
            });
            return;
          }
          updateTaxClaim(sheet.claim.claim.id, {
            amount,
            ...(sheet.claim.transaction ? {} : { label }),
          });
        }}
      />
    </View>
  );
}

function ClaimRow({
  view,
  first,
  currency,
  needsReceipt,
  fallbackTitle,
  onPress,
  onSnap,
}: {
  view: TaxClaimView;
  first: boolean;
  currency: string;
  needsReceipt: boolean;
  fallbackTitle: string;
  onPress: () => void;
  onSnap: () => void;
}) {
  const themeColors = useThemeColors();
  const { claim, transaction, value } = view;
  const title = transaction
    ? transaction.note?.trim() || transaction.categoryName || fallbackTitle
    : (claim.label ?? fallbackTitle);
  const date = transaction?.date ?? claim.date;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className={`flex-row items-center gap-3 px-4 py-3 active:opacity-70 ${first ? '' : 'border-t border-border/20'}`}
    >
      <View className="h-10 w-10 items-center justify-center rounded-2xl bg-secondary/50">
        <CategoryEmoji icon={transaction?.categoryIcon ?? 'document'} size={26} />
      </View>
      <View className="flex-1 gap-0.5">
        <Text variant="body" numberOfLines={1}>
          {title}
        </Text>
        <View className="flex-row flex-wrap items-center gap-1.5">
          {date ? (
            <Text variant="caption" tone="muted">
              {formatTaxDate(date)}
            </Text>
          ) : null}
          {transaction && needsReceipt ? (
            view.missingReceipt ? (
              <Pressable
                onPress={onSnap}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`${I18n.t('tax_relief.snap_receipt')} · ${title}`}
                className="flex-row items-center gap-1 rounded-full bg-warning/20 px-2 py-0.5 active:opacity-70"
              >
                <Camera size={12} color={themeColors.text} />
                <Text variant="caption" className="font-medium text-warning-foreground">
                  {I18n.t('tax_relief.snap_receipt')}
                </Text>
              </Pressable>
            ) : (
              <View className="flex-row items-center gap-1">
                <CircleCheck size={13} color={themeColors.success} />
                <Text variant="caption" tone="success">
                  {I18n.t('tax_relief.receipt')}
                </Text>
              </View>
            )
          ) : null}
          {claim.amount != null && transaction ? (
            <TaxPill label={I18n.t('tax_relief.line.part_claimed')} />
          ) : null}
        </View>
        {value == null ? (
          <Text variant="caption" tone="warning">
            {I18n.t('tax_relief.line.unconverted', { currency })}
          </Text>
        ) : null}
      </View>
      <Text variant="bodyStrong">{value != null ? formatTaxMoney(value, currency) : '-'}</Text>
      <ChevronRight size={16} color={themeColors.textMuted} />
    </Pressable>
  );
}
