import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import { HoursComparison } from "@/components/compare/hours-comparison";
import { PageHead } from "@/components/page-head";
import { SiteShell } from "@/components/site-shell";
import { Link } from "@/i18n/navigation";
import { isLocale, type Locale } from "@/i18n/routing";
import { BIG_MAC_DATE, BIG_MAC_SOURCE, BIG_MAC_SOURCE_URL } from "@/lib/bigmac.generated";
import {
  ELECTRICITY_DATE,
  ENERGY_SOURCE,
  ENERGY_SOURCE_URL,
  PETROL_DATE,
} from "@/lib/energy.generated";
import { countryForLocale, countryNamer } from "@/lib/countries";
import { currencyOptions } from "@/lib/money";
import {
  breadcrumbLd,
  jsonLd,
  NO_CARD,
  pageAlternates,
  pageOpenGraph,
  pageTwitter,
  SITE_METADATA_BASE,
} from "@/lib/seo";
import {
  COMPARABLE_MARKETS,
  comparableMarket,
  type ComparableMarket,
  HOURS_PER_WEEK,
  MARKETS_BY_EFFORT,
} from "@/lib/wages";

const PATH = "/cost-in-hours";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/cost-in-hours">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return NO_CARD;
  }

  const t = await getTranslations({ locale, namespace: "metadata.costInHours" });
  const title = t("title");
  const description = t("description");

  return {
    alternates: pageAlternates(PATH, locale),
    description,
    metadataBase: SITE_METADATA_BASE,
    openGraph: pageOpenGraph({
      description: t("openGraphDescription"),
      locale,
      path: PATH,
      title,
    }),
    title,
    twitter: pageTwitter({
      description: t("openGraphDescription"),
      locale,
      title,
    }),
  };
}

export default async function CostInHours({ params }: PageProps<"/[locale]/cost-in-hours">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("costInHours");
  const units = await getTranslations("home.units");
  const format = await getFormatter();

  const base = comparableMarket(countryForLocale(locale).code) as ComparableMarket;
  /** A page comparing a country with itself teaches nothing. */
  const initialCompare = base.country.code === "US" ? "GB" : "US";

  /** The longest bar in the ranking. */
  const slowest = Math.max(...MARKETS_BY_EFFORT.map((row) => row.minutesPerBigMac ?? 0));

  const nameOf = countryNamer(locale);
  const duration = (minutes: number) =>
    minutes < 60
      ? units("min", { value: format.number(Math.round(minutes)) })
      : units("hours", {
          value: format.number(minutes / 60, { maximumFractionDigits: 1 }),
        });

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbLd({
              locale: locale as Locale,
              name: t("title"),
              path: PATH,
            }),
          ),
        }}
      />
      <PageHead title={t("title")} lead={t("intro")} />

      <section className="px-(--gutter) pb-24 lg:pb-36">
        <HoursComparison baseCode={base.country.code} initialCompareCode={initialCompare} />
      </section>

      <section className="border-t border-border py-24 lg:py-36">
        <div className="px-(--gutter)">
          <h2 className="heading">{t("allMarkets.title")}</h2>
          <p className="lead mt-6">{t("allMarkets.intro")}</p>
        </div>

        <div className="mt-14 overflow-x-auto lg:mt-20">
          <table className="ranking w-full min-w-[980px] border-collapse text-left">
            <caption className="sr-only">{t("allMarkets.caption")}</caption>
            <thead>
              <tr className="text-[15px] text-foreground-soft">
                <th scope="col">{t("allMarkets.country")}</th>
                <th scope="col">{t("allMarkets.pay")}</th>
                <th scope="col">{t("allMarkets.basis")}</th>
                <th scope="col">{t("allMarkets.hourly")}</th>
                <th scope="col">{t("metrics.bigMacPrice")}</th>
                <th scope="col">{t("allMarkets.effort")}</th>
              </tr>
            </thead>
            <tbody>
              {MARKETS_BY_EFFORT.map((row) => {
                const amount = (value: number) =>
                  format.number(value, currencyOptions(row.country, value));
                /** The visitor's own country, called out where they can find it. */
                const isBase = row.country.code === base.country.code;

                return (
                  <tr key={row.country.code} aria-current={isBase ? "true" : undefined}>
                    <th scope="row" className="font-semibold">
                      {nameOf(row.country.code)}
                      {isBase ? (
                        <span className="block text-[14px] font-normal text-foreground-soft">
                          {t("allMarkets.youAreHere")}
                        </span>
                      ) : null}
                    </th>
                    <td>
                      <span className="tabular block">{amount(row.wage.amount)}</span>
                      <span className="block text-[14px] text-foreground-soft">
                        {t(`periods.${row.wage.period}`)}
                      </span>
                    </td>
                    <td className="text-[15px] leading-snug">
                      {t(`measures.${row.wage.measure}`)}
                      <span className="block text-[14px] text-foreground-soft">
                        {t(`scopes.${row.wage.scope}`)}, {row.wage.year}
                      </span>
                    </td>
                    <td className="tabular">{amount(row.hourly)}</td>
                    <td className="tabular">{row.bigMac ? amount(row.bigMac) : "—"}</td>
                    <td className="font-semibold text-primary">
                      {row.minutesPerBigMac ? (
                        <span className="flex items-center gap-3">
                          <i
                            className="h-6 bg-current"
                            style={{ width: `${(row.minutesPerBigMac / slowest) * 72}%` }}
                          />
                          <span className="whitespace-nowrap">
                            {duration(row.minutesPerBigMac)}
                          </span>
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-x-16 gap-y-20 border-t border-border px-(--gutter) py-24 lg:grid-cols-2 lg:py-36">
        <section>
          <h2 className="heading">{t("notes.title")}</h2>
          <dl className="mt-10 space-y-7">
            {(["method", "basket", "comparability", "grossPay"] as const).map((note) => (
              <div key={note}>
                <dt className="font-semibold">{t(`notes.${note}.title`)}</dt>
                <dd className="mt-1 max-w-[36em] text-foreground-soft text-pretty">
                  {t(`notes.${note}.body`, { hours: HOURS_PER_WEEK })}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-14 max-w-[36em] text-pretty">{t("cta.body")}</p>
          <Link href="/" className="button mt-5">
            {t("cta.link")}
          </Link>
        </section>

        <section>
          <h2 className="heading">{t("sources.title")}</h2>
          <p className="mt-10 text-foreground-soft">
            {t("sources.bigMac")}{" "}
            <a href={BIG_MAC_SOURCE_URL} rel="nofollow noopener" target="_blank" className="link">
              {BIG_MAC_SOURCE}
            </a>
            , {BIG_MAC_DATE}.
          </p>
          <p className="mt-3 text-foreground-soft">
            {t("sources.energy")}{" "}
            <a href={ENERGY_SOURCE_URL} rel="nofollow noopener" target="_blank" className="link">
              {ENERGY_SOURCE}
            </a>
            , {PETROL_DATE} / {ELECTRICITY_DATE}.
          </p>

          <h3 className="mt-7 font-semibold">{t("sources.wages")}</h3>
          <ul className="mt-2 text-[15px] text-foreground-soft">
            {COMPARABLE_MARKETS.map(({ country: row, wage }) => (
              <li key={row.code} className="py-1">
                {nameOf(row.code)}:{" "}
                <a href={wage.sourceUrl} rel="nofollow noopener" target="_blank" className="link">
                  {wage.source}
                </a>
                , {wage.year}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SiteShell>
  );
}
