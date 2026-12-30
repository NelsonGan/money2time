import assert from 'node:assert/strict';
import { test } from 'node:test';
import { appHelp, searchHelp } from '../src/mcp/help.ts';
import { topics } from '../src/mcp/knowledge.ts';
import { tutorials } from '../src/mcp/product.generated.ts';

test('every topic is well formed and points at real tutorials', () => {
  const ids = new Set<string>();
  const tutorialIds = new Set(tutorials.map((t) => t.id));
  for (const topic of topics) {
    assert.match(topic.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, topic.id);
    assert.ok(!ids.has(topic.id) && !tutorialIds.has(topic.id), 'duplicate id ' + topic.id);
    ids.add(topic.id);
    assert.ok(topic.facts.length > 0, topic.id);
    for (const fact of topic.facts)
      assert.ok(!/undefined|NaN|\{\{/.test(fact), `${topic.id}: ${fact}`);
    for (const id of topic.tutorials ?? []) assert.ok(tutorialIds.has(id), `${topic.id} -> ${id}`);
  }
});

test('assistant setup help links each tutorial to the matching website', () => {
  const topic = topics.find((entry) => entry.id === 'mcp-connect-assistant');
  const websites = {
    'connect-claude': 'https://claude.ai/plugins/yours',
    'connect-chatgpt': 'https://chatgpt.com/plugins',
    'connect-gemini': 'https://gemini.google.com/customize/connectors',
  };
  assert.deepEqual(topic?.tutorials, Object.keys(websites));
  for (const [id, url] of Object.entries(websites)) {
    const guide = tutorials.find((entry) => entry.id === id);
    assert.ok(guide?.steps[0][1].includes(url), id);
  }
});

// Questions people ask about the app, and a topic or tutorial that must be
// among the first three answers. A regression here means a question that used
// to find its answer no longer does.
const EXPECTED: [string, string][] = [
  ['how do I split dinner with 3 friends', 'split-a-bill'],
  ['how do I set a budget for groceries', 'budgets'],
  ['how do I track a subscription like Netflix', 'recurring'],
  ['why can I not drag my items into another order', 'items-cost-per-day-details'],
  ['how do I set up Face ID lock', 'app-lock'],
  ['buy now pay later instalments', 'instalment-plans'],
  ['can I see my data on my computer', 'web-dashboard'],
  ['how do I restore a backup', 'restore-backup'],
  ['can I connect my bank account so transactions import automatically', 'can-connect-to-bank'],
  ['does it sync with Plaid', 'can-connect-to-bank'],
  ['how do I export my data to excel', 'export-excel'],
  ['I got a new phone, how do I move my data', 'move-to-new-phone'],
  ['can I use it on my iPad', 'ipad-and-tablets'],
  ['how do I change the app icon', 'display-theme-colors-icons'],
  ['how to change language', 'languages'],
  ['can the budget roll over unused money to next month', 'budget-rollover'],
  ['skip one occurrence of a recurring bill', 'recurring-skip-once'],
  ['how many accounts can I have for free', 'account-free-limit'],
  ['how do I cancel my Pro subscription', 'manage-cancel-subscription'],
  ['is there a free trial', 'pro-plans-and-trial'],
  ['merge two categories', 'delete-or-merge-category'],
  ['can I undo a deleted transaction', 'can-undo-delete'],
  ['how many receipt scans do I get free', 'receipt-scan-limits'],
  ['can it automatically log Apple Pay purchases', 'automation-apple-pay'],
  ['how do I share a ledger with my partner', 'share-ledger'],
  ['who owes me money', 'balances-overview'],
  ['how do I track a work expense to claim back from my employer', 'claim-back-pro-and-flow'],
  ['does it support investments or stock portfolio tracking', 'can-track-investments'],
  ['can my AI assistant record a stock purchase', 'mcp-investments'],
  ['ask Claude how my investments are doing', 'mcp-investments'],
  ['can Claude change the icon of a category', 'mcp-icons'],
  ['how do I track my stocks and crypto', 'investment-accounts'],
  ['make the text bigger', 'can-change-text-size'],
  ['how do I record income', 'log-income'],
  ['cash withdrawal from ATM', 'atm-cash-withdrawal'],
  ['does it show ads', 'ads-and-analytics'],
  ['use with ChatGPT or Claude', 'mcp-connect-assistant'],
  ['delete all data and start over', 'reset-data'],
  ['why are some days on the calendar red and others green', 'calendar-day-colours'],
  [
    "what's the difference between a ledger, an account, an album and a group",
    'ledger-account-album-group',
  ],
  ['i bought pro by accident can i get my money back', 'manage-cancel-subscription'],
  ['does it work on a Huawei phone without Google Play', 'where-to-download'],
  ['can the app read my emails to find receipts and bills', 'can-read-email'],
  ['my home screen widget shows old numbers', 'widget-not-updating'],
  ['I tried to restore my backup file and it failed', 'restore-backup-failed'],
  ['can I change my budget on the web dashboard', 'web-dashboard-details'],
  ['is there a way to track money I lent to my brother', 'can-track-money-lent'],
  ['I scanned a receipt in Thai baht, will it convert to SGD', 'receipt-scan-limits'],
  ['can the owner of a shared ledger give someone else ownership', 'shared-ledger-members'],
  ['can claude add transactions for me', 'mcp-access-modes'],
  ['where is the Splits tab', 'balances-overview'],
  ['can I track my EPF or CPF contributions', 'retirement-funds-epf-cpf'],
  // Other forms of a word find the same entry.
  ['splitting a bill', 'split-a-bill'],
  ['cannot split', 'split-bill-free-limit'],
  ['cannot add another category', 'delete-or-merge-category'],
  ['how do I delete expenses', 'delete-an-entry'],
];

test('app_help finds the answer to common questions', () => {
  for (const [question, id] of EXPECTED) {
    const top = searchHelp(question)
      .slice(0, 3)
      .map((hit) => hit.d.id);
    assert.ok(top.includes(id), `${question}: ${top.join(', ')}`);
  }
});

test('app_help lists, searches and fetches by id, and rejects unknown ids', () => {
  const index = appHelp({});
  assert.equal(index.tutorials!.length, tutorials.length);
  assert.equal(index.topics!.length, topics.length);
  const answer = appHelp({ question: 'split a bill', limit: 4 });
  assert.equal(answer.results!.length, 4);
  assert.equal(answer.more!.length, 6);
  assert.ok(
    answer.results!.some((r) => r.link === 'https://money2time.com/tutorials/split-a-bill'),
  );
  assert.deepEqual(
    appHelp({ ids: ['backup'] }).results!.map((r) => r.id),
    ['backup'],
  );
  assert.throws(() => appHelp({ ids: ['nope'] }), /Unknown topic: nope/);
  assert.throws(() => appHelp({ limit: 0 }), /limit/);
  assert.deepEqual(appHelp({ question: 'zzzz qqqq' }).results, []);
  // Nothing to search for gives the list, not an empty answer.
  assert.equal(appHelp({ question: 'how do I' }).topics!.length, topics.length);
  assert.equal(appHelp({ question: '怎么分账' }).topics!.length, topics.length);
  // A question in another a-z language matches nothing, which must not read
  // as "the app cannot do it": the answer asks for English first.
  for (const question of ['¿cómo divido una cuenta?', 'Währung ändern', 'partager une facture']) {
    const answer = appHelp({ question });
    assert.deepEqual(answer.results, [], question);
    assert.match(answer.notes, /ask again in English/, question);
  }
  // One shared word ("Excel") brings results that may not fit the question:
  // the note still asks for English before saying the app cannot.
  const partly = appHelp({ question: '¿cómo exporto mis gastos a Excel?' });
  assert.ok(partly.results!.length > 0);
  assert.match(partly.notes, /ask again in English/);
  assert.deepEqual(
    appHelp({ ids: ['backup', 'backup'] }).results!.map((r) => r.id),
    ['backup'],
  );
});
