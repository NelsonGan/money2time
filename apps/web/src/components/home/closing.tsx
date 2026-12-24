import { useTranslations } from "next-intl";

import { StoreButtons } from "@/app/store-buttons";
import { useMoney } from "@/lib/money";

/** The app's own price, in both numbers. */
export function Closing() {
  const t = useTranslations("home.closing");
  const money = useMoney();

  return (
    <section className="border-t border-border px-(--gutter) py-24 lg:py-36">
      <p className="closing-figures" aria-hidden="true">
        <span>{money.amount(0)}</span>
        <span className="text-primary">{money.duration(0)}</span>
      </p>
      <div className="mt-14 flex flex-wrap items-end justify-between gap-x-12 gap-y-8 lg:mt-20">
        <div>
          <h2 className="heading max-w-[11em]">{t("title")}</h2>
          <p className="lead mt-5">{t("body")}</p>
        </div>
        <div>
          <ul className="mb-8 divide-y divide-border border-y border-border font-medium">
            {(["onDevice", "noBank", "quick"] as const).map((fact) => (
              <li key={fact} className="py-3">
                {t(`facts.${fact}`)}
              </li>
            ))}
          </ul>
          <StoreButtons location="home_closing" />
        </div>
      </div>
    </section>
  );
}
