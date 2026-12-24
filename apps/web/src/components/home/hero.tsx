import { useTranslations } from "next-intl";

import { StoreButtons } from "@/app/store-buttons";
import { Phone } from "@/components/home/phone";
import { TwoNumbers } from "@/components/home/two-numbers";

export function Hero() {
  const t = useTranslations("home.hero");

  return (
    <TwoNumbers
      title={<h1 className="heading max-w-[9.5em]">{t("title")}</h1>}
      phone={<Phone screen="home" eager />}
      get={
        <>
          <p className="lead">{t("subtitle")}</p>
          <StoreButtons location="home_hero" className="mt-6" />
        </>
      }
    />
  );
}
