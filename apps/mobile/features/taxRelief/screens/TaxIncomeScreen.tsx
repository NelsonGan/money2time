import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight, FileText, Lock } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { FatButton, InfoTooltipButton, SettingsHeader, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { triggerHaptic } from '~/services/haptics';
import { currencySymbolForCode } from '~/utils/currency';
import { type Filled, filledMoney } from '~/utils/typedAmount';

import { TaxSectionLabel } from '../components/TaxUi';
import { useSalaryPrefill } from '../hooks/useSalaryPrefill';
import { type TaxProfileView, useTaxProfileView } from '../hooks/useTaxProfileView';
import { countryText, itemCount, lineTitle, taxText } from '../lib/copy';
import { answersWithPay, claimsOf, estimateTax, type TaxIncomeFigures } from '../lib/estimate';
import { formatTaxMoney, parseTaxAmount } from '../lib/format';
import { isCalendarYear } from '../lib/period';
import type { TaxLine, TaxLineKind } from '../lib/rules';

type Field = 'salary' | 'withheld' | 'other' | 'instalments' | 'spouse';
const FIELDS: readonly Field[] = ['salary', 'withheld', 'other', 'instalments', 'spouse'];

interface TaxIncomeScreenProps {
  profileId: string;
  onClose: () => void;
}

const t = (key: string, params?: Record<string, string | number>) =>
  I18n.t(`tax_relief.income.${key}`, params);

/**
 * "Income & tax paid": the year's income and the tax already paid, with
 * business and rental totals from their lines, and the estimate they give.
 * Until the user saves, salary is prefilled from the year's salary entries.
 * Going back saves too.
 */
export function TaxIncomeScreen({ profileId, onClose }: TaxIncomeScreenProps) {
  const insets = useSafeAreaInsets();
  const view = useTaxProfileView(profileId);
  if (!view) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <SettingsHeader className="px-5 pt-5 pb-3" title={t('title')} onBack={onClose} />
      </View>
    );
  }
  // Mounted once the profile is loaded, keyed by it: the form starts from it.
  return <IncomeForm key={view.profile.id} view={view} onClose={onClose} />;
}

function IncomeForm({ view, onClose }: { view: TaxProfileView; onClose: () => void }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const themeColors = useThemeColors();
  const isPro = useIsPro();
  const { requirePro } = useProGate();
  const { updateTaxProfile } = useApp();
  const { profile, country, income } = view;
  const { currency, joint } = view.rules;
  const money = (amount: number) => formatTaxMoney(amount, currency);

  const prefill = useSalaryPrefill(view.period, currency, view.claimedAsIncome);

  const prefilled = !income.confirmed && income.salary === 0 && prefill.count > 0;
  const [filled] = useState(() => {
    const initial = { ...income, salary: prefilled ? prefill.salary : income.salary };
    return Object.fromEntries(
      FIELDS.map((field) => [field, initial[field] ? filledMoney(initial[field], currency) : null]),
    ) as Record<Field, Filled | null>;
  });
  const [draft, setDraft] = useState<Record<Field, string>>(
    () =>
      Object.fromEntries(FIELDS.map((field) => [field, filled[field]?.text ?? ''])) as Record<
        Field,
        string
      >,
  );
  const read = (field: Field) => parseTaxAmount(draft[field], currency, filled[field]);
  const [salaryEdited, setSalaryEdited] = useState(false);
  const [focused, setFocused] = useState<Field | null>(null);
  const saved = useRef(false);

  const figures: TaxIncomeFigures = {
    salary: read('salary'),
    withheld: read('withheld'),
    other: read('other'),
    instalments: read('instalments'),
    spouse: joint ? read('spouse') : 0,
    confirmed: true,
  };
  // Pay typed here can bring lines of its own.
  const answers = answersWithPay(country, profile.answers, figures);
  const rules =
    answers === profile.answers ? view.rules : (country.rules(profile.year, answers) ?? view.rules);
  const estimate = estimateTax(rules, claimsOf(view.estimate.lines), figures);
  const lineOf = (kind: TaxLineKind) => rules.lines.find((line) => line.kind === kind);
  const businessIncome = lineOf('business_income');
  const businessExpense = lineOf('business_expense');
  const rentalIncome = lineOf('rental_income');
  const rentalExpense = lineOf('rental_expense');
  const incomesUnder = (place: TaxLine['under']) =>
    rules.lines.filter((line) => line.kind === 'investment_income' && line.under === place);
  const investments = incomesUnder(undefined);
  const rents = incomesUnder('rental');
  // Tax paid beside pay: instalments, or what a bank took from interest and dividends.
  const paysBeside =
    view.filing.schedule.length > 0 ||
    country.incomeTypes(profile.answers).some((type) => type !== 'salary');
  const nothingPaid = figures.withheld === 0 && figures.instalments === 0;

  // Save keeps the figures (a prefill too); leaving by back or a swipe back
  // keeps them only once something was typed, so nothing typed is lost and
  // a look never confirms a prefill.
  const latest = useRef(figures);
  latest.current = figures;
  const edited = useRef(false);
  const persist = useCallback(() => {
    if (saved.current) return;
    saved.current = true;
    updateTaxProfile(profile.id, { income: { ...latest.current } });
  }, [profile.id, updateTaxProfile]);
  useEffect(
    () =>
      navigation.addListener('beforeRemove', () => {
        if (edited.current) persist();
      }),
    [navigation, persist],
  );
  const save = () => {
    persist();
    onClose();
  };

  const inputRow = (field: Field, label: string, info?: string, first = false) => {
    const value = read(field);
    return (
      <View
        className={`flex-row items-center gap-3 px-4 py-2.5 ${first ? '' : 'border-t border-border/20'}`}
      >
        <View className="flex-1 flex-row items-center gap-1.5">
          <Text variant="body" className="flex-shrink">
            {label}
          </Text>
          {info ? <InfoTooltipButton title={label} infoTooltip={info} /> : null}
        </View>
        <View className="min-w-[120px] flex-row items-center justify-end gap-1 rounded-xl bg-secondary/50 px-3 py-1.5">
          <Text variant="body" tone="muted">
            {currencySymbolForCode(currency)}
          </Text>
          <TextInput
            value={focused === field || !value ? draft[field] : value.toLocaleString(I18n.locale)}
            onChangeText={(text) => {
              if (field === 'salary') setSalaryEdited(true);
              edited.current = true;
              setDraft((prev) => ({ ...prev, [field]: text }));
            }}
            onFocus={() => setFocused(field)}
            onBlur={() => setFocused(null)}
            placeholder="0"
            placeholderTextColor={themeColors.textMuted}
            keyboardType="decimal-pad"
            returnKeyType="done"
            className="min-w-[72px] text-right text-[17px] font-semibold"
            style={{ color: themeColors.text }}
            accessibilityLabel={label}
          />
        </View>
      </View>
    );
  };

  const lineRow = (key: string | undefined, label: string, first = false) => {
    if (!key) return null;
    const total = view.resultByLine.get(key)?.claimed ?? 0;
    const count = view.claimsByLine.get(key)?.length ?? 0;
    return (
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          navigation.navigate('TaxLine', {
            profileId: profile.id,
            lineKey: key,
          });
        }}
        accessibilityRole="button"
        className={`flex-row items-center gap-3 px-4 py-3 active:opacity-70 ${first ? '' : 'border-t border-border/20'}`}
      >
        <Text variant="body" className="flex-1">
          {label}
        </Text>
        <Text variant="body" tone="muted">
          {`${money(total)} · ${itemCount(count)}`}
        </Text>
        <ChevronRight size={16} color={themeColors.textMuted} />
      </Pressable>
    );
  };

  const totalRow = (label: string, amount: number) => (
    <View className="flex-row items-center justify-between border-t border-border/20 px-4 py-3">
      <Text variant="bodyStrong">{label}</Text>
      <Text variant="bodyStrong">{money(amount)}</Text>
    </View>
  );

  const estimateRows: [string, number][] = [
    [t('total_income'), estimate.aggregateIncome + estimate.employmentExpenses],
    ...(estimate.employmentExpenses > 0
      ? ([
          [I18n.t('tax_relief.lines.sg_employment_expense.title'), -estimate.employmentExpenses],
        ] as [string, number][])
      : []),
    ...(estimate.donations > 0
      ? ([[t('donations'), -estimate.donations]] as [string, number][])
      : []),
    ...(estimate.apart > 0 ? ([[taxText('apart'), -estimate.apart]] as [string, number][]) : []),
    [
      estimate.reliefCapHit && rules.reliefCap != null
        ? t('reliefs_capped', { cap: money(rules.reliefCap) })
        : countryText(country, 'reliefsLabel'),
      -estimate.reliefs,
    ],
    [t('chargeable'), estimate.chargeableIncome],
    [t('tax'), estimate.tax],
    ...(estimate.rebates > 0
      ? ([[countryText(country, 'rebatesLabel'), -estimate.rebates]] as [string, number][])
      : []),
    ...estimate.extras.map(({ key, amount }): [string, number] => [
      taxText(`extras.${key}`),
      amount,
    ]),
    ...(nothingPaid ? [] : ([[t('already_paid'), -estimate.paid]] as [string, number][])),
  ];

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <TabletContentContainer style={{ flex: 1 }}>
        <SettingsHeader className="px-5 pt-5 pb-3" title={t('title')} onBack={save} />
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-row items-start gap-3 rounded-2xl bg-primary/10 px-4 py-3">
            <FileText size={18} color={themeColors.primary} />
            <Text variant="body" className="flex-1">
              {prefilled && !salaryEdited
                ? countryText(country, 'prefilled', {
                    count: prefill.count,
                    year: isCalendarYear(view.period)
                      ? profile.year
                      : country.yearLabel(profile.year),
                  })
                : countryText(country, 'incomeHint')}
            </Text>
          </View>

          <TaxSectionLabel title={t('employment')} />
          <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
            {inputRow('salary', t('salary'), undefined, true)}
            {country.withholdsFromPay
              ? inputRow('withheld', countryText(country, 'withheld'))
              : null}
            {joint ? inputRow('spouse', t('spouse_income'), t('spouse_income_info')) : null}
            {incomesUnder('salary').map((line) => (
              <React.Fragment key={line.key}>{lineRow(line.key, lineTitle(line))}</React.Fragment>
            ))}
          </View>

          {businessIncome ? (
            <>
              <TaxSectionLabel title={t('business')} />
              <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
                {lineRow(businessIncome.key, t('business_income'), true)}
                {lineRow(businessExpense?.key, t('business_expenses'))}
                {totalRow(t('net_business'), estimate.businessNet)}
              </View>
            </>
          ) : null}

          {rentalIncome ? (
            <>
              <TaxSectionLabel title={t('rental')} />
              <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
                {lineRow(rentalIncome.key, t('rental_income'), true)}
                {lineRow(rentalExpense?.key, t('rental_expenses'))}
                {totalRow(t('net_rental'), estimate.rentalNet)}
              </View>
            </>
          ) : null}

          {rents.length > 0 ? (
            <>
              <TaxSectionLabel title={t('rental')} />
              <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
                {rents.map((line, index) => (
                  <React.Fragment key={line.key}>
                    {lineRow(line.key, lineTitle(line), index === 0)}
                  </React.Fragment>
                ))}
              </View>
            </>
          ) : null}

          {investments.length > 0 ? (
            <>
              <TaxSectionLabel title={I18n.t('tax_relief.setup.income_investment')} />
              <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
                {investments.map((line, index) => (
                  <React.Fragment key={line.key}>
                    {lineRow(line.key, lineTitle(line), index === 0)}
                  </React.Fragment>
                ))}
              </View>
            </>
          ) : null}

          <TaxSectionLabel title={t('other')} />
          <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
            {inputRow('other', t('other_income'), countryText(country, 'otherIncomeInfo'), true)}
            {!country.withholdsFromPay || paysBeside || figures.instalments > 0
              ? inputRow('instalments', countryText(country, 'instalments'))
              : null}
          </View>

          <TaxSectionLabel title={t('estimate')} />
          {isPro ? (
            <View className="overflow-hidden rounded-3xl border border-primary/15 bg-primary/10">
              {estimateRows.map(([label, amount], index) => (
                <View
                  key={label}
                  className={`flex-row items-center justify-between px-4 py-2.5 ${
                    index > 0 ? 'border-t border-primary/10' : ''
                  }`}
                >
                  <Text variant="body">{label}</Text>
                  <Text variant="body">{money(amount)}</Text>
                </View>
              ))}
              {country.withholdsFromPay && nothingPaid && estimate.taxPayable > 0 ? (
                <View className="border-t border-primary/30 px-4 py-3.5">
                  <Text variant="body" tone="muted">
                    {countryText(country, 'addPaid')}
                  </Text>
                </View>
              ) : (
                <View className="flex-row items-center justify-between border-t border-primary/30 px-4 py-3.5">
                  <Text variant="heading" tone={estimate.balance < 0 ? 'success' : 'primary'}>
                    {estimate.balance < 0
                      ? t('refund')
                      : !country.withholdsFromPay && nothingPaid
                        ? I18n.t('tax_relief.hero.tax')
                        : t('balance_to_pay')}
                  </Text>
                  <Text variant="heading" tone={estimate.balance < 0 ? 'success' : 'primary'}>
                    {formatTaxMoney(Math.abs(estimate.balance), currency, true)}
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <Pressable
              onPress={() => requirePro('tax_estimate')}
              accessibilityRole="button"
              className="flex-row items-center gap-3 rounded-3xl border border-primary/15 bg-primary/10 px-4 py-4 active:opacity-80"
            >
              <Lock size={18} color={themeColors.primary} />
              <Text variant="body" className="flex-1">
                {I18n.t(
                  country.withholdsFromPay
                    ? 'tax_relief.hero.locked'
                    : 'tax_relief.hero.locked_tax',
                )}
              </Text>
              <ChevronRight size={16} color={themeColors.textMuted} />
            </Pressable>
          )}
        </ScrollView>
        <View
          className="border-t border-border/20 bg-background px-5 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          <FatButton label={t('save')} onPress={save} haptic="success" />
        </View>
      </TabletContentContainer>
    </View>
  );
}
