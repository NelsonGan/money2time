import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";

import { isLocale, type Locale, routing } from "@/i18n/routing";
import { figureEms } from "@/lib/figure";
import { formatAmount, marketFor, WORK_HOURS_PER_MONTH } from "@/lib/money";
import {
  fitHeadline,
  OG_COLORS,
  OG_CONTENT_TYPE,
  OG_SIZE,
  ogFonts,
  OgBackdrop,
  OgWordmark,
} from "@/lib/og";
import { cachedCard, cardNotFound, type DrawnCard } from "@/lib/og-cache";

export const alt = "Money2Time expense tracker app preview";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** The card prices a weekly grocery run: big enough to be worth a few hours. */
const SUBJECT = "groceries";

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return cardNotFound();
  }

  return cachedCard(`${locale}/home`, () => draw(locale));
}

/** The top of the home page: a price, the same price in hours, and the line that says so. */
async function draw(locale: Locale): Promise<DrawnCard> {
  const [hero, units] = await Promise.all([
    getTranslations({ locale, namespace: "home.hero" }),
    getTranslations({ locale, namespace: "home.units" }),
  ]);

  const market = marketFor(locale);
  const price = market.prices[SUBJECT];
  const hours = price / (market.takeHome / WORK_HOURS_PER_MONTH);

  const title = hero("title");
  const amount = formatAmount(locale, price);
  const duration = units("hours", {
    value: new Intl.NumberFormat(locale, {
      maximumFractionDigits: hours < 10 ? 1 : 0,
    }).format(hours),
  });

  const { complete, fonts } = await ogFonts([title, amount, duration].join(""), locale);

  const width = OG_SIZE.width - 128;
  const figure = Math.min(214, width / (figureEms(amount) + figureEms(duration) + 0.4));

  const image = new ImageResponse(
    <OgBackdrop>
      <OgWordmark />

      <div
        style={{
          alignItems: "center",
          display: "flex",
          flex: 1,
          fontSize: figure,
          fontWeight: 700,
          justifyContent: "space-between",
          letterSpacing: figure * -0.05,
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        <span>{amount}</span>
        <span style={{ color: OG_COLORS.time }}>{duration}</span>
      </div>

      <div
        style={{
          display: "flex",
          fontSize: fitHeadline({ lines: 1, max: 58, min: 34, text: title, width }),
          fontWeight: 700,
          letterSpacing: -2,
          lineHeight: 1.1,
        }}
      >
        {title}
      </div>
    </OgBackdrop>,
    { ...size, fonts },
  );

  return { complete, image };
}
