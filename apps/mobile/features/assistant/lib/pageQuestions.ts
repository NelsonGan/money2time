import { I18n } from '~/lib/i18n';

import type { AssistantPage } from './pages';

/**
 * What the pages without a period of their own tell the Assistant button:
 * a line for the model with the figures the page shows (so "this", "these"
 * and "my claims" mean what is on screen) and questions its data answers.
 * Each page passes its figures already formatted the way it shows them.
 */

const t = (key: string, params?: Record<string, string | number>) =>
  String(I18n.t(`assistant.context.${key}`, params));

/** "A, B and 3 more": the first few names a page lists. */
function some(names: readonly string[], max = 4): string {
  const shown = names.slice(0, max).join('; ');
  return names.length > max ? `${shown}; and ${names.length - max} more` : shown;
}

export interface GoalLine {
  name: string;
  /** "RM24,500 of RM30,000" */
  progress: string;
  targetDate?: string | null;
  /** onTrack, behind or achieved, as the Goals page shows it. */
  pace?: string | null;
}

/** The Goals page: savings goals and their pace. */
export function goalsPage(goals: readonly GoalLine[], totalSaved?: string): AssistantPage {
  const lines = goals.map(
    (goal) =>
      `${goal.name}: ${goal.progress}${goal.targetDate ? ` by ${goal.targetDate}` : ''}${goal.pace ? ` (${goal.pace})` : ''}`,
  );
  const withDate = goals.filter((goal) => goal.targetDate && goal.pace !== 'achieved');
  return {
    context: {
      source: 'goals',
      description: `The Goals page: savings goals${lines.length ? `: ${some(lines, 6)}` : ' (none yet)'}.`,
      label: String(I18n.t('nav.tab_goals')),
      detail: goals.length ? totalSaved : undefined,
    },
    // With none yet, what a first goal could take each month.
    questions: goals.length
      ? [t('goals'), ...(withDate.length ? [t('goals_monthly')] : []), t('goals_faster')]
      : [t('goals_capacity'), t('save_more')],
  };
}

export interface InstalmentLine {
  name: string;
  /** "RM2,999.52 left, 6 of 12 payments to go, ends 2027-06-05" */
  status: string;
}

/** The Instalments page: plans, what is due this month and what is left. */
export function instalmentsPage(
  plans: readonly InstalmentLine[],
  dueThisMonth?: string,
  leftToPay?: string,
): AssistantPage {
  const lines = plans.map((plan) => `${plan.name} (${plan.status})`);
  return {
    context: {
      source: 'instalments',
      description: `The Instalments page: instalment plans${lines.length ? `: ${some(lines)}` : ' (none yet)'}${dueThisMonth ? `. Due this month ${dueThisMonth}` : ''}${leftToPay ? `, left to pay ${leftToPay}` : ''}.`,
      label: String(I18n.t('nav.tab_instalments')),
      detail: leftToPay ? `${I18n.t('assistant.context.left_to_pay')} ${leftToPay}` : undefined,
    },
    questions: plans.length
      ? [t('instalments_left'), t('instalments_end')]
      : [t('recurring_total')],
  };
}

/** The Reimbursements page: claims waiting to be paid back, and paid ones. */
export function reimbursementsPage(pending: number, pendingTotal?: string): AssistantPage {
  return {
    context: {
      source: 'reimbursements',
      description: `The Reimbursements page: expenses marked to be paid back (by work, insurance…); ${pending} pending${pendingTotal ? `, ${pendingTotal} in total` : ''}.`,
      label: String(I18n.t('nav.tab_reimbursements')),
      detail:
        pending && pendingTotal
          ? `${I18n.t('assistant.context.pending')} ${pendingTotal} · ${pending}`
          : undefined,
    },
    questions: pending ? [t('reimb_pending'), t('reimb_oldest')] : [t('reimb_paid')],
  };
}

/** The Receipts page: entries with a receipt photo or PDF. */
export function receiptsPage(count: number): AssistantPage {
  return {
    context: {
      source: 'receipts',
      description: `The Receipts page: ${count} entries with a receipt photo or PDF attached.`,
      label: String(I18n.t('nav.tab_receipts')),
    },
    questions: [t('receipts_missing'), t('receipts_total')],
  };
}

/** The Balances (Settle Up) page: who owes whom for split bills. */
export function settleUpPage(
  people: readonly { name: string; net: string }[],
  owedToYou?: string,
  youOwe?: string,
): AssistantPage {
  const lines = people.map((person) => `${person.name} ${person.net}`);
  return {
    context: {
      source: 'settleUp',
      description: `The Balances page: bills split with friends${owedToYou ? `; owed to the user ${owedToYou}` : ''}${youOwe ? `; the user owes ${youOwe}` : ''}${lines.length ? ` (${some(lines)})` : ''}.`,
      label: String(I18n.t('nav.tab_settle_up')),
      detail: [owedToYou, youOwe].filter(Boolean).join(' · ') || undefined,
    },
    questions: people.length ? [t('who_owes'), t('owed_longest')] : [t('split_most')],
  };
}

export interface TaxLine {
  title: string;
  claimed: number;
  /** The line's cap, or null when it has none. */
  limit: number | null;
}

/**
 * The Tax Relief page: one person's year of claims against each relief's cap.
 * No tool reads tax relief, so the page's own figures travel in the line for
 * the model.
 */
export function taxReliefPage(input: {
  /** "Nelson · YA2026" */
  profile: string;
  country: string;
  lines: readonly TaxLine[];
  money: (amount: number) => string;
  /** Total relief claimed, formatted. */
  totalRelief: string;
  /** "Estimated refund RM1,240" or "Estimated tax to pay RM300", when known. */
  estimate?: string;
}): AssistantPage {
  const claimed = input.lines
    .filter((line) => line.claimed > 0)
    .map(
      (line) =>
        `${line.title} ${input.money(line.claimed)}${line.limit ? ` of ${input.money(line.limit)}` : ''}`,
    );
  const room = input.lines
    .filter((line) => line.limit && line.claimed < line.limit)
    .sort((a, b) => (b.limit ?? 0) - b.claimed - ((a.limit ?? 0) - a.claimed))
    .map((line) => `${line.title} ${input.money((line.limit ?? 0) - line.claimed)} left`);
  return {
    context: {
      source: 'taxRelief',
      description: `The Tax Relief page for ${input.profile} (${input.country}): reliefs claimed ${input.totalRelief}${input.estimate ? `; ${input.estimate}` : ''}. Claimed: ${some(claimed, 10) || 'nothing yet'}. Room left: ${some(room, 8) || 'none'}. These figures come from the page; no tool reads tax relief.`,
      label: String(I18n.t('nav.tab_tax_relief')),
      period: input.profile,
      detail: `${input.profile} · ${input.totalRelief}`,
    },
    questions: [t('tax_room'), t('tax_claimed')],
  };
}

/** The Albums page: albums or (shared) groups with what each cost. */
export function albumsPage(
  tab: 'albums' | 'groups',
  albums: readonly { name: string; total: string }[],
): AssistantPage {
  const lines = albums.map((album) => `${album.name} ${album.total}`);
  const first = albums[0]?.name;
  const isGroups = tab === 'groups';
  return {
    context: {
      source: 'albums',
      description: `The Albums page, ${isGroups ? 'Groups tab: groups shared with others' : "Albums tab: the user's own albums (trips, events)"}${lines.length ? `: ${some(lines, 6)}` : ' (none yet)'}.`,
      label: String(I18n.t(isGroups ? 'assistant.context.groups_label' : 'nav.tab_albums')),
      subject: first,
    },
    questions: albums.length
      ? [
          t(isGroups ? 'groups_most' : 'albums_most'),
          ...(first ? [t('album_top', { album: first })] : []),
        ]
      : [],
  };
}
