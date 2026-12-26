import { PRO_LIMITS } from '~/constants/proLimits';

import type { Tutorial } from './types';

export const ORGANIZE_TUTORIALS: Tutorial[] = [
  {
    id: 'accounts',
    category: 'organize',
    title: 'Set up your accounts',
    summary: 'Add your bank, cash, and cards, then group them so the list stays readable.',
    keywords: [
      'account',
      'wallet',
      'bank',
      'credit card',
      'balance',
      'group',
      'logo',
      'note',
      'archive',
      'hide',
    ],
    steps: [
      {
        image: 'accounts-1',
        title: 'See where you stand',
        body: 'The Accounts tab totals everything you own and everything you owe into one net figure. Tap the eye once to hide that figure, twice to hide every amount.',
      },
      {
        image: 'accounts-2',
        title: 'Open Account groups',
        body: 'Tap the gear beside the figure on the Accounts tab, then Account groups. This is where you add, rename, and reorder accounts and their groups.',
      },
      {
        image: 'accounts-6',
        title: 'Add one',
        body: `The plus on a group adds an account straight into it. The free plan includes ${PRO_LIMITS.FREE_MAX_ACCOUNTS} accounts, plus ${PRO_LIMITS.FREE_MAX_INVESTMENT_ACCOUNTS} investment accounts.`,
      },
      {
        image: 'accounts-4',
        title: 'Fill in the details',
        body: 'Debit for cash and current accounts, Credit for cards, Loan for money you owe. Add a note such as whose account it is, and set the starting balance so the running total is right.',
      },
      {
        image: 'accounts-7',
        title: 'Give it a logo',
        body: 'Search around 500 banks and wallets, or upload your own. The flag button switches country.',
      },
      {
        image: 'accounts-3',
        title: 'Group them',
        body: 'The plus in the top right creates a group: Everyday, Savings, Credit. Drag the handle on the left to reorder. An account you closed can be archived from its page instead of deleted.',
      },
      {
        image: 'accounts-5',
        title: 'Groups follow you around',
        body: 'The same headings show up whenever you pick an account, so a long list stays easy to scan.',
      },
    ],
  },
  {
    id: 'categories',
    category: 'organize',
    title: 'Shape your categories',
    summary: 'Rename, add, and nest categories so the charts match how you think.',
    keywords: ['category', 'subcategory', 'icon', 'emoji', 'rename', 'parent', 'tag'],
    steps: [
      {
        image: 'categories-1',
        title: 'Open Categories',
        body: 'Settings, then Categories. Expense and income have separate lists.',
      },
      {
        image: 'categories-2',
        title: 'Add one',
        body: 'The plus in the top right. The free plan includes nine categories.',
      },
      {
        image: 'categories-3',
        title: 'Nest it under a parent',
        body: 'Leave Parent empty for a top-level category. Pick one and it becomes a subcategory, which keeps the charts tidy.',
      },
      {
        image: 'categories-4',
        title: 'Pick an icon',
        body: 'Icons are the illustrated set, Emoji is any emoji on your phone, Custom is an image you upload. Search by name.',
      },
      {
        image: 'categories-5',
        title: 'Expand and reorder',
        body: 'The chevron opens a category. The plus on a row adds a subcategory, the handle drags it into place.',
      },
      {
        image: 'categories-6',
        title: 'Subcategories show while you log',
        body: 'The picker in the entry screen opens the parent, then the children, so filing something takes two taps.',
      },
    ],
  },
  {
    id: 'recurring',
    category: 'organize',
    title: 'Track subscriptions and bills',
    summary: 'Set up anything that repeats and let it log itself on the day.',
    keywords: [
      'recurring',
      'subscription',
      'bill',
      'monthly',
      'repeat',
      'rent',
      'salary',
      'netflix',
    ],
    steps: [
      {
        image: 'recurring-1',
        title: 'Open Recurring',
        body: 'It is in the row at the top of the Accounts tab. Settings, then Recurring under Money, opens it too.',
      },
      {
        image: 'recurring-2',
        title: 'See the month at a glance',
        body: 'The figure on top is what is left to pay this month. Below it, every commitment sits on its day of the calendar and gets a tick once it is paid: swipe to turn the page, or tap a day to see only what is due then. The gear beside the figure, then Calendar design, changes its look: two are free, the rest come with Pro.',
      },
      {
        image: 'recurring-3',
        title: 'Fill in the entry',
        body: 'Tap the plus in the top right and add the entry the way you add any other, then Next. A repeating transfer can carry a fee or count as an expense too. The free plan includes five rules.',
      },
      {
        image: 'recurring-4',
        title: 'Give it a brand',
        body: 'The name comes from your note, and the logo fills in on its own. Tap the logo to change it or upload your own.',
      },
      {
        image: 'recurring-5',
        title: 'Set how often',
        body: 'Daily, weekly, monthly, quarterly, semi-annually or yearly, with an interval, a start and an optional end date. Then Save.',
      },
      {
        image: 'recurring-6',
        title: 'It logs itself',
        body: 'On the due date the entry appears on Home, ready to edit if the amount changed.',
      },
      {
        image: 'recurring-7',
        title: 'Change, pause or delete it',
        body: 'Tap a rule on the Recurring page. The pencil by the amount opens its entry, the rows below change when it repeats, Active pauses it, and the bin deletes it. Entries it already made stay.',
      },
    ],
  },
  {
    id: 'albums',
    category: 'organize',
    title: 'Group a trip into an album',
    summary: 'Pull a holiday or project together and see what it cost as one number.',
    keywords: [
      'album',
      'trip',
      'holiday',
      'vacation',
      'travel',
      'project',
      'event',
      'map',
      'auto-add',
    ],
    steps: [
      {
        image: 'albums-1',
        title: 'Open the Albums tab',
        body: 'Tap the plus in the top right to start one. Groups next door is for trips shared with friends, and both count toward the three albums the free plan includes.',
      },
      {
        image: 'albums-2',
        title: 'Name it and add a cover',
        body: 'Give it a name and an icon, and a photo from your library makes it easy to spot later. Dates are optional. Split with adds the people on the trip.',
      },
      {
        image: 'albums-3',
        title: 'Attach a place',
        body: 'Search any city, state, or country. It works offline, and it puts the album on the map.',
      },
      {
        image: 'albums-4',
        title: 'Pick the transactions',
        body: 'Tick anything that belongs to the trip. You can add more at any time.',
      },
      {
        image: 'albums-5',
        title: 'See what it cost',
        body: 'The album totals itself and breaks the spend down by category. Transactions lists every entry, and Balances appears once you split it with people.',
      },
      {
        image: 'albums-7',
        title: 'Let it fill itself',
        body: 'Tap Auto-add new transactions under the list and pick an album or group. Everything you log lands in it until you set it back to Off.',
      },
      {
        image: 'albums-6',
        title: 'View them on a map',
        body: 'The Map tab pins every album that has a place, with its name and total.',
      },
    ],
  },
  {
    id: 'items',
    category: 'organize',
    title: 'See what a thing costs per day',
    summary: 'Log a purchase once and watch the cost per day fall the longer you keep it.',
    keywords: ['item', 'cost per day', 'purchase', 'value', 'worth it', 'ownership', 'gear'],
    steps: [
      {
        image: 'items-1',
        title: 'Open the Items tab',
        body: 'It is the last one in the row at the top of the Accounts tab: swipe the row to the left. The free plan includes five items.',
      },
      {
        image: 'items-2',
        title: 'Enter what you paid',
        body: 'Name, price, and the date you bought it. That date is what the daily cost is measured from.',
      },
      {
        image: 'items-3',
        title: 'Pick an icon',
        body: 'Search the library or upload a photo of the thing itself.',
      },
      {
        image: 'items-4',
        title: 'Watch it get cheaper',
        body: 'An $850 machine kept for 195 days costs $4.36 a day, and that number keeps falling.',
      },
      {
        image: 'items-5',
        title: 'Retire it when it goes',
        body: 'Mark as inactive when you sell it or stop using it. The day count freezes instead of running forever.',
      },
    ],
  },
  {
    id: 'multi-currency',
    category: 'organize',
    title: 'Spend in another currency',
    summary: 'Track a second currency and keep your totals in one place.',
    keywords: [
      'currency',
      'exchange rate',
      'foreign',
      'fx',
      'travel money',
      'conversion',
      'converter',
    ],
    steps: [
      {
        image: 'multi-currency-1',
        title: 'Open Multi currency',
        body: 'Settings, then Multi currency.',
      },
      {
        image: 'multi-currency-2',
        title: 'Confirm your main currency',
        body: 'It is the note at the top. Every chart and total is reported in this one, and everything else converts into it.',
      },
      {
        image: 'multi-currency-3',
        title: 'Add the one you need',
        body: 'Tap + and choose it. The free plan includes one extra currency.',
      },
      {
        image: 'multi-currency-4',
        title: 'Check a price on a trip',
        body: "Tap a currency's small note to put it at the top, then type what the price tag says. The board shows what that is in yours.",
      },
      {
        image: 'multi-currency-5',
        title: 'Keep rates fresh',
        body: 'The round button gets the latest. To use a rate of your own, tap the currency on the board, or the rate on its note when it is at the top.',
      },
      {
        image: 'multi-currency-6',
        title: 'Log in either one',
        body: 'The entry screen gets a currency button. The rate is saved with the entry, so old totals never drift when rates move.',
      },
    ],
  },
  {
    id: 'financial-month',
    category: 'organize',
    title: 'Start your month on payday',
    summary:
      'If you are paid on the 25th, make your month run from the 25th, and move the months where payday lands somewhere else.',
    keywords: [
      'payday',
      'first day of month',
      'cycle',
      'salary date',
      'budget period',
      'week start',
      'per month',
      'custom month',
      'pay date moved',
    ],
    steps: [
      {
        image: 'financial-month-1',
        title: 'Open Display',
        body: 'Settings, then Display. The two day settings are under LANGUAGE & REGION.',
      },
      {
        image: 'financial-month-2',
        title: 'Open First day of month',
        body: 'It reads 1 by default, which is the normal calendar month. Tap it to open the full page.',
      },
      {
        image: 'financial-month-3',
        title: 'Set your default start day',
        body: 'Pick any day and every month follows it. The picker names both ends of the period before you save. Choose 31 and a short month falls back to its own last day, so February keeps up.',
      },
      {
        image: 'financial-month-4',
        title: 'Give one month its own day',
        body: 'Paydays move. Tap any month to start it somewhere else, and it stands out from the rest at a glance. The months either side stretch or shrink to meet it, so no day is ever left out.',
      },
    ],
  },
  {
    id: 'credit-cards',
    category: 'organize',
    title: 'Track a credit card',
    summary: 'Set the statement and due days, then pay the card off in one tap.',
    keywords: [
      'credit card',
      'statement',
      'due date',
      'billing cycle',
      'pay card',
      'minimum',
      'reminder',
    ],
    steps: [
      {
        image: 'credit-cards-1',
        title: 'Open the card',
        body: 'In the Accounts tab, tap the card, then its gear. A card is an account with the Credit type.',
      },
      {
        image: 'credit-cards-2',
        title: 'Enter the two days',
        body: 'Statement day is when the bill is cut, due day is when it has to be paid. Both are on your last statement. If your bank says "due 20 days after the statement", pick Days after statement.',
      },
      {
        image: 'credit-cards-3',
        title: 'They show up on the card',
        body: 'The Accounts tab now says when the statement closes and when payment is due, and Card bill due in Notifications reminds you 3 days and 1 day before, or on the days you pick.',
      },
      {
        image: 'credit-cards-4',
        title: 'Tap Pay when you settle it',
        body: 'Expand the card. Balance payable is what the closed statement owes, outstanding is what has been spent since.',
      },
      {
        image: 'credit-cards-5',
        title: 'Confirm the payment',
        body: 'The amount is filled in for you. It records as a transfer from the account you pay with, so it is not counted as spending twice.',
      },
    ],
  },
];
