import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";

import { isLocale, type Locale, routing } from "@/i18n/routing";
import { OG_CONTENT_TYPE, OG_SIZE, ogFonts, OgGuide, tutorialShotAsset } from "@/lib/og";
import { cachedCard, cardNotFound, type DrawnCard } from "@/lib/og-cache";
import { getTutorial, TUTORIALS } from "@/lib/tutorials";

export const alt = "Money2Time tutorial";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/**
 * Only the default locale is prerendered. The catalog is written once, in
 * English, so all 32 locales point at this one image rather than at 32
 * identical copies of it — see `tutorialImage` in `lib/seo.ts`.
 */
export function generateStaticParams() {
  return TUTORIALS.map((tutorial) => ({
    locale: routing.defaultLocale,
    slug: tutorial.id,
  }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const tutorial = getTutorial(slug);

  if (!isLocale(locale) || !tutorial) {
    return cardNotFound();
  }

  return cachedCard(`${locale}/tutorials/${tutorial.id}`, () => draw(locale, tutorial));
}

async function draw(
  locale: Locale,
  tutorial: NonNullable<ReturnType<typeof getTutorial>>,
): Promise<DrawnCard> {
  const t = await getTranslations({ locale, namespace: "tutorials" });
  const note = t("stepCount", { count: tutorial.steps.length });

  // The tutorial pages are almost entirely screenshots, so the card shows one.
  const cover = tutorial.steps.find((step) => step.image)?.image;

  const [{ complete, fonts }, screenshot] = await Promise.all([
    ogFonts([note, tutorial.title, tutorial.summary].join(""), locale),
    cover ? tutorialShotAsset(cover) : undefined,
  ]);

  const image = new ImageResponse(
    <OgGuide title={tutorial.title} body={tutorial.summary} note={note} screenshot={screenshot} />,
    { ...size, fonts },
  );

  return { complete, image };
}
