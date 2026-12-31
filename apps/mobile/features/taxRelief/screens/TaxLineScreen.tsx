import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Camera, ChevronRight, CircleCheck, Link2 } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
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
import { dayKeyFromIsoLocal } from '~/utils/formatters';

import { type TaxAmountDraft, TaxAmountSheet } from '../components/TaxAmountSheet';
import { TaxRuleGuideCard } from '../components/TaxRuleGuideCard';
import { roomy, TaxProgressBar, TaxSectionLabel } from '../components/TaxUi';
import { replaceClaimReceipts, useSnapReceipt } from '../hooks/useSnapReceipt';
import { useTaxClaimCount } from '../hooks/useTaxClaimCount';
import { type TaxClaimView, useTaxProfileView } from '../hooks/useTaxProfileView';
import { entryClaimLabel } from '../lib/claimMath';
import { countryText, lineCopy, lineGuide, lineRules, lineTitle, taxText } from '../lib/copy';
import { claimableEntries } from '../lib/entries';
import { claimToFill, taxSavingFor } from '../lib/estimate';
import { formatTaxDate, formatTaxMoney } from '../lib/format';
import { isReliefLine } from '../lib/rules';

interface TaxLineScreenProps {
  profileId: string;
  lineKey: string;
  onClose: () => void;
}

/** What the amount sheet held when it stepped aside for the paywall. */
interface ParkedSheet {
  draft: TaxAmountDraft;
  picked: string[];
  tickedIds?: string[];
}

type AmountSheet = { mode: 'new' } | { mode: 'edit'; claim: TaxClaimView } | null;

/**
 * One line of a tax profile: how much of its limit is used, what counts (behind
 * the ⓘ), and every amount claimed on it with its receipts, a Snap button for
 * one missing them. Every amount is added with Add amount, with an entry
 * tagged to it if the user likes. Tapping an amount opens it to edit.
 */
export function TaxLineScreen({ profileId, lineKey, onClose }: TaxLineScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const isPro = useIsPro();
  const { addManualTaxClaim, claimTaxEntries, updateTaxClaim, removeTaxClaims, tagTaxClaim } =
    useApp();
  const { transactions } = useTransactions();
  const view = useTaxProfileView(profileId);
  const snapReceipt = useSnapReceipt(view?.rules.currency ?? '');
  const [amountSheet, setAmountSheet] = useState<AmountSheet>(null);
  const { checkLimit } = useProGate();
  const claimCount = useTaxClaimCount();
  // The sheet stepped aside for the paywall (a free limit): what it held,
  // opened again when this page is back on top.
  const parkedRef = useRef<(ParkedSheet & { sheet: AmountSheet }) | null>(null);
  const [resumed, setResumed] = useState<ParkedSheet | null>(null);
  useEffect(
    () =>
      navigation.addListener('focus', () => {
        const parked = parkedRef.current;
        if (!parked) return;
        parkedRef.current = null;
        setResumed(parked);
        setAmountSheet(parked.sheet);
      }),
    [navigation],
  );
  const closeSheet = () => {
    setAmountSheet(null);
    setResumed(null);
  };

  const line = view?.lineByKey.get(lineKey) ?? null;
  const result = view?.resultByLine.get(lineKey) ?? null;
  const claims = useMemo(() => view?.claimsByLine.get(lineKey) ?? [], [lineKey, view]);
  // The entries the amount being edited can be tagged to: the line's, in the
  // year, and not tagged to another of the profile's amounts.
  const editedEntryId =
    amountSheet?.mode === 'edit' ? (amountSheet.claim.transaction?.id ?? null) : null;
  const taggable = useMemo(() => {
    const current = view?.lineByKey.get(lineKey);
    if (!view || !current || !amountSheet) return [];
    const list = claimableEntries(transactions, current, view.period).filter(
      (entry) => entry.id === editedEntryId || !view.claimedIds.has(entry.id),
    );
    // An older app's claim may be tagged to an entry outside the year: it still shows.
    const edited = amountSheet.mode === 'edit' ? amountSheet.claim.transaction : null;
    return edited && !list.some((entry) => entry.id === edited.id) ? [edited, ...list] : list;
  }, [amountSheet, editedEntryId, lineKey, transactions, view]);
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
  const cap = relief ? result.cap : null;
  const sharedCap = line.group
    ? view.estimate.groups.find((group) => group.key === line.group)?.cap
    : null;
  const saving =
    isPro && result.remaining
      ? taxSavingFor(view.rules, view.estimate, view.income, line.key, claimToFill(result))
      : 0;
  const guide = lineGuide(line);
  const statementLine = line.kind === 'statement';
  // What the amount being typed saves, once there is income to estimate from:
  // against the line without the claim being edited. Income lines add tax.
  const addsIncome = line.kind.endsWith('_income');
  const editedValue = amountSheet?.mode === 'edit' ? (amountSheet.claim.value ?? 0) : 0;
  const amountSaving =
    isPro && view.estimate.hasIncome && !addsIncome
      ? (amount: number) =>
          taxSavingFor(view.rules, view.estimate, view.income, line.key, amount, editedValue)
      : null;

  const rules = lineRules(result, currency);
  const ruleNotes = [
    ...rules,
    statementLine ? countryText(view.country, 'statementHint') : '',
    sharedCap && sharedCap !== cap
      ? I18n.t('tax_relief.line.shared_limit', { cap: money(sharedCap) })
      : '',
    line.limitNote ? I18n.t(`tax_relief.line.${line.limitNote}`) : '',
  ].filter(Boolean);

  const info = [lineCopy(line, 'info'), ...ruleNotes].filter(Boolean).join('\n\n');
  const guideFooter = ruleNotes.join(rules.length > 0 ? '\n' : ' ');

  const openClaim = (claimView: TaxClaimView) => {
    void triggerHaptic('selection');
    setAmountSheet({ mode: 'edit', claim: claimView });
  };

  const openNewAmount = () => setAmountSheet({ mode: 'new' });

  const summaryTitle =
    relief && cap != null
      ? I18n.t('tax_relief.line.of_cap', {
          used: money(result.allowed),
          cap: money(cap),
        })
      : I18n.t('tax_relief.line.total', { amount: money(result.claimed) });
  // What a credit, or a share of what was claimed, comes to.
  const gives =
    relief && !auto && result.value > 0 && (line.effect === 'tax' || line.rate || line.gives)
      ? taxText(line.effect === 'tax' ? 'gives_tax' : 'gives_income', {
          amount: money(result.value),
        })
      : '';
  const summaryCaption = auto
    ? I18n.t('tax_relief.line.automatic_hint')
    : gives
      ? [
          gives,
          result.remaining
            ? I18n.t('tax_relief.line.left', { amount: money(result.remaining) })
            : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : relief && cap != null
        ? result.remaining === 0
          ? I18n.t('tax_relief.line.limit_reached')
          : [
              I18n.t('tax_relief.line.left', {
                amount: money(result.remaining ?? 0),
              }),
              saving > 0
                ? I18n.t('tax_relief.line.saves', {
                    amount: formatTaxMoney(saving, currency, true),
                  })
                : '',
            ]
              .filter(Boolean)
              .join(' · ')
        : line.deductionMultiplier && line.deductionMultiplier > 1 && result.claimed > 0
          ? I18n.t('tax_relief.line.deduction_multiplier', {
              percent: Math.round(line.deductionMultiplier * 100),
              amount: money(result.claimed * line.deductionMultiplier),
            })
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

          <TaxRuleGuideCard
            allowed={guide.allowed}
            notAllowed={guide.notAllowed}
            footer={guideFooter || undefined}
          />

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
                      onPress={() => openClaim(claimView)}
                      onSnap={() => snapReceipt(claimView)}
                    />
                  ))}
                </View>
              )}
            </>
          ) : null}
        </ScrollView>

        {!auto ? (
          <View
            className="border-t border-border/20 bg-background px-5 pt-3"
            style={{ paddingBottom: Math.max(insets.bottom, 12) }}
          >
            <FatButton
              label={I18n.t('tax_relief.line.add_amount')}
              onPress={openNewAmount}
              haptic="selection"
              testID="tax-line-add-amount"
            />
          </View>
        ) : null}
      </TabletContentContainer>

      <TaxAmountSheet
        visible={!!amountSheet}
        currency={currency}
        withReceipt={line.needsReceipt}
        descriptionPlaceholder={countryText(view.country, 'amountPlaceholder')}
        initial={
          resumed
            ? resumed.draft
            : amountSheet?.mode === 'edit'
              ? {
                  amount: amountSheet.claim.value,
                  label:
                    amountSheet.claim.claim.label ??
                    (amountSheet.claim.transaction
                      ? entryClaimLabel(amountSheet.claim.transaction)
                      : null),
                  receiptUris: amountSheet.claim.claim.receiptUris,
                  transactionId: amountSheet.claim.transaction?.id ?? null,
                }
              : null
        }
        entries={taggable}
        entryValue={view.entryValue}
        taxSaving={amountSaving}
        initialPicked={resumed?.picked}
        onClose={closeSheet}
        initialTickedIds={resumed?.tickedIds}
        onPark={(draft, picked, tickedIds) => {
          parkedRef.current = { sheet: amountSheet, draft, picked, tickedIds };
          setAmountSheet(null);
          setResumed(null);
        }}
        // A first tag on an amount adds to the free claim count (the one it
        // had, if any, is already in it).
        canTag={(count = 1) =>
          isPro ||
          checkLimit(
            'tax_claims',
            claimCount +
              (count - 1) -
              (amountSheet?.mode === 'edit' && amountSheet.claim.transaction ? 1 : 0),
          )
        }
        onAddEntries={
          amountSheet?.mode === 'new'
            ? (entryIds) => {
                closeSheet();
                const byId = new Map(taggable.map((entry) => [entry.id, entry]));
                const entries = entryIds.flatMap((id) => byId.get(id) ?? []);
                claimTaxEntries(
                  profileId,
                  line.key,
                  entries.map((entry) => ({
                    transactionId: entry.id,
                    amount: view.entryValue(entry.id) ?? null,
                    label: entryClaimLabel(entry),
                    date: dayKeyFromIsoLocal(entry.date),
                  })),
                );
                void trackEvent(AnalyticsEvents.TAX_CLAIMS_ADDED, {
                  line: line.key,
                  count: entries.length,
                  source: 'picker',
                });
              }
            : undefined
        }
        onRemove={
          amountSheet?.mode === 'edit'
            ? () => {
                const { claim } = amountSheet.claim;
                closeSheet();
                removeTaxClaims([claim.id]);
              }
            : undefined
        }
        onSave={(draft) => {
          const sheet = amountSheet;
          closeSheet();
          if (!sheet) return;
          const tagged = draft.transactionId
            ? transactions.find((entry) => entry.id === draft.transactionId)
            : undefined;
          if (sheet.mode === 'new') {
            addManualTaxClaim(profileId, {
              reliefKey: line.key,
              amount: draft.amount,
              label: draft.label,
              // A tagged entry's day; else the tax year's last day.
              date: tagged ? dayKeyFromIsoLocal(tagged.date) : view.period.end,
              receiptUris: draft.receiptUris,
              transactionId: draft.transactionId,
            });
            void trackEvent(AnalyticsEvents.TAX_CLAIMS_ADDED, {
              line: line.key,
              count: 1,
              source: 'amount',
            });
            return;
          }
          const { claim } = sheet.claim;
          updateTaxClaim(claim.id, {
            amount: draft.amount,
            label: draft.label,
            ...(tagged && draft.transactionId !== claim.transactionId
              ? { date: dayKeyFromIsoLocal(tagged.date) }
              : {}),
          });
          if (draft.receiptUris.join('\n') !== claim.receiptUris.join('\n')) {
            replaceClaimReceipts(updateTaxClaim, claim, draft.receiptUris);
          }
          if (draft.transactionId !== (sheet.claim.transaction?.id ?? null)) {
            tagTaxClaim(claim.id, draft.transactionId);
          }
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
  const { claim, transaction, value, receipts } = view;
  const entryTitle = transaction ? entryClaimLabel(transaction) : null;
  const title = claim.label?.trim() || entryTitle || fallbackTitle;
  const date = claim.date ?? transaction?.date ?? null;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      // The tag is an icon when the entry has the claim's own name: say it.
      accessibilityHint={
        transaction ? I18n.t('tax_relief.line.tagged_a11y', { name: entryTitle ?? '' }) : undefined
      }
      className={`flex-row items-center gap-3 px-4 py-3 active:opacity-70 ${first ? '' : 'border-t border-border/20'}`}
    >
      <View className="h-10 w-10 items-center justify-center rounded-2xl bg-secondary/50">
        <CategoryEmoji icon={transaction?.categoryIcon ?? 'document'} size={26} />
      </View>
      <View className="flex-1 gap-0.5">
        <Text variant="body" numberOfLines={1}>
          {title}
        </Text>
        <View className="flex-row flex-wrap items-center gap-x-1.5 gap-y-0.5">
          {date ? (
            <Text variant="caption" tone="muted">
              {formatTaxDate(date)}
            </Text>
          ) : null}
          {transaction ? (
            <View className="max-w-[160px] flex-row items-center gap-1">
              <Link2 size={12} color={themeColors.textMuted} />
              {entryTitle && entryTitle !== title ? (
                <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
                  {entryTitle}
                </Text>
              ) : null}
            </View>
          ) : null}
          {needsReceipt ? (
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
                  {roomy(I18n.t('tax_relief.snap_receipt'))}
                </Text>
              </Pressable>
            ) : (
              <View className="flex-row items-center gap-1">
                <CircleCheck size={13} color={themeColors.success} />
                <Text variant="caption" tone="success">
                  {roomy(
                    receipts.length > 1
                      ? I18n.t('tax_relief.receipts_count', { count: receipts.length })
                      : I18n.t('tax_relief.receipt'),
                  )}
                </Text>
              </View>
            )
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
