import { PRO_LIMITS } from '~/constants/proLimits';

import type { Tutorial } from './types';

export const SHARE_TUTORIALS: Tutorial[] = [
  {
    id: 'split-a-bill',
    category: 'share',
    title: 'Split a bill with friends',
    summary: 'Record who owes whom, straight from the entry screen.',
    keywords: [
      'split',
      'share',
      'friends',
      'owe',
      'divide',
      'group',
      'dinner',
      'tax',
      'percentage',
      'shares',
      'uneven',
    ],
    steps: [
      {
        image: 'split-a-bill-1',
        title: 'Tap Split while you log',
        body: 'It is on the toolbar above the keypad in the full entry screen.',
      },
      {
        image: 'split-a-bill-2',
        title: 'Add the people',
        body: 'Type or pick a name, then tap Save group to use the same people on another bill. Swipe left to remove a person, or use Paid by to record who covered the bill.',
      },
      {
        image: 'split-a-bill-3',
        title: 'Choose how to split it',
        body: 'Amount splits evenly or by typed amounts. % splits by percentage, Shares by parts (two shares for the one who ate twice as much), and +/\u2212 adds or takes a little from an even split.',
      },
      {
        image: 'split-a-bill-6',
        title: 'Add tax and service',
        body: 'The stepper at the bottom adds a percentage to everyone at once. Tap Apply to fold it in.',
      },
      {
        image: 'split-a-bill-4',
        title: 'Save the entry',
        body: 'The Split button now carries a badge, so you can see at a glance that this one is shared.',
      },
      {
        image: 'split-a-bill-5',
        title: 'Spot it on the calendar',
        body: `A split entry is marked in the list. If you paid, the full amount left your account and the shares are tracked separately. If a friend paid, only your share counts. The free plan keeps ${PRO_LIMITS.FREE_MAX_UNSETTLED_SPLIT_BILLS} unsettled bills at a time.`,
      },
    ],
  },
  {
    id: 'split-by-item',
    category: 'share',
    title: 'Split a receipt item by item',
    summary: 'When one person had the steak and the other had a salad.',
    keywords: ['itemized', 'receipt split', 'line items', 'per item', 'scan to split', 'uneven'],
    steps: [
      {
        image: 'split-by-item-1',
        title: 'Open the Split tab',
        body: 'From the plus menu. Scan to split reads a receipt for you, Manual split lets you type the lines.',
      },
      {
        image: 'split-by-item-2',
        title: 'List the items',
        body: 'One line per thing, with its price. Add fee is for delivery or packing, shared equally by everyone. The total adds itself up at the top.',
      },
      {
        image: 'split-by-item-3',
        title: 'Fold in tax and service',
        body: 'Set the percentage and tap Apply. It spreads across every line, so there is no separate tax row to argue about.',
      },
      {
        image: 'split-by-item-4',
        title: 'Say who had what',
        body: 'Set how many people, pick a person, then tap the items they had. Tap the same item for two people and it splits evenly between them.',
      },
      {
        image: 'split-by-item-5',
        title: 'Check and save',
        body: 'Each person gets a total with their items listed. Save split records the bill and everyone who owes you.',
      },
    ],
  },
  {
    id: 'split-a-trip',
    category: 'share',
    title: 'Split a trip with friends',
    summary:
      'Share every bill of a holiday between the people on it and see who owes whom at the end.',
    keywords: [
      'trip',
      'holiday',
      'vacation',
      'travel',
      'group',
      'groups',
      'shared album',
      'invite',
      'simplify debts',
    ],
    steps: [
      {
        image: 'split-a-trip-1',
        title: 'Add the people to the album',
        body: `On New Album, Split with adds everyone on the trip, and a saved friend group adds them all in one tap. This stays on your phone; it is not offered inside a shared ledger, and the free plan keeps ${PRO_LIMITS.FREE_MAX_UNSETTLED_SPLIT_BILLS} unsettled bills at a time.`,
      },
      {
        image: 'split-a-trip-2',
        title: 'Add bills from the album',
        body: 'The plus on the album page logs an entry straight into it.',
      },
      {
        image: 'split-a-trip-3',
        title: 'Everyone is already in the split',
        body: 'The album\u2019s people fill the split for you. Change who paid, or switch to %, Shares, or +/\u2212 for an uneven bill.',
      },
      {
        image: 'split-a-trip-4',
        title: 'See who owes whom',
        body: 'Balances adds up every bill in the album. Tap a row to settle up when someone pays you back.',
      },
      {
        image: 'split-a-trip-5',
        title: 'Want friends to add bills too?',
        body: 'Start a Group instead, from the Groups tab. A group lives online: everyone adds their own bills and sees the same balances. Groups are made from your main ledger, not a shared one.',
      },
      {
        image: 'split-a-trip-6',
        title: 'Create it and invite them',
        body: 'Sign in, name the group, and share the invite link from Settings, under People. Friends join in the app or at group.money2time.com. Split costs in a group shows the rest.',
      },
    ],
  },
  {
    id: 'split-costs-in-a-group',
    category: 'share',
    title: 'Split costs in a group',
    summary:
      'Add bills with friends, see who owes whom in each currency, and settle up into the right account.',
    keywords: [
      'group',
      'groups',
      'shared album',
      'splitwise',
      'trip',
      'who owes whom',
      'settle up',
      'payback',
      'record a payment',
      'simplify debts',
      'exchange rate',
      'foreign currency',
      'leave group',
    ],
    steps: [
      {
        image: 'split-costs-in-a-group-1',
        title: 'Add a bill to the group',
        body: 'The plus on the group\u2019s page starts a bill split with everyone. Paid by says who covered it, and Just for me keeps a bill that was yours alone.',
      },
      {
        image: 'split-costs-in-a-group-2',
        title: 'Read where each bill stands',
        body: 'You lend or You owe is what is still open on it for you, and Not involved marks the bills you are not on. Only your share counts as your spending.',
      },
      {
        image: 'split-costs-in-a-group-3',
        title: 'See who owes whom',
        body: 'Balances adds up every bill and payment, each currency on its own, so baht is never added to ringgit. With Simplify on, it is the fewest payments that settle everyone.',
      },
      {
        image: 'split-costs-in-a-group-4',
        title: 'Settle a debt',
        body: 'Tap a line and the payment opens filled in. Lower the amount for a part payment, and Received into or Paid from picks which of your accounts the money moved through.',
      },
      {
        image: 'split-costs-in-a-group-5',
        title: 'Set what really arrived',
        body: 'When that account holds another currency, the line under it shows what the money comes to there. Tap it to type what really arrived, and your balance uses that rate.',
      },
      {
        image: 'split-costs-in-a-group-6',
        title: 'Record any payment',
        body: 'Record is for money that changed hands between any two people, even more than was owed. Anything past the debt is owed back the other way.',
      },
      {
        image: 'split-costs-in-a-group-7',
        title: 'Fix or undo a payment',
        body: 'Every payment is a row in Transactions. Tap it to change the amount or the account, or delete it for everyone.',
      },
      {
        image: 'split-costs-in-a-group-8',
        title: 'Simplify, leave or end it',
        body: 'Tap the faces on the cover for People, in the group\u2019s Settings. It turns Simplify group debts on or off for everyone. It is also where you leave the group, or end it if you started it: settle up first, as your copy stops updating.',
      },
      {
        image: 'split-costs-in-a-group-9',
        title: 'See your share in Insights',
        body: 'Insights shows what each person spent: their share of every bill, whoever paid. Your own share also lands in your Insights and account balances.',
      },
    ],
  },
  {
    id: 'settle-up',
    category: 'share',
    title: 'See who owes what and settle up',
    summary: 'One place for what you and your friends owe each other, with a receipt you can send.',
    keywords: [
      'settle',
      'owe',
      'debt',
      'paid',
      'collect',
      'receipt',
      'balances',
      'who owes you',
      'you owe',
      'qr',
      'friend groups',
      'part payment',
      'paid back',
    ],
    steps: [
      {
        image: 'settle-up-1',
        title: 'Open Balances',
        body: 'Settings, then Balances. The badge counts the people you have an open balance with.',
      },
      {
        image: 'settle-up-2',
        title: 'By person or by bill',
        body: 'Person nets everything between you and one friend into a single figure, whichever way it is owed. Transactions lists it bill by bill.',
      },
      {
        image: 'settle-up-3',
        title: 'Open a person',
        body: 'Tap a person to see their bills, then tap a bill. Settle up at the bottom clears everything between you in one go.',
      },
      {
        image: 'settle-up-8',
        title: 'Mark it paid, all or part',
        body: 'Mark paid on a bill opens the amount, filled in with what they owe. Lower it when they pay back in parts, and Paid to says which account the money went into.',
      },
      {
        image: 'settle-up-4',
        title: 'Send a receipt',
        body: 'The paper plane next to Settle up shares an image of what they owe.',
      },
      {
        image: 'settle-up-5',
        title: 'Add your payment QR',
        body: 'The receipt carries the itemized list. Attach your own payment QR code in settings and it shows up here, so they can pay from the picture.',
      },
      {
        image: 'settle-up-6',
        title: 'Save the people you split with',
        body: `The people button at the top opens Friend groups. Save your flatmates or travel crew once, then add them all to a bill or an album in one tap. The free plan includes ${PRO_LIMITS.FREE_MAX_FRIEND_GROUPS} groups.`,
      },
    ],
  },
  {
    id: 'reimbursements',
    category: 'share',
    title: 'Claim back an expense',
    summary:
      'Flag something you paid for that is coming back to you, and export the list for your claim.',
    pro: true,
    keywords: [
      'reimbursement',
      'claim',
      'expense report',
      'work expense',
      'refund',
      'pending',
      'export',
      'spreadsheet',
    ],
    steps: [
      {
        image: 'reimbursements-1',
        title: 'Open the extras toolbar',
        body: 'In the full entry screen, tap the icon at the right end of the toolbar above the keypad.',
      },
      {
        image: 'reimbursements-2',
        title: 'Tick Pending reimbursement',
        body: 'The entry still counts as spending for now, but it is flagged as money you expect back.',
      },
      {
        image: 'reimbursements-3',
        title: 'Open Claim back',
        body: 'Settings, then Claim back. The badge counts everything still waiting.',
      },
      {
        image: 'reimbursements-4',
        title: 'Mark it paid when it lands',
        body: 'Tick one claim or several, then tap Mark paid. Lower the amount if only part came back, and choose the account and the day.',
      },
      {
        image: 'reimbursements-5',
        title: 'Send your claims',
        body: 'The share button at the top exports everything still pending as a spreadsheet, ready to attach to an expense report.',
      },
    ],
  },
];
