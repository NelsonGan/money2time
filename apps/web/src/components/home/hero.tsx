import { useTranslations } from "next-intl";

import { StoreButtons } from "@/app/store-buttons";
import { Phone } from "@/components/home/phone";
import { TwoNumbers } from "@/components/home/two-numbers";

export function Hero() {
  const t = useTranslations("home.hero");

  return (
    <section className="opening">
      <h1 className="heading">{t("title")}</h1>
      <p className="lead">{t("subtitle")}</p>
      <StoreButtons location="home_hero" />
      <TwoNumbers phone={<Phone screen="home" eager />} />
    </section>
  );
}
