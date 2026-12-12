// Every page's suggested questions, asked the way the app asks them: the
// page's line for the model (context "Opened from") and the question with the
// page quoted above it. Built from the demo data with the same page builders
// the screens use, and the questions the Worker serves (read from their source,
// assistant-suggestions/), so a weak suggestion shows up as a weak answer here.

import { demoAssistantData } from '../../features/assistant/dev/demoAssistantData';
import type { DemoProfile } from '../../features/assistant/dev/demoData';
import { withDemoGroup } from '../../features/assistant/dev/demoGroup';
import { runAssistantTool } from '../../features/assistant/engine/tools';
import type { AssistantData } from '../../features/assistant/engine/types';
import { groupPageFacts } from '../../features/assistant/lib/groupPage';
import {
  albumPage,
  albumsPage,
  goalsPage,
  instalmentsPage,
  receiptsPage,
  reimbursementsPage,
  settleUpPage,
  taxReliefPage,
} from '../../features/assistant/lib/pageFacts';
import type { AssistantPage } from '../../features/assistant/lib/pages';
import { questionWithQuote } from '../../features/assistant/lib/quote';
import { catalogQuestions } from '../../features/assistant/lib/suggestionCatalog';
import { accountPage, tabPage } from '../../features/assistant/lib/suggestions';
import type { EvalCase } from './cases';
import { seedCatalog } from './seedCatalog';

const rm = (value: number) =>
  `RM${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const catalog = seedCatalog('en');

function meta(data: AssistantData, tool: string, input: Record<string, unknown>) {
  const out = runAssistantTool(data, tool, input, 'r0');
  if ('error' in out) throw new Error(`${tool}: ${out.error}`);
  return out;
}

/** The cases of one page: one per question, as asked from it. */
/** The Feelings page's counts for a calendar month, as InsightsScreen gives them. */
function sentimentTotals(data: AssistantData, month: string) {
  const totals = { happy: 0, neutral: 0, sad: 0 };
  for (const tx of data.transactions) {
    if (tx.deletedAt || tx.type !== 'expense' || !tx.date.startsWith(month)) continue;
    totals[tx.sentiment ?? 'neutral'] += 1;
  }
  return totals;
}

export function sentimentDetail(data: AssistantData, month: string): string {
  const { happy, neutral, sad } = sentimentTotals(data, month);
  return `Felt good ${happy} · Wish you hadn't ${sad} · Neither way ${neutral}`;
}

/** The Feelings page's facts, as InsightsScreen gives them. */
export function sentimentFacts(data: AssistantData, period: string) {
  const month = period === 'November 2026' ? '2026-11' : period;
  const { happy, sad } = sentimentTotals(data, month);
  return { period, regrets: sad, happy };
}

function casesOf(
  id: string,
  page: AssistantPage,
  profile: DemoProfile = 'malaysia',
  group = false,
): EvalCase[] {
  const { context } = page;
  const title = [context.label, context.period].filter(Boolean).join(' · ');
  // The sheet shows three.
  const questions = catalogQuestions(catalog, page.id, page.facts).slice(0, 3);
  return questions.map(({ question }, index) => ({
    id: `page-${id}-${index + 1}`,
    profile,
    ...(group ? { group } : {}),
    screen: { source: context.source, description: context.description },
    turns: [questionWithQuote(question, { title, detail: context.detail })],
  }));
}

/** An Insights page as InsightsScreen describes it. */
function insights(
  type: string,
  label: string,
  period: string,
  facts: Record<string, string | number | undefined> = {},
  detail?: string,
): AssistantPage {
  return {
    id: `insights/${type}`,
    context: {
      source: 'insights',
      description: `Insights page "${label}" for ${period}.`,
      label,
      period,
      detail,
    },
    facts: { period, ...facts },
  };
}

export function pageCases(today: string): EvalCase[] {
  const { data } = demoAssistantData('malaysia', today);
  const nov = 'November 2026';
  const dec = 'December 2026';
  const breakdown = meta(data, 'summarize', { from: '2026-11', to: '2026-11' });
  const top = breakdown.rows[0];
  const share = Math.round(Number(top.share) * 100);
  const accounts = meta(data, 'get_accounts', { include_archived: false });
  const row = (name: string) => accounts.rows.find((r) => r.name === name)!;
  const accountOf = (name: string) => data.accounts.find((a) => a.name === name)!;
  const goals = accounts.rows.filter((r) => r.type === 'goal');
  const recurring = meta(data, 'get_recurring', { type: 'all' });
  const plans = recurring.rows.filter((r) => r.kind === 'instalment');
  const pending = meta(data, 'list_transactions', { reimbursement: 'pending', limit: 50 });
  const people = meta(data, 'get_shared_balances', {});
  const albums = meta(data, 'get_albums', {});
  const receipts = data.transactions.filter((tx) => tx.receiptUri && !tx.deletedAt).length;

  const pages: [string, AssistantPage][] = [
    [
      'calendar',
      {
        id: 'calendar',
        context: {
          source: 'calendar',
          description: `The Calendar page: entries day by day for ${dec}.`,
          label: 'Calendar',
          period: dec,
        },
        facts: { period: dec, otherMonth: false },
      },
    ],
    [
      'calendar-past',
      {
        id: 'calendar',
        context: {
          source: 'calendar',
          description: `The Calendar page: entries day by day for ${nov}.`,
          label: 'Calendar',
          period: nov,
        },
        facts: { period: nov, otherMonth: true },
      },
    ],
    [
      'breakdown',
      insights(
        'expense_breakdown',
        'Breakdown',
        nov,
        top.album ? { album: String(top.label) } : { category: String(top.label), share },
        `${top.label}${top.album ? ' (album)' : ''} · ${rm(Number(top.value))} · ${share}%`,
      ),
    ],
    ['income', insights('income_breakdown', 'Breakdown', nov)],
    ['savings', insights('savings_rate', 'Savings rate', '2026')],
    ['review', insights('review', 'Review', nov)],
    ['trend', insights('expense_trend', 'Trends', '2026')],
    ['category-trend', insights('category_trend', 'Trends', '2026', { category: 'Food' }, 'Food')],
    [
      'sentiment',
      insights(
        'expense_sentiment',
        'Feelings',
        nov,
        sentimentFacts(data, nov),
        sentimentDetail(data, '2026-11'),
      ),
    ],
    ['net-worth', insights('asset_history', 'Trends', '2026')],
    [
      'budget',
      {
        id: 'insights/budget',
        context: {
          source: 'budget',
          description: `Insights page "Budget" for ${dec}.`,
          label: 'Budget',
          period: dec,
        },
        facts: { period: dec, month: 'current' },
      },
    ],
    [
      'accounts',
      {
        id: 'accounts',
        context: {
          source: 'accounts',
          description: 'The Accounts page: balances, net worth and savings goals.',
          label: 'Accounts',
          detail: `Net assets ${rm(Number(accounts.meta.net_worth))}`,
        },
        facts: { hasAccounts: true, hasCards: true, hasDebt: true, hasGoals: goals.length > 0 },
      },
    ],
    [
      'card',
      accountPage(
        accountOf('CIMB Visa'),
        'Nov 18 – Dec 17',
        `Current balance ${rm(Number(row('CIMB Visa').balance))}`,
      ),
    ],
    [
      'loan',
      accountPage(
        accountOf('Myvi Car Loan'),
        dec,
        `Current balance ${rm(Number(row('Myvi Car Loan').balance))}`,
      ),
    ],
    [
      'bank',
      accountPage(
        accountOf('Maybank Savings'),
        dec,
        `Current balance ${rm(Number(row('Maybank Savings').balance))}`,
      ),
    ],
    [
      'goal',
      accountPage(
        accountOf('Emergency Fund'),
        dec,
        `Current balance ${rm(Number(row('Emergency Fund').balance))}`,
      ),
    ],
    [
      'goals',
      goalsPage(
        goals.map((goal) => ({
          name: String(goal.name),
          progress: `${rm(Number(goal.saved))} of ${rm(Number(goal.target))}`,
          targetDate: (goal.target_date as string) ?? null,
          pace: (goal.pace as string) ?? null,
        })),
        rm(goals.reduce((sum, goal) => sum + Number(goal.saved), 0)),
      ),
    ],
    [
      'recurring',
      {
        id: 'recurring',
        context: {
          source: 'recurring',
          description: 'The Recurring page: subscriptions, bills and other repeating entries.',
          label: 'Recurring',
          detail: recurring.rows
            .slice(0, 3)
            .map((r) => r.name)
            .join(', '),
        },
        facts: { hasRecurring: recurring.rows.length > 0 },
      },
    ],
    [
      'instalments',
      instalmentsPage(
        plans.map((plan) => ({
          name: String(plan.name),
          status: `${rm(Number(plan.left_to_pay))} left, ${plan.payments_left} of ${plan.payments} payments to go, ends ${plan.ends}`,
        })),
        rm(499.92),
        rm(plans.reduce((sum, plan) => sum + Number(plan.left_to_pay), 0)),
      ),
    ],
    [
      'reimbursements',
      reimbursementsPage(Number(pending.meta.matched), rm(Number(pending.meta.matched_total))),
    ],
    ['receipts', receiptsPage(receipts)],
    [
      'settle-up',
      settleUpPage(
        people.rows.map((p) => ({
          name: String(p.label),
          net:
            Number(p.net) >= 0 ? `owes you ${rm(Number(p.net))}` : `you owe ${rm(-Number(p.net))}`,
        })),
        `Owed to you ${rm(Number(people.meta.owed_to_you))}`,
        Number(people.meta.you_owe) > 0 ? `You owe ${rm(Number(people.meta.you_owe))}` : undefined,
      ),
    ],
    [
      'tax',
      taxReliefPage({
        profile: 'Nelson · YA2026',
        country: 'Malaysia',
        money: rm,
        totalRelief: rm(20290),
        estimate: 'Estimated refund RM1,240',
        lines: [
          { title: 'Individual and dependent relatives', claimed: 9000, limit: 9000 },
          { title: 'Lifestyle (books, gadgets, internet, gym)', claimed: 1180, limit: 2500 },
          { title: 'Sports equipment and activities', claimed: 320, limit: 1000 },
          { title: 'Medical treatment, check-ups and vaccines', claimed: 450, limit: 10000 },
          { title: 'Education fees (self)', claimed: 0, limit: 7000 },
          { title: 'EPF contributions', claimed: 4000, limit: 4000 },
          { title: 'Life insurance', claimed: 3000, limit: 3000 },
          { title: 'Education and medical insurance', claimed: 1200, limit: 4000 },
          { title: 'SOCSO / EIS', claimed: 350, limit: 350 },
          { title: 'Private Retirement Scheme (PRS)', claimed: 0, limit: 3000 },
          { title: 'SSPN net savings', claimed: 790, limit: 8000 },
        ],
      }),
    ],
    [
      'albums',
      albumsPage(
        'albums',
        albums.rows.map((album) => ({ name: String(album.label), total: rm(Number(album.value)) })),
      ),
    ],
    ['settings', tabPage('settings')!],
    // Before a tax profile is set up the page registers nothing: its tab's questions.
    ['tax-none', tabPage('taxRelief')!],
  ];
  // Pages with nothing on them yet, for a student with no goals or plans.
  const empty: [string, AssistantPage][] = [
    ['goals-none', goalsPage([])],
    ['instalments-none', instalmentsPage([])],
  ];
  // A shared group's page and an album's, as AlbumDetailScreen describes them.
  const withGroup = withDemoGroup(data);
  const japan = withGroup.groups![0];
  const groupPages: [string, AssistantPage][] = [
    [
      'group',
      albumPage({
        name: japan.name,
        dates: '10–16 Nov 2026',
        entries: japan.bills.length,
        multiDay: true,
        hasWage: true,
        group: groupPageFacts(japan),
      }),
    ],
    [
      'groups',
      albumsPage('groups', [
        {
          name: japan.name,
          total: rm(Number(meta(withGroup, 'get_albums', { kind: 'groups' }).rows[0].value)),
        },
      ]),
    ],
  ];
  const bali = albums.rows.find((album) => album.label === 'Bali Trip')!;
  return [
    ...pages.flatMap(([id, page]) => casesOf(id, page)),
    ...empty.flatMap(([id, page]) => casesOf(id, page, 'student')),
    ...groupPages.flatMap(([id, page]) => casesOf(id, page, 'malaysia', true)),
    ...casesOf(
      'album',
      albumPage({
        name: 'Bali Trip',
        spent: rm(Number(bali.value)),
        entries: Number(bali.count),
        multiDay: true,
        hasWage: true,
      }),
    ),
  ];
}
