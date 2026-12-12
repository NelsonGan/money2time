import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { CLAY_ICON_SOURCES } from '~/constants/clayIcons.generated';
import { demoAssistantData } from '~/features/assistant/dev/demoAssistantData';
import { albumsPage } from '~/features/assistant/lib/pageFacts';
import { assistantPageFor, showAssistantPage } from '~/features/assistant/lib/pages';
import {
  catalogQuestions,
  conditionHolds,
  fillQuestion,
  pageChain,
  parseCatalog,
  type SuggestionCatalog,
} from '~/features/assistant/lib/suggestionCatalog';
import {
  accountPage,
  contextSuggestions,
  startFacts,
  tabPage,
  withoutRepeats,
} from '~/features/assistant/lib/suggestions';

import { seedCatalog, SUGGESTIONS_DIR } from '../../../scripts/assistant-eval/seedCatalog';

const catalog = seedCatalog('en');
const texts = (page: string, facts = {}) =>
  catalogQuestions(catalog, page, facts).map((item) => item.question);

describe('conditionHolds', () => {
  it('reads true and false as whether a fact is set, a missing one as unset', () => {
    expect(conditionHolds({ hasGoals: true }, { hasGoals: true })).toBe(true);
    expect(conditionHolds({ hasGoals: true }, { hasGoals: 0 })).toBe(false);
    expect(conditionHolds({ hasGoals: false }, {})).toBe(true);
    expect(conditionHolds({ pending: true }, { pending: 3 })).toBe(true);
    expect(conditionHolds({ period: false }, { period: '' })).toBe(true);
  });

  it('matches a value, one of a list, and any of several conditions', () => {
    expect(conditionHolds({ month: 'current' }, { month: 'current' })).toBe(true);
    expect(conditionHolds({ month: ['past', 'none'] }, { month: 'future' })).toBe(false);
    expect(conditionHolds({ month: ['past', 'none'] }, { month: 'none' })).toBe(true);
    const either = { any: [{ income: true }, { category: false }] };
    expect(conditionHolds(either, { income: true, category: 'Food' })).toBe(true);
    expect(conditionHolds(either, { category: 'Food' })).toBe(false);
  });

  it('hides a question whose condition is a form this app does not know', () => {
    expect(conditionHolds({ count: { gt: 2 } }, { count: 5 })).toBe(false);
    expect(conditionHolds('hasGoals', {})).toBe(false);
    expect(conditionHolds(undefined, {})).toBe(true);
  });
});

describe('fillQuestion', () => {
  it('fills blanks from the facts, and gives up on a blank without a value', () => {
    expect(fillQuestion('What changed in {{period}}?', { period: 'May 2026' })).toBe(
      'What changed in May 2026?',
    );
    expect(
      fillQuestion('How usual is {{category}}’s {{share}}%?', { category: 'Home', share: 0 }),
    ).toBe('How usual is Home’s 0%?');
    expect(fillQuestion('What changed in {{period}}?', {})).toBeNull();
    expect(fillQuestion('What changed in {{period}}?', { period: '  ' })).toBeNull();
    // Turkish writes the percent sign first.
    expect(fillQuestion('{{category}} %{{share}}', { category: 'Ev', share: 31 })).toBe('Ev %31');
  });
});

describe('catalogQuestions', () => {
  it('walks up from an inner page while none of its questions apply', () => {
    expect(pageChain('insights/category_trend')).toEqual(['insights/category_trend', 'insights']);
    // A Trends page with a category picked asks about it…
    expect(texts('insights/category_trend', { period: '2026', category: 'Food' })).toEqual([
      'Is my Food spending going up?',
      'What were my biggest Food expenses?',
    ]);
    // …and without one, Insights' own questions.
    expect(texts('insights/category_trend', { period: '2026' })).toEqual([
      'Is my spending going up or down?',
      'What changed in 2026?',
    ]);
    // An inner page the catalog does not know yet gets its parent's.
    expect(texts('insights/some_new_page', { period: '2026' })).toEqual(
      texts('insights', { period: '2026' }),
    );
    expect(texts('nowhere')).toEqual([]);
    expect(catalogQuestions(null, 'calendar')).toEqual([]);
  });

  it("asks about the month on screen: this month's totals, or what changed in another", () => {
    expect(texts('calendar', { period: 'December 2026', otherMonth: false })).toEqual([
      'How much have I spent this month?',
      'What were my biggest expenses this month?',
      'How does this month compare to last month?',
    ]);
    expect(texts('calendar', { period: 'November 2026', otherMonth: true })).toEqual([
      'What changed in November 2026?',
      'Which days did I spend the most in November 2026?',
      'What were my biggest expenses in November 2026?',
    ]);
  });

  it('asks what an album on top of Breakdown went on, not how usual its share is', () => {
    const album = texts('insights/expense_breakdown', { period: 'Nov', album: 'Japan trip' });
    expect(album[0]).toBe('What did I spend most on in Japan trip?');
    expect(album.join(' ')).not.toContain('share');
    const category = texts('insights/expense_breakdown', {
      period: 'Nov',
      category: 'Home',
      share: 31,
    });
    expect(category[0]).toBe("How usual is Home's 31% share?");
  });

  it('asks about the budget only while it runs', () => {
    const budget = (month: string) => texts('insights/budget', { period: 'Dec', month });
    expect(budget('current')).toEqual([
      'What can I spend per day until month end?',
      'Which budgets am I likely to go over?',
    ]);
    expect(budget('future')).toEqual(['Which budgets am I likely to go over?']);
    expect(budget('past')).toEqual(['What changed in Dec?']);
  });

  it('asks about regrets and favourites only once entries are marked so', () => {
    const feelings = (regrets: number, happy: number) =>
      texts('insights/expense_sentiment', { period: 'Nov', regrets, happy });
    expect(feelings(2, 0)).toEqual(['Which purchases did I regret in Nov?']);
    expect(feelings(0, 0)).toEqual([
      'What stood out in Nov?',
      'What were my biggest expenses in Nov?',
    ]);
  });

  it('says Groups on the Groups tab, and asks nothing of an empty tab', () => {
    const groups = albumsPage('groups', [{ name: 'Flat 4B', total: 'RM900' }]);
    expect(groups.id).toBe('albums/groups');
    expect(texts(groups.id, groups.facts)).toEqual([
      'Where do I stand across my groups?',
      'Which groups cost me the most?',
      'What did I spend most on in Flat 4B?',
    ]);
    const empty = albumsPage('groups', []);
    expect(texts(empty.id, empty.facts)).toEqual([]);
  });

  it('gives the pages that never register their tab questions', () => {
    expect(texts(tabPage('settings')!.id)).toHaveLength(3);
    // Tax Relief before a profile: only the spending reliefs usually cover.
    expect(texts(tabPage('taxRelief')!.id)).toEqual([
      'What did I spend this year on health, education and sport?',
    ]);
  });

  it("answers for Accounts with an open account's page (the side rail asks by tab)", () => {
    const card = accountPage({ name: 'Visa', type: 'credit' }, 'December 2026');
    const hideCard = showAssistantPage('account', card);
    expect(assistantPageFor('accounts')).toBe(card);
    expect(texts(card.id, card.facts)[0]).toBe("What's my Visa bill, and when is it due?");
    // The Accounts list's own page, once it says something, comes first.
    const list = tabPage('accounts')!;
    const hideList = showAssistantPage('accounts', list);
    expect(assistantPageFor('accounts')).toBe(list);
    hideList();
    hideCard();
    expect(assistantPageFor('accounts')).toBeNull();
    expect(assistantPageFor('account')).toBeNull();
  });

  it('never lists one question twice', () => {
    const doubled: SuggestionCatalog = {
      ...catalog,
      pages: { calendar: [{ q: 'month_total' }, { q: 'month_total' }] },
    };
    expect(catalogQuestions(doubled, 'calendar')).toHaveLength(1);
  });
});

describe('parseCatalog', () => {
  it('drops what it cannot read and keeps the rest', () => {
    const parsed = parseCatalog({
      version: 'v1',
      locale: 'en',
      questions: { a: 'A?', b: 42, c: '' },
      pages: {
        calendar: [
          { q: 'a', icon: 'insights/money-bags' },
          { q: 'b' },
          { q: 'missing' },
          { q: 'a', when: 'not an object' },
          'nonsense',
        ],
        broken: 'not a list',
      },
    });
    expect(parsed?.questions).toEqual({ a: 'A?' });
    expect(parsed?.pages).toEqual({ calendar: [{ q: 'a', icon: 'insights/money-bags' }] });
    expect(parseCatalog({ version: 'v1', questions: {}, pages: {} })).toBeNull();
    expect(parseCatalog(null)).toBeNull();
  });

  it('reads ids that Object.prototype has as plain keys', () => {
    const parsed = parseCatalog(
      JSON.parse(
        '{"version":"v1","locale":"en","questions":{"__proto__":"Q?"},' +
          '"pages":{"calendar":[{"q":"__proto__","icon":"constructor"},{"q":"constructor"}]}}',
      ),
    );
    expect(catalogQuestions(parsed, 'calendar')).toEqual([{ icon: 'ui/ask', question: 'Q?' }]);
    expect(catalogQuestions(parsed, 'toString')).toEqual([]);
    expect(conditionHolds({ constructor: true }, {})).toBe(false);
    expect(fillQuestion('{{constructor}}?', {})).toBeNull();
  });

  it("draws an icon the app lacks as the Assistant's own", () => {
    const parsed = parseCatalog({
      version: 'v1',
      locale: 'en',
      questions: { a: 'A?' },
      pages: { start: [{ q: 'a', icon: 'from/a-newer-app' }] },
    });
    expect(catalogQuestions(parsed, 'start')[0].icon).toBe('ui/ask');
  });
});

describe('the seed in the repository', () => {
  it('has the questions in every language the app speaks', () => {
    const appLocales = readdirSync(join(__dirname, '../../../lib/i18n/locales'))
      .map((file) => file.replace(/\.ts$/, ''))
      .sort();
    const seedLocales = readdirSync(join(SUGGESTIONS_DIR, 'texts'))
      .map((file) => file.replace(/\.json$/, ''))
      .sort();
    expect(seedLocales).toEqual(appLocales);
    for (const locale of seedLocales) {
      expect(Object.keys(seedCatalog(locale).questions).sort()).toEqual(
        Object.keys(catalog.questions).sort(),
      );
    }
  });

  it('names only icons the app has', () => {
    const icons = Object.values(catalog.pages)
      .flat()
      .flatMap((slot) => (slot.icon ? [slot.icon] : []));
    expect(icons.length).toBeGreaterThan(0);
    for (const icon of icons) expect(CLAY_ICON_SOURCES).toHaveProperty([icon]);
  });
});

describe('the start list', () => {
  it("offers only what this person's data can answer, this month first", () => {
    const { data } = demoAssistantData('malaysia', '2026-12-09');
    const facts = startFacts(data);
    expect(facts).toMatchObject({ hasLastMonth: true });
    const start = catalogQuestions(catalog, 'start', facts);
    expect(start[0].question).toBe('How much have I spent this month?');
    expect(start[0].icon).toBe('insights/money-bags');
    expect(texts('start', {})).toEqual([
      'How much have I spent this month?',
      'What were my biggest expenses this month?',
    ]);
  });
});

describe('withoutRepeats', () => {
  it('drops the general questions the page already offers', () => {
    const page = contextSuggestions({
      source: 'calendar',
      questions: ['How much have I spent this month?', 'What did I buy on Friday?'],
    });
    const general = [
      { icon: 'ui/ask' as const, question: 'How much have I spent this month?' },
      { icon: 'ui/ask' as const, question: 'Where did my money go last month?' },
    ];
    expect(withoutRepeats(general, page).map((item) => item.question)).toEqual([
      'Where did my money go last month?',
    ]);
  });

  it('ignores case and spacing differences', () => {
    const page = [{ icon: 'ui/ask' as const, question: 'How much have I spent this month?' }];
    const general = [{ icon: 'ui/ask' as const, question: ' how much have I spent  this month? ' }];
    expect(withoutRepeats(general, page)).toEqual([]);
  });

  it('offers nothing from a page that sent no questions', () => {
    expect(contextSuggestions({ source: 'accounts', questions: [] })).toEqual([]);
    expect(contextSuggestions(null)).toEqual([]);
  });
});
