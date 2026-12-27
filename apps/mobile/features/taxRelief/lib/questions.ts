/**
 * A country's setup questions as data, so a country is rules and figures with
 * no screens of its own: the app draws them (`components/TaxQuestions`), and
 * `readAnswers` turns whatever a profile stored back into answers.
 */
export type TaxAnswer = string | number | boolean | readonly string[];
export type TaxAnswers = Readonly<Record<string, TaxAnswer>>;

interface QuestionBase {
  /** The answer's key in `tax_profiles.answers_json`. */
  key: string;
  /** Its text, `questions.<copy>` in the tax copy, when not `key`. */
  copy?: string;
  /** Filled into its text. */
  params?: Readonly<Record<string, string | number>>;
  /** Asked only while the answers before it call for it; until then it keeps its first answer. */
  when?: (answers: TaxAnswers) => boolean;
  /** Shown for these years alone, when the rules of the others do not look at it. */
  years?: readonly number[];
}

/** One thing to count (children of an age), an answer of its own. */
export interface TaxCountRow {
  key: string;
  /** Its text, `counts.<copy>`, when not `key`. */
  copy?: string;
  params?: Readonly<Record<string, string | number>>;
  max?: number;
  /** Shown only while the answers and rows before it call for it; none counted until then. */
  when?: (answers: TaxAnswers) => boolean;
}

export type TaxQuestion = QuestionBase &
  (
    | { type: 'yes_no'; initial: boolean }
    | {
        type: 'choice';
        options: readonly string[];
        initial: string;
        /** Options that are names, shown as written (regions). A long list opens as one. */
        names?: Readonly<Record<string, string>>;
      }
    | { type: 'checks'; options: readonly string[]; initial: readonly string[] }
    | { type: 'counts'; rows: readonly TaxCountRow[] }
    | { type: 'number'; unit: 'percent' | 'money'; initial: number; max: number }
  );

/** One page of the setup, with a heading (`about`, `family`, `more`) the app already has. */
export interface TaxQuestionStep {
  key: 'about' | 'family' | 'more';
  questions: readonly TaxQuestion[];
}

type QuestionOf<Steps extends readonly TaxQuestionStep[]> = Steps[number]['questions'][number];
type AnswerOf<Q> = Q extends { type: 'yes_no' }
  ? boolean
  : Q extends { type: 'choice'; options: readonly (infer Option)[] }
    ? Option
    : Q extends { type: 'checks'; options: readonly (infer Option)[] }
      ? readonly Option[]
      : number;
type CountKey<Q> = Q extends { type: 'counts'; rows: readonly { key: infer Key extends string }[] }
  ? Key
  : never;

/** The answers a country's questions give, by their keys. */
export type AnswersOf<Steps extends readonly TaxQuestionStep[]> = {
  readonly [Q in Exclude<QuestionOf<Steps>, { type: 'counts' }> as Q['key']]: AnswerOf<Q>;
} & { readonly [Key in CountKey<QuestionOf<Steps>>]: number };

const MAX_COUNT = 12;

function readOne(question: TaxQuestion, raw: unknown): TaxAnswer {
  switch (question.type) {
    case 'yes_no':
      return typeof raw === 'boolean' ? raw : question.initial;
    case 'choice':
      return typeof raw === 'string' && question.options.includes(raw) ? raw : question.initial;
    case 'checks':
      return Array.isArray(raw)
        ? question.options.filter((option) => (raw as unknown[]).includes(option))
        : question.initial;
    case 'number':
      return typeof raw === 'number' && Number.isFinite(raw)
        ? Math.min(Math.max(raw, 0), question.max)
        : question.initial;
    case 'counts':
      return 0;
  }
}

/**
 * Stored answers as answers: a missing or unknown one is the question's first
 * answer, and so is one no longer asked, so an answer out of sight never
 * decides anything. Pure.
 */
export function readAnswers<const Steps extends readonly TaxQuestionStep[]>(
  steps: Steps,
  raw: Readonly<Record<string, unknown>>,
): AnswersOf<Steps> {
  const answers: Record<string, TaxAnswer> = {};
  for (const question of steps.flatMap((step) => step.questions as readonly TaxQuestion[])) {
    const asked = question.when?.(answers) ?? true;
    if (question.type === 'counts') {
      for (const row of question.rows) {
        const value = asked && (row.when?.(answers) ?? true) ? raw[row.key] : 0;
        const count = typeof value === 'number' && Number.isFinite(value) ? Math.floor(value) : 0;
        answers[row.key] = Math.min(Math.max(count, 0), row.max ?? MAX_COUNT);
      }
      continue;
    }
    answers[question.key] = readOne(question, asked ? raw[question.key] : undefined);
  }
  return answers as AnswersOf<Steps>;
}

/** The questions to show for these answers in a year, in order. Pure. */
export function askedQuestions(
  step: TaxQuestionStep,
  answers: TaxAnswers,
  year: number,
): TaxQuestion[] {
  return step.questions.filter(
    ({ when, years }) => (when?.(answers) ?? true) && (years?.includes(year) ?? true),
  );
}
