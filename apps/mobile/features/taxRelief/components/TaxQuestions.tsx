import {
  Briefcase,
  FileText,
  Home,
  Laptop,
  type LucideIcon,
  TrendingUp,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { TextInput, View } from 'react-native';

import { SelectField, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { currencySymbolForCode } from '~/utils/currency';
import { type Filled, filledMoney, filledNumber } from '~/utils/typedAmount';

import { copyText, formName, taxText } from '../lib/copy';
import type { TaxCountryRules, TaxSetupStep, TaxSetupStepProps } from '../lib/country';
import { parseTaxAmount, parseTaxPercent } from '../lib/format';
import {
  askedQuestions,
  readAnswers,
  type TaxAnswers,
  type TaxQuestion,
  type TaxQuestionStep,
} from '../lib/questions';
import { ChoiceGrid, CounterRow, QuestionCard, YesNo } from './TaxUi';

/** More options than this open as a list instead of tiles (regions). */
const MAX_TILES = 6;

const INCOME_ICONS: Partial<Record<string, LucideIcon>> = {
  salary: Briefcase,
  business: Laptop,
  rental: Home,
  investment: TrendingUp,
};

/** A country's questions as setup pages, drawn from its data (`lib/questions.ts`). */
export function questionSteps(country: TaxCountryRules): TaxSetupStep[] {
  return (country.questions ?? []).map((step, index) => ({
    key: step.key,
    titleKey: `tax_relief.setup.${step.key}_title`,
    subtitleKey: `tax_relief.setup.${step.key}_subtitle`,
    Component: (props: TaxSetupStepProps) => (
      <QuestionStep country={country} step={step} showsReturn={index === 0} {...props} />
    ),
    asks: (answers, year) =>
      askedQuestions(step, readAnswers(country.questions ?? [], answers), year).length > 0,
  }));
}

function QuestionStep({
  country,
  step,
  showsReturn,
  year,
  answers: stored,
  onChange,
}: TaxSetupStepProps & {
  country: TaxCountryRules;
  step: TaxQuestionStep;
  /** The first page ends with the return these answers mean, or why there is none. */
  showsReturn: boolean;
}) {
  const themeColors = useThemeColors();
  const answers: TaxAnswers = readAnswers(country.questions ?? [], stored);
  const set = (key: string, value: unknown) => onChange({ ...stored, ...answers, [key]: value });
  const blocker = country.blocker(stored);
  const filing = country.filing(year, stored);
  return (
    <View className="gap-3">
      {askedQuestions(step, answers, year).map((question) => (
        <Question
          key={question.key}
          question={question}
          answers={answers}
          yearLabel={country.yearLabel(year)}
          currency={country.currency}
          onAnswer={set}
        />
      ))}
      {!showsReturn ? null : blocker ? (
        <View className="rounded-2xl bg-warning/15 px-4 py-3">
          <Text variant="body">{copyText({ key: blocker })}</Text>
        </View>
      ) : (
        <View className="flex-row items-start gap-3 rounded-2xl bg-primary/10 px-4 py-3">
          <FileText size={18} color={themeColors.primary} />
          <Text variant="body" className="flex-1">
            {copyText({
              key: 'tax_relief.setup.form_hint',
              params: { form: formName(filing), date: filing.dueDate },
            })}
          </Text>
        </View>
      )}
    </View>
  );
}

function Question({
  question,
  answers,
  yearLabel,
  currency,
  onAnswer,
}: {
  question: TaxQuestion;
  answers: TaxAnswers;
  yearLabel: string;
  currency: string;
  onAnswer: (key: string, value: unknown) => void;
}) {
  const copy = question.copy ?? question.key;
  const params = { year: yearLabel, ...question.params };
  const title = taxText(`questions.${copy}.title`, params);
  const info = taxText(`questions.${copy}.info`, params) || undefined;
  const value = answers[question.key];
  const answer = (next: unknown) => onAnswer(question.key, next);
  const optionLabel = (option: string) =>
    taxText(`questions.${copy}.options.${option}`, params) || taxText(`options.${option}`, params);

  let control: React.ReactNode;
  switch (question.type) {
    case 'yes_no':
      control = <YesNo value={value === true} onChange={answer} />;
      break;
    case 'choice': {
      const options = question.options.map((option) => ({
        value: option,
        label: question.names?.[option] ?? optionLabel(option),
      }));
      control =
        options.length > MAX_TILES ? (
          <SelectField
            sheetTitle={title}
            value={String(value)}
            options={options}
            optionsLayout="list"
            onChange={answer}
            fullHeight
          />
        ) : (
          <ChoiceGrid options={options} selected={[String(value)]} onSelect={answer} />
        );
      break;
    }
    case 'checks': {
      const picked = (value ?? []) as readonly string[];
      control = (
        <ChoiceGrid
          multiple
          options={question.options.map((option) => ({
            value: option,
            label: optionLabel(option),
            icon: INCOME_ICONS[option],
          }))}
          selected={picked}
          onSelect={(option) =>
            answer(
              picked.includes(option)
                ? picked.filter((item) => item !== option)
                : [...picked, option],
            )
          }
        />
      );
      break;
    }
    case 'counts': {
      const rows = question.rows.filter((row) => row.when?.(answers) ?? true);
      control = rows.map((row) => (
        <CounterRow
          key={row.key}
          label={taxText(`counts.${row.copy ?? row.key}`, row.params)}
          value={Number(answers[row.key] ?? 0)}
          max={row.max}
          onChange={(next) => onAnswer(row.key, next)}
        />
      ));
      break;
    }
    case 'number':
      control = (
        <NumberField
          label={title}
          value={Number(value ?? 0)}
          currency={question.unit === 'percent' ? null : currency}
          onChange={(next) => answer(Math.min(next, question.max))}
        />
      );
      break;
  }
  return (
    <QuestionCard title={title} info={info}>
      {control}
    </QuestionCard>
  );
}

/** A typed figure with its unit: a spouse's income, or a municipal rate when there is no currency. */
function NumberField({
  label,
  value,
  currency,
  onChange,
}: {
  label: string;
  value: number;
  currency: string | null;
  onChange: (value: number) => void;
}) {
  const themeColors = useThemeColors();
  // What is being typed ("32,"), kept as typed until the field is left, and
  // what the field was filled with when it was entered.
  const [draft, setDraft] = useState<{ text: string; filled: Filled | null } | null>(null);
  return (
    <View className="flex-row items-center gap-2 rounded-2xl border border-border/50 bg-background px-3.5 py-2.5">
      <TextInput
        value={draft?.text ?? (value ? value.toLocaleString(I18n.locale) : '')}
        onFocus={() => {
          const typed = value || null;
          const filled = currency ? filledMoney(typed, currency) : filledNumber(typed);
          setDraft({ text: filled?.text ?? '', filled });
        }}
        onChangeText={(text) => {
          const filled = draft?.filled ?? null;
          setDraft({ text, filled });
          onChange(
            currency ? parseTaxAmount(text, currency, filled) : parseTaxPercent(text, filled),
          );
        }}
        onBlur={() => setDraft(null)}
        placeholder="0"
        placeholderTextColor={themeColors.textMuted}
        keyboardType="decimal-pad"
        returnKeyType="done"
        className="flex-1 text-[16px] font-semibold"
        style={{ color: themeColors.text }}
        accessibilityLabel={label}
      />
      <Text variant="body" tone="muted">
        {currency ? currencySymbolForCode(currency) : '%'}
      </Text>
    </View>
  );
}
