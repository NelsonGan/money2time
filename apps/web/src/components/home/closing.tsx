import { useTranslations } from "next-intl";

import { StoreButtons } from "@/app/store-buttons";
import { Dial } from "@/components/home/dial";
import { useMoney } from "@/lib/money";

/** The app's own price in both numbers, over a dial with nothing on it. */
export function Closing() {
  const t = useTranslations("home.closing");
  const money = useMoney();

  return (
    <section className="closing panel on-time">
      <div className="closing-dial" aria-hidden="true">
        <Dial rings={6} />
        <p>{money.amount(0)}</p>
        <p>{money.duration(0)}</p>
      </div>
      <div className="closing-text">
        <h2 className="heading">{t("title")}</h2>
        <p className="lead">{t("body")}</p>
        <StoreButtons location="home_closing" />
      </div>
      <ul>
        {(["onDevice", "noBank", "quick"] as const).map((fact) => (
          <li key={fact}>{t(`facts.${fact}`)}</li>
        ))}
      </ul>
    </section>
  );
}
