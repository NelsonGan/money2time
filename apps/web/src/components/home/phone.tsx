import { useLocale, useTranslations } from "next-intl";

import { responsiveMedia } from "@/lib/media";

/** The store captures that show a screen of the app, by the name analytics knows them by. */
const FILES = {
  addExpense: "06-add-expense.webp",
  assets: "03-accounts.webp",
  budgeting: "04-budgeting.webp",
  home: "01-home.webp",
  insights: "05-insights.webp",
  recurrings: "07-recurrings.webp",
  splitBill: "09-split-bill.webp",
} as const;

export type Screen = keyof typeof FILES;

/** A screen of the app, in a phone `--phone` wide (`.phone` in site.css). */
export function Phone({
  screen,
  eager = false,
}: {
  screen: Screen;
  /** In the first view, so worth fetching ahead of the rest of the page. */
  eager?: boolean;
}) {
  const t = useTranslations("screenshotGallery.alts");
  // The app's own languages, so the regional English variants share one set.
  const set = useLocale().split("-")[0];

  return (
    <div className="phone">
      {/* eslint-disable-next-line @next/next/no-img-element -- resized at the edge, see responsiveMedia */}
      <img
        {...responsiveMedia(`/screenshots/${set}/${FILES[screen]}`, 340, 90)}
        alt={t(screen)}
        width={1284}
        height={2778}
        sizes="400px"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        draggable={false}
      />
    </div>
  );
}
