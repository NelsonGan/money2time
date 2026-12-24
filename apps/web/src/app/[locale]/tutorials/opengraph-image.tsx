import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";

import { isLocale, type Locale, routing } from "@/i18n/routing";
import { OG_CONTENT_TYPE, OG_SIZE, ogFonts, OgGuide, tutorialShotAsset } from "@/lib/og";
import { cachedCard, cardNotFound, type DrawnCard } from "@/lib/og-cache";
import { getTutorial } from "@/lib/tutorials";

export const alt = "Money2Time tutorials";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** The guide whose first picture stands for them all: reading prices in hours. */
const COVER = getTutorial("see-prices-in-hours")?.steps.find((step) => step.image)?.image;

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return cardNotFound();
  }

  return cachedCard(`${locale}/tutorials`, () => draw(locale));
}

async function draw(locale: Locale): Promise<DrawnCard> {
  const t = await getTranslations({ locale, namespace: "tutorials" });
  const title = t("title");
  const intro = t("intro");

  const [{ complete, fonts }, screenshot] = await Promise.all([
    ogFonts([title, intro].join(""), locale),
    COVER ? tutorialShotAsset(COVER) : undefined,
  ]);

  const image = new ImageResponse(<OgGuide title={title} body={intro} screenshot={screenshot} />, {
    ...size,
    fonts,
  });

  return { complete, image };
}
