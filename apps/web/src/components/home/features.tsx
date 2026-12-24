"use client";

import { useTranslations } from "next-intl";

import { Phone, type Screen } from "@/components/home/phone";
import { Shelf } from "@/components/home/shelf";
import { EVENTS, track } from "@/lib/analytics";

/** The features there is a screen to show for, with that screen. */
const SHOWN = [
  { feature: "insights", screen: "insights" },
  { feature: "budgets", screen: "budgeting" },
  { feature: "commitments", screen: "recurrings" },
  { feature: "split", screen: "splitBill" },
  { feature: "assets", screen: "assets" },
  { feature: "modes", screen: "addExpense" },
] as const satisfies { feature: string; screen: Screen }[];

const LISTED = [
  "calendar",
  "currency",
  "search",
  "receipts",
  "reimbursements",
  "sentiment",
] as const;

/** The rest of the app: six of its screens to look through, and six more things in words. */
export function Features() {
  const t = useTranslations("home.features");
  const tg = useTranslations("screenshotGallery");

  return (
    <section id="features" className="border-t border-border py-24 lg:py-36">
      <Shelf
        title={<h2 className="heading max-w-[11em]">{t("title")}</h2>}
        label={tg("ariaLabel")}
        className="screens"
        onMove={(index, by) =>
          track(EVENTS.carouselSlideChanged, {
            index,
            method: by === "arrow" ? "tap" : "swipe",
            screenshot: SHOWN[index].screen,
          })
        }
      >
        {SHOWN.map(({ feature, screen }) => (
          <li key={feature}>
            <div className="screens-view">
              <Phone screen={screen} />
            </div>
            <h3 className="item-title mt-7">{t(`${feature}.title`)}</h3>
            <p className="mt-2 max-w-[22em] pr-6 text-foreground-soft text-pretty">
              {t(`${feature}.body`)}
            </p>
          </li>
        ))}
      </Shelf>

      <dl className="mt-20 grid gap-x-12 gap-y-10 px-(--gutter) sm:grid-cols-2 lg:mt-28 lg:grid-cols-3">
        {LISTED.map((feature) => (
          <div key={feature} className="border-t border-border pt-5">
            <dt className="item-title">{t(`${feature}.title`)}</dt>
            <dd className="mt-2 max-w-[27em] text-foreground-soft text-pretty">
              {t(`${feature}.body`)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
