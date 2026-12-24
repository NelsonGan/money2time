import type { Tutorial } from './types';

export const START_TUTORIALS: Tutorial[] = [
  {
    id: 'getting-started',
    category: 'start',
    title: 'Set up Money2Time',
    summary: 'A quick walk through setup, from opening the app to logging your first expense.',
    keywords: ['onboarding', 'first time', 'new user', 'setup', 'welcome', 'install'],
    steps: [
      {
        image: 'getting-started-1',
        title: 'See the idea first',
        body: 'Money2Time shows every amount twice: what it cost, and how long you worked for it. At $15 an hour, a $45 pair of sneakers is 3 hours.',
      },
      {
        image: 'getting-started-2',
        title: 'Set the basics',
        body: 'Language, currency, and a theme color. Money2Time guesses these from your phone, so usually you can just tap Continue.',
      },
      {
        image: 'getting-started-3',
        title: 'Say what you earn',
        body: 'Pick hourly, monthly, or yearly and type your take-home pay. Your hour is worth updates as you type, and every amount you log is measured against it.',
      },
      {
        image: 'getting-started-4',
        title: 'Pick your accounts',
        body: 'Tick the banks and wallets you really use, up to five, and they are set up with their logos. The flag switches country. Skip it and you get a few starter accounts instead. The next page does the same for where you invest.',
      },
      {
        image: 'getting-started-5',
        title: 'See what can log for you',
        body: 'Screenshots and bank notifications can turn into entries without typing, and so can Apple Pay on an iPhone. Set them up later in Settings, then Automation.',
      },
      {
        image: 'getting-started-6',
        title: 'Turn on backup',
        body: 'Your data stays on your phone. A backup is the only thing that gets it onto a new one, so turn it on now.',
      },
      {
        image: 'getting-started-7',
        title: 'Start tracking',
        body: 'After a choice of reminders and an offer to try Pro (Maybe later keeps the free plan), the calendar becomes your home screen. The orange plus adds your first entry.',
      },
    ],
  },
  {
    id: 'see-prices-in-hours',
    category: 'start',
    title: 'See prices in work hours',
    summary: 'Tell the app what you earn, then read any amount as time instead of money.',
    keywords: ['time', 'hourly', 'wage', 'salary', 'pay', 'true hourly rate', 'money mode'],
    steps: [
      {
        image: 'see-prices-in-hours-1',
        title: 'Open Hourly value',
        body: 'Settings, then Hourly value. This is where the app learns what an hour of yours is worth.',
      },
      {
        image: 'see-prices-in-hours-2',
        title: 'Read your true hourly rate',
        body: 'The big number is what you actually earn per hour, and the note is one hour of your work. Tap the pay or the hours under the number to change them, or Weekly, Monthly or Yearly to count the note into more.',
      },
      {
        image: 'see-prices-in-hours-3',
        title: 'Enter what you earn',
        body: 'Pick hourly, monthly, or yearly and type your after-tax pay, the figure that really lands in your account. Your hourly value updates as you type.',
      },
      {
        image: 'see-prices-in-hours-4',
        title: 'Add the hidden hours',
        body: 'Tap Add commute and more for getting ready, commuting, parking and unpaid overtime. Counting them gives you a true hourly rate, which is usually lower than the one on your contract.',
      },
      {
        image: 'see-prices-in-hours-5',
        title: 'Flip the whole app to time',
        body: 'Tap the clock at the top of Settings. Every amount in the app becomes hours and minutes.',
      },
      {
        image: 'see-prices-in-hours-6',
        title: 'Read the month in hours',
        body: 'Income and expenses both switch. A $200 dinner reads as 7h 45m, which is a lot harder to ignore.',
      },
    ],
  },
  {
    id: 'find-your-way-around',
    category: 'start',
    title: 'Find your way around',
    summary: 'What each tab at the bottom is for, and where everything else lives.',
    keywords: ['tabs', 'navigation', 'home', 'menu', 'where is', 'layout', 'groups', 'map'],
    steps: [
      {
        image: 'find-your-way-around-1',
        title: 'Calendar is home',
        body: 'A month at a glance, with each day showing what went in and out. Everything you log lands here.',
      },
      {
        image: 'find-your-way-around-2',
        title: 'Accounts holds your money',
        body: 'Balances, savings goals, and the things you own. Net assets sit at the top, and the eye hides your amounts when someone is looking over your shoulder.',
      },
      {
        image: 'find-your-way-around-3',
        title: 'Insights explains it',
        body: 'Charts for where the money went, how the month is pacing, and what your budget has left.',
      },
      {
        image: 'find-your-way-around-4',
        title: 'Albums groups a trip',
        body: 'Pull a holiday or a project into its own album and see what it cost as one number. Groups holds trips you split with friends, and Map pins them all.',
      },
      {
        image: 'find-your-way-around-5',
        title: 'Settings has the rest',
        body: 'Categories, recurring bills, backup, and every switch in the app. The name at the top left is your ledger: tap it to switch. Your tracking stats sit below. Want a different page in the bar? Display, then Bottom bar.',
      },
    ],
  },
  {
    id: 'change-the-bottom-bar',
    category: 'start',
    title: 'Change the bottom bar',
    summary: 'Put the pages you use most in the bar, and pick which one the app opens on.',
    keywords: [
      'tab bar',
      'tabs',
      'navigation',
      'reorder',
      'shortcut',
      'home screen',
      'customize',
      'customise',
    ],
    steps: [
      {
        image: 'bottom-bar-1',
        title: 'Open Bottom bar',
        body: 'Settings, then Display, then Bottom bar. The row shows the pages in your bar right now.',
      },
      {
        image: 'bottom-bar-2',
        title: 'The first page is home',
        body: 'The app opens on whatever sits at the top, marked Home. Drag the handle on the left to reorder.',
      },
      {
        image: 'bottom-bar-3',
        title: 'Make room',
        body: 'The bar holds two to five pages. Tap the minus on one you rarely open. Settings always stays.',
      },
      {
        image: 'bottom-bar-4',
        title: 'Add a page',
        body: 'More pages lists the rest: Goals, Recurring, Instalments, Reimbursements, Receipts, Balances, and Tax Relief. Tap the plus on the one you want.',
      },
      {
        image: 'bottom-bar-5',
        title: 'It is in the bar',
        body: 'The new page shows up at once. The orange plus stays on Calendar; if Calendar leaves the bar, it moves to your home page, unless that is Accounts. Reset to default puts everything back.',
      },
    ],
  },
  {
    id: 'change-how-it-looks',
    category: 'start',
    title: 'Change how the app looks',
    summary: 'Theme, colors, icon style, home cards, and app icon, all on one screen.',
    keywords: [
      'theme',
      'dark mode',
      'color',
      'appearance',
      'icon',
      'personalize',
      'customize',
      'personalise',
      'customise',
      'home card',
      'app icon',
    ],
    steps: [
      {
        image: 'change-how-it-looks-1',
        title: 'Open Display',
        body: 'Settings, then Display. Everything about how the app looks lives here.',
      },
      {
        image: 'change-how-it-looks-2',
        title: 'Pick light or dark',
        body: 'System follows your phone. Light and dark pin it, whatever the phone is doing.',
      },
      {
        image: 'change-how-it-looks-3',
        title: 'Choose a theme color',
        body: 'Eight palettes. The color carries through buttons, charts, and highlights.',
      },
      {
        image: 'change-how-it-looks-4',
        title: 'Clay or flat icons',
        body: 'Clay is the soft illustrated set. Flat swaps in thin line icons if you prefer something quieter.',
      },
      {
        image: 'change-how-it-looks-5',
        title: 'Change the app icon',
        body: 'Ten icons for your home screen. Original and Classic are free, the rest come with Pro. The Left and Right home cards further down pick the two totals the calendar shows.',
      },
    ],
  },
  {
    id: 'notifications',
    category: 'start',
    title: 'Turn on reminders',
    summary:
      'A nudge to log, a heads-up before a card bill is due, and a recap when the week or month closes.',
    keywords: [
      'notification',
      'reminder',
      'alert',
      'daily',
      'weekly',
      'monthly',
      'push',
      'nudge',
      'credit card',
      'due date',
    ],
    steps: [
      {
        image: 'notifications-1',
        title: 'Open Notifications',
        body: 'Settings, then Notifications, under PREFERENCES.',
      },
      {
        image: 'notifications-2',
        title: 'Choose what reaches you',
        body: 'A daily nudge to log, an alert when a recurring entry is created for you, reminders before a credit card bill is due, and a recap of the week and month. Turn each one on or off with its switch.',
      },
      {
        image: 'notifications-3',
        title: 'Set the time',
        body: 'Tap the daily, card bill, weekly, or monthly row to pick its time. Card bill due also picks which days before the bill, and each card can keep its own. Put the daily reminder where your day actually ends, not where you wish it did.',
      },
    ],
  },
  {
    id: 'update-your-pay',
    category: 'start',
    title: 'Update your pay after a raise',
    summary: 'Add a new month so old entries keep the rate you earned back then.',
    keywords: ['raise', 'salary change', 'new job', 'pay rise', 'wage history', 'month', 'rate'],
    steps: [
      {
        image: 'update-your-pay-1',
        title: 'Open Hourly value',
        body: 'Settings, then Hourly value.',
      },
      {
        image: 'update-your-pay-2',
        title: 'Add the month it changed',
        body: 'History holds one rate per month. Tap the plus rather than editing an old entry, so last year stays measured at last year\u2019s pay.',
      },
      {
        image: 'update-your-pay-3',
        title: 'Enter the new figure',
        body: 'One page, filled in from your latest month: change the pay and save. From that month on, every amount converts at the new rate, and History shows the jump.',
      },
    ],
  },
];
