"use client";

import { useMemo, useState } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";

import { BIG_MAC_DATE, BIG_MAC_SOURCE, BIG_MAC_SOURCE_URL } from "@/lib/bigmac.generated";
import {
  ELECTRICITY_DATE,
  ENERGY_SOURCE,
  ENERGY_SOURCE_URL,
  KWH_UNIT,
  PETROL_DATE,
} from "@/lib/energy.generated";
import { Dropdown } from "@/components/dropdown";
import { EVENTS, track } from "@/lib/analytics";
import { countryNamer, type CountryCode } from "@/lib/countries";
import { currencyOptions } from "@/lib/money";
import { COMPARABLE_MARKETS, comparableMarket, type ComparableMarket } from "@/lib/wages";

/** The three things priced, as the work each one takes. */
const PRICED = ["workPerBigMac", "workPerLitre", "workPer100kWh"] as const;
/** The arithmetic behind them. */
const PLAIN = ["payPerHour", "payPerHourUsd", "bigMacsPerMonth"] as const;

export function HoursComparison({
  baseCode,
  initialCompareCode,
}: {
  baseCode: CountryCode;
  initialCompareCode: CountryCode;
}) {
  const locale = useLocale();
  const format = useFormatter();
  const t = useTranslations("costInHours");
  const units = useTranslations("home.units");
  const [compareCode, setCompareCode] = useState<CountryCode>(initialCompareCode);

  const nameOf = useMemo(() => countryNamer(locale), [locale]);
  const base = comparableMarket(baseCode) as ComparableMarket;
  const compare = comparableMarket(compareCode) as ComparableMarket;
  const columns = [base, compare];

  const money = (value: number, of: { currency: string; decimals: 0 | 2 }) =>
    format.number(value, currencyOptions(of, value));

  const usd = (value: number) =>
    format.number(value, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    });

  const duration = (minutes: number) =>
    minutes < 60
      ? units("min", { value: format.number(Math.round(minutes)) })
      : units("hours", {
          value: format.number(minutes / 60, { maximumFractionDigits: 1 }),
        });

  /** The work a thing takes and the price behind it. A gap in the sources stays a gap, never a zero. */
  const priced = (key: (typeof PRICED)[number], { country, ...of }: ComparableMarket) => {
    const [minutes, price] = {
      workPer100kWh: [of.minutesPerKwhUnit, of.electricity],
      workPerBigMac: [of.minutesPerBigMac, of.bigMac],
      workPerLitre: [of.minutesPerLitre, of.petrol],
    }[key];
    return minutes && price ? { minutes, price: money(price, country) } : null;
  };

  const plain = (key: (typeof PLAIN)[number], of: ComparableMarket) => {
    if (key === "payPerHour") return money(of.hourly, of.country);
    if (key === "payPerHourUsd") return of.hourlyUsd ? usd(of.hourlyUsd) : "—";
    return of.bigMacsPerMonth ? format.number(Math.round(of.bigMacsPerMonth)) : "—";
  };

  /** One scale for every bar in the table: the longest runs the width of its column. */
  const longest = Math.max(
    ...columns.flatMap((column) => PRICED.map((key) => priced(key, column)?.minutes ?? 0)),
  );

  const options = COMPARABLE_MARKETS.map(({ country }) => ({
    label: nameOf(country.code),
    value: country.code,
  }));

  return (
    <>
      {/* Two columns at every width: a row's name sits on a line of its own above its figures. */}
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">{t("compare.caption")}</caption>
        <thead>
          <tr className="align-top">
            {columns.map((column, index) => (
              <th key={index} scope="col" className="pr-4 pb-10 font-normal sm:pr-10">
                {index === 1 ? (
                  <Dropdown
                    ariaLabel={t("compare.with")}
                    className="country-picker -ml-2 sm:-ml-2.5"
                    options={options}
                    value={compareCode}
                    onChange={(nextCode) => {
                      if (nextCode === compareCode) return;
                      track(EVENTS.costComparisonChanged, {
                        baseCountry: baseCode,
                        fromCountry: compareCode,
                        toCountry: nextCode,
                      });
                      setCompareCode(nextCode);
                    }}
                  />
                ) : (
                  <span className="country">{nameOf(column.country.code)}</span>
                )}
                <span className="mt-2 block">
                  {money(column.wage.amount, column.country)} {t(`periods.${column.wage.period}`)}
                </span>
                <span className="mt-1 block text-[15px] text-foreground-soft">
                  {t(`measures.${column.wage.measure}`)}, {t(`scopes.${column.wage.scope}`)}.{" "}
                  <a
                    href={column.wage.sourceUrl}
                    rel="nofollow noopener"
                    target="_blank"
                    className="link"
                  >
                    {column.wage.source}
                  </a>
                  , {column.wage.year}
                </span>
              </th>
            ))}
          </tr>
        </thead>

        {PRICED.map((key) => (
          <tbody key={key} className="border-t border-border">
            <tr>
              <th scope="rowgroup" colSpan={2} className="pt-6 font-medium">
                {t(`metrics.${key}`, { kwh: KWH_UNIT })}
              </th>
            </tr>
            <tr className="align-top">
              {columns.map((column, index) => {
                const cell = priced(key, column);
                return (
                  <td key={index} className="pt-3 pr-4 pb-8 sm:pr-10">
                    {cell ? (
                      <>
                        <span className="flex flex-wrap items-baseline gap-x-3">
                          <b className="compare-figure">{duration(cell.minutes)}</b>
                          <span className="text-foreground-soft">{cell.price}</span>
                        </span>
                        <i
                          className="mt-3 block h-6 min-w-0.5 bg-primary transition-[width] duration-500"
                          style={{ width: `${(cell.minutes / longest) * 100}%` }}
                        />
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                );
              })}
            </tr>
          </tbody>
        ))}

        {PLAIN.map((key) => (
          <tbody key={key} className="border-t border-border">
            <tr>
              <th scope="rowgroup" colSpan={2} className="pt-5 font-medium">
                {t(`metrics.${key}`, { kwh: KWH_UNIT })}
              </th>
            </tr>
            <tr>
              {columns.map((column, index) => (
                <td key={index} className="item-title pt-1 pb-5">
                  {plain(key, column)}
                </td>
              ))}
            </tr>
          </tbody>
        ))}
      </table>

      <p className="border-t border-border pt-5 text-[15px] text-foreground-soft">
        {t("compare.priceSource")}{" "}
        <a href={BIG_MAC_SOURCE_URL} rel="nofollow noopener" target="_blank" className="link">
          {BIG_MAC_SOURCE}
        </a>
        , {BIG_MAC_DATE}.{" "}
        <a href={ENERGY_SOURCE_URL} rel="nofollow noopener" target="_blank" className="link">
          {ENERGY_SOURCE}
        </a>
        , {PETROL_DATE} / {ELECTRICITY_DATE}.
      </p>
    </>
  );
}
