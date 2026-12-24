"use client";

import { useState, type CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";

import { marketFor, useMoney, type PriceKey } from "@/lib/money";

/** From here up the label sits on the bar instead of after it. */
const ROOMY_HOURS = 4;

/**
 * Prices drawn as the time they take: every bar is on one scale, so a coffee
 * is a sliver and the rent runs off the page. The visitor's own pay redraws it.
 */
export function Cost() {
  const t = useTranslations("home.cost");
  const names = useTranslations("home.ticker");
  const title = useTranslations("common.footer")("costInHours");
  const { prices, takeHome: usual } = marketFor(useLocale());
  const [takeHome, setTakeHome] = useState(usual);
  const money = useMoney(takeHome);

  /** A step people recognise: 20, 200, 2,000, whatever suits the currency. */
  const step = 10 ** Math.floor(Math.log10(usual)) / 50;

  const things = (Object.keys(prices) as PriceKey[]).sort((a, b) => prices[a] - prices[b]);

  return (
    <section className="overflow-hidden py-24 lg:py-36">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-10 px-(--gutter)">
        <h2 className="heading">{title}</h2>

        <div className="grid w-full gap-x-6 gap-y-1 sm:w-[440px]">
          <label htmlFor="pay" className="text-foreground-soft">
            {t("pay")}
          </label>
          <output htmlFor="pay" className="col-start-2 text-right text-foreground-soft">
            {t("rate", { amount: money.amount(Math.round(money.perHour * 100) / 100) })}
          </output>
          <span className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">
            {money.amount(takeHome)}
          </span>
          <input
            id="pay"
            type="range"
            // Whole steps either side of the usual pay, so the slider can always return to it.
            min={usual - Math.floor((usual * 0.7) / step) * step}
            max={usual + Math.round((usual * 2) / step) * step}
            step={step}
            value={takeHome}
            aria-valuetext={money.amount(takeHome)}
            onChange={(event) => setTakeHome(Number(event.target.value))}
            className="pay col-span-2 mt-3"
          />
        </div>
      </div>

      <dl className="cost-list mt-14 pl-(--gutter) lg:mt-20">
        {things.map((key) => {
          const hours = money.hoursFor(prices[key]);
          return (
            <div key={key} className="cost-row">
              <dt>{names(key)}</dt>
              <dd className="tabular text-foreground-soft">{money.price(key)}</dd>
              <dd
                className="cost-bar"
                data-roomy={hours >= ROOMY_HOURS || undefined}
                style={{ "--hours": hours.toFixed(3) } as CSSProperties}
              >
                <i />
                <b>{money.priceDuration(key)}</b>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
