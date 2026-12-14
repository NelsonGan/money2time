import { I18n } from '~/lib/i18n';

import type { AssistantPage } from './pages';

/**
 * What the pages without a period of their own tell the Assistant button:
 * a line for the model with the figures the page shows (so "this", "these"
 * and "my claims" mean what is on screen), and the facts their suggested
 * questions depend on (no goal questions without goals). The questions
 * themselves come from the catalog (lib/suggestionCatalog.ts). Each page
 * passes its figures already formatted the way it shows them.
 */

/** "A, B and 3 more": the first few names a page lists. */
function some(names: readonly string[], max = 4): string {
  const shown = names.slice(0, max).join('; ');
  return names.length > max ? `${shown}; and ${names.length - max} more` : shown;
}

interface GoalLine {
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
    id: 'goals',
    context: {
      source: 'goals',
      description: `The Goals page: savings goals${lines.length ? `: ${some(lines, 6)}` : ' (none yet)'}.`,
      label: String(I18n.t('nav.tab_goals')),
      detail: goals.length ? totalSaved : undefined,
    },
    // With none yet, the questions are about what a first goal could take each month.
    facts: { hasGoals: goals.length > 0, hasDatedGoals: withDate.length > 0 },
  };
}

interface InstalmentLine {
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
    id: 'instalments',
    context: {
      source: 'instalments',
      description: `The Instalments page: instalment plans${lines.length ? `: ${some(lines)}` : ' (none yet)'}${dueThisMonth ? `. Due this month ${dueThisMonth}` : ''}${leftToPay ? `, left to pay ${leftToPay}` : ''}.`,
      label: String(I18n.t('nav.tab_instalments')),
      detail: leftToPay ? `${I18n.t('assistant.context.left_to_pay')} ${leftToPay}` : undefined,
    },
    facts: { hasPlans: plans.length > 0 },
  };
}

/** The Reimbursements page: claims waiting to be paid back, and paid ones. */
export function reimbursementsPage(pending: number, pendingTotal?: string): AssistantPage {
  return {
    id: 'reimbursements',
    context: {
      source: 'reimbursements',
      description: `The Reimbursements page: expenses marked to be paid back (by work, insurance…); ${pending} pending${pendingTotal ? `, ${pendingTotal} in total` : ''}.`,
      label: String(I18n.t('nav.tab_reimbursements')),
      detail:
        pending && pendingTotal
          ? `${I18n.t('assistant.context.pending')} ${pendingTotal} · ${pending}`
          : undefined,
    },
    facts: { pending },
  };
}

/** The Receipts page: entries with a receipt photo or PDF. */
export function receiptsPage(count: number): AssistantPage {
  return {
    id: 'receipts',
    context: {
      source: 'receipts',
      description: `The Receipts page: ${count} entries with a receipt photo or PDF attached.`,
      label: String(I18n.t('nav.tab_receipts')),
    },
    facts: { receipts: count },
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
    id: 'settleUp',
    context: {
      source: 'settleUp',
      description: `The Balances page: bills split with friends${owedToYou ? `; owed to the user ${owedToYou}` : ''}${youOwe ? `; the user owes ${youOwe}` : ''}${lines.length ? ` (${some(lines)})` : ''}.`,
      label: String(I18n.t('nav.tab_settle_up')),
      detail: [owedToYou, youOwe].filter(Boolean).join(' · ') || undefined,
    },
    facts: { hasPeople: people.length > 0 },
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
    id: 'taxRelief',
    context: {
      source: 'taxRelief',
      description: `The Tax Relief page for ${input.profile} (${input.country}): reliefs claimed ${input.totalRelief}${input.estimate ? `; ${input.estimate}` : ''}. Claimed: ${some(claimed, 10) || 'nothing yet'}. Room left: ${some(room, 8) || 'none'}. These figures come from the page; no tool reads tax relief.`,
      label: String(I18n.t('nav.tab_tax_relief')),
      period: input.profile,
      detail: `${input.profile} · ${input.totalRelief}`,
    },
    facts: { hasProfile: true, country: input.country },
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
    // The Groups tab is an inner page: its own questions, else the Albums tab's.
    id: isGroups ? 'albums/groups' : 'albums',
    context: {
      source: 'albums',
      description: `The Albums page, ${isGroups ? 'Groups tab: groups shared with others' : "Albums tab: the user's own albums (trips, events)"}${lines.length ? `: ${some(lines, 6)}` : ' (none yet)'}.`,
      label: String(I18n.t(isGroups ? 'assistant.context.groups_label' : 'nav.tab_albums')),
      subject: first,
    },
    // `album` fills "What did I spend most on in {{album}}?"; `groupTools`
    // says this app can read a group whole (get_group), for questions about
    // where the user stands in their groups.
    facts: { hasAlbums: albums.length > 0, album: first, groupTools: isGroups },
  };
}

/** A shared group's figures, as its page shows them, already formatted. */
export interface GroupPageFacts {
  /** The other members' names. */
  others: readonly string[];
  bills: number;
  /** What the group spent: "¥82,400" (each currency apart: "¥82,400 + RM450"). */
  total?: string;
  /** The user's share of the bills, formatted the same way. */
  yourShare?: string;
  /** Who owes whom now, as Balances lists it: "Aina owes you ¥3,000". */
  debts: readonly string[];
  /** The user owes someone / is owed by someone in the group. */
  youOwe: boolean;
  owedToYou: boolean;
  /** The line the page quotes: "You owe ¥1,200 · Your share ¥27,000". */
  detail?: string;
}

/**
 * An album's own page, or a shared group's: what it is, what it cost the
 * user and, for a group, everyone's bills and who owes whom. A group asks the
 * group's questions ("Who owes whom in Japan Trip?"), else its album's.
 */
export function albumPage(input: {
  name: string;
  /** "12–18 Dec 2026", when it has dates. */
  dates?: string;
  /** What the user spent in it, formatted. */
  spent?: string;
  /** The user's own entries in it. */
  entries: number;
  /** Its entries span more than a day (a trip's spending per day). */
  multiDay: boolean;
  hasWage: boolean;
  group?: GroupPageFacts | null;
}): AssistantPage {
  const { group } = input;
  const when = input.dates ? `; ${input.dates}` : '';
  let description: string;
  if (group) {
    const members = group.others.length
      ? `with ${group.others.slice(0, 8).join(', ')}${group.others.length > 8 ? ` and ${group.others.length - 8} more` : ''}`
      : 'no one else has joined yet';
    const spent = group.bills
      ? `${group.bills} bill${group.bills === 1 ? '' : 's'}${group.total ? `, the group spent ${group.total}` : ''}${group.yourShare ? `, the user's share ${group.yourShare}` : ''}`
      : 'no bills yet';
    const debts = group.debts.length
      ? `Who owes whom: ${some(group.debts, 8)}`
      : group.bills
        ? 'Everyone is settled up'
        : '';
    description = `The page of the shared group "${input.name}" (${members}${when}), with every member's bills, an Insights tab (spending by category and by day, each member's spending by day, paid against share, the biggest bills) and a Balances tab: ${spent}.${debts ? ` ${debts}.` : ''}`;
  } else {
    const spent = input.entries
      ? `${input.entries} entr${input.entries === 1 ? 'y' : 'ies'}${input.spent ? `, ${input.spent} spent` : ''}`
      : 'no entries yet';
    description = `The page of the album "${input.name}" (the user's own, not shared${when}): ${spent}.`;
  }
  return {
    id: group ? 'album/group' : 'album',
    context: {
      source: 'album',
      description,
      label: input.name,
      period: input.dates,
      detail: group ? group.detail : input.entries ? input.spent : undefined,
      subject: input.name,
    },
    facts: {
      album: input.name,
      hasEntries: input.entries > 0,
      multiDay: input.multiDay,
      hasWage: input.hasWage,
      ...(group
        ? {
            hasBills: group.bills > 0,
            hasOthers: group.others.length > 0,
            hasDebts: group.debts.length > 0,
            youOwe: group.youOwe,
            owedToYou: group.owedToYou,
          }
        : {}),
    },
  };
}
