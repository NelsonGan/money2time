import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";

import { StoreButtons } from "@/app/store-buttons";
import { figureEms } from "@/lib/figure";
import { useMoney } from "@/lib/money";

/** The app's own price in both numbers, each on its own colour. */
export function Closing() {
  const t = useTranslations("home.closing");
  const money = useMoney();
  const price = money.amount(0);
  const hours = money.duration(0);

  return (
    <section
      className="closing"
      style={{ "--ems": Math.max(figureEms(price), figureEms(hours)) } as CSSProperties}
    >
      <div className="closing-half on-ink">
        <p className="figure" aria-hidden="true">
          {price}
        </p>
        <div className="mt-auto">
          <h2 className="heading max-w-[11em]">{t("title")}</h2>
          <p className="lead mt-5">{t("body")}</p>
        </div>
      </div>

      <div className="closing-half on-time">
        <p className="figure" aria-hidden="true">
          {hours}
        </p>
        <div className="mt-auto">
          <ul className="mb-9 divide-y divide-white/30 border-y border-white/30 text-[clamp(18px,1.5vw,22px)] font-medium">
            {(["onDevice", "noBank", "quick"] as const).map((fact) => (
              <li key={fact} className="py-3.5">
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
