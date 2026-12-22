import type { MetadataRoute } from "next";

import { routing } from "@/i18n/routing";
import { localeAlternates, localizedUrl, type SeoPath } from "@/lib/seo";
import { TUTORIALS } from "@/lib/tutorials";

type Route = {
  path: SeoPath;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  lastModified: string;
  priority: number;
};

/** Baseline date for tutorials without a newer content update. */
const TUTORIALS_UPDATED = "2026-08-27";
const TUTORIAL_UPDATED_DATES: Record<string, string> = {
  "connect-claude": "2026-12-17",
  "connect-gemini": "2026-12-17",
  "connect-chatgpt": "2026-12-17",
  accounts: "2026-12-06",
  albums: "2026-12-06",
  "app-lock": "2026-12-06",
  automations: "2026-12-06",
  backup: "2026-12-06",
  budgets: "2026-12-06",
  "bulk-edit": "2026-12-06",
  calendar: "2026-12-06",
  categories: "2026-12-06",
  "change-how-it-looks": "2026-12-06",
  "change-the-bottom-bar": "2026-12-06",
  "credit-cards": "2026-12-21",
  "financial-month": "2026-12-06",
  "find-a-transaction": "2026-12-06",
  "find-your-way-around": "2026-12-06",
  "fix-a-balance": "2026-12-06",
  "getting-started": "2026-12-06",
  "import-data": "2026-12-06",
  insights: "2026-12-06",
  "instalment-plans": "2026-12-06",
  loans: "2026-12-06",
  "log-an-expense": "2026-12-06",
  "log-by-voice": "2026-12-17",
  "log-from-bank-notifications": "2026-12-12",
  "multi-currency": "2026-12-06",
  notifications: "2026-12-21",
  recurring: "2026-12-06",
  reimbursements: "2026-12-06",
  review: "2026-12-17",
  "scan-a-receipt": "2026-12-12",
  "see-prices-in-hours": "2026-12-22",
  "settle-up": "2026-12-06",
  "spending-map": "2026-12-06",
  "split-a-bill": "2026-12-06",
  "split-a-trip": "2026-12-16",
  "split-costs-in-a-group": "2026-12-16",
  "tax-relief": "2026-12-16",
  "the-add-button": "2026-12-06",
  transfers: "2026-12-06",
  "update-your-pay": "2026-12-22",
  "web-dashboard": "2026-12-07",
  widgets: "2026-10-02",
};

const routes: Route[] = [
  {
    path: "",
    changeFrequency: "monthly",
    lastModified: "2026-11-20",
    priority: 1,
  },
  {
    path: "/tutorials",
    changeFrequency: "monthly",
    lastModified: "2026-12-17",
    priority: 0.9,
  },
  ...TUTORIALS.map(
    (tutorial): Route => ({
      path: `/tutorials/${tutorial.id}`,
      changeFrequency: "monthly",
      lastModified: TUTORIAL_UPDATED_DATES[tutorial.id] ?? TUTORIALS_UPDATED,
      priority: 0.7,
    }),
  ),
  {
    path: "/cost-in-hours",
    changeFrequency: "monthly",
    lastModified: "2026-08-19",
    priority: 0.8,
  },
  {
    path: "/statements-import",
    changeFrequency: "monthly",
    lastModified: "2026-06-03",
    priority: 0.7,
  },
  {
    path: "/contact",
    changeFrequency: "yearly",
    lastModified: "2026-06-03",
    priority: 0.5,
  },
  {
    path: "/assistants",
    changeFrequency: "monthly",
    lastModified: "2026-12-17T06:14:23.000Z",
    priority: 0.6,
  },
  {
    path: "/privacy",
    changeFrequency: "yearly",
    lastModified: "2026-12-17",
    priority: 0.3,
  },
  {
    path: "/terms",
    changeFrequency: "yearly",
    lastModified: "2026-11-15",
    priority: 0.3,
  },
  {
    path: "/data-deletion",
    changeFrequency: "yearly",
    lastModified: "2026-11-15",
    priority: 0.3,
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.flatMap(({ changeFrequency, lastModified, path, priority }) => {
    return routing.locales.map((locale) => ({
      url: localizedUrl(path, locale),
      lastModified: new Date(lastModified),
      changeFrequency,
      priority,
      images:
        path === "" ? [localizedUrl("/opengraph-image", locale)] : undefined,
      alternates: {
        languages: localeAlternates(path),
      },
    }));
  });
}
