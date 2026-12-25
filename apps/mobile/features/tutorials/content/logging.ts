import { PRO_LIMITS } from '~/constants/proLimits';

import type { Tutorial } from './types';

export const LOGGING_TUTORIALS: Tutorial[] = [
  {
    id: 'log-an-expense',
    category: 'logging',
    title: 'Log an expense in seconds',
    summary: 'The fastest path: plus, amount, done.',
    keywords: ['add', 'expense', 'spend', 'quick entry', 'keypad', 'new transaction'],
    steps: [
      {
        image: 'log-an-expense-1',
        title: 'Tap the orange plus',
        body: 'It floats above the tab bar on the Calendar. If you take Calendar out of the bar, it moves to your home page, unless that page is Accounts.',
      },
      {
        image: 'log-an-expense-2',
        title: 'Choose Quick entry',
        body: 'One keypad, one line. Full entry is there when you need splits, receipts, or a different account.',
      },
      {
        image: 'log-an-expense-3',
        title: 'Type the amount and a note',
        body: 'The line under the amount shows the account, the category, and what it cost in work time. Tap any of them to change it.',
      },
      {
        image: 'log-an-expense-4',
        title: 'It lands on the calendar',
        body: 'Your entry appears at the top of the day. Tap it any time to edit or delete it.',
      },
    ],
  },
  {
    id: 'the-add-button',
    category: 'logging',
    title: 'Set up the plus button',
    summary:
      'Make the plus open your favorite entry screen, and teach voice and text entry your categories.',
    keywords: [
      'plus',
      'fab',
      'shortcut',
      'default account',
      'quick entry settings',
      'add button',
      'long press',
      'keyword',
    ],
    steps: [
      {
        image: 'the-add-button-1',
        title: 'Open the sheet settings',
        body: 'Tap the plus, then the small gear on the right of the sheet.',
      },
      {
        image: 'the-add-button-2',
        title: 'Skip the menu',
        body: 'Turn off "Show options when adding" and the plus skips the menu. Then choose what a tap opens and what a long press opens, such as Quick entry and Scan receipt.',
      },
      {
        image: 'the-add-button-3',
        title: 'Teach it your words',
        body: 'Each category has a list of words. When you say or type "groceries" in voice or text entry, the entry lands in Groceries without you picking it.',
      },
    ],
  },
  {
    id: 'transfers',
    category: 'logging',
    title: 'Move money between accounts',
    summary: 'Record a transfer so neither side counts as spending, with any fee on top.',
    keywords: [
      'transfer',
      'move money',
      'between accounts',
      'top up',
      'withdraw',
      'savings',
      'fee',
      'count as expense',
    ],
    steps: [
      {
        image: 'transfers-1',
        title: 'Open Full entry',
        body: 'A transfer needs two accounts, so start from the full editor rather than the quick keypad.',
      },
      {
        image: 'transfers-2',
        title: 'Switch to Transfer',
        body: 'The third tab at the top. Categories disappear, because a transfer is not spending unless you say so.',
      },
      {
        image: 'transfers-3',
        title: 'Pick where it goes',
        body: 'From is already your default account. Tap To and choose the other side.',
      },
      {
        image: 'transfers-4',
        title: 'Enter the amount and save',
        body: 'One balance goes down, the other goes up. Your month totals do not move.',
      },
      {
        image: 'transfers-5',
        title: 'It shows both sides',
        body: 'The entry reads "Daily Checking to Japan trip", so you can see where the money went months later.',
      },
      {
        image: 'transfers-6',
        title: 'Add a fee if one was charged',
        body: 'Tap Fee and type what the bank or wallet took. Pick which side paid it and a category, and the fee is saved as its own expense while the transfer itself stays out of your spending.',
      },
      {
        image: 'transfers-7',
        title: 'Count the transfer too',
        body: 'The sliders button opens Count as. Choose Expense for money sent to family or a savings pot you think of as spent, or Income for money coming in, then pick a category. A fee still counts on its own.',
      },
    ],
  },
  {
    id: 'log-by-voice',
    category: 'logging',
    title: 'Log by talking',
    summary: 'Say "coffee four fifty" and let the app fill in the rest.',
    keywords: ['voice', 'speak', 'dictate', 'microphone', 'hands free', 'speech'],
    steps: [
      {
        image: 'log-by-voice-1',
        title: 'Choose Voice entry',
        body: 'From the plus menu. The first time, your phone will ask for the microphone and speech recognition.',
      },
      {
        image: 'log-by-voice-2',
        title: 'Say what you spent',
        body: 'Talk normally: "lunch twelve dollars". Tap anywhere to stop. The speech recognition on your phone turns it into an entry.',
      },
      {
        image: 'log-by-voice-3',
        title: 'Skip the preview if you trust it',
        body: 'By default you get a chance to check before saving. Turn on Skip confirmation in Settings, Quick Entry to save instantly.',
      },
    ],
  },
  {
    id: 'scan-a-receipt',
    category: 'logging',
    title: 'Scan a receipt',
    summary: 'Snap a photo and let the app read the amount, merchant, and date.',
    keywords: ['receipt', 'scan', 'camera', 'photo', 'ocr', 'bill', 'attach', 'activity'],
    steps: [
      {
        image: 'scan-a-receipt-1',
        title: 'Choose Scan receipt',
        body: 'From the plus menu. The free plan includes 20 scans.',
      },
      {
        image: 'scan-a-receipt-2',
        title: 'Frame the receipt',
        body: 'Fit it inside the box and tap the shutter. The album button on the left picks photos you already have: choose up to 10 and each becomes its own expense.',
      },
      {
        image: 'scan-a-receipt-3',
        title: 'Let it save itself',
        body: 'Keep using the app while it reads. The bell at the top right of your Calendar shows a ring while it works and a red count when it is done. Tap it, then View, to open the saved expense and fix anything it got wrong.',
      },
      {
        image: 'scan-a-receipt-4',
        title: 'Or attach one by hand',
        body: 'In the full editor, the Receipt button adds a photo to an entry you are already writing. No scan needed.',
      },
      {
        image: 'scan-a-receipt-5',
        title: 'Find them all later',
        body: 'Settings, then Receipts, lists every photo you have attached, searchable by note, category, amount and date.',
      },
    ],
  },
  {
    id: 'find-a-transaction',
    category: 'logging',
    title: 'Find and fix an entry',
    summary: 'Search, filter, then edit or delete.',
    keywords: ['search', 'filter', 'edit', 'delete', 'change', 'mistake', 'find'],
    steps: [
      {
        image: 'find-a-transaction-1',
        title: 'Tap the magnifier',
        body: 'Top of the calendar. Search looks across every month, not just the one you are on.',
      },
      {
        image: 'find-a-transaction-2',
        title: 'Type any part of it',
        body: 'A merchant, a note, a category, or an amount like 12.50. Results come in as you type, newest first.',
      },
      {
        image: 'find-a-transaction-3',
        title: 'Narrow it with filters',
        body: 'The sliders icon next to search hides accounts, income categories, or expense categories you do not want in the list.',
      },
      {
        image: 'find-a-transaction-4',
        title: 'Edit or delete',
        body: 'Tap an entry to open it. Change anything and tap Update, or use the bin in the top right to remove it.',
      },
    ],
  },
  {
    id: 'automations',
    category: 'logging',
    title: 'Log a card tap automatically',
    summary: 'Set up an iPhone Shortcut so paying with Apple Pay records itself.',
    platform: 'ios',
    keywords: ['shortcuts', 'apple pay', 'automation', 'back tap', 'auto log', 'nfc', 'tap to pay'],
    steps: [
      {
        image: 'automations-1',
        title: 'Open Automation',
        body: 'Settings, then Automation. Card payments, bank notifications (iOS 27 or later), screenshots, and a plain new entry each have a set-up here.',
      },
      {
        image: 'automations-2',
        title: 'Tap Tutorial under the one you want',
        body: 'Log Card Payment fires on Apple Pay. Log Screenshot reads a payment screen after a Back Tap. New Transaction just opens the entry screen.',
      },
      {
        image: 'automations-3',
        title: 'Follow the walkthrough',
        body: 'Each one is a numbered guide with a picture of every screen in Shortcuts, plus a video if you would rather watch. The free plan includes 100 auto-logs.',
      },
    ],
  },
  {
    id: 'log-from-bank-notifications',
    category: 'logging',
    title: 'Log from bank notifications',
    summary: 'Turn bank and wallet notifications into entries, yourself or with Auto-review.',
    keywords: [
      'notification',
      'bank',
      'wallet',
      'auto-review',
      'auto review',
      'alert',
      'sms',
      'duitnow',
      'undo',
      'sorted for you',
      'activity',
      'badge',
    ],
    steps: [
      {
        image: 'review-notifications-1',
        title: 'Tap the bell',
        body: 'Once notification logging is set up in Automation, new bank and wallet notifications are counted in red on the bell at the top right of your Calendar. Tap it, then Review.',
      },
      {
        image: 'review-notifications-2',
        title: 'Say what each one was',
        body: 'Tap Income, Expense, or Ignore, or use the All buttons to clear a pile at once. The amount and account come from the notification. Leave halfway and Review later keeps the rest waiting.',
      },
      {
        image: 'review-notifications-3',
        title: 'Let Auto-review sort them',
        body: `Turn on Auto-review and clear ones are logged or ignored for you when you open the app, each to the account its app is linked to. Unclear ones stay here with a suggestion. The free plan includes ${PRO_LIMITS.FREE_MAX_NOTIFICATION_AI_REVIEWS} reviews.`,
      },
      {
        image: 'review-notifications-4',
        title: 'Check what was sorted',
        body: 'Sorted for you lists what Auto-review did. Tap the undo arrow to remove an entry and decide it yourself.',
      },
    ],
  },
  {
    id: 'bulk-edit',
    category: 'logging',
    title: 'Change many entries at once',
    summary:
      'Move a batch to another account, fix a date, add a note, or delete without opening each one.',
    keywords: [
      'bulk',
      'multiple',
      'select',
      'batch',
      'many',
      'mass',
      'delete',
      'long press',
      'duplicate',
      'move account',
    ],
    steps: [
      {
        image: 'bulk-edit-1',
        title: 'Press and hold an entry',
        body: 'The list turns into checkboxes and a toolbar appears at the top.',
      },
      {
        image: 'bulk-edit-2',
        title: 'Tick the rest',
        body: 'The toolbar counts what you have picked and totals it. Tapping a date header selects that whole day.',
      },
      {
        image: 'bulk-edit-3',
        title: 'Edit them together',
        body: 'The pencil sets one date or note across every entry you picked, and moves the incomes and expenses among them to another account (transfers and shared bills keep theirs). The button next to it duplicates them.',
      },
      {
        image: 'bulk-edit-4',
        title: 'Or clear them out',
        body: 'The bin deletes the lot. You are asked once, and it cannot be undone.',
      },
    ],
  },
  {
    id: 'sentiment',
    category: 'logging',
    title: 'Tag how a purchase felt',
    summary: 'One tap to mark a spend happy, neutral, or regretted.',
    keywords: ['mood', 'feeling', 'sentiment', 'regret', 'happy', 'sad', 'emotion', 'guilt'],
    steps: [
      {
        image: 'sentiment-1',
        title: 'Find the face',
        body: 'It sits on the toolbar above the keypad, next to Split.',
      },
      {
        image: 'sentiment-2',
        title: 'Tap to cycle',
        body: 'Each tap moves between neutral, happy, and sad. Green means the money was well spent.',
      },
      {
        image: 'sentiment-3',
        title: 'See the pattern',
        body: 'The Expense Sentiment chart on the Insights tab counts them by day, which is where the regretted ones start to stand out. That chart needs Pro; the tagging does not.',
      },
    ],
  },
  {
    id: 'fix-a-balance',
    category: 'logging',
    title: 'Fix an account balance',
    summary: 'When the app and your bank disagree, correct it in one place.',
    keywords: ['balance', 'wrong', 'adjust', 'correction', 'reconcile', 'mismatch', 'off by'],
    steps: [
      {
        image: 'fix-a-balance-1',
        title: 'Open the account and type the real number',
        body: 'In the Accounts tab, tap the account, then its gear. Current balance near the bottom takes whatever your bank says.',
      },
      {
        image: 'fix-a-balance-2',
        title: 'Say what the difference was',
        body: 'Account difference keeps the correction out of your charts, for when you simply mistyped. Income or expense counts it as real money you forgot to log.',
      },
    ],
  },
];
