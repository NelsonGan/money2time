import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Camera, ChevronRight, CircleCheck } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { CategoryEmoji, FatButton, SettingsHeader, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { ReceiptViewerModal } from '~/features/transactions/components/editor';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { getReceiptUri, saveReceiptImage } from '~/services/userAssets';
import { choiceAlertButtons } from '~/utils/choiceAlert';

import { TaxAmountSheet } from '../components/TaxAmountSheet';
import { TaxRuleGuideCard } from '../components/TaxRuleGuideCard';
import { TaxPill, TaxProgressBar, TaxSectionLabel } from '../components/TaxUi';
import { replaceClaimReceipt, useReceiptPrompt, useSnapReceipt } from '../hooks/useSnapReceipt';
import { type TaxClaimView, useTaxProfileView } from '../hooks/useTaxProfileView';
import { lineCopy, lineGuide, lineTitle } from '../lib/copy';
import { taxSavingFor } from '../lib/estimate';
import { formatTaxDate, formatTaxMoney } from '../lib/format';
import { isReliefLine } from '../lib/rules';

interface TaxLineScreenProps {
  profileId: string;
  lineKey: string;
  onClose: () => void;
}

type AmountSheet = { mode: 'manual' } | { mode: 'edit'; claim: TaxClaimView } | null;

/**
 * One line of a tax profile: how much of its limit is used, what counts (behind
 * the ⓘ), and every claim with its receipt status, a Snap button for one
 * missing its receipt (an entry's, or a typed-in amount's own).
 */
export function TaxLineScreen({ profileId, lineKey, onClose }: TaxLineScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const isPro = useIsPro();
  const { addManualTaxClaim, updateTaxClaim, removeTaxClaims } = useApp();
  const view = useTaxProfileView(profileId);
  const snapReceipt = useSnapReceipt(view?.rules.currency ?? '');
  const askForReceipt = useReceiptPrompt();
  const [amountSheet, setAmountSheet] = useState<AmountSheet>(null);
  // The typed-in claim whose receipt photo is open.
  const [viewerClaimId, setViewerClaimId] = useState<string | null>(null);

  const line = view?.lineByKey.get(lineKey) ?? null;
  const result = view?.resultByLine.get(lineKey) ?? null;
  const claims = useMemo(() => view?.claimsByLine.get(lineKey) ?? [], [lineKey, view]);
  const viewerClaim = claims.find((entry) => entry.claim.id === viewerClaimId)?.claim ?? null;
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
  const cap = line.offsetBy ? result.limit : line.cap;
  const sharedCap = line.group
    ? view.rules.groups.find((group) => group.key === line.group)?.cap
    : null;
  const saving =
    isPro && result.remaining
      ? taxSavingFor(view.rules, view.estimate, view.income, line.key, result.remaining)
      : 0;
  const guide = lineGuide(line);
  const statementLine = line.kind === 'statement';
  const amountFirst = statementLine || (line.kind === 'rebate' && !line.needsReceipt);
  // What the amount being typed saves, once there is income to estimate from:
  // against the line without the claim being edited. Income lines add tax.
  const addsIncome = line.kind === 'business_income' || line.kind === 'rental_income';
  const editedValue = amountSheet?.mode === 'edit' ? (amountSheet.claim.value ?? 0) : 0;
  const amountSaving =
    isPro && view.estimate.hasIncome && !addsIncome
      ? (amount: number) =>
          taxSavingFor(view.rules, view.estimate, view.income, line.key, amount, editedValue)
      : null;
  // The amount sheet is for an amount typed in (not part of an entry).
  const typedIn =
    amountSheet?.mode === 'manual' ||
    (amountSheet?.mode === 'edit' && !amountSheet.claim.transaction);

  const ruleNotes = [
    statementLine ? I18n.t(view.country.copy.statementHint) : '',
    sharedCap && sharedCap !== cap
      ? I18n.t('tax_relief.line.shared_limit', { cap: money(sharedCap) })
      : '',
    line.limitNote ? I18n.t(`tax_relief.line.${line.limitNote}`) : '',
  ].filter(Boolean);

  const info = [lineCopy(line, 'info'), ...ruleNotes].filter(Boolean).join('\n\n');
  const guideFooter = ruleNotes.join(' ');

  const openPicker = () => navigation.navigate('TaxClaimPicker', { profileId, lineKey: line.key });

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
    const cancel = { text: I18n.t('common.cancel'), style: 'cancel' } as const;
    if (!transaction) {
      Alert.alert(
        claim.label ?? lineTitle(line),
        undefined,
        choiceAlertButtons(
          Platform.OS,
          [
            {
              text: I18n.t('tax_relief.line.edit_amount'),
              onPress: () => setAmountSheet({ mode: 'edit', claim: claimView }),
            },
            ...(claim.receiptUri
              ? [
                  {
                    text: I18n.t('tax_relief.receipt'),
                    onPress: () => setViewerClaimId(claim.id),
                  },
                ]
              : []),
            {
              text: I18n.t('tax_relief.line.remove'),
              style: 'destructive',
              onPress: remove,
            },
          ],
          cancel,
        ),
        { cancelable: true },
      );
      return;
    }
    Alert.alert(
      transaction.note?.trim() || transaction.categoryName || lineTitle(line),
      undefined,
      choiceAlertButtons(
        Platform.OS,
        [
          {
            text: I18n.t('tax_relief.line.open_transaction'),
            onPress: () =>
              navigation.navigate('EditTransaction', {
                transactionId: transaction.id,
              }),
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
          {
            text: I18n.t('tax_relief.line.remove'),
            style: 'destructive',
            onPress: remove,
          },
        ],
        cancel,
      ),
      { cancelable: true },
    );
  };

  const summaryTitle =
    relief && cap != null
      ? I18n.t('tax_relief.line.of_cap', {
          used: money(result.allowed),
          cap: money(cap),
        })
      : I18n.t('tax_relief.line.total', { amount: money(result.claimed) });
  const summaryCaption = auto
    ? I18n.t('tax_relief.line.automatic_hint')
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
                      onPress={() => openClaimActions(claimView)}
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
            className="gap-1 border-t border-border/20 bg-background px-5 pt-3"
            style={{ paddingBottom: Math.max(insets.bottom, 12) }}
          >
            {/* A statement or balance figure is typed in; spending is picked from entries. */}
            <FatButton
              label={I18n.t(
                amountFirst ? 'tax_relief.line.add_amount' : 'tax_relief.line.add_transactions',
              )}
              onPress={() => (amountFirst ? setAmountSheet({ mode: 'manual' }) : openPicker())}
              haptic="selection"
            />
            <Pressable
              onPress={() => (amountFirst ? openPicker() : setAmountSheet({ mode: 'manual' }))}
              accessibilityRole="button"
              className="items-center py-2"
            >
              <Text variant="bodyStrong" tone="primary">
                {I18n.t(
                  amountFirst ? 'tax_relief.line.add_transactions' : 'tax_relief.line.add_amount',
                )}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </TabletContentContainer>

      <TaxAmountSheet
        visible={!!amountSheet}
        currency={currency}
        withLabel={typedIn}
        withReceipt={typedIn && line.needsReceipt}
        descriptionPlaceholder={I18n.t(view.country.copy.amountPlaceholder)}
        initialAmount={amountSheet?.mode === 'edit' ? amountSheet.claim.value : null}
        initialLabel={amountSheet?.mode === 'edit' ? amountSheet.claim.claim.label : null}
        initialReceiptUri={amountSheet?.mode === 'edit' ? amountSheet.claim.claim.receiptUri : null}
        taxSaving={amountSaving}
        onClose={() => setAmountSheet(null)}
        onSave={(amount, label, receiptUri) => {
          const sheet = amountSheet;
          setAmountSheet(null);
          if (!sheet) return;
          if (sheet.mode === 'manual') {
            addManualTaxClaim(profileId, {
              reliefKey: line.key,
              amount,
              label,
              date: `${view.profile.year}-12-31`,
              receiptUri,
            });
            void trackEvent(AnalyticsEvents.TAX_CLAIMS_ADDED, {
              line: line.key,
              count: 1,
              source: 'amount',
            });
            return;
          }
          const { claim } = sheet.claim;
          if (sheet.claim.transaction) {
            updateTaxClaim(claim.id, { amount });
            return;
          }
          updateTaxClaim(claim.id, { amount, label });
          if (receiptUri !== claim.receiptUri) {
            replaceClaimReceipt(updateTaxClaim, claim, receiptUri);
          }
        }}
      />

      <ReceiptViewerModal
        visible={!!viewerClaim?.receiptUri}
        fileUri={getReceiptUri(viewerClaim?.receiptUri)}
        onClose={() => setViewerClaimId(null)}
        onReplace={() => {
          const claim = viewerClaim;
          if (!claim) return;
          askForReceipt({
            title: I18n.t('transactions.editor.receipt.label'),
            replacing: true,
            onSaved: (path, source) => {
              replaceClaimReceipt(updateTaxClaim, claim, path);
              void trackEvent(AnalyticsEvents.TAX_RECEIPT_SNAPPED, { source, target: 'amount' });
            },
          });
        }}
        onCrop={(croppedFileUri) => {
          if (!viewerClaim) return;
          replaceClaimReceipt(updateTaxClaim, viewerClaim, saveReceiptImage(croppedFileUri));
        }}
        onRemove={() => {
          const claim = viewerClaim;
          if (!claim) return;
          Alert.alert(I18n.t('transactions.editor.receipt.remove_title'), undefined, [
            { text: I18n.t('common.cancel'), style: 'cancel' },
            {
              text: I18n.t('transactions.editor.receipt.remove'),
              style: 'destructive',
              onPress: () => {
                replaceClaimReceipt(updateTaxClaim, claim, null);
                setViewerClaimId(null);
              },
            },
          ]);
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
