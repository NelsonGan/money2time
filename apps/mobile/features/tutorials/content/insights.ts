import type { Tutorial } from './types';

export const INSIGHTS_TUTORIALS: Tutorial[] = [
  {
    id: 'calendar',
    category: 'insights',
    title: 'Read your calendar',
    summary: 'Three zoom levels: a year, a month, a day.',
    keywords: ['calendar', 'month', 'year', 'day', 'grid', 'zoom', 'home screen'],
    steps: [
      {
        image: 'calendar-4',
        title: 'Zoom out to the year',
        body: 'Tap the year in the top left. Days you spent on are marked, so a heavy stretch is visible at a glance.',
      },
      {
        image: 'calendar-1',
        title: 'A month of daily totals',
        body: 'Each cell shows what came in and what went out that day. The year in the top left zooms out, and the month in the middle jumps to any month.',
      },
      {
        image: 'calendar-2',
        title: 'Tap a day to open it',
        body: 'The grid folds away and the list jumps to that day. Tap the month title again to bring the grid back.',
      },
      {
        image: 'calendar-3',
        title: 'Income and expense for the month',
        body: 'The two cards at the top total the month you are on. Tap one to hide its figure, and pick what each card shows in Settings, then Display.',
      },
    ],
  },
  {
    id: 'insights',
    category: 'insights',
    title: 'Read your spending charts',
    summary: 'Find where the money actually went, then drill into it.',
    keywords: ['insights', 'chart', 'breakdown', 'pie', 'analytics', 'report', 'trend', 'category'],
    steps: [
      {
        image: 'insights-1',
        title: 'Open the Insights tab',
        body: 'Breakdown is the default: one slice per category for the month you are on, with each album as its own line. Switch between Expense and Income with the tabs under the title.',
      },
      {
        image: 'insights-2',
        title: 'Switch the chart',
        body: 'The icon in the top left lists everything on offer: Review Spending, Savings Rate, Investments, and with Pro, Trends, where expense, income, a category or your assets get a line chart you can scrub.',
      },
      {
        image: 'insights-3',
        title: 'Tap a slice',
        body: 'Every category under the chart is tappable, with its share of the month next to it.',
      },
      {
        image: 'insights-4',
        title: 'Drill into the detail',
        body: 'You get the subcategories inside it and how many transactions each one holds. Tap again to reach the entries themselves.',
      },
    ],
  },
  {
    id: 'review',
    category: 'insights',
    title: 'Look back on a week, month, or year',
    summary: 'How did the last one go, and how does it compare? Review Spending answers that.',
    keywords: [
      'review',
      'pace',
      'summary',
      'weekly',
      'monthly',
      'saved',
      'savings rate',
      'compare',
      'last month',
      'recap',
    ],
    steps: [
      {
        image: 'review-1',
        title: 'Open Review Spending',
        body: 'On the Insights tab, tap the icon in the top left and pick the first entry.',
      },
      {
        image: 'review-2',
        title: 'Pick a window',
        body: 'The filter button in the top right sets the period: a week, a month or a year. It can also leave accounts, expense categories or income categories out. The strip under the header moves between finished periods.',
      },
      {
        image: 'review-3',
        title: 'Read in and out',
        body: 'What came in, what went out, and what you kept. The percentage next to Spent compares it with the period before.',
      },
      {
        image: 'review-4',
        title: 'Check the pace bar',
        body: 'Pace measures the period against your budget, or against your usual when there is no budget. The categories below show which ones drove it.',
      },
    ],
  },
  {
    id: 'spending-map',
    category: 'insights',
    title: 'See where you spend on a map',
    summary: 'Tag expenses with the place you paid, then see every spot and what it cost.',
    keywords: ['location', 'place', 'map', 'gps', 'where', 'merchant', 'auto-tag', 'geotag'],
    steps: [
      {
        image: 'spending-map-1',
        title: 'Turn on Locations',
        body: 'Money2Time offers it once, after an entry you make yourself. You can also switch it on any time in Settings, then Display, then Locations.',
      },
      {
        image: 'spending-map-2',
        title: 'New expenses get a place',
        body: 'With Auto-tag on and location access allowed, a new expense dated today gets the place you are at. Tap Location in the entry\u2019s options to search for another place, drop a pin, or remove it.',
      },
      {
        image: 'spending-map-3',
        title: 'Open the Spending map',
        body: 'In Settings, under Trips & sharing, tap Spending map.',
      },
      {
        image: 'spending-map-4',
        title: 'Read it by month, year, or all time',
        body: 'Each pin shows what you spent there. The list underneath shows each place, and the arrows move between periods.',
      },
    ],
  },
  {
    id: 'widgets',
    category: 'insights',
    title: 'Add a home screen widget',
    summary: 'Log from your home screen and check daily income and spending.',
    platform: 'ios',
    keywords: [
      'widget',
      'home screen',
      'lock screen',
      'shortcut',
      'ios',
      'monthly spend',
      'customize',
      'dark widget',
      'hide amounts',
    ],
    steps: [
      {
        image: 'widgets-1',
        title: 'Enter edit mode',
        body: 'Press and hold an empty part of your home screen, then tap Edit in the top left and choose Add Widget.',
      },
      {
        image: 'widgets-2',
        title: 'Find Money2Time',
        body: 'Search for Money2Time and swipe through the choices. Choose Monthly Spend and tap Add Widget to log from your home screen in one tap.',
      },
      {
        image: 'widgets-3',
        title: 'Log straight from it',
        body: 'Tap the minus to add an expense, or the plus to add income. The rest of the widget updates as you log.',
      },
      {
        image: 'widgets-4',
        title: 'Add the calendar',
        body: 'Repeat the same steps and choose Calendar to see what each day of the month cost: the darker the day, the more you spent. Widgets marked PRO require Pro.',
      },
      {
        image: 'widgets-5',
        title: 'Put one on your Lock Screen',
        body: 'Hold your Lock Screen, tap Customize, then Add Widgets, and choose Money2Time. Tap one to add it: this month, a button to add an expense, or one to scan a receipt. Today requires Pro.',
      },
      {
        image: 'widgets-6',
        title: 'Make them yours',
        body: 'In Money2Time, open Settings and tap Widgets. Swipe the cards at the top to see your widgets as you change them. Pick a theme and a color, hide your amounts, and choose the categories on Quick Add. With Pro, also the prices, goal and budget your widgets show.',
      },
    ],
  },
];
