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

export const ASSISTANT_TOOLS: AssistantToolDefinition[] = [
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

export const ASSISTANT_TOOL_NAMES = ASSISTANT_TOOLS.map((tool) => tool.name);

/**
 * The newest toolset this Worker knows. An app sends the toolset it was built
 * with and gets only what it can run, so changing a tool here never sends an
 * older app a call or a chart it cannot draw (the prompt follows the toolset
 * too, see prompt.ts). Toolset 1: the read-only tools above, without split_by.
 * Toolset 2: summarize's split_by, and the charts that draw it.
 * Toolset 3: get_albums, and the albums filter.
 */
export const ASSISTANT_TOOLSET = 3;

/** A tool without some of its inputs, the definition an older app was built with. */
function withoutInputs(tool: AssistantToolDefinition, keys: string[]): AssistantToolDefinition {
  const properties = { ...(tool.input_schema.properties as Record<string, unknown>) };
  if (!keys.some((key) => key in properties)) return tool;
  for (const key of keys) delete properties[key];
  return { ...tool, input_schema: { ...tool.input_schema, properties } };
}

/** The tools as toolset 2 apps know them: no albums. */
const TOOLS_V2: AssistantToolDefinition[] = ASSISTANT_TOOLS.filter(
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
  return version === 1 ? TOOLS_V1 : version === 2 ? TOOLS_V2 : ASSISTANT_TOOLS;
}
