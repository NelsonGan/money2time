import type { Tutorial, TutorialStep } from './types';

const server = 'https://mcp.money2time.com/mcp';

function capture(name: string, height: number) {
  return {
    image: null,
    screenshot: {
      url: `https://media.money2time.com/guides/mcp/2026-12-17/${name}.webp`,
      height,
      width: 390,
    },
  };
}

function assistantGuide(name: string, steps: TutorialStep[]): Tutorial {
  return {
    id: `connect-${name.toLowerCase()}`,
    category: 'data',
    assistant: name,
    title: `Connect ${name}`,
    summary: `Connect Money2Time on the ${name} website using your phone’s browser.`,
    keywords: ['MCP', 'AI', 'assistant', 'connector', 'plugin', 'OAuth'],
    pro: true,
    steps: [
      ...steps,
      {
        ...capture('sign-in', 446),
        title: 'Sign in to Money2Time',
        body: 'When mcp.money2time.com opens, sign in with your Cloud Sync account. If you’re already signed in, check the email on the next screen.',
      },
      {
        ...capture('access', 730),
        title: 'Choose your access level',
        body: `Check that the destination belongs to ${name}.${name === 'Claude' ? '' : ' The example shows Claude.'} Select Read only to share all personal Cloud Sync records without allowing edits. If you agree, tap Allow access and ask ${name} for your Money2Time balances.`,
      },
    ],
  };
}

const RESTORE_KEYWORDS = [
  'restore purchase',
  'transfer purchase',
  'subscription',
  'lifetime',
  'new phone',
  'reinstall',
  'lost pro',
  'already paid',
];

/** Getting Pro back from the store it was bought in: the same steps on each platform. */
function restoreGuide({
  phone,
  store,
  account,
  keywords,
}: {
  phone: 'iPhone' | 'Android';
  store: string;
  account: string;
  keywords: string[];
}): Tutorial {
  const slug = phone.toLowerCase();
  return {
    id: `restore-pro-on-${slug}`,
    category: 'data',
    title: `Restore Pro on ${phone}`,
    summary: `Bought Pro on ${phone === 'iPhone' ? 'an iPhone' : 'Android'} before? Get it back after a reinstall or on a new phone, free.`,
    keywords: [...RESTORE_KEYWORDS, ...keywords],
    steps: [
      {
        image: `restore-purchase-${slug}-1`,
        title: 'Open Upgrade to Pro',
        body: `First check that ${store} is signed in to the ${account} that bought Pro. Then open Money2Time, go to Settings and tap Upgrade to Pro, or the sale banner in its place.`,
      },
      {
        image: `restore-purchase-${slug}-2`,
        title: 'Tap Restore Purchases',
        body: `It is at the bottom of the page. You are not charged, and it works for subscriptions and Lifetime. If it finds nothing, the subscription may have ended, or Pro was bought with another account or on the other kind of phone.`,
      },
      {
        image: 'move-pro-1',
        title: 'Using two phones?',
        body: 'Restoring moves Pro to this phone, and the other one loses it. To keep Pro on both, turn on Cloud Sync on each with the same account. It also works between iPhone and Android.',
      },
    ],
  };
}

export const DATA_TUTORIALS: Tutorial[] = [
  {
    id: 'backup',
    category: 'data',
    title: 'Back up and restore',
    summary: 'Your data lives on your phone. This is how it survives a new one.',
    keywords: [
      'backup',
      'restore',
      'icloud',
      'google drive',
      'export',
      'new phone',
      'excel',
      'json',
    ],
    steps: [
      {
        image: 'backup-1',
        title: 'Open Data Management',
        body: 'Settings, then Data Management. Everything about getting data in and out is here.',
      },
      {
        image: 'backup-2',
        title: 'Turn on automatic backups',
        body: 'About once a day, in the background, and again when you open the app if the last one is old. Where to save picks Google Drive or this device, and iCloud Drive on an iPhone, which uses the account already on it. Google Drive asks you to sign in once.',
      },
      {
        image: 'backup-3',
        title: 'Restore from the list',
        body: 'The last 10 backups are kept with their date and size. Tap one to restore it or delete it.',
      },
      {
        image: 'backup-4',
        title: 'Keep your own copy',
        body: 'Export Database writes one file with everything, photos included, that you can save anywhere. That is the file Import Money2Time Backup reads, and it lets you choose what to restore.',
      },
      {
        image: 'backup-5',
        title: 'Or export to a spreadsheet',
        body: 'Export to Excel gives you transactions, accounts, categories, and recurring rules as sheets you can open in Excel, Numbers, or Google Sheets.',
      },
    ],
  },
  restoreGuide({
    phone: 'iPhone',
    store: 'the App Store',
    account: 'Apple Account',
    keywords: ['ios', 'ipad', 'apple id', 'apple'],
  }),
  restoreGuide({
    phone: 'Android',
    store: 'Google Play',
    account: 'Google account',
    keywords: ['play store', 'google', 'samsung', 'pixel'],
  }),
  {
    id: 'pro-on-iphone-and-android',
    category: 'data',
    title: 'Pro on iPhone and Android',
    summary: 'Bought Pro on one and switched to the other? Cloud Sync brings it along, both ways.',
    keywords: [
      ...RESTORE_KEYWORDS,
      'move pro',
      'ios to android',
      'android to ios',
      'switch phone',
      'cross platform',
      'app store',
      'google play',
    ],
    steps: [
      {
        image: 'move-pro-1',
        title: 'Start on the phone with Pro',
        body: 'The App Store and Google Play do not share purchases, so Restore Purchases cannot do this. Cloud Sync can. On the phone that has Pro, open Settings and tap Cloud Sync.',
      },
      {
        image: 'move-pro-2',
        title: 'Sign in with Google or email',
        body: 'Both work on iPhone and Android; Continue with Apple is only on iPhone. Already signed in with Apple? On Android, continue with email and use the address shown in Settings on your iPhone.',
      },
      {
        image: 'move-pro-3',
        title: 'Turn on Cloud Sync',
        body: 'Signing in does not start it, so tap Turn on Cloud Sync and wait until it says Synced.',
      },
      {
        image: 'move-pro-4',
        title: 'Do the same on the other phone',
        body: 'Open Settings, then Cloud Sync, sign in with the same account and turn it on. Do not buy Pro again: it unlocks once this phone has synced.',
      },
      {
        image: 'move-pro-5',
        title: 'Keep the right data',
        body: 'You only see this if this phone and the cloud both have entries, so check the counts. Use cloud replaces the data on this phone, which is backed up first. Choosing This phone replaces the cloud copy on every phone.',
      },
      {
        image: 'move-pro-6',
        title: 'Both phones have Pro',
        body: 'Look for the PRO badge in Settings. Stay signed in on the phone that bought Pro, even if you stop using it: signing out there takes Pro off the other phone. A subscription is still canceled in the store where you bought it.',
      },
    ],
  },
  {
    id: 'import-data',
    category: 'data',
    title: 'Bring in your existing data',
    summary: 'From a bank statement, another app, or a Money2Time backup.',
    keywords: [
      'import',
      'statement',
      'bank',
      'money manager',
      'mmbak',
      'mmbackup',
      'csv',
      'pdf',
      'migrate',
    ],
    steps: [
      {
        image: 'import-data-1',
        title: 'Open Statement Import',
        body: 'Settings, then Statement Import. This turns a bank statement into transactions.',
      },
      {
        image: 'import-data-2',
        title: 'Copy the prompt',
        body: 'Tap Copy Prompt, then open Claude, ChatGPT, or Gemini and attach your statement. Your statement never goes through us.',
      },
      {
        image: 'import-data-3',
        title: 'Paste the result back',
        body: 'Copy the JSON the assistant gives you and tap Paste from Clipboard. Match each statement account to one of yours, then untick anything you do not want in the preview.',
      },
      {
        image: 'import-data-4',
        title: 'Coming from another app?',
        body: 'Data Management imports a Money Manager .mmbak file: its accounts, categories, entries, and recurring rules replace yours, while your settings and hourly value stay. Back up first.',
      },
    ],
  },
  {
    id: 'web-dashboard',
    category: 'data',
    title: 'See your data on a computer',
    summary:
      'Open the Web Dashboard on a big screen. Your phone sends the data straight to the browser.',
    keywords: ['web', 'computer', 'desktop', 'browser', 'laptop', 'pc', 'mac', 'dashboard', 'qr'],
    steps: [
      {
        image: 'web-dashboard-1',
        title: 'Open Web Dashboard',
        body: 'Settings, then Web Dashboard, under DATA.',
      },
      {
        image: 'web-dashboard-2',
        title: 'Open the site on your computer',
        body: 'Go to app.money2time.com in a browser. It shows a code to scan. Nothing is stored online and there is no account.',
      },
      {
        image: 'web-dashboard-3',
        title: 'Scan and link',
        body: 'Tap Link a device, scan the code, check it matches the computer, and click Link there too. The browser gets your data while this screen stays open, and Allow changes lets it edit entries.',
      },
    ],
  },
  {
    id: 'app-lock',
    category: 'data',
    title: 'Lock the app with Face ID',
    summary: 'Ask for your face or fingerprint before the app opens.',
    pro: true,
    keywords: ['lock', 'face id', 'touch id', 'privacy', 'passcode', 'biometric', 'security'],
    steps: [
      {
        image: 'app-lock-1',
        title: 'Open App Lock',
        body: 'Settings, then App Lock, under PREFERENCES.',
      },
      {
        image: 'app-lock-2',
        title: 'Turn on Require unlock',
        body: 'From then on the app asks for Face ID, Touch ID, or your device passcode before it shows anything. Lock after sets how long it can sit in the background first.',
      },
    ],
  },
  assistantGuide('Claude', [
    {
      ...capture('claude-add', 188),
      title: 'Open Your plugins in Claude',
      body: 'Turn on Cloud Sync with Pro and wait for it to finish. Open this website in your phone’s browser, sign in and tap Add.',
      website: 'https://claude.ai/plugins/yours',
    },
    {
      ...capture('claude-menu', 154),
      title: 'Add a custom connector',
      body: 'Choose Add custom connector from the Add menu.',
    },
    {
      ...capture('claude-url', 589),
      title: 'Enter the server URL',
      body: `Paste ${server} into Server URL. Review the warning and tap Continue if you trust the connector. If prompted, name it Money2Time and tap Connect.`,
    },
  ]),
  assistantGuide('ChatGPT', [
    {
      ...capture('chatgpt-add', 178),
      title: 'Open Plugins in ChatGPT',
      body: 'Turn on Cloud Sync with Pro and wait for it to finish. Open this website in your phone’s browser, sign in and tap Add.',
      website: 'https://chatgpt.com/plugins',
    },
    {
      ...capture('chatgpt-menu', 199),
      title: 'Add a custom server',
      body: 'Choose Add custom MCP server from the Add menu.',
    },
    {
      ...capture('chatgpt-url', 448),
      title: 'Enter the name and URL',
      body: `Enter Money2Time under Name, choose Server URL and paste ${server}. Leave Authentication set to OAuth.`,
    },
    {
      ...capture('chatgpt-review', 349),
      title: 'Review the risks',
      body: 'Scroll down and read the warning. If you agree, tick I understand and want to continue, then tap Create as a plugin. Choose Connect if prompted.',
    },
  ]),
  assistantGuide('Gemini', [
    {
      ...capture('gemini-add', 223),
      title: 'Open Connectors in Gemini',
      body: 'Turn on Cloud Sync with Pro and wait for it to finish. Open this website in your phone’s browser, sign in and tap + at the top right.',
      website: 'https://gemini.google.com/customize/connectors',
    },
    {
      ...capture('gemini-url', 448),
      title: 'Enter the server URL',
      body: `Paste ${server} into MCP Server URL. Check that it ends in /mcp, then tap Next.`,
    },
    {
      ...capture('gemini-review', 376),
      title: 'Review the permissions',
      body: 'Check the server address and Google account, then scroll through the permissions. If you agree, tick the box and tap Connect.',
    },
  ]),
];
