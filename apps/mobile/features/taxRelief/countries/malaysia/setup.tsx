import { Briefcase, FileText, Home, Laptop, TrendingUp } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';

import { ChoiceGrid, CounterRow, QuestionCard, YesNo } from '../../components/TaxUi';
import { formName } from '../../lib/copy';
import type { TaxSetupStep, TaxSetupStepProps } from '../../lib/country';
import { formatTaxDate } from '../../lib/format';
import {
  type Assessment,
  type ChildCounts,
  childTotal,
  claimsSpouse,
  type FirstHome,
  type IncomeType,
  type MalaysiaAnswers,
  type MaritalStatus,
  parseMalaysiaAnswers,
  type SpouseIncome,
  type YoungestChild,
} from './answers';
import { malaysiaFiling } from './filing';

const t = (key: string, params?: Record<string, string | number>) =>
  I18n.t(`tax_relief.setup.${key}`, params);

function useAnswers({ answers, onChange }: TaxSetupStepProps) {
  const parsed = parseMalaysiaAnswers(answers);
  const set = (patch: Partial<MalaysiaAnswers>) => onChange({ ...answers, ...parsed, ...patch });
  return [parsed, set] as const;
}

function AboutYouStep(props: TaxSetupStepProps) {
  const [a, set] = useAnswers(props);
  const themeColors = useThemeColors();
  const filing = malaysiaFiling(props.year, a);
  const toggleIncome = (type: IncomeType) => {
    const has = a.incomeTypes.includes(type);
    const next = has ? a.incomeTypes.filter((item) => item !== type) : [...a.incomeTypes, type];
    set({ incomeTypes: next });
  };
  return (
    <View className="gap-3">
      <QuestionCard title={t('resident_q', { year: props.year })} info={t('resident_info')}>
        <YesNo value={a.resident} onChange={(resident) => set({ resident })} />
      </QuestionCard>
      <QuestionCard title={t('marital_q')}>
        <ChoiceGrid<MaritalStatus>
          options={(['single', 'married', 'divorced', 'widowed'] as const).map((value) => ({
            value,
            label: t(value),
          }))}
          selected={[a.marital]}
          onSelect={(marital) => set({ marital })}
        />
      </QuestionCard>
      <QuestionCard title={t('oku_q')} info={t('oku_info')}>
        <YesNo value={a.disabled} onChange={(disabled) => set({ disabled })} />
      </QuestionCard>
      <QuestionCard title={t('income_q')}>
        <ChoiceGrid<IncomeType>
          multiple
          options={[
            { value: 'salary', label: t('income_salary'), icon: Briefcase },
            { value: 'business', label: t('income_business'), icon: Laptop },
            { value: 'rental', label: t('income_rental'), icon: Home },
            {
              value: 'investment',
              label: t('income_investment'),
              icon: TrendingUp,
            },
          ]}
          selected={a.incomeTypes}
          onSelect={toggleIncome}
        />
      </QuestionCard>
      {a.resident ? (
        <View className="flex-row items-start gap-3 rounded-2xl bg-primary/10 px-4 py-3">
          <FileText size={18} color={themeColors.primary} />
          <Text variant="body" className="flex-1">
            {t('form_hint', {
              form: formName(filing),
              date: formatTaxDate(filing.dueDate),
            })}
          </Text>
        </View>
      ) : (
        <View className="rounded-2xl bg-warning/15 px-4 py-3">
          <Text variant="body">{t('non_resident')}</Text>
        </View>
      )}
    </View>
  );
}

const CHILD_ROWS: readonly { key: keyof ChildCounts; label: string }[] = [
  { key: 'under18', label: 'child_under18' },
  { key: 'preUniversity', label: 'child_pre_u' },
  { key: 'higherEducation', label: 'child_higher' },
  { key: 'disabled', label: 'child_disabled' },
  { key: 'disabledStudying', label: 'child_disabled_studying' },
];

function FamilyStep(props: TaxSetupStepProps) {
  const [a, set] = useAnswers(props);
  const hasChildren = childTotal(a.children) > 0;
  return (
    <View className="gap-3">
      {a.marital === 'married' ? (
        <>
          <QuestionCard title={t('spouse_income_q')}>
            <ChoiceGrid<SpouseIncome>
              options={[
                { value: 'none', label: t('spouse_none') },
                { value: 'has_income', label: t('spouse_has') },
              ]}
              selected={[a.spouseIncome]}
              onSelect={(spouseIncome) => set({ spouseIncome })}
            />
          </QuestionCard>
          {a.spouseIncome === 'has_income' ? (
            <QuestionCard title={t('assessment_q')} info={t('assessment_info')}>
              <ChoiceGrid<Assessment>
                options={[
                  { value: 'separate', label: t('assessment_separate') },
                  { value: 'joint', label: t('assessment_joint') },
                ]}
                selected={[a.assessment]}
                onSelect={(assessment) => set({ assessment })}
              />
            </QuestionCard>
          ) : null}
          <QuestionCard title={t('spouse_oku_q')} info={t('oku_info')}>
            <YesNo
              value={a.spouseDisabled}
              onChange={(spouseDisabled) => set({ spouseDisabled })}
            />
          </QuestionCard>
        </>
      ) : null}
      {a.marital !== 'single' && !claimsSpouse(a) ? (
        <QuestionCard title={t('alimony_q')} info={t('alimony_info')}>
          <YesNo value={a.alimony} onChange={(alimony) => set({ alimony })} />
        </QuestionCard>
      ) : null}
      <QuestionCard title={t('children_q')} info={t('children_info')}>
        {CHILD_ROWS.map((row) => (
          <CounterRow
            key={row.key}
            label={t(row.label)}
            value={a.children[row.key]}
            onChange={(value) => {
              const children = { ...a.children, [row.key]: value };
              const none = childTotal(children) === 0;
              set({
                children,
                // The first child counted starts at the widest band; none left means none.
                youngestChild: none
                  ? 'none'
                  : a.youngestChild === 'none'
                    ? 'upTo18'
                    : a.youngestChild,
                childHalfShare: none ? false : a.childHalfShare,
              });
            }}
          />
        ))}
      </QuestionCard>
      {hasChildren ? (
        <QuestionCard title={t('youngest_q')}>
          <ChoiceGrid<YoungestChild>
            options={(['upTo2', 'upTo12', 'upTo18', 'older'] as const).map((value) => ({
              value,
              label: t(`youngest_${value}`),
            }))}
            selected={[a.youngestChild]}
            onSelect={(youngestChild) => set({ youngestChild })}
          />
        </QuestionCard>
      ) : null}
      {hasChildren ? (
        <QuestionCard title={t('half_share_q')} info={t('half_share_info')}>
          <YesNo value={a.childHalfShare} onChange={(childHalfShare) => set({ childHalfShare })} />
        </QuestionCard>
      ) : null}
    </View>
  );
}

function MoreStep(props: TaxSetupStepProps) {
  const [a, set] = useAnswers(props);
  return (
    <View className="gap-3">
      <QuestionCard title={t('parents_q')}>
        <YesNo value={a.parents} onChange={(parents) => set({ parents })} />
      </QuestionCard>
      <QuestionCard title={t('home_q')}>
        <ChoiceGrid<FirstHome>
          options={(['none', 'upTo500k', 'upTo750k'] as const).map((value) => ({
            value,
            label: t(`home_${value}`),
          }))}
          selected={[a.firstHome]}
          onSelect={(firstHome) => set({ firstHome })}
        />
      </QuestionCard>
      <QuestionCard title={t('zakat_q')}>
        <YesNo value={a.zakat} onChange={(zakat) => set({ zakat })} />
      </QuestionCard>
    </View>
  );
}

/** Malaysia's setup questions, after country, year and name. */
export const MALAYSIA_SETUP_STEPS: readonly TaxSetupStep[] = [
  {
    key: 'about',
    titleKey: 'tax_relief.setup.about_title',
    subtitleKey: 'tax_relief.setup.about_subtitle',
    Component: AboutYouStep,
  },
  {
    key: 'family',
    titleKey: 'tax_relief.setup.family_title',
    subtitleKey: 'tax_relief.setup.family_subtitle',
    Component: FamilyStep,
  },
  {
    key: 'more',
    titleKey: 'tax_relief.setup.more_title',
    subtitleKey: 'tax_relief.setup.more_subtitle',
    Component: MoreStep,
  },
];
