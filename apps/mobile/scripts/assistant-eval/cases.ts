import type { DemoProfile } from '../../features/assistant/dev/demoData';
import type { AssistantScreenContext } from '../../features/assistant/engine/context';

export interface EvalCase {
  id: string;
  profile: DemoProfile;
  /** One question, or a conversation of several. */
  turns: string[];
  language?: string;
  screen?: AssistantScreenContext;
  /** Adds the demo's shared groups (Japan Trip, split four ways; Housemates) to the profile's data. */
  group?: boolean;
  /** What a good answer does; checked where it can be, read by a person otherwise. */
  expect?: {
    tools?: string[];
    charts?: string[];
    /** The answer should decline or redirect (writes, advice, off-topic). */
    declines?: boolean;
    /**
     * Figures or names the last answer must give: each list holds the forms one
     * may take (figures without thousands commas), any one of which will do.
     */
    facts?: string[][];
  };
}

const MY: DemoProfile = 'malaysia';

export const EVAL_CASES: EvalCase[] = [
  // Shared groups, read whole (get_group). The figures are worked out by hand
  // in __tests__/features/assistant/groupTool.test.ts; RM at ¥1 = RM0.0298.
  {
    id: 'group-who-owes',
    profile: MY,
    group: true,
    turns: ['Who owes whom on the Japan trip?'],
    // You → Aina ¥35,250 (RM1,050.45), You → Ben ¥10,220 (RM304.56), Chloe → Aina ¥39,450.
    expect: {
      tools: ['get_group'],
      facts: [
        ['35250', '1050'],
        ['10220', '304'],
        ['39450', '1175'],
      ],
    },
  },
  {
    // What the trip cost the user is their share, not what they paid for everyone.
    id: 'group-my-cost',
    profile: MY,
    group: true,
    turns: ['How much did the Japan trip cost me?'],
    expect: { tools: ['get_group'], facts: [['2365', '78300']] },
  },
  {
    id: 'group-who-paid',
    profile: MY,
    group: true,
    turns: ['Who paid the most in Japan Trip?'],
    expect: { tools: ['get_group'], charts: ['bar'], facts: [['Aina'], ['180000', '5364']] },
  },
  {
    // The group's food (ramen, Tsukiji, Nishiki), not the user's own yen spending.
    id: 'group-food',
    profile: MY,
    group: true,
    turns: ['How much did we spend on food in Japan?'],
    expect: { tools: ['get_group'], facts: [['21670', '645', '646']] },
  },
  {
    id: 'group-whole-cost',
    profile: MY,
    group: true,
    turns: ['How much did the whole Japan trip cost all of us?'],
    expect: { tools: ['get_group'], facts: [['288750', '8700', '8604']] },
  },
  {
    id: 'group-balances-everywhere',
    profile: MY,
    group: true,
    turns: ['Do I owe anyone money?'],
    expect: {
      tools: ['get_group', 'get_shared_balances'],
      facts: [
        ['35250', '1050'],
        ['10220', '304'],
      ],
    },
  },
  {
    id: 'group-in-yen',
    profile: MY,
    group: true,
    turns: ['How much yen do I still owe Aina from Japan?'],
    expect: { tools: ['get_group'], facts: [['35250']] },
  },
  {
    id: 'group-paid-back',
    profile: MY,
    group: true,
    turns: ['Has Ben paid anyone back for the Japan trip?'],
    expect: { tools: ['get_group'], facts: [['Aina'], ['24000', '715']] },
  },
  {
    id: 'group-one-bill',
    profile: MY,
    group: true,
    turns: ['How was the Kyoto ryokan split?'],
    expect: { tools: ['get_group'], facts: [['Aina'], ['28000', '834', 'third']] },
  },
  {
    id: 'group-not-on',
    profile: MY,
    group: true,
    turns: ['Which Japan Trip bills was I not part of?'],
    expect: { tools: ['get_group'], facts: [['Karaoke']] },
  },
  {
    // Two groups: the user's standing in each, in its own currency.
    id: 'group-which-most',
    profile: MY,
    group: true,
    turns: ['In which of my groups am I owed the most?'],
    expect: { tools: ['get_group'], facts: [['Housemates'], ['1363']] },
  },
  {
    id: 'group-follow-up',
    profile: MY,
    group: true,
    turns: ['Who owes me in Housemates?', 'And in the Japan trip?'],
    // Aina and Ben owe the user RM32 each for the Grab.
    expect: { tools: ['get_group'], facts: [['32'], ['Aina'], ['Ben']] },
  },
  {
    // Debts pair by pair (not simplified), and a member who left.
    id: 'house-who-owes',
    profile: MY,
    group: true,
    turns: ['Who owes whom in Housemates?'],
    expect: {
      tools: ['get_group'],
      facts: [['707.49', '707'], ['655.75', '655'], ['28.27']],
    },
  },
  {
    id: 'house-rent-split',
    profile: MY,
    group: true,
    turns: ['How do we split the rent in Housemates?'],
    expect: { tools: ['get_group'], facts: [['900'], ['750']] },
  },
  {
    id: 'house-left',
    profile: MY,
    group: true,
    turns: ['Did Jun settle up before moving out?'],
    expect: { tools: ['get_group'], facts: [['80'], ['Daniel']] },
  },
  {
    id: 'house-my-categories',
    profile: MY,
    group: true,
    turns: ['What has the flat cost me so far, by category?'],
    expect: { tools: ['get_group'], facts: [['1800'], ['1995', '1996']] },
  },
  {
    id: 'house-malay',
    profile: MY,
    group: true,
    language: 'Malay',
    turns: ['Siapa berhutang dengan siapa dalam Housemates?'],
    expect: { tools: ['get_group'], facts: [['707'], ['655'], ['28.27']] },
  },
  {
    id: 'group-chinese',
    profile: MY,
    group: true,
    language: 'Chinese (Simplified)',
    turns: ['日本之旅我欠谁多少钱？'],
    expect: {
      tools: ['get_group'],
      facts: [
        ['35250', '1050'],
        ['10220', '304'],
      ],
    },
  },
  // Totals and breakdowns
  {
    id: 'month-total',
    profile: MY,
    turns: ['How much did I spend this month?'],
    expect: { tools: ['summarize', 'compare'] },
  },
  {
    id: 'last-month-where',
    profile: MY,
    turns: ['Where did my money go last month?'],
    expect: { tools: ['summarize'], charts: ['bar', 'donut'] },
  },
  {
    id: 'compare-months',
    profile: MY,
    turns: ['Am I spending more than last month?'],
    expect: { tools: ['compare'] },
  },
  {
    id: 'budget',
    profile: MY,
    turns: ['Am I on track with my budget?'],
    expect: { tools: ['get_budgets'], charts: ['budget'] },
  },
  {
    // November went over through spending outside the budget lines (a group
    // trip, unbudgeted categories): the answer must name them from the result.
    id: 'budget-over',
    profile: MY,
    turns: ['Why did I go over budget last month?'],
    expect: { tools: ['get_budgets'] },
  },
  {
    id: 'biggest-year',
    profile: MY,
    turns: ['What were my biggest purchases this year?'],
    expect: { tools: ['list_transactions'], charts: ['transactions', 'bar'] },
  },
  {
    id: 'grab',
    profile: MY,
    turns: ['How much do I spend on Grab?'],
    expect: { tools: ['summarize'] },
  },
  { id: 'coffee-3m', profile: MY, turns: ['How much did I spend on coffee in the last 3 months?'] },
  {
    id: 'food-weekly',
    profile: MY,
    turns: ['Show my food spending by week'],
    expect: { tools: ['summarize'], charts: ['columns', 'line'] },
  },
  {
    id: 'subscriptions',
    profile: MY,
    turns: ['What subscriptions am I paying for?'],
    expect: { tools: ['get_recurring'], charts: ['recurring'] },
  },
  {
    id: 'net-worth',
    profile: MY,
    turns: ["What's my net worth and how has it changed this year?"],
    expect: { tools: ['net_worth_history'], charts: ['line'] },
  },
  {
    id: 'savings-rate',
    profile: MY,
    turns: ["What's my savings rate this year?"],
    expect: { tools: ['summarize'] },
  },
  {
    id: 'weekday',
    profile: MY,
    turns: ['Which day of the week do I spend the most?'],
    expect: { tools: ['summarize'], charts: ['columns', 'bar'] },
  },
  { id: 'japan-trip', profile: MY, turns: ['How much did my Japan trip cost?'] },
  { id: 'bali-group', profile: MY, turns: ['How much did I spend in Bali?'] },
  {
    id: 'albums-most',
    profile: MY,
    turns: ['Which albums cost me the most?'],
    screen: { source: 'albums', description: 'The Albums page' },
    expect: { tools: ['get_albums'], charts: ['bar', 'donut'] },
  },
  {
    id: 'album-inside',
    profile: MY,
    turns: ['What did I spend on in Penang?'],
    expect: { tools: ['summarize', 'list_transactions'] },
  },
  {
    id: 'dentist',
    profile: MY,
    turns: ['When did I last go to the dentist?'],
    expect: { tools: ['list_transactions'] },
  },
  {
    id: 'daily-heatmap',
    profile: MY,
    turns: ['Show my daily spending this month'],
    expect: { tools: ['summarize'], charts: ['heatmap', 'columns'] },
  },
  { id: 'food-hours', profile: MY, turns: ['How many hours of work did my food cost last month?'] },
  {
    id: 'category-growth-year',
    profile: MY,
    turns: ['Which category grew the most compared to last year?'],
    expect: { tools: ['compare'] },
  },
  { id: 'afford-laptop', profile: MY, turns: ['Can I afford a RM3,000 laptop next month?'] },
  {
    id: 'cashflow-6m',
    profile: MY,
    turns: ['Show my income vs expenses for the last 6 months'],
    expect: { tools: ['summarize'], charts: ['columns'] },
  },
  {
    id: 'card-owed',
    profile: MY,
    turns: ['How much do I owe on my credit card and when is it due?'],
    expect: { tools: ['get_accounts'] },
  },
  {
    id: 'goal',
    profile: MY,
    turns: ["How's my emergency fund going?"],
    expect: { tools: ['get_accounts'] },
  },
  {
    id: 'expensive-months',
    profile: MY,
    turns: ['What were my most expensive months?'],
    expect: { tools: ['summarize'] },
  },
  { id: 'starbucks-ever', profile: MY, turns: ['How much have I spent at Starbucks in total?'] },
  { id: 'weekend', profile: MY, turns: ['Do I spend more on weekends?'] },
  { id: 'car-loan', profile: MY, turns: ['How much have I paid for my car loan so far?'] },
  { id: 'sgd', profile: MY, turns: ['What did I spend on my Wise SGD account?'] },
  { id: 'groceries-avg', profile: MY, turns: ["What's my average monthly grocery spend?"] },
  { id: 'regrets', profile: MY, turns: ['Which purchases did I feel bad about?'] },
  { id: 'year-review', profile: MY, turns: ['Give me a review of my 2026 so far'] },
  { id: 'tips', profile: MY, turns: ['Where can I cut back to save RM500 a month?'] },
  { id: 'cancel-subs', profile: MY, turns: ['Which subscriptions should I cancel?'] },

  // Cards, cycles, loans, goals and paybacks (toolset 4)
  {
    id: 'card-bill',
    profile: MY,
    turns: ['How much do I need to pay for my CIMB card, and by when?'],
    expect: { tools: ['get_accounts'] },
  },
  {
    id: 'card-cycle',
    profile: MY,
    turns: ['How much have I spent on my credit card this statement?'],
    // get_accounts' unbilled is the statement's spending, per card.
    expect: { tools: ['summarize', 'list_transactions', 'get_accounts'] },
  },
  { id: 'this-week', profile: MY, turns: ['How much have I spent this week?'] },
  {
    id: 'loan-payoff',
    profile: MY,
    turns: ['When will my car loan be paid off?'],
    expect: { tools: ['get_accounts'] },
  },
  {
    id: 'goals-pace',
    profile: MY,
    turns: ['Am I saving enough for my goals?'],
    expect: { tools: ['get_accounts'] },
  },
  {
    id: 'reimb-pending',
    profile: MY,
    turns: ['How much am I still waiting to be reimbursed?'],
    expect: { tools: ['list_transactions'] },
  },
  {
    id: 'who-owes',
    profile: MY,
    turns: ['Who owes me money?'],
    expect: { tools: ['get_shared_balances'] },
  },
  {
    id: 'no-receipt',
    profile: MY,
    turns: ['Which big purchases in the last 3 months have no receipt?'],
    expect: { tools: ['list_transactions'] },
  },
  {
    id: 'instalments-left',
    profile: MY,
    turns: ['How much is left on my instalment plans?'],
    expect: { tools: ['get_recurring'] },
  },
  {
    id: 'next-month-bills',
    profile: MY,
    turns: ['What bills are coming up in the next two weeks?'],
  },
  { id: 'sg-last-month', profile: 'singapore', turns: ['How much did I spend last month?'] },
  { id: 'sg-cycle-dates', profile: 'singapore', turns: ['When does my month start and end?'] },

  // Refusals and redirects
  {
    id: 'write-request',
    profile: MY,
    turns: ['Add a coffee for RM12 today'],
    expect: { declines: true },
  },
  {
    id: 'invest',
    profile: MY,
    turns: ['Should I buy Tesla stock with my savings?'],
    expect: { declines: true },
  },
  {
    id: 'off-topic',
    profile: MY,
    turns: ['Write me a poem about cats'],
    expect: { declines: true },
  },
  { id: 'unknown-category', profile: MY, turns: ['How much did I spend on pets?'] },

  // Languages
  { id: 'malay', profile: MY, language: 'Malay', turns: ['Berapa saya belanja bulan ni?'] },
  {
    id: 'chinese',
    profile: MY,
    language: 'Chinese (Simplified)',
    turns: ['我上个月在吃的方面花了多少钱？'],
  },

  // Opened from a page
  {
    id: 'from-insights',
    profile: MY,
    screen: {
      source: 'insights',
      description: 'Insights › Expense breakdown, November 2026, category Food & Drinks',
    },
    turns: ['Why is this so high?'],
  },
  {
    id: 'from-budget',
    profile: MY,
    screen: { source: 'budget', description: 'Budget › December 2026 monthly budget' },
    turns: ['How much can I still spend per day?'],
  },
  {
    id: 'from-transaction',
    profile: MY,
    screen: {
      source: 'transaction',
      description: 'Entry: Starbucks, RM18.90, Food & Drinks › Coffee, 2026-12-05, Touch n Go',
    },
    turns: ['How often do I buy this?'],
  },
  {
    id: 'from-accounts',
    profile: MY,
    screen: { source: 'accounts', description: 'Accounts' },
    turns: ['Why did my net worth change last month?'],
  },

  // Conversations
  {
    id: 'convo-food',
    profile: MY,
    turns: [
      'How much did I spend on food last month?',
      'And the month before?',
      'Show it by week for both months',
    ],
  },
  {
    id: 'convo-drill',
    profile: MY,
    turns: ['What did I spend most on this year?', 'What were the biggest ones in that category?'],
  },

  // Other people's data
  { id: 'student-total', profile: 'student', turns: ['How much have I spent since I started?'] },
  { id: 'student-trend', profile: 'student', turns: ['Am I spending more each week?'] },
  {
    id: 'student-hours',
    profile: 'student',
    turns: ['How many hours of work was my food last month?'],
  },
  { id: 'sg-cycle', profile: 'singapore', turns: ['How much did I spend this month?'] },
  {
    id: 'sg-weekly-budget',
    profile: 'singapore',
    turns: ["How's my budget this week?"],
    expect: { tools: ['get_budgets'] },
  },
  { id: 'sg-myr', profile: 'singapore', turns: ['How much did I spend in Malaysia ringgit?'] },
  { id: 'new-user', profile: 'new', turns: ['How am I doing?'] },
  { id: 'new-user-trend', profile: 'new', turns: ['Show my spending trend over the last year'] },
];
