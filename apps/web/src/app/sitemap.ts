import type { MetadataRoute } from 'next';

import { routing } from '@/i18n/routing';
import { localeAlternates, localizedUrl, type SeoPath } from '@/lib/seo';
import { TUTORIALS } from '@/lib/tutorials';

type Route = {
  path: SeoPath;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;
  lastModified: string;
  priority: number;
};

/** The day every marketing page was redesigned. A page's own later change still counts. */
const REDESIGNED = '2026-12-24';

/** Baseline date for tutorials without a newer content update. */
const TUTORIALS_UPDATED = '2026-08-27';
const TUTORIAL_UPDATED_DATES: Record<string, string> = {
  'connect-claude': '2026-12-17',
  'connect-gemini': '2026-12-17',
  'connect-chatgpt': '2026-12-17',
  accounts: '2026-12-23',
  albums: '2026-12-06',
  'app-lock': '2026-12-23',
  automations: '2026-12-23',
  backup: '2026-12-23',
  budgets: '2026-12-26',
  'bulk-edit': '2026-12-06',
  calendar: '2026-12-23',
  categories: '2026-12-23',
  'change-how-it-looks': '2026-12-23',
  'change-the-bottom-bar': '2026-12-23',
  'credit-cards': '2026-12-23',
  'financial-month': '2026-12-23',
  'find-a-transaction': '2026-12-23',
  'find-your-way-around': '2026-12-26',
  'fix-a-balance': '2026-12-06',
  'getting-started': '2026-12-26',
  'import-data': '2026-12-23',
  insights: '2026-12-26',
  investments: '2026-12-28',
  'instalment-plans': '2026-12-23',
  loans: '2026-12-23',
  'log-an-expense': '2026-12-23',
  'log-by-voice': '2026-12-23',
  'log-from-bank-notifications': '2026-12-12',
  'multi-currency': '2026-12-24',
  notifications: '2026-12-23',
  recurring: '2026-12-28',
  reimbursements: '2026-12-23',
  'pro-on-iphone-and-android': '2026-12-26',
  'restore-pro-on-android': '2026-12-23',
  'restore-pro-on-iphone': '2026-12-23',
  review: '2026-12-17',
  'scan-a-receipt': '2026-12-24',
  'see-prices-in-hours': '2026-12-24',
  'settle-up': '2026-12-23',
  'spending-map': '2026-12-23',
  'split-a-bill': '2026-12-23',
  'split-a-trip': '2026-12-16',
  'split-costs-in-a-group': '2026-12-16',
  'tax-relief': '2026-12-27',
  'the-add-button': '2026-12-23',
  transfers: '2026-12-23',
  'update-your-pay': '2026-12-24',
  'web-dashboard': '2026-12-23',
  widgets: '2026-10-02',
  goals: '2026-12-23',
  items: '2026-12-23',
  sentiment: '2026-12-23',
  'split-by-item': '2026-12-23',
};

const routes: Route[] = [
  {
    path: '',
    changeFrequency: 'monthly',
    lastModified: '2026-12-25',
    priority: 1,
  },
  {
    path: '/tutorials',
    changeFrequency: 'monthly',
    lastModified: '2026-12-23',
    priority: 0.9,
  },
  ...TUTORIALS.map(
    (tutorial): Route => ({
      path: `/tutorials/${tutorial.id}`,
      changeFrequency: 'monthly',
      lastModified: TUTORIAL_UPDATED_DATES[tutorial.id] ?? TUTORIALS_UPDATED,
      priority: 0.7,
    }),
  ),
  {
    path: '/cost-in-hours',
    changeFrequency: 'monthly',
    lastModified: '2026-08-19',
    priority: 0.8,
  },
  {
    path: '/statements-import',
    changeFrequency: 'monthly',
    lastModified: '2026-06-03',
    priority: 0.7,
  },
  {
    path: '/contact',
    changeFrequency: 'yearly',
    lastModified: '2026-06-03',
    priority: 0.5,
  },
  {
    path: '/assistants',
    changeFrequency: 'monthly',
    lastModified: '2026-12-24T06:00:00.000Z',
    priority: 0.6,
  },
  {
    path: '/privacy',
    changeFrequency: 'yearly',
    lastModified: '2026-12-17',
    priority: 0.3,
  },
  {
    path: '/terms',
    changeFrequency: 'yearly',
    lastModified: '2026-12-28',
    priority: 0.3,
  },
  {
    path: '/data-deletion',
    changeFrequency: 'yearly',
    lastModified: '2026-11-15',
    priority: 0.3,
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.flatMap(({ changeFrequency, lastModified, path, priority }) => {
    return routing.locales.map((locale) => ({
      url: localizedUrl(path, locale),
      lastModified: new Date(lastModified > REDESIGNED ? lastModified : REDESIGNED),
      changeFrequency,
      priority,
      images: path === '' ? [localizedUrl('/opengraph-image', locale)] : undefined,
      alternates: {
        languages: localeAlternates(path),
      },
    }));
  });
}
