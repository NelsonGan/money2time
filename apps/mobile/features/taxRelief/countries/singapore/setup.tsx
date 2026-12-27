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
  hasSgEarnedIncome,
  parseSingaporeAnswers,
  type SgAgeBand,
  type SgChildCounts,
  sgChildTotal,
  type SgCitizenship,
  type SgIncomeType,
  type SgMaritalStatus,
  type SgNsmanFamily,
  type SgNsmanSelf,
  type SgParentCounts,
  sgParentTotal,
  type SgSpouseSupport,
  type SingaporeAnswers,
} from './answers';
import { singaporeFiling } from './filing';

const t = (key: string, params?: Record<string, string | number>) =>
  I18n.t(`tax_relief.setup.${key}`, params);

function useAnswers({ answers, onChange }: TaxSetupStepProps) {
  const parsed = parseSingaporeAnswers(answers);
  const set = (patch: Partial<SingaporeAnswers>) => onChange({ ...answers, ...parsed, ...patch });
  return [parsed, set] as const;
}

function AboutYouStep(props: TaxSetupStepProps) {
  const [a, set] = useAnswers(props);
  const themeColors = useThemeColors();
  const filing = singaporeFiling(props.year, a);
  const toggleIncome = (type: SgIncomeType) => {
    const has = a.incomeTypes.includes(type);
    const next = has ? a.incomeTypes.filter((item) => item !== type) : [...a.incomeTypes, type];
    set({ incomeTypes: next });
  };
  return (
    <View className="gap-3">
      <QuestionCard
        title={t('sg_resident_q', { year: props.year })}
        info={t('sg_resident_info', { year: props.year })}
      >
        <YesNo value={a.resident} onChange={(resident) => set({ resident })} />
      </QuestionCard>
      <QuestionCard title={t('sg_citizenship_q')} info={t('sg_citizenship_info')}>
        <ChoiceGrid<SgCitizenship>
          options={[
            { value: 'citizen_pr', label: t('sg_citizen_pr') },
            { value: 'foreigner', label: t('sg_foreigner') },
          ]}
          selected={[a.citizenship]}
          onSelect={(citizenship) =>
            set({
              citizenship,
              ...(citizenship === 'foreigner' ? { nsmanSelf: 'none', nsmanFamily: 'none' } : {}),
            })
          }
        />
      </QuestionCard>
      <QuestionCard title={t('sg_age_q', { year: props.year })} info={t('sg_age_info')}>
        <ChoiceGrid<SgAgeBand>
          options={(['under55', '55to59', '60plus'] as const).map((value) => ({
            value,
            label: t(`sg_age_${value}`),
          }))}
          selected={[a.ageBand]}
          onSelect={(ageBand) => set({ ageBand })}
        />
      </QuestionCard>
      <QuestionCard title={t('marital_q')}>
        <ChoiceGrid<SgMaritalStatus>
          options={(['single', 'married', 'divorced', 'widowed'] as const).map((value) => ({
            value,
            label: t(value),
          }))}
          selected={[a.marital]}
          onSelect={(marital) => set({ marital })}
        />
      </QuestionCard>
      <QuestionCard title={t('sg_disabled_q')} info={t('sg_disabled_info')}>
        <YesNo value={a.disabled} onChange={(disabled) => set({ disabled })} />
      </QuestionCard>
      <QuestionCard title={t('income_q')}>
        <ChoiceGrid<SgIncomeType>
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
          <Text variant="body">{t('sg_non_resident')}</Text>
        </View>
      )}
    </View>
  );
}

const CHILD_ROWS: readonly { key: keyof SgChildCounts; label: string }[] = [
  { key: 'qualifying', label: 'sg_child_qualifying' },
  { key: 'disabled', label: 'sg_child_disabled' },
];

function FamilyStep(props: TaxSetupStepProps) {
  const [a, set] = useAnswers(props);
  const totalKids = sgChildTotal(a.children);
  const hasChildren = totalKids > 0;
  const canClaimWmcr = a.marital !== 'single' && hasChildren && hasSgEarnedIncome(a);
  return (
    <View className="gap-3">
      {a.marital === 'married' ? (
        <QuestionCard title={t('sg_spouse_q')} info={t('sg_spouse_info')}>
          <ChoiceGrid<SgSpouseSupport>
            options={(['none', 'spouse', 'disabled_spouse'] as const).map((value) => ({
              value,
              label: t(`sg_spouse_${value}`),
            }))}
            selected={[a.spouseSupport]}
            onSelect={(spouseSupport) => set({ spouseSupport })}
          />
        </QuestionCard>
      ) : null}
      <QuestionCard title={t('children_q')} info={t('sg_children_info')}>
        {CHILD_ROWS.map((row) => (
          <CounterRow
            key={row.key}
            label={t(row.label)}
            value={a.children[row.key]}
            onChange={(value) => {
              const children = { ...a.children, [row.key]: value };
              const nextTotal = sgChildTotal(children);
              const nextPre = Math.min(a.wmcrPre2024, nextTotal);
              const nextFrom = Math.min(a.wmcrFrom2024, Math.max(0, nextTotal - nextPre));
              set({
                children,
                childHalfShare: nextTotal === 0 ? false : a.childHalfShare,
                workingMother: nextTotal === 0 ? false : a.workingMother,
                wmcrPre2024: nextPre,
                wmcrFrom2024: nextFrom,
                grandparentCaregiver: nextTotal === 0 ? false : a.grandparentCaregiver,
                hasPtr: nextTotal === 0 ? false : a.hasPtr,
              });
            }}
          />
        ))}
      </QuestionCard>
      {hasChildren ? (
        <QuestionCard title={t('sg_half_share_q')} info={t('sg_half_share_info')}>
          <YesNo value={a.childHalfShare} onChange={(childHalfShare) => set({ childHalfShare })} />
        </QuestionCard>
      ) : null}
      {canClaimWmcr ? (
        <QuestionCard title={t('sg_wmcr_q')} info={t('sg_wmcr_info')}>
          <YesNo
            value={a.workingMother}
            onChange={(workingMother) =>
              set({
                workingMother,
                wmcrPre2024: workingMother ? a.wmcrPre2024 : 0,
                wmcrFrom2024:
                  workingMother && a.wmcrPre2024 === 0 && a.wmcrFrom2024 === 0
                    ? totalKids
                    : workingMother
                      ? a.wmcrFrom2024
                      : 0,
                grandparentCaregiver: workingMother ? a.grandparentCaregiver : false,
              })
            }
          />
        </QuestionCard>
      ) : null}
      {canClaimWmcr && a.workingMother ? (
        <>
          <QuestionCard title={t('sg_wmcr_children_q')} info={t('sg_wmcr_children_info')}>
            <CounterRow
              label={t('sg_wmcr_pre2024')}
              value={a.wmcrPre2024}
              max={totalKids - a.wmcrFrom2024}
              onChange={(wmcrPre2024) => set({ wmcrPre2024 })}
            />
            <CounterRow
              label={t('sg_wmcr_from2024')}
              value={a.wmcrFrom2024}
              max={totalKids - a.wmcrPre2024}
              onChange={(wmcrFrom2024) => set({ wmcrFrom2024 })}
            />
          </QuestionCard>
          <QuestionCard title={t('sg_gcr_q')} info={t('sg_gcr_info')}>
            <YesNo
              value={a.grandparentCaregiver}
              onChange={(grandparentCaregiver) => set({ grandparentCaregiver })}
            />
          </QuestionCard>
        </>
      ) : null}
      {a.marital !== 'single' && hasChildren ? (
        <QuestionCard title={t('sg_ptr_q')} info={t('sg_ptr_info')}>
          <YesNo value={a.hasPtr} onChange={(hasPtr) => set({ hasPtr })} />
        </QuestionCard>
      ) : null}
    </View>
  );
}

const PARENT_ROWS: readonly { key: keyof SgParentCounts; label: string }[] = [
  { key: 'staying', label: 'sg_parent_staying' },
  { key: 'notStaying', label: 'sg_parent_not_staying' },
  { key: 'stayingDisabled', label: 'sg_parent_staying_disabled' },
  { key: 'notStayingDisabled', label: 'sg_parent_not_staying_disabled' },
];

function MoreStep(props: TaxSetupStepProps) {
  const [a, set] = useAnswers(props);
  const totalParents = sgParentTotal(a.parents);
  return (
    <View className="gap-3">
      <QuestionCard title={t('sg_parents_q')} info={t('sg_parents_info')}>
        {PARENT_ROWS.map((row) => (
          <CounterRow
            key={row.key}
            label={t(row.label)}
            value={a.parents[row.key]}
            max={a.parents[row.key] + Math.max(0, 2 - totalParents)}
            onChange={(value) => set({ parents: { ...a.parents, [row.key]: value } })}
          />
        ))}
      </QuestionCard>
      <QuestionCard title={t('sg_siblings_q')} info={t('sg_siblings_info')}>
        <CounterRow
          label={t('sg_siblings_label')}
          value={a.disabledSiblings}
          onChange={(disabledSiblings) => set({ disabledSiblings })}
        />
      </QuestionCard>
      {a.citizenship === 'citizen_pr' ? (
        <>
          <QuestionCard title={t('sg_nsman_self_q')} info={t('sg_nsman_self_info')}>
            <ChoiceGrid<SgNsmanSelf>
              options={(
                [
                  'none',
                  'general_no_activity',
                  'general_active',
                  'kah_no_activity',
                  'kah_active',
                ] as const
              ).map((value) => ({
                value,
                label: t(`sg_nsman_${value}`),
              }))}
              selected={[a.nsmanSelf]}
              onSelect={(nsmanSelf) =>
                set({
                  nsmanSelf,
                  ...(nsmanSelf !== 'none' ? { nsmanFamily: 'none' } : {}),
                })
              }
            />
          </QuestionCard>
          {a.nsmanSelf === 'none' ? (
            <QuestionCard title={t('sg_nsman_family_q')} info={t('sg_nsman_family_info')}>
              <ChoiceGrid<SgNsmanFamily>
                options={(['none', 'wife', 'parent'] as const).map((value) => ({
                  value,
                  label: t(`sg_nsman_family_${value}`),
                }))}
                selected={[a.nsmanFamily]}
                onSelect={(nsmanFamily) => set({ nsmanFamily })}
              />
            </QuestionCard>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

/** Singapore's setup questions, after country, year and name. */
export const SINGAPORE_SETUP_STEPS: readonly TaxSetupStep[] = [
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
    titleKey: 'tax_relief.setup.sg_more_title',
    subtitleKey: 'tax_relief.setup.more_subtitle',
    Component: MoreStep,
  },
];
