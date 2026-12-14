import { demoAssistantData } from '~/features/assistant/dev/demoAssistantData';
import { withDemoGroup } from '~/features/assistant/dev/demoGroup';
import { buildContextBlock } from '~/features/assistant/engine/context';
import { runAssistantTool } from '~/features/assistant/engine/tools';
import { type Dataset, isToolError } from '~/features/assistant/engine/types';
import { groupPageFacts } from '~/features/assistant/lib/groupPage';
import { albumPage, albumsPage } from '~/features/assistant/lib/pageFacts';
import { catalogQuestions } from '~/features/assistant/lib/suggestionCatalog';

import { seedCatalog } from '../../../scripts/assistant-eval/seedCatalog';

// require, not import: the app's typecheck does not know Workers types.
const worker = require('../../../../cloudflare/workers/receipt-scanner/src/assistant/tools');
const prompt = require('../../../../cloudflare/workers/receipt-scanner/src/assistant/prompt');

const TODAY = '2026-12-07';
const data = withDemoGroup(demoAssistantData('malaysia', TODAY).data);
const JPY = data.toReporting(1, 'JPY');

function run(input: Record<string, unknown> = {}): Dataset {
  const output = runAssistantTool(data, 'get_group', input, 'r1');
  if (isToolError(output)) throw new Error(`get_group: ${output.error}`);
  return output;
}

describe('toolset 5', () => {
  const names = (toolset: number) =>
    worker.toolsFor(toolset, ['read']).map((tool: { name: string }) => tool.name);

  it('reads a group whole only for apps that run get_group, leaving toolset 4 as it was', () => {
    expect(names(4)).not.toContain('get_group');
    expect(names(5)).toContain('get_group');
    expect(worker.ASSISTANT_TOOLSET).toBe(5);
    expect(prompt.assistantPromptVersion(4)).toBe(8);
    expect(prompt.assistantPromptVersion(5)).toBe(9);
    expect(prompt.assistantSystemPrompt(4)).not.toMatch(/get_group/);
    expect(prompt.assistantSystemPrompt(5)).toMatch(/get_group reads it whole/);
    // Toolset 4's tools are the very same definitions.
    const v4 = worker.toolsFor(4, ['read']);
    const v5 = worker.toolsFor(5, ['read']);
    for (const tool of v4) {
      const same = v5.find((item: { name: string }) => item.name === tool.name);
      expect(same.input_schema).toEqual(tool.input_schema);
    }
  });
});

// The demo's groups, worked out by hand (see dev/demoGroup.ts):
//
// Japan Trip, debts simplified. In yen each member paid / their share:
// You 32,830 / 78,300, Aina 180,000 / 81,300, Ben 67,520 / 81,300, Chloe
// 8,400 / 47,850; Ben then paid Aina ¥24,000. So You −45,470, Aina +74,700,
// Ben +10,220, Chloe −39,450: You owe Aina ¥35,250 and Ben ¥10,220, Chloe owes
// Aina ¥39,450. The RM96 Grab was split three ways: Aina and Ben owe You RM32.
//
// Housemates, pair by pair. Rent is RM900 / 750 / 750 and both rents were
// paid by You (November's paid back); Daniel paid TNB RM186.40, Farah Unifi
// RM129 and groceries RM212.60, You the cleaning RM58.90. Daniel owes You
// 750 + 19.63 − 62.14 = RM707.49; Farah owes You 750 + 19.63 − 43 − 70.88 =
// RM655.75; Farah owes Daniel 62.13 + 80 − 43 − 70.86 = RM28.27. Jun left
// after paying Daniel the RM80 of the farewell dinner.

describe('get_group', () => {
  const japan = (input: Record<string, unknown> = {}) => run({ group: 'Japan Trip', ...input });
  const house = (input: Record<string, unknown> = {}) => run({ group: 'Housemates', ...input });

  it('finds a group by part of its name, and asks which one when there are several', () => {
    expect(run({ group: 'japan' }).meta.group).toBe('Japan Trip');
    expect(run({ group: 'house' }).meta.group).toBe('Housemates');
    const unnamed = runAssistantTool(data, 'get_group', {}, 'r1');
    expect(isToolError(unnamed) ? unnamed.hint : '').toBe('Groups: Japan Trip, Housemates');
    const unknown = runAssistantTool(data, 'get_group', { group: 'Bali' }, 'r1');
    expect(isToolError(unknown) ? unknown.hint : '').toMatch(/Japan Trip/);
    const none = runAssistantTool(demoAssistantData('malaysia', TODAY).data, 'get_group', {}, 'r1');
    expect(isToolError(none) ? none.error : '').toMatch(/no shared groups/);
    const stranger = runAssistantTool(data, 'get_group', { group: 'Japan', member: 'Zed' }, 'r1');
    expect(isToolError(stranger) ? stranger.hint : '').toBe('Members: You, Aina, Ben, Chloe');
  });

  it('lists who owes whom as the Balances tab does, each debt in its own currency', () => {
    const debts = japan({ view: 'debts' });
    expect(debts.meta.simplified).toBe(true);
    expect(debts.rows.map((row) => [row.label, row.original ?? row.value, row.for_user])).toEqual([
      ['Chloe → Aina', '39450 JPY', null],
      ['You → Aina', '35250 JPY', 'user owes'],
      ['You → Ben', '10220 JPY', 'user owes'],
      ['Aina → You', 32, 'owed to user'],
      ['Ben → You', 32, 'owed to user'],
    ]);
    expect(debts.rows[1].value).toBeCloseTo(35250 * JPY, 2);
    expect(debts.meta.user_by_currency).toBe('user owes 45470 JPY; user is owed 64 MYR');
    // No sum or net across currencies: no one pays one.
    expect(debts.meta.owed_to_user).toBeUndefined();
    expect(debts.meta.user_owes).toBeUndefined();
    expect(debts.meta.user_net).toBeUndefined();
    expect(debts.meta.currencies).toMatch(/never net one currency against another/);
    // One member's lines.
    expect(japan({ view: 'debts', member: 'Ben' }).rows.map((row) => row.label)).toEqual([
      'You → Ben',
      'Ben → You',
    ]);
  });

  it("keeps each pair's debts apart when the group does not simplify them", () => {
    const debts = house({ view: 'debts' });
    expect(debts.meta.simplified).toBe(false);
    expect(debts.rows.map((row) => [row.label, row.value])).toEqual([
      ['Daniel → You', 707.49],
      ['Farah → You', 655.75],
      ['Farah → Daniel', 28.27],
    ]);
    expect(debts.meta).toMatchObject({
      owed_to_user: 1363.24,
      user_owes: 0,
      user_net: 1363.24,
      payments_made: 3,
    });
    // All in the reporting currency: nothing to give per currency.
    expect(debts.meta.user_by_currency).toBeUndefined();
  });

  it('gives what each member paid and their share, with where they stand', () => {
    const members = japan();
    expect(members.rows.map((row) => row.label)).toEqual(['Aina', 'Ben', 'You', 'Chloe']);
    const aina = members.rows[0];
    // She paid the Tokyo hotel and the Kyoto ryokan, and is on every bill.
    expect(aina.value).toBeCloseTo(180000 * JPY, 2);
    expect(aina.bills).toBe(10);
    // The user stayed in on karaoke night.
    expect(members.rows.find((row) => row.user)!.bills).toBe(9);
    const nets = members.rows.reduce((sum, row) => sum + Number(row.net), 0);
    expect(Math.abs(nets)).toBeLessThan(0.05);
    // Yen owed and ringgit owed back make no one net figure.
    expect(members.meta.user_net).toBeUndefined();
    expect(members.meta.net).toMatch(/view debts/);
    expect(members.meta.currencies).toBe('JPY, MYR');
    expect(members.meta.by_currency).toBe(
      "JPY total 288750, user paid 32830, user's share 78300; MYR total 96, user paid 96, user's share 32",
    );
    expect(members.open).toEqual({ screen: 'album', id: 'group_japan' });
  });

  it("says a member's net mixes currencies even when the user's own debts are all in one", () => {
    const base = demoAssistantData('malaysia', TODAY).data;
    const member = (id: string, name: string, self = false) => ({ id, name, self, left: false });
    const trip = {
      id: 'g1',
      name: 'Trip',
      simplified: false,
      payments: [],
      members: [member('me', 'You', true), member('a', 'Aina'), member('b', 'Ben')],
      bills: [
        {
          id: 'x1',
          date: '2026-11-01',
          title: 'Hotel',
          category: 'Stay',
          amount: 30000,
          currency: 'JPY',
          paidBy: 'a',
          shares: [
            { memberId: 'a', amount: 15000 },
            { memberId: 'b', amount: 15000 },
          ],
        },
        {
          id: 'x2',
          date: '2026-11-02',
          title: 'Dinner',
          category: 'Food',
          amount: 90,
          currency: 'MYR',
          paidBy: 'me',
          shares: [
            { memberId: 'me', amount: 30 },
            { memberId: 'a', amount: 30 },
            { memberId: 'b', amount: 30 },
          ],
        },
      ],
      debts: [
        { from: 'b', to: 'a', amount: 15000, currency: 'JPY' },
        { from: 'a', to: 'me', amount: 30, currency: 'MYR' },
        { from: 'b', to: 'me', amount: 30, currency: 'MYR' },
      ],
    };
    const output = runAssistantTool({ ...base, groups: [trip] }, 'get_group', {}, 'r1');
    if (isToolError(output)) throw new Error(output.error);
    // Ben's yen debt and Aina's ringgit one make no one figure for either.
    expect(output.meta.net).toMatch(/view debts/);
    // The user's own standing is all in ringgit, so it stays one figure.
    expect(output.meta.user_net).toBe(60);
    // One member's row: only their own debts decide it.
    const aina = runAssistantTool(
      { ...base, groups: [trip] },
      'get_group',
      { member: 'Aina' },
      'r1',
    );
    if (isToolError(aina)) throw new Error(aina.error);
    expect(aina.meta.net).toMatch(/view debts/);
    const dinerOnly = {
      ...trip,
      debts: [
        { from: 'b', to: 'a', amount: 15000, currency: 'JPY' },
        { from: 'a', to: 'me', amount: 30, currency: 'MYR' },
      ],
    };
    const you = runAssistantTool(
      { ...base, groups: [dinerOnly] },
      'get_group',
      { member: 'me' },
      'r1',
    );
    if (isToolError(you)) throw new Error(you.error);
    expect(you.meta.net).toBeUndefined();
    // A group whose debts are all in ringgit needs no such note.
    const local = { ...trip, debts: trip.debts.filter((debt) => debt.currency === 'MYR') };
    const plain = runAssistantTool({ ...base, groups: [local] }, 'get_group', {}, 'r1');
    if (isToolError(plain)) throw new Error(plain.error);
    expect(plain.meta.net).toBeUndefined();
  });

  it('keeps a member who left on the bills they were on, marked', () => {
    const members = house();
    expect(members.meta.members).toBe(3);
    const jun = members.rows.find((row) => row.label === 'Jun')!;
    expect(jun).toMatchObject({ status: 'left', share_of_bills: 80, net: 0, bills: 1 });
    const you = members.rows.find((row) => row.user)!;
    expect(you).toMatchObject({ value: 4858.9, share_of_bills: 1995.66, net: 1363.24 });
    // `share` is a ratio wherever a chart reads it: the money has its own name.
    expect(members.rows.every((row) => row.share === undefined)).toBe(true);
  });

  it("lists the group's bills, everyone's, newest or biggest first", () => {
    const bills = japan({ view: 'bills' });
    expect(bills.meta.matched).toBe(10);
    expect(bills.rows[0]).toMatchObject({ label: 'Grab from KLIA', original: null, value: 96 });
    // A bill the user is not on is still the group's.
    expect(bills.rows[1]).toMatchObject({
      label: 'Karaoke in Gion',
      user_share: 0,
      split_between: 'Aina, Ben',
    });
    const biggest = japan({ view: 'bills', sort: 'amount', limit: 2 });
    expect(biggest.rows.map((row) => row.label)).toEqual([
      'Hotel Gracery Shinjuku',
      'Kyoto ryokan',
    ]);
    expect(biggest.rows[0]).toMatchObject({ paid_by: 'Aina', original: '96000 JPY' });
    expect(biggest.meta.more).toBe(8);
    // Chloe was not on the ryokan.
    const chloe = japan({ view: 'bills', member: 'chloe' });
    expect(chloe.rows.map((row) => row.label)).not.toContain('Kyoto ryokan');
    expect(chloe.rows.find((row) => row.label === 'Tsukiji breakfast')!.member_share).toBeCloseTo(
      2100 * JPY,
      2,
    );
    // Their part is a money column, so a table formats it like the amounts.
    expect(chloe.columns).toContainEqual({ key: 'member_share', format: 'money' });
    const mine = japan({ view: 'bills', member: 'me' });
    expect(mine.meta.member).toBe('You');
    expect(mine.columns.map((column) => column.key)).not.toContain('member_share');
  });

  it('finds bills by who paid them or by their title, with each part of an uneven split', () => {
    const ben = japan({ view: 'bills', paid_by: 'Ben' });
    expect(ben.rows.map((row) => row.label)).toEqual([
      'Karaoke in Gion',
      'Shinkansen to Kyoto',
      'Ichiran ramen',
    ]);
    expect(ben.meta).toMatchObject({ paid_by: 'Ben', matched: 3 });
    expect(japan({ view: 'bills', paid_by: 'me' }).meta.matched).toBe(4);
    const ryokan = japan({ view: 'bills', search: 'ryokan' });
    expect(ryokan.rows).toHaveLength(1);
    expect(ryokan.rows[0]).toMatchObject({ paid_by: 'Aina', split_between: 'You, Aina, Ben' });
    expect(ryokan.rows[0].user_share).toBeCloseTo(28000 * JPY, 2);
    const rent = house({ view: 'bills', search: 'rent' });
    expect(rent.rows.map((row) => row.split_between)).toEqual([
      'You 900, Daniel 750, Farah 750',
      'You 900, Daniel 750, Farah 750',
    ]);
    expect(rent.rows[0].split).toMatch(/uneven/);
    // Equal parts with a cent left over still read as an even split.
    const tnb = house({ view: 'bills', search: 'TNB' });
    expect(tnb.rows[0]).toMatchObject({ split_between: 'You, Daniel, Farah', user_share: 62.14 });
    expect(tnb.rows[0].split).toBeUndefined();
    // Categories match too.
    expect(house({ view: 'bills', search: 'utilities' }).meta.matched).toBe(2);
  });

  it('lists the payments made to settle up, with the bill each paid towards', () => {
    const japanPayments = japan({ view: 'payments' });
    expect(japanPayments.rows).toHaveLength(1);
    expect(japanPayments.rows[0]).toMatchObject({
      label: 'Ben → Aina',
      original: '24000 JPY',
      for_bill: 'Hotel Gracery Shinjuku',
    });
    const housePayments = house({ view: 'payments' });
    expect(housePayments.rows.map((row) => [row.label, row.value, row.for_bill])).toEqual([
      ['Jun → Daniel', 80, "Jun's farewell dinner"],
      ['Farah → You', 750, 'Rent November'],
      ['Daniel → You', 750, 'Rent November'],
    ]);
    expect(housePayments.meta.total).toBe(1580);
    expect(house({ view: 'payments', member: 'Daniel' }).rows).toHaveLength(2);
  });

  it('adds up by the group categories, whole bills or one member’s shares', () => {
    const all = japan({ view: 'categories' });
    expect(all.rows[0].label).toBe('Stay');
    expect(all.meta.total).toBeCloseTo(Number(japan().meta.total), 1);
    // The user's part of the food: ramen ¥1,480, Tsukiji ¥2,100, Nishiki ¥2,450.
    const mine = japan({ view: 'categories', member: 'you' });
    expect(mine.rows.find((row) => row.label === 'Food')!.original).toBe('6030 JPY');
    // Skyliner ¥2,570 and Shinkansen ¥13,900, and the Grab's RM32.
    expect(mine.rows.find((row) => row.label === 'Transport')!.original).toBe('16470 JPY + 32 MYR');
    expect(Number(mine.meta.total)).toBeCloseTo(Number(japan().meta.user_share), 1);
    const myHouse = house({ view: 'categories', member: 'me' });
    expect(myHouse.rows.every((row) => row.original === null)).toBe(true);
    expect(myHouse.rows.map((row) => [row.label, row.value])).toEqual([
      ['Rent', 1800],
      ['Utilities', 105.14],
      ['Groceries', 70.88],
      ['Household', 19.64],
    ]);
  });

  it('takes a from or to sent as null or empty as no dates at all', () => {
    const members = japan({ from: null, to: '' });
    expect(members.meta.from).toBeUndefined();
    expect(members.columns.map((column) => column.key)).toContain('net');
  });

  it('asks which member is meant when a name fits more than one', () => {
    const twoBens = {
      ...data,
      groups: [
        {
          ...data.groups![0],
          members: [
            ...data.groups![0].members,
            { id: 'm_ben2', name: 'Ben Lee', self: false, left: false },
          ].map((m) => (m.id === 'm_ben' ? { ...m, name: 'Ben Tan' } : m)),
        },
      ],
    };
    const read = runAssistantTool(twoBens, 'get_group', { view: 'debts', member: 'Ben' }, 'r1');
    expect(isToolError(read) ? read.error : '').toMatch(/More than one member .*Ben Tan, Ben Lee/);
  });

  it('counts only the bills in a date range, leaving the debts as they stand', () => {
    const first = japan({ from: '2026-11-10', to: '2026-11-11' });
    expect(first.meta.bills).toBe(4);
    expect(first.columns.map((column) => column.key)).not.toContain('net');
  });
});

describe('the context', () => {
  it('names who is in each group and where the user stands there, in its currencies', () => {
    const block = buildContextBlock(data, { language: 'English' });
    expect(block).toContain(
      'Groups (shared): Japan Trip (with Aina, Ben, Chloe; the user owes 45,470 JPY and is owed RM64.00); Housemates (with Daniel, Farah; the user is owed RM1,363).',
    );
    expect(block).toContain(
      'in shared groups the user is owed RM1,427 and the user owes 45,470 JPY.',
    );
  });

  it('marks a group whose sharing ended, and says nothing of a standing without the user', () => {
    const ended = {
      ...data,
      albums: [
        ...(data.albums ?? []),
        { ...data.albums![0], id: 'old', name: 'Old Flat', kind: 'group' as const },
      ],
      groups: data.groups!.map((group, index) =>
        index === 1
          ? { ...group, members: group.members.map((m) => ({ ...m, self: false })) }
          : group,
      ),
    };
    const block = buildContextBlock(ended, { language: 'English' });
    expect(block).toContain('Old Flat (sharing ended)');
    expect(block).toContain('Housemates (with You, Daniel, Farah)');
    const read = runAssistantTool(ended, 'get_group', { group: 'Old Flat' }, 'r1');
    expect(isToolError(read) ? read.error : '').toMatch(/no longer shared/);
  });
});

describe("a group's page", () => {
  it('tells the model who owes whom and quotes where the user stands', () => {
    const facts = groupPageFacts(data.groups![0]);
    expect(facts.others).toEqual(['Aina', 'Ben', 'Chloe']);
    expect(facts.bills).toBe(10);
    expect(facts.total).toBe('¥288,750.00 + RM96.00');
    expect(facts.debts).toContain('the user owes Aina ¥35,250.00');
    expect(facts.debts).toContain('Chloe owes Aina ¥39,450.00');
    expect(facts.youOwe).toBe(true);
    // Each currency apart, as the Balances tab keeps them.
    // (Translation keys here: the tests' I18n answers with them.)
    expect(facts.detail).toMatch(
      /^\S*you_owe_tag ¥45,470\.00 · \S*owed_to_you RM64\.00 · \S*your_share$/,
    );
    const house = groupPageFacts(data.groups![1]);
    expect(house.others).toEqual(['Daniel', 'Farah']);
    expect(house.youOwe).toBe(false);
    expect(house.owedToYou).toBe(true);
  });

  it('is not settled up while the user owes one member and is owed as much by another', () => {
    const group = data.groups![1];
    const facts = groupPageFacts({
      ...group,
      debts: [
        { from: 'h_me', to: 'h_daniel', amount: 50, currency: 'MYR' },
        { from: 'h_farah', to: 'h_me', amount: 50, currency: 'MYR' },
      ],
    });
    expect(facts.youOwe).toBe(true);
    expect(facts.owedToYou).toBe(true);
    expect(facts.detail).toMatch(/^\S*you_owe_tag RM50\.00 · \S*owed_to_you RM50\.00 · /);
    expect(facts.detail).not.toMatch(/settled_up/);
  });
});

describe('the page questions', () => {
  const catalog = seedCatalog('en');
  const facts = {
    others: ['Aina', 'Ben'],
    bills: 3,
    total: '¥10,000.00',
    yourShare: '¥3,000.00',
    debts: ['the user owes Aina ¥1,000.00'],
    youOwe: true,
    owedToYou: false,
  };

  it("asks a group's page about the group, in its own words", () => {
    const page = albumPage({
      name: 'Japan Trip',
      entries: 3,
      multiDay: true,
      hasWage: true,
      group: facts,
    });
    expect(page.id).toBe('album/group');
    expect(page.context.description).toContain('with Aina, Ben');
    expect(page.context.description).toContain('Who owes whom: the user owes Aina');
    expect(catalogQuestions(catalog, page.id, page.facts).map((item) => item.question)).toEqual([
      'Who owes whom in Japan Trip?',
      'Who do I need to pay in Japan Trip?',
      "What's my share of Japan Trip so far?",
      'Who has paid the most in Japan Trip?',
      'What did we spend most on in Japan Trip?',
      'What were the biggest bills in Japan Trip?',
    ]);
    // Settled up: no debt questions.
    const settled = albumPage({
      name: 'Japan Trip',
      entries: 3,
      multiDay: true,
      hasWage: false,
      group: { ...facts, debts: [], youOwe: false },
    });
    expect(catalogQuestions(catalog, settled.id, settled.facts)[0].question).toBe(
      "What's my share of Japan Trip so far?",
    );
  });

  it("asks an album's page about what it cost", () => {
    const page = albumPage({
      name: 'Bali Trip',
      dates: '3–9 Aug 2026',
      spent: 'RM4,210.00',
      entries: 23,
      multiDay: true,
      hasWage: true,
    });
    expect(page.id).toBe('album');
    expect(page.context.detail).toBe('RM4,210.00');
    expect(catalogQuestions(catalog, page.id, page.facts).slice(0, 3)).toEqual([
      expect.objectContaining({ question: 'What did Bali Trip cost me in total?' }),
      expect.objectContaining({ question: 'What did I spend most on in Bali Trip?' }),
      expect.objectContaining({ question: 'How much did I spend per day in Bali Trip?' }),
    ]);
    // An empty album has nothing to ask about.
    const empty = albumPage({ name: 'New', entries: 0, multiDay: false, hasWage: false });
    expect(catalogQuestions(catalog, empty.id, empty.facts)).toEqual([]);
  });

  it('asks the Groups tab where the user stands across their groups', () => {
    const page = albumsPage('groups', [{ name: 'Japan Trip', total: 'RM2,400.00' }]);
    expect(catalogQuestions(catalog, page.id, page.facts)[0].question).toBe(
      'Where do I stand across my groups?',
    );
    const albums = albumsPage('albums', [{ name: 'Bali Trip', total: 'RM4,210.00' }]);
    expect(catalogQuestions(catalog, albums.id, albums.facts)[0].question).toBe(
      'Which albums cost me the most?',
    );
  });

  it('honors custom album FX rates and sums duplicate share rows in get_group and get_albums', () => {
    const customGroup = {
      ...data.groups![0],
      bills: [
        {
          id: 'b_fx',
          date: '2026-12-01',
          title: 'Ramen',
          category: 'Food',
          amount: 10000,
          currency: 'JPY',
          paidBy: 'm_me',
          shares: [
            { memberId: 'm_me', amount: 3000 },
            { memberId: 'm_me', amount: 2000 },
            { memberId: 'm_aina', amount: 5000 },
          ],
        },
      ],
      toReporting: (amount: number, currency: string) =>
        currency === 'JPY' ? amount * 0.03 : amount,
    };
    const customData = {
      ...data,
      reimbursementsCountAsExpense: false,
      groups: [customGroup],
      albums: [
        {
          id: customGroup.id,
          name: customGroup.name,
          icon: null,
          kind: 'group' as const,
          archived: false,
          autoAdd: false,
          startDate: null,
          endDate: null,
          placeName: null,
          transactionIds: ['b_fx', 'b_fx:x:s1'],
        },
      ],
      transactions: [
        {
          id: 'b_fx',
          type: 'expense' as const,
          amount: 10000,
          currency: 'JPY',
          reportingCurrency: 'MYR',
          reportingAmount: 280,
          fxRate: 0.028,
          date: '2026-12-01',
          reimbursable: true,
          reimbursementOfId: null,
          deletedAt: null,
        } as never,
        {
          id: 'b_fx:x:s1',
          type: 'expense' as const,
          amount: 2000,
          currency: 'JPY',
          reportingCurrency: 'MYR',
          reportingAmount: 56,
          fxRate: 0.028,
          date: '2026-12-01',
          reimbursable: false,
          reimbursementOfId: null,
          deletedAt: null,
        } as never,
      ],
    };
    const bills = runAssistantTool(
      customData,
      'get_group',
      { group: customGroup.name, view: 'bills' },
      'r1',
    );
    expect('error' in bills).toBe(false);
    if (!('error' in bills)) {
      // Custom rate 0.03: 10,000 JPY -> 300 MYR; user's two share rows (3000 + 2000) -> 150 MYR.
      expect(bills.rows[0].value).toBe(300);
      expect(bills.rows[0].user_share).toBe(150);
    }
    const albumsRes = runAssistantTool(customData, 'get_albums', { kind: 'groups' }, 'r2');
    expect('error' in albumsRes).toBe(false);
    if (!('error' in albumsRes)) {
      // Matches AlbumCard: user's share (150 MYR) at custom rate, reimbursable kept, `:x:` skipped from count.
      expect(albumsRes.rows[0].value).toBe(150);
      expect(albumsRes.rows[0].count).toBe(1);
    }
  });
});
