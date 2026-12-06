import type { Tutorial } from './types';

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
        body: 'Settings, then App Lock, under DATA.',
      },
      {
        image: 'app-lock-2',
        title: 'Turn on Require unlock',
        body: 'From then on the app asks for Face ID, Touch ID, or your device passcode before it shows anything. Lock after sets how long it can sit in the background first.',
      },
    ],
  },
];
