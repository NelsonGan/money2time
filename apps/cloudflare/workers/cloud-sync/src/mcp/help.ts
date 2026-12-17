// app_help: what the app can do and where, for "how do I…" and "can it…"
// questions. It answers from the app's own tutorials (product.generated.ts)
// and the topics in knowledge.ts, never from the user's data.
import { check, type Input } from './input';
import { topics } from './knowledge';
import { tutorials } from './product.generated';

export interface Tutorial {
  id: string;
  category: string;
  title: string;
  summary: string;
  keywords: string[];
  platform?: 'ios';
  pro?: boolean;
  /** [title, body] for each screen of the tutorial. */
  steps: [string, string][];
}
export interface Topic {
  id: string;
  title: string;
  /** The screen it lives on, as on-screen labels joined by " > ". */
  where?: string;
  keywords: string[];
  facts: string[];
  tutorials?: string[];
}

const TUTORIAL_URL = 'https://money2time.com/tutorials/';
const STOP = new Set(
  `a an the and or but of to in on at for from with by as is are was were be been it its this that
  these those i me my mine we our you your he she they them their do does did doing done can could
  would should will shall may might must how what when where which who whom why there here so if
  then than too very just also about into onto over any some all each every no not only own same
  money2time m2t please want wanted need needs way ways get got make lets let s t im ive
  dont cant isnt doesnt possible able anyhow somehow`.split(/\s+/),
);
// Words people use for the app's names. Each line is one group; a query word
// also matches the others in its group at a lower weight.
const SYNONYMS = `
delete remove erase clear trash discard
edit change modify update fix correct adjust rename
add create new log record enter
expense spend spending purchase cost payment pay bought
income salary paycheck earning earn wage pay
subscription recurring repeat bill monthly autopay standing
trip album holiday vacation travel journey
group friend split share splitwise
partner spouse wife husband family household couple roommate housemate
owe owed debt settle balances lend borrowed iou
export download backup save copy
import upload csv spreadsheet statement migrate transfer
sync cloud device phone tablet ipad computer
password lock pin faceid biometric touchid secure privacy
hide eye private mask
dark theme color colour appearance look style
currency fx exchange forex foreign
category categories tag label
account wallet bank card
budget limit allowance envelope
goal saving savings target
loan mortgage debt borrow
instalment installment bnpl paylater
receipt invoice bill photo picture image scan
chart graph insight report analytics statistic stats trend
notification alert reminder notify push
widget homescreen lockscreen
time hour hourly worktime
voice speak talk dictate microphone
reimbursement reimburse claim refund
tax relief deduction
cancel unsubscribe refund
pro premium paid subscription upgrade plan price cost
language translate translation locale
calendar day month
search find filter look lookup
undo restore recover
customize customise personalize personalise
`
  .trim()
  .split('\n')
  .map((line) => line.split(/\s+/).map(stem));

// Folds the forms of a word onto one stem, so that "expenses" and "expense",
// "splitting" and "split", or "sharing", "shared" and "share" match. Settings
// is a screen, not the verb set, so it keeps a stem of its own.
function stem(input: string) {
  let word = input;
  if (word.length <= 3) return word;
  if (word === 'setting' || word === 'settings') return 'setting';
  if (word.endsWith('ies') && word.length > 4) return word.slice(0, -3) + 'y';
  if (/(x|ch|sh|ss)es$/.test(word)) word = word.slice(0, -2);
  else if (word.endsWith('s') && !word.endsWith('ss')) word = word.slice(0, -1);
  let suffix = false;
  if (word.endsWith('ing') && word.length > 5) {
    word = word.slice(0, -3);
    suffix = true;
  } else if (word.endsWith('ed') && word.length > 4) {
    word = word.slice(0, -2);
    suffix = true;
  }
  // logging -> logg -> log, splitting -> split (but billing stays bill).
  if (suffix && /([^aeiouls])\1$/.test(word)) word = word.slice(0, -1);
  // share, shared and sharing all end up as shar.
  if (word.endsWith('e') && word.length > 3) word = word.slice(0, -1);
  return word;
}
function words(text: string) {
  return text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/\p{M}/gu, '')
    .replace(/['’]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !STOP.has(word))
    .map(stem);
}

interface Doc {
  id: string;
  name: string;
  /** Weighted term frequencies over every field. */
  terms: Map<string, number>;
  /** Words of the title, for the bonus a direct hit earns. */
  title: Set<string>;
  /** Keywords of two or more words, as word lists, for the phrase bonus. */
  phrases: string[][];
  length: number;
  body: () => Input;
}
const WEIGHTS = { title: 3, keywords: 2, where: 2, summary: 1.5, body: 1 };
function doc(id: string, fields: Record<keyof typeof WEIGHTS, string>, body: () => Input): Doc {
  const terms = new Map<string, number>();
  let length = 0;
  for (const [field, text] of Object.entries(fields) as [keyof typeof WEIGHTS, string][]) {
    for (const word of words(text)) {
      terms.set(word, (terms.get(word) ?? 0) + WEIGHTS[field]);
      length += WEIGHTS[field];
    }
  }
  return {
    id,
    name: fields.title,
    terms,
    title: new Set(words(fields.title)),
    phrases: [],
    length,
    body,
  };
}
function withPhrases(d: Doc, keywords: string[]) {
  d.phrases = keywords.map(words).filter((phrase) => phrase.length > 1);
  return d;
}
/** Whether phrase appears in asked, word for word and in order. */
function contains(asked: string[], phrase: string[]) {
  return asked.some((_, i) => phrase.every((word, j) => asked[i + j] === word));
}

const byId = new Map<string, Tutorial>(tutorials.map((t) => [t.id, t]));
function tutorialBody(t: Tutorial) {
  return {
    id: t.id,
    type: 'tutorial',
    title: t.title,
    summary: t.summary,
    ...(t.platform ? { platform: 'Steps are for iPhone' } : {}),
    ...(t.pro ? { pro: true } : {}),
    steps: t.steps.map(([title, body]) => `${title}: ${body}`),
    link: TUTORIAL_URL + t.id,
  };
}
function topicBody(t: Topic) {
  return {
    id: t.id,
    type: 'topic',
    title: t.title,
    ...(t.where ? { where: t.where } : {}),
    facts: t.facts,
    ...(t.tutorials?.length
      ? {
          tutorials: t.tutorials.map((id) => ({
            id,
            title: byId.get(id)?.title,
            link: TUTORIAL_URL + id,
          })),
        }
      : {}),
  };
}
const docs: Doc[] = [
  ...topics.map((t) =>
    withPhrases(
      doc(
        t.id,
        {
          title: t.title,
          keywords: t.keywords.join(' '),
          where: t.where ?? '',
          summary: '',
          body: t.facts.join(' '),
        },
        () => topicBody(t),
      ),
      t.keywords,
    ),
  ),
  ...tutorials.map((t) =>
    withPhrases(
      doc(
        t.id,
        {
          title: t.title,
          keywords: t.keywords.join(' '),
          where: '',
          summary: t.summary,
          body: t.steps.flat().join(' '),
        },
        () => tutorialBody(t),
      ),
      t.keywords,
    ),
  ),
];
const docById = new Map(docs.map((d) => [d.id, d]));
const average = docs.reduce((sum, d) => sum + d.length, 0) / docs.length;
const frequency = new Map<string, number>();
for (const d of docs)
  for (const term of d.terms.keys()) frequency.set(term, (frequency.get(term) ?? 0) + 1);
const idf = (term: string) => {
  const n = frequency.get(term) ?? 0;
  return Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
};

/** Query words with their weight: 1 for a word asked, 0.4 for a synonym of one. */
function expand(question: string) {
  const query = new Map<string, number>();
  for (const word of words(question)) {
    query.set(word, 1);
    for (const group of SYNONYMS)
      if (group.includes(word))
        for (const other of group) if (!query.has(other)) query.set(other, 0.4);
  }
  return query;
}

/**
 * BM25 over the weighted fields, then three nudges toward the entry a person
 * meant: a word they asked that is in the title counts again, a keyword phrase
 * they typed word for word counts its words again, and the score scales with
 * the share of their words the entry has at all.
 */
export function searchHelp(question: string) {
  const query = expand(question);
  const asked = words(question);
  const k1 = 1.2;
  const b = 0.5;
  return docs
    .map((d) => {
      let score = 0;
      for (const [term, weight] of query) {
        const tf = d.terms.get(term);
        if (!tf) continue;
        score +=
          weight * idf(term) * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * d.length) / average)));
        if (weight === 1 && d.title.has(term)) score += idf(term);
      }
      // A keyword phrase said word for word is a strong sign the entry is the one.
      for (const phrase of d.phrases)
        if (contains(asked, phrase)) score += phrase.reduce((sum, term) => sum + idf(term), 0);
      const covered = asked.filter((term) => d.terms.has(term)).length;
      return { d, score: score * (0.5 + covered / Math.max(asked.length, 1)) };
    })
    .filter((hit) => hit.score > 0)
    .sort((x, y) => y.score - x.score);
}

export function appHelp(args: Input) {
  const { question, ids, limit = 4 } = args;
  check(question === undefined || typeof question === 'string', 'question must be text');
  check(
    ids === undefined ||
      (Array.isArray(ids) && ids.length <= 10 && ids.every((id) => typeof id === 'string')),
    'ids must be a list of up to 10 topic ids',
  );
  check(
    Number.isInteger(limit) && (limit as number) >= 1 && (limit as number) <= 10,
    'limit is 1 to 10',
  );
  if (ids?.length) {
    const missing = ids.filter((id) => !docById.has(id));
    check(
      missing.length === 0,
      `Unknown topic: ${missing.join(', ')}. Call app_help without arguments for the list.`,
    );
    return { results: [...new Set(ids)].map((id) => docById.get(id)!.body()) };
  }
  // A question with no searchable words (only "how do I", or not in English)
  // gets the list rather than an empty answer read as "the app cannot".
  if (!question || words(question).length === 0)
    return {
      topics: topics.map((t) => ({ id: t.id, title: t.title })),
      tutorials: tutorials.map((t) => ({ id: t.id, title: t.title })),
      notes: question?.trim()
        ? 'Nothing in the question could be searched. Ask again in English, or pass ids from this list for the full text.'
        : 'Pass question, or ids from this list, for the full text.',
    };
  const hits = searchHelp(question);
  const shown = hits.slice(0, limit as number);
  return {
    results: shown.map((hit) => hit.d.body()),
    more: hits
      .slice(shown.length, shown.length + 6)
      .map((hit) => ({ id: hit.d.id, title: hit.d.name })),
    // Words in another language that uses a-z ("dividir una cuenta") are
    // searchable but match nothing, or only a shared word ("Excel"): that is
    // not "the app cannot".
    notes: hits.length
      ? 'From the Money2Time guide. Answer from these results and quote the on-screen path. The guide is in English: if the question was not and these results do not fit it, ask again in English before answering. If none of them covers the question, say the app does not appear to support it rather than guessing. Links open the tutorial on the web or in the app.'
      : 'Nothing in the guide matched. The guide is in English: if the question was not, ask again in English before answering. Otherwise say the app does not appear to support it rather than guessing.',
  };
}
