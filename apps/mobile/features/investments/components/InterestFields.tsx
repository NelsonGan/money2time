import { ChevronDown, ChevronUp } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Input, SelectField, Text, type useFormValidation } from '~/components/ui';
import { DayField } from '~/features/investments/components/InvestmentFields';
import { Segments } from '~/features/investments/components/Segments';
import { INTEREST_SCHEDULES, type InterestSchedule } from '~/features/investments/lib/interest';
import {
  type InterestDraft,
  type interestErrors,
  maturityOf,
  TERM_MONTHS,
  withTerm,
  yieldName,
} from '~/features/investments/lib/interestForm';
import { scheduleLabel } from '~/features/investments/lib/investmentFormat';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';
import { numberInputText } from '~/utils/typedAmount';

type Form = ReturnType<typeof useFormValidation>;

const RATE_LABEL = 'accounts.loan.interest_rate_label';

interface RateKindProps {
  effective: boolean;
  currency: string;
  onChange: (effective: boolean) => void;
}

/** Whether a rate is the plain yearly one, or a yield with compounding in it. */
function RateKind({ effective, currency, onChange }: RateKindProps) {
  return (
    <Segments
      options={[
        { value: 'yearly', label: String(I18n.t('transactions.editor.yearly')) },
        { value: 'yield', label: yieldName(currency) },
      ]}
      value={effective ? 'yield' : 'yearly'}
      onChange={(next) => onChange(next === 'yield')}
    />
  );
}

/** A yearly rate in percent, and whether it is a yield with compounding in it when that can be said. */
export function RateInput({
  value,
  onChange,
  form,
  error,
  required = false,
  autoFocus = false,
  known = 0,
  kind,
}: {
  value: string;
  onChange: (rate: string) => void;
  form: Form;
  error?: string | false;
  required?: boolean;
  autoFocus?: boolean;
  /** The rate it has, shown while nothing is typed. */
  known?: number;
  kind?: RateKindProps;
}) {
  return (
    <Input
      ref={form.field('rate')}
      label={I18n.t(RATE_LABEL)}
      required={required}
      error={form.errorFor(error)}
      variant="numeric"
      value={value}
      onChangeText={onChange}
      placeholder={known > 0 ? numberInputText(known) : '0.00'}
      autoFocus={autoFocus}
      leftIcon={
        <Text variant="bodyStrong" tone="muted">
          %
        </Text>
      }
      rightIcon={kind ? <RateKind {...kind} /> : undefined}
    />
  );
}

/** How something earns interest: its rate, how long for, and what happens to the money. */
export function InterestFields({
  draft,
  onChange,
  startDate,
  currency,
  form,
  errors,
  asksRate = true,
  rateRequired = false,
}: {
  draft: InterestDraft;
  onChange: (draft: InterestDraft) => void;
  startDate: string;
  currency: string;
  form: Form;
  errors: ReturnType<typeof interestErrors>;
  asksRate?: boolean;
  rateRequired?: boolean;
}) {
  const themeColors = useThemeColors();
  const [more, setMore] = useState(draft.tax !== '' || draft.paidOut);
  const set = (change: Partial<InterestDraft>) => onChange({ ...draft, ...change });
  const fixed = draft.term !== null;
  const schedules = INTEREST_SCHEDULES.filter((every) => fixed || every !== 'maturity');
  const terms: { value: InterestDraft['term']; label: string }[] = [
    { value: null, label: String(I18n.t('investments.interest.no_term')) },
    ...TERM_MONTHS.map((months) => ({
      value: months,
      label: String(
        I18n.t(
          months === 1 ? 'investments.interest.months_one' : 'investments.interest.months_other',
          { count: months },
        ),
      ),
    })),
    { value: 'date', label: String(I18n.t('investments.interest.pick_date')) },
  ];
  const select = (
    label: string,
    value: string,
    options: { value: string; label: string }[],
    onPick: (value: string) => void,
  ) => (
    <View className="flex-1">
      <SelectField
        label={label}
        value={value}
        onChange={onPick}
        options={options}
        optionsLayout="list"
        listItemAlignment="center"
      />
    </View>
  );
  const Chevron = more ? ChevronUp : ChevronDown;

  return (
    <>
      {asksRate ? (
        <RateInput
          value={draft.rate}
          onChange={(rate) => set({ rate })}
          form={form}
          error={errors.rate}
          required={rateRequired}
          kind={{
            effective: draft.effective,
            currency,
            onChange: (effective) => set({ effective }),
          }}
        />
      ) : (
        <View className="flex-row items-center justify-between gap-3 px-1">
          <Text variant="label" tone="muted" className="shrink">
            {I18n.t(RATE_LABEL)}
          </Text>
          <RateKind
            effective={draft.effective}
            currency={currency}
            onChange={(effective) => set({ effective })}
          />
        </View>
      )}
      <View>
        <Text variant="label" tone="muted" className="mb-2.5 px-1">
          {I18n.t('investments.interest.term')}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {terms.map(({ value, label }) => {
            const selected = value === draft.term;
            return (
              <Pressable
                key={label}
                onPress={() => {
                  void triggerHaptic('selection');
                  onChange({
                    ...withTerm(draft, value),
                    // From where it was, a day is a short way to pick.
                    ...(value === 'date' && !draft.maturesOn
                      ? { maturesOn: maturityOf(draft, startDate) }
                      : {}),
                  });
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={cn(
                  'rounded-full border px-4 py-2.5',
                  selected ? 'border-primary/50 bg-primary/15' : 'border-border/40 bg-card',
                )}
              >
                <Text variant="caption" tone={selected ? 'primary' : 'muted'}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {draft.term === 'date' ? (
        <View>
          <DayField
            value={draft.maturesOn ?? startDate}
            onChange={(maturesOn) => set({ maturesOn })}
            label={String(I18n.t('investments.interest.matures_on'))}
            from="any"
          />
          {form.errorFor(errors.maturesOn) ? (
            <Text variant="caption" className="mt-1.5 px-1 text-destructive">
              {form.errorFor(errors.maturesOn)}
            </Text>
          ) : null}
        </View>
      ) : null}
      <View className="flex-row gap-3">
        {select(
          String(I18n.t('investments.interest.paid')),
          draft.every,
          schedules.map((every) => ({ value: every, label: scheduleLabel(every) })),
          (every) => set({ every: every as InterestSchedule }),
        )}
        {fixed
          ? select(
              String(I18n.t('investments.interest.at_maturity')),
              draft.renews ? 'renews' : 'ends',
              ['renews', 'ends'].map((value) => ({
                value,
                label: String(I18n.t(`investments.interest.${value}`)),
              })),
              (value) => set({ renews: value === 'renews' }),
            )
          : null}
      </View>
      {more ? (
        <View className="flex-row gap-3">
          {select(
            String(I18n.t('investments.interest.goes')),
            draft.paidOut ? 'paid_out' : 'stays',
            ['stays', 'paid_out'].map((value) => ({
              value,
              label: String(I18n.t(`investments.interest.${value}`)),
            })),
            (value) => set({ paidOut: value === 'paid_out' }),
          )}
          <View className="flex-1">
            <Input
              ref={form.field('tax')}
              label={I18n.t('investments.interest.tax')}
              error={form.errorFor(errors.tax)}
              variant="numeric"
              value={draft.tax}
              onChangeText={(tax) => set({ tax })}
              placeholder="0"
              leftIcon={
                <Text variant="bodyStrong" tone="muted">
                  %
                </Text>
              }
            />
          </View>
        </View>
      ) : null}
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setMore(!more);
        }}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityState={{ expanded: more }}
        className="flex-row items-center gap-1 self-start px-1 active:opacity-70"
      >
        <Text variant="caption" tone="primary">
          {I18n.t('investments.interest.more')}
        </Text>
        <Chevron size={14} strokeWidth={2.4} color={themeColors.primary} />
      </Pressable>
    </>
  );
}
