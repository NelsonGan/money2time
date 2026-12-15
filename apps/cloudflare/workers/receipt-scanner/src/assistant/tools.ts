// The tools the assistant model can call. They run on the phone, against the
// user's own data (features/assistant/engine in the app), so this file only
// describes them; the app's tests check that it implements exactly these.
//
// Each definition is part of the cached prompt prefix: changing a word here
// re-writes the shared cache once, which is fine, but the list must stay in a
// fixed order with no per-request content, or no request would ever hit it.

export interface AssistantToolDefinition {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}

const DATE = {
  type: 'string',
  description: "YYYY-MM-DD, or YYYY-MM for a whole month (the user's month cycle), or YYYY.",
};

const FILTERS = {
  categories: {
    type: 'array',
    items: { type: 'string' },
    description:
      'Only these categories (names from the context; a parent includes its subcategories).',
  },
  exclude_categories: {
    type: 'array',
    items: { type: 'string' },
    description: 'Leave out these categories.',
  },
  accounts: {
    type: 'array',
    items: { type: 'string' },
    description: 'Only entries on these accounts (names from the context).',
  },
  search: {
    type: 'string',
    description:
      'Words that must all appear in the entry\'s title, details, place, category or group (e.g. "grab", "starbucks", "bali"). Without from/to it searches all history.',
  },
  currencies: {
    type: 'array',
    items: { type: 'string' },
    description:
      'Only entries paid in these currencies (ISO codes such as JPY), e.g. for a trip abroad. Without from/to it searches all history.',
  },
  min_amount: { type: 'number', description: 'Smallest amount, in the reporting currency.' },
  max_amount: { type: 'number', description: 'Largest amount, in the reporting currency.' },
};

// Toolset 3: albums and groups. The albums filter looks inside named ones
// (grouped by category, their entries count under their own categories).
const albumFilter = (range: string) => ({
  albums: {
    type: 'array',
    items: { type: 'string' },
    description: `Only entries in these albums or groups (names from the context), e.g. a trip by category. ${range}`,
  },
});
const ALBUM_FILTER = albumFilter('Without from/to it covers all history.');
// compare reads period and baseline, never from/to: an album there is only
// the part of it inside each range.
const ALBUM_FILTER_COMPARE = albumFilter(
  'Only the part inside period and baseline counts (default this month and last month).',
);

const GROUP_BY = {
  type: 'string',
  enum: [
    'none',
    'category',
    'subcategory',
    'account',
    'payee',
    'place',
    'sentiment',
    'year',
    'month',
    'week',
    'day',
    'weekday',
  ],
};

// Toolset 2: summarize splits a time series by a group, for stacked columns
// and one line per group.
const SPLIT = {
  split_by: {
    type: 'string',
    enum: ['category', 'subcategory', 'account', 'payee', 'place', 'sentiment'],
    description:
      'With a time group_by: also splits each bucket by this group, one column per group (its name) beside the total, for stacked columns or one line per group.',
  },
  split_limit: {
    type: 'integer',
    description: 'Most groups in a split; the rest add up to "Other". Default 5, at most 8.',
  },
};
const SPLIT_NOTE =
  ' split_by with a time group_by gives each bucket\'s amount per group (the biggest groups, the rest as "Other").';

/** Toolset 3's tools, kept byte-identical for the apps built with them. */
const TOOLS_V3: AssistantToolDefinition[] = [
  {
    name: 'summarize',
    description:
      "Totals of spending or income for a date range, grouped. group_by a category-like field gives a ranked breakdown with each group's share; group_by year/month/week/day/weekday gives a time series with every bucket filled (0 when empty) plus its average and peak. type cashflow gives income, expense, net and savings rate per group (default by month). Amounts are in the reporting currency and follow the app's rules (refunds, loan repayments counted as spending). Rows include hours of work when the user set a wage. Default range: the current month." +
      SPLIT_NOTE,
    input_schema: {
      type: 'object',
      properties: {
        type: {
          type: 'string',
          enum: ['expense', 'income', 'cashflow'],
          description: 'Default expense.',
        },
        from: DATE,
        to: DATE,
        group_by: {
          ...GROUP_BY,
          description: 'Default category (cashflow: month). payee groups by entry title.',
        },
        limit: {
          type: 'integer',
          description: 'Most groups in a breakdown; the rest become "Other". Default 12.',
        },
        ...SPLIT,
        ...FILTERS,
        ...ALBUM_FILTER,
      },
    },
  },
  {
    name: 'compare',
    description:
      'Compares spending or income between two date ranges, overall and per group, sorted by the biggest change. When the period is still running it also gives baseline_same_point_total: the baseline up to the same day, for a fair "so far" comparison. Defaults: this month vs last month, grouped by category.',
    input_schema: {
      type: 'object',
      properties: {
        type: { type: 'string', enum: ['expense', 'income'], description: 'Default expense.' },
        period: {
          type: 'object',
          properties: { from: DATE, to: DATE },
          description: 'The range asked about.',
        },
        baseline: {
          type: 'object',
          properties: { from: DATE, to: DATE },
          description: 'The range to compare against.',
        },
        group_by: {
          type: 'string',
          enum: ['none', 'category', 'subcategory', 'account', 'payee', 'place', 'sentiment'],
        },
        limit: { type: 'integer', description: 'Most groups. Default 10.' },
        ...FILTERS,
        ...ALBUM_FILTER_COMPARE,
      },
    },
  },
  {
    name: 'list_transactions',
    description:
      'Individual entries (date, title, category, account, amount, hours) matching filters, for "what did I buy", "biggest purchases", "last time I…". Also gives how many matched and their total; with type all, separate spending, income and transfer totals and the type of each entry. Default range: the current month, or all history when searching by words, categories or accounts with no dates.',
    input_schema: {
      type: 'object',
      properties: {
        type: {
          type: 'string',
          enum: ['expense', 'income', 'transfer', 'all'],
          description: 'Default expense.',
        },
        from: DATE,
        to: DATE,
        sort: { type: 'string', enum: ['date_desc', 'date_asc', 'amount_desc', 'amount_asc'] },
        limit: { type: 'integer', description: 'Entries to return, 1-50. Default 10.' },
        sentiment: {
          type: 'string',
          enum: ['happy', 'neutral', 'sad'],
          description: 'How the user felt about it.',
        },
        ...FILTERS,
        ...ALBUM_FILTER,
      },
    },
  },
  {
    name: 'get_budgets',
    description:
      'The budget covering a date: total, spent, left, how much of the period has passed (time_used) and, for a running period, a safe amount per day for the rest; plus each category line\'s budget, spent and use, then the spending outside the lines by name: categories with no line ("not budgeted"; in spent only when counts_unbudgeted) and groups (always in spent).',
    input_schema: {
      type: 'object',
      properties: {
        period: { type: 'string', enum: ['week', 'month', 'year'], description: 'Default month.' },
        date: {
          type: 'string',
          description: 'A day (YYYY-MM-DD) or month (YYYY-MM) inside the period. Default today.',
        },
      },
    },
  },
  {
    name: 'get_accounts',
    description:
      'Accounts with their current balances, and net worth (assets minus what is owed). Savings goals include target and progress; loans their monthly payment; credit cards their due day. Balances of credit cards and loans are what is owed.',
    input_schema: {
      type: 'object',
      properties: {
        types: {
          type: 'array',
          items: { type: 'string', enum: ['debit', 'credit', 'goal', 'loan'] },
        },
        include_archived: { type: 'boolean' },
      },
    },
  },
  {
    name: 'get_recurring',
    description:
      'Recurring entries: subscriptions and bills (type expense), regular income, instalment plans and loan repayments, each with amount, how often, next date, category and cost per month and year, plus the totals. Filter by category for one kind (e.g. only the subscriptions category).',
    input_schema: {
      type: 'object',
      properties: {
        type: {
          type: 'string',
          enum: ['expense', 'income', 'all'],
          description: 'Default expense.',
        },
        categories: FILTERS.categories,
        include_inactive: { type: 'boolean' },
      },
    },
  },
  {
    name: 'net_worth_history',
    description: 'Net worth at the end of each of the last N months, with the change each month.',
    input_schema: {
      type: 'object',
      properties: { months: { type: 'integer', description: '2-60. Default 12.' } },
    },
  },
  {
    name: 'get_albums',
    description:
      'Every album (the user\'s own, e.g. a trip or event) and group (shared with others) with what was spent in it, its share, entries, first and last date, place and status (current, auto-add or archived), the biggest first. For "which trip cost most", "my albums", "how much did the wedding cost". With from/to only entries in that range count, and albums with none are left out. Default: all history, archived albums included.',
    input_schema: {
      type: 'object',
      properties: {
        kind: { type: 'string', enum: ['albums', 'groups', 'all'], description: 'Default all.' },
        from: DATE,
        to: DATE,
        include_archived: { type: 'boolean', description: 'Default true.' },
        limit: { type: 'integer', description: '1-50. Default 50.' },
      },
    },
  },
];

// Toolset 4: what the Accounts, Instalments, Reimbursements, Receipts and
// Balances pages show. Credit cards carry their statement, loans their payoff,
// goals their pace; a running period compares like for like; album lines are
// marked; expenses can be filtered by reimbursement or receipt; and a new tool
// reads who owes whom.
const PAYBACK_FILTERS = {
  reimbursement: {
    type: 'string',
    enum: ['pending', 'paid'],
    description:
      'Only expenses marked to be reimbursed (paid back by an employer, insurer…): still waiting (pending) or paid back. Without from/to it covers all history.',
  },
  receipt: {
    type: 'boolean',
    description: 'true: only entries with a receipt photo or PDF attached; false: only those without.',
  },
};
const ALBUM_ROWS =
  ' In a category breakdown an album\'s entries (a trip, an event) are one row of their own marked album, the way Insights shows them, not inside their categories.';
const SEARCH_SPREAD =
  ' A word search whose matches span several categories also gives search_categories, its total per category ("grab" finds rides and GrabFood).';

/** A tool with its description and inputs changed for toolset 4. */
function v4(name: string, description: string, extraInputs: Record<string, unknown> = {}): AssistantToolDefinition {
  const tool = TOOLS_V3.find((item) => item.name === name);
  if (!tool) throw new Error(name);
  const properties = { ...(tool.input_schema.properties as Record<string, unknown>), ...extraInputs };
  return { ...tool, description, input_schema: { ...tool.input_schema, properties } };
}

const describe = (name: string) => TOOLS_V3.find((tool) => tool.name === name)?.description ?? '';

const TOOLS_V4: AssistantToolDefinition[] = [
  v4(
    'summarize',
    describe('summarize') +
      ' A series\' average leaves out the period still running and those before the first entry (then average_from says where it starts); highest names its three biggest buckets.' +
      ALBUM_ROWS +
      SEARCH_SPREAD,
    PAYBACK_FILTERS,
  ),
  v4(
    'compare',
    'Compares spending or income between two date ranges, overall and per group, sorted by the biggest change. When the period is still running and the baseline is as long (last month, last year), the baseline counts only up to the same day, in its total and every group, so the comparison is like for like; baseline_full_total is the whole baseline. Defaults: this month vs last month, grouped by category.' +
      ALBUM_ROWS,
  ),
  v4(
    'list_transactions',
    'Individual entries (date, title, category, account, amount, hours; a transfer\'s account is where it left and to where it went; the album it is in, its instalment number as 3/12 with plan_total, the price of the whole plan, and whether it is a pending or paid reimbursement) matching filters, for "what did I buy", "biggest purchases", "last time I…", reimbursement claims and receipts. Also gives how many matched (matched) and their total, and what the rows shown add up to (shown_total); entries all paid in one foreign currency also give original_total in it; with type all, separate spending, income and transfer totals and the type of each entry. Default range: the current month, or all history when searching by words, categories, accounts or reimbursement with no dates.' +
      SEARCH_SPREAD,
    PAYBACK_FILTERS,
  ),
  v4(
    'get_budgets',
    describe('get_budgets').replace(
      '("not budgeted"; in spent only when counts_unbudgeted)',
      '(line says whether it is counted in spent and left)',
    ) +
      ' While it runs, each line has a pace: fast when its share used is ahead of the share of the period gone (it will go over at this rate), else ok. lines_budget and lines_spent add up the category lines alone.',
  ),
  v4(
    'get_accounts',
    "Accounts with their current balances, and net worth (assets minus what is owed). Balances of credit cards and loans are what is owed. Each account gives the user's group for it (group: Investments, Retirement…, which says what the money is for) and in_net_worth false when left out of net worth (not_in_net_worth lists them: their balances are in no total). Credit cards also give their statement: the statement period running now (cycle_from to cycle_to), what the last statement billed that is still unpaid (statement_unpaid), what was charged since (unbilled, on the next bill; unbilled_transfers is the part moved to other accounts, such as wallet top-ups, and unbilled_spending the rest), overpaid when more was paid in than the card owed (credit on the card, nothing to pay) and the bill's due_date with days_to_due (with that bill unpaid, next_bill_due is when the running statement falls due). Loans: monthly payment, next_due, paid_so_far (every instalment since it started, also those from before the user tracked them in the app), left_to_pay, payments_made, payments_left, total_repayable (paid_so_far + left_to_pay, interest included) and payoff_date. Savings goals: target, saved, left, progress, target_date, pace, per_month_needed to reach it in time, auto-save per month and recent_per_month (what went in over the last 90 days, per month).",
  ),
  v4(
    'get_recurring',
    'Recurring entries: subscriptions and bills (type expense), regular income, instalment plans and loan repayments, each with amount, how often, next date, category and cost per month and year, plus the totals. Instalment plans also give payments, paid, payments_left, left_to_pay and the date they end. Every expense rule counts as a subscription or bill whatever its category, so filter by category only when one is named; per_month_by_category gives the monthly total of each category (count, hours), per_month_hours the hours of work the bills cost a month. For "what is due soon": within_days lists each charge in the next N days by date with in_days (0 today, 1 tomorrow), and due_total (card bills are in get_accounts).',
    {
      within_days: {
        type: 'integer',
        description: 'Only what falls due from today through the next N days (1-92), one row per charge, by date.',
      },
    },
  ),
  v4(
    'net_worth_history',
    describe('net_worth_history') +
      " Also the peak and low months, the biggest monthly rise and fall, and change_this_year since the end of last year (last_year_end). It counts up to today, and loans as Insights' asset history does, so the latest month can differ from the Accounts page: accounts_page is its net worth now, which also counts entries dated after today (after_today is what they will still change) and a flat-rate loan's interest still to pay. Give a net worth and its change from the same tool. With accounts, the balance history of just those (what is owed is below zero); not_in_net_worth names the ones the net worth leaves out, which never drive it.",
    {
      accounts: {
        type: 'array',
        items: { type: 'string' },
        description: 'Only these accounts, by their names in the context: how their balance changed.',
      },
    },
  ),
  v4('get_albums', describe('get_albums')),
  {
    name: 'get_shared_balances',
    description:
      'Bills split with friends (the Balances page, outside shared groups): per person what they still owe the user (owes_you), what the user owes them (you_owe), the net (positive: they owe the user) and their unpaid bills since a date; plus the totals owed to the user and owed by the user. For "who owes me", "what do I owe". Shared groups keep their own balances (get_albums).',
    input_schema: {
      type: 'object',
      properties: {
        include_settled: { type: 'boolean', description: 'Also people with nothing left to settle. Default false.' },
      },
    },
  },
];

// Toolset 5: a shared group (a trip or flat split with others) read whole,
// as its page shows it: every member's bills, who paid, each one's share and
// who owes whom. get_albums and the albums filter read the user's own entries.
const GROUP_POINTER =
  ' For a shared group\'s members, who paid, everyone\'s share and who owes whom inside it, use get_group.';

/** A toolset 4 tool with a sentence added for toolset 5. */
function v5(name: string, extra: string): AssistantToolDefinition {
  const tool = TOOLS_V4.find((item) => item.name === name);
  if (!tool) throw new Error(name);
  return { ...tool, description: tool.description + extra };
}

const GET_GROUP: AssistantToolDefinition = {
  name: 'get_group',
  description:
    "A shared group (a trip, a flat, an event split with others; Groups in the context) read whole, as its page shows it: every member's bills, not only the user's entries. view members (default): per member what they paid for the group's bills (value), their share of the bills (share_of_bills), what they are owed (+) or owe (−) now (net) and how many bills they are on; meta has the group's total, the user's paid, share and net. view debts: who owes whom now, the lines of the group's Balances tab (simplified into fewer payments when the group has that on), with what the user is owed and owes (user_by_currency when any is in another currency). view bills: the bills by date (or by amount with sort amount) with who paid, the user's share and who it was split between (with each part when uneven); paid_by keeps one payer's bills and search finds bills by title or category. view payments: money members gave each other to settle up (already taken off the debts), with the bill each paid towards. view categories: spending by the group's own categories, whole bills, or one member's shares with member (member me: what the user's own part was spent on), with original in the bills' own currencies. member narrows bills, debts, payments and categories to one person (me for the user). Bills keep their own currency: amounts are in the reporting currency, with original giving the bill's own amount when it differs; by_currency gives each currency's totals when the group has several. Without from/to it covers the group's whole life; debts are always as they stand now.",
  input_schema: {
    type: 'object',
    properties: {
      group: { type: 'string', description: 'The group, by its name in the context. May be left out when the user has only one group; with several, call once per group.' },
      view: { type: 'string', enum: ['members', 'debts', 'bills', 'categories', 'payments'], description: 'What to read. Default members.' },
      member: { type: 'string', description: 'Only this member: their bills, their debts, their payments, or their shares by category.' },
      paid_by: { type: 'string', description: 'view bills: only the bills this member paid (me for the user).' },
      search: { type: 'string', description: 'view bills: only bills whose title or category has this text ("ryokan", "rent").' },
      from: { type: 'string', description: 'Only bills from this day (YYYY-MM-DD) or month (YYYY-MM).' },
      to: { type: 'string', description: 'Only bills up to this day or month.' },
      sort: { type: 'string', enum: ['date', 'amount'], description: 'view bills: newest first (default) or biggest first.' },
      limit: { type: 'integer', description: 'view bills: how many to list (default 20, max 50).' },
    },
  },
};

export const ASSISTANT_TOOLS: AssistantToolDefinition[] = [
  ...TOOLS_V4.map((tool) =>
    tool.name === 'get_albums' || tool.name === 'get_shared_balances' ? v5(tool.name, GROUP_POINTER) : tool,
  ),
  GET_GROUP,
];

export const ASSISTANT_TOOL_NAMES = ASSISTANT_TOOLS.map((tool) => tool.name);

/**
 * The newest toolset this Worker knows. An app sends the toolset it was built
 * with and gets only what it can run, so changing a tool here never sends an
 * older app a call or a chart it cannot draw (the prompt follows the toolset
 * too, see prompt.ts). Toolset 1: the read-only tools above, without split_by.
 * Toolset 2: summarize's split_by, and the charts that draw it.
 * Toolset 3: get_albums, and the albums filter.
 * Toolset 4: statements, payoffs and goal pace in get_accounts, instalment
 * progress, like-for-like compare, the reimbursement and receipt filters, and
 * get_shared_balances.
 * Toolset 5: get_group, a shared group's members, bills and debts.
 */
export const ASSISTANT_TOOLSET = 5;

/** A tool without some of its inputs, the definition an older app was built with. */
function withoutInputs(tool: AssistantToolDefinition, keys: string[]): AssistantToolDefinition {
  const properties = { ...(tool.input_schema.properties as Record<string, unknown>) };
  if (!keys.some((key) => key in properties)) return tool;
  for (const key of keys) delete properties[key];
  return { ...tool, input_schema: { ...tool.input_schema, properties } };
}

/** The tools as toolset 2 apps know them: no albums. */
const TOOLS_V2: AssistantToolDefinition[] = TOOLS_V3.filter(
  (tool) => tool.name !== 'get_albums',
).map((tool) => withoutInputs(tool, Object.keys(ALBUM_FILTER)));

/** The tools as toolset 1 apps know them: summarize without split_by either. */
const TOOLS_V1: AssistantToolDefinition[] = TOOLS_V2.map((tool) => {
  if (tool.name !== 'summarize') return tool;
  const trimmed = withoutInputs(tool, Object.keys(SPLIT));
  return { ...trimmed, description: tool.description.replace(SPLIT_NOTE, '') };
});

/** Clamps whatever an app sent to a toolset this Worker knows. */
export function toolsetOf(toolset: number): number {
  return Math.min(Math.max(1, Math.floor(toolset) || 1), ASSISTANT_TOOLSET);
}

/** The tools to offer an app with this toolset and these capabilities ('read'; later 'propose'). */
export function toolsFor(toolset: number, capabilities: string[]): AssistantToolDefinition[] {
  if (!capabilities.includes('read')) return [];
  const version = toolsetOf(toolset);
  return version === 1
    ? TOOLS_V1
    : version === 2
      ? TOOLS_V2
      : version === 3
        ? TOOLS_V3
        : version === 4
          ? TOOLS_V4
          : ASSISTANT_TOOLS;
}
