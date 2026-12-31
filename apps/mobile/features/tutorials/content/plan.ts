import { PRO_LIMITS } from '~/constants/proLimits';

import type { Tutorial } from './types';

export const PLAN_TUTORIALS: Tutorial[] = [
  {
    id: 'budgets',
    category: 'plan',
    title: 'Set a monthly budget',
    summary:
      'Build a template once, then reuse it every week, month, or year and watch each category drain.',
    keywords: [
      'budget',
      'template',
      'limit',
      'allocation',
      'monthly',
      'weekly',
      'yearly',
      'spending plan',
      'envelope',
    ],
    steps: [
      {
        image: 'budgets-1',
        title: 'Open Budget',
        body: 'It is in the row at the top of the Accounts tab.',
      },
      {
        image: 'budgets-2',
        title: 'Create a template',
        body: 'A template is a reusable plan. Repeats picks weekly, monthly, or yearly, so a weekly grocery budget can sit beside a monthly one. The free plan includes one template.',
      },
      {
        image: 'budgets-4',
        title: 'Split the total',
        body: 'Set a total, then give each category a share. The bar at the bottom tells you when it is fully allocated.',
      },
      {
        image: 'budgets-3',
        title: 'Go finer if you want',
        body: 'Tap a category to split its share across subcategories, so Home can be Rent plus Utilities.',
      },
      {
        image: 'budgets-6',
        title: 'Watch the month',
        body: 'Each ring shows how much of a budget is gone, one per week, month, or year you plan. Budgeted and unbudgeted spending are counted separately, and album spending gets its own line.',
      },
      {
        image: 'budgets-7',
        title: 'Find the category that is blowing it',
        body: 'Each row shows what is left and the percentage used. Tap one to see every expense behind it.',
      },
    ],
  },
  {
    id: 'investments',
    category: 'plan',
    title: 'Track your investments',
    summary: 'See what your stocks, crypto, gold and funds are worth, and what they have gained.',
    keywords: [
      'invest',
      'portfolio',
      'shares',
      'etf',
      'bitcoin',
      'broker',
      'dividend',
      'interest',
      'fixed deposit',
      'retirement',
      'net worth',
      'profit',
    ],
    steps: [
      {
        image: 'investments-1',
        title: 'Open Investments',
        body: 'It is in the row at the top of the Accounts tab. Tap the plus to add your first one.',
      },
      {
        image: 'investments-2',
        title: 'Pick what it is',
        body: `Portfolio is a broker or exchange that holds many investments. Single investment is one kept by itself, such as gold or a fund. The free plan includes ${PRO_LIMITS.FREE_MAX_INVESTMENT_ACCOUNTS}, with up to ${PRO_LIMITS.FREE_MAX_PORTFOLIO_HOLDINGS} holdings in each portfolio.`,
      },
      {
        image: 'investments-3',
        title: 'Find it in the list',
        body: 'The ones marked with small arrows update their price by themselves. Not in the list? Add something else takes any name.',
      },
      {
        image: 'investments-4',
        title: 'Enter what you own',
        body: 'Type how many you have, the price now, and your average cost, so the gain is right. Total value suits things without units, such as a retirement fund.',
      },
      {
        image: 'investments-5',
        title: 'Keep the prices fresh',
        body: 'Update prices lists every investment whose price you type yourself, all on one page.',
      },
      {
        image: 'investments-6',
        title: 'Record what happens',
        body: 'Open an investment to buy more, sell, or add a dividend. Each one lands in its history with the gain it made.',
      },
    ],
  },
  {
    id: 'goals',
    category: 'plan',
    title: 'Save toward a goal',
    summary: 'Set a target, move money in, and see whether you are on pace.',
    keywords: ['goal', 'savings', 'target', 'auto save', 'sinking fund', 'save up', 'deposit'],
    steps: [
      {
        image: 'goals-1',
        title: 'Open the Goals tab',
        body: 'It is in the row at the top of the Accounts tab. Existing goals also show in your net assets.',
      },
      {
        image: 'goals-2',
        title: 'Start a new goal',
        body: 'Tap New goal. The free plan includes two active goals.',
      },
      {
        image: 'goals-3',
        title: 'Set the target',
        body: 'Name it, pick an icon, and enter the amount you are aiming for.',
      },
      {
        image: 'goals-4',
        title: 'Add a date and auto-save',
        body: 'A target date gives you an on-track pace. Auto-save moves a set amount in on a schedule, so you do not have to remember.',
      },
      {
        image: 'goals-5',
        title: 'Put money in',
        body: 'From an account moves it out of a real balance. Outside money records a gift or cash from elsewhere as income.',
      },
      {
        image: 'goals-6',
        title: 'Watch the ring fill',
        body: 'The ring, the amount saved, and the on-track line all update. Every deposit is listed underneath.',
      },
    ],
  },
  {
    id: 'loans',
    category: 'plan',
    title: 'Track a loan',
    summary: 'See what you still owe, what each payment costs you, and the date you are free.',
    keywords: [
      'loan',
      'debt',
      'mortgage',
      'car loan',
      'instalment',
      'repayment',
      'interest',
      'payoff',
      'flat rate',
      'reducing balance',
    ],
    steps: [
      {
        image: 'loans-1',
        title: 'Add a Loan account',
        body: 'In the Accounts tab, tap the plus in the top right. Pick Loan as the type. The free plan includes one loan.',
      },
      {
        image: 'loans-2',
        title: 'Enter the loan terms',
        body: 'Pick reducing balance (most home loans) or flat rate (most car and personal loans), then the amount and loan period. Type the rate or the total repayable and the other is worked out, with the monthly instalment.',
      },
      {
        image: 'loans-3',
        title: 'Decide how repayments are recorded',
        body: 'Collect from picks the account the money leaves, so instalments log themselves. Count instalment as expense decides whether they also count as spending in your charts and budgets.',
      },
      {
        image: 'loans-4',
        title: 'It joins your net worth',
        body: 'The loan shows what is left, the next due date, and the monthly amount. It counts as debt, so your net assets figure is honest.',
      },
      {
        image: 'loans-5',
        title: 'Watch it shrink',
        body: 'Expand the card for how much is paid off, how much remains, and the date the last payment lands.',
      },
      {
        image: 'loans-6',
        title: 'Pay ahead when you can',
        body: 'Tap Pay to record an extra or early payment. Anything above the instalment moves the payoff date closer.',
      },
    ],
  },
  {
    id: 'instalment-plans',
    category: 'plan',
    title: 'Pay for something in instalments',
    summary: 'Split a big purchase into monthly payments that log themselves, fees included.',
    keywords: [
      'instalment',
      'installment',
      'buy now pay later',
      'bnpl',
      'monthly payments',
      'zero interest',
      'easy payment plan',
      'fee',
    ],
    steps: [
      {
        image: 'instalment-plans-1',
        title: 'Tap Instalments while you log',
        body: 'Enter the full price in the full entry screen, then tap Instalments on the toolbar. Already saved it? Open the entry and tap the same button to turn it into a plan.',
      },
      {
        image: 'instalment-plans-2',
        title: 'Choose how many payments',
        body: 'Pick 3, 6, 12, 24, or 36, or set your own with the minus and plus. How often switches between monthly, every two weeks, and weekly.',
      },
      {
        image: 'instalment-plans-3',
        title: 'Add any interest or fee',
        body: 'Open Interest or fee and type a flat amount, a percentage of the price, or a percentage per payment, and the payment at the top updates. Leave it at 0 for an interest free plan.',
      },
      {
        image: 'instalment-plans-4',
        title: 'Save the payments',
        body: 'First payment sets when the plan starts. Each payment is logged on its due date, one due today straight away, so only what you have paid counts as spending.',
      },
      {
        image: 'instalment-plans-5',
        title: 'Track every plan',
        body: `Instalments, in the row at the top of the Accounts tab, shows what is left to pay and a card for every plan, stamped with each payment. Tap a card to open it. The free plan includes ${PRO_LIMITS.FREE_MAX_INSTALMENT_PLANS} plans at a time.`,
      },
      {
        image: 'instalment-plans-6',
        title: 'Pay early when you can',
        body: 'Pay now logs the next payment today and stamps the card. Tap an open card to see its schedule, or to Pay off whatever is left in one go.',
      },
    ],
  },
  {
    id: 'tax-relief',
    category: 'plan',
    title: 'Track your tax relief',
    summary:
      'Collect what you can claim on your tax return as you spend, then file with a checklist.',
    keywords: [
      'tax',
      'income tax',
      'lhdn',
      'iras',
      'malaysia',
      'singapore',
      'claim',
      'deduction',
      'refund',
      'e-filing',
      'form be',
    ],
    steps: [
      {
        image: 'tax-relief-1',
        title: 'Open Tax relief',
        body: 'It is in the row at the top of the Accounts tab: swipe the row to the left.',
      },
      {
        image: 'tax-relief-2',
        title: 'Pick where you file',
        body: 'Tax Relief knows the rules of more than 30 countries and suggests yours. Each profile is one tax return for one year, in that country\u2019s currency.',
      },
      {
        image: 'tax-relief-3',
        title: 'Answer a few questions',
        body: 'The year, whose return it is, and a little about you and your family. The answers decide which reliefs you can claim, and you can change them later.',
      },
      {
        image: 'tax-relief-4',
        title: 'See each relief and its cap',
        body: 'Reliefs are grouped by where the money comes from. Each row shows what you have claimed against its limit, and automatic ones fill themselves in.',
      },
      {
        image: 'tax-relief-5',
        title: 'Claim from your spending',
        body: 'Open a relief and tap Add amount. It works for an expense you already logged, something you paid outside the app, or a figure from a statement.',
      },
      {
        image: 'tax-relief-6',
        title: 'Type it in or tag the expense',
        body: `Add a short description, type the amount on the pad, and add receipts to keep the proof. Tag transactions links an expense you already logged and fills both in, or tick several to add them all at once. The free plan tags up to ${PRO_LIMITS.FREE_MAX_TAX_CLAIMS} transactions across your profiles; amounts you type in do not count.`,
      },
      {
        image: 'tax-relief-7',
        title: 'Watch your estimate',
        body: 'The top of the page adds up what you have claimed. With Pro, once you add your income under Income & tax paid, it also works out your estimated refund or tax to pay, and how much the reliefs saved you.',
      },
      {
        image: 'tax-relief-8',
        title: 'Open the filing checklist',
        body: 'At the bottom of the page, with the form you file and its due date.',
      },
      {
        image: 'tax-relief-9',
        title: 'File step by step',
        body: 'The checklist walks through the tax site, says what to gather, and can remind you before the deadline. Copy filing summary (Pro) gives you every figure to type in. Mark as filed when you are done.',
      },
    ],
  },
];
