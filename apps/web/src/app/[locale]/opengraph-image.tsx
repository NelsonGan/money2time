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

/** The dearest thing on the page, so the dial is full. */
const SUBJECT = "rent";

/** The opening's dial with every tick lit, as one path: `radius` wide to either side of its foot. */
function ticks(radius: number) {
  const rings = 6;
  const pitch = (radius * 0.46) / rings;
  let path = "";
  for (let ring = 0; ring < rings; ring++) {
    const from = radius - pitch * (ring + 0.72);
    const to = radius - pitch * ring;
    for (let tick = 0; tick < 72; tick++) {
      const turn = (Math.PI * (tick + 0.5)) / 72;
      const at = (length: number) =>
        `${(radius - Math.cos(turn) * length).toFixed(1)} ${(radius - Math.sin(turn) * length).toFixed(1)}`;
      path += `M${at(from)}L${at(to)}`;
    }
  }
  return path;
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return cardNotFound();
  }

  return cachedCard(`${locale}/home`, () => draw(locale));
}

/** The top of the home page: a price, the same price in hours, and the dial that joins them. */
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

  const panel = 590;
  const radius = 252;
  /** Under one foot of the dial, clear of the other. */
  const side = 246;
  const figure = Math.min(84, side / Math.max(figureEms(amount), figureEms(duration)));
  const words = OG_SIZE.width - panel - 64 - 40 - 40;

  const image = new ImageResponse(
    <OgBackdrop>
      <div
        style={{
          alignItems: "center",
          backgroundColor: OG_COLORS.panel,
          borderRadius: 32,
          display: "flex",
          flexDirection: "column",
          height: OG_SIZE.height - 64,
          justifyContent: "center",
          position: "absolute",
          right: 32,
          top: 32,
          width: panel,
        }}
      >
        <svg width={radius * 2} height={radius} viewBox={`0 0 ${radius * 2} ${radius}`}>
          <path d={ticks(radius)} stroke={OG_COLORS.time} strokeWidth={2.4} />
        </svg>
        <div
          style={{
            display: "flex",
            fontSize: figure,
            fontWeight: 700,
            justifyContent: "space-between",
            letterSpacing: figure * -0.045,
            lineHeight: 1,
            marginTop: 26,
            whiteSpace: "nowrap",
            width: radius * 2 + 12,
          }}
        >
          <span>{amount}</span>
          <span style={{ color: OG_COLORS.time }}>{duration}</span>
        </div>
      </div>

      <OgWordmark />

      <div
        style={{
          display: "flex",
          fontSize: fitHeadline({ lines: 3, max: 68, min: 34, text: title, width: words * 0.92 }),
          fontWeight: 700,
          letterSpacing: -2,
          lineHeight: 1.1,
          marginTop: "auto",
          width: words,
        }}
      >
        {title}
      </div>
    </OgBackdrop>,
    { ...size, fonts },
  );

  return { complete, image };
}
