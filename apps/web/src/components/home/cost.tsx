"use client";

import { useState, type CSSProperties } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";

import { figureEms } from "@/lib/figure";
import { LINE_HOURS, marketFor, useMoney, type PriceKey } from "@/lib/money";

/** From here up the label sits on the bar instead of after it. */
const ROOMY_HOURS = 4;

/** What a phone leaves out: the rest already say it, from the cheapest to the dearest. */
const EXTRA: readonly PriceKey[] = ["iceCream", "cinema", "pizza", "beers", "dogFood", "gym"];

/** The hours marked along the top. */
const MARKS = [4, 8, 12] as const;

/**
 * Prices drawn as the time they take, hour by hour and on one scale. A line
 * holds fourteen hours and what takes longer folds onto the next, so a coffee
 * is a sliver and the rent a block. The visitor's own pay redraws it.
 */
export function Cost() {
  const t = useTranslations("home.cost");
  const names = useTranslations("home.ticker");
  const units = useTranslations("home.units");
  const title = useTranslations("common.footer")("costInHours");
  const format = useFormatter();
  const { prices, takeHome: usual } = marketFor(useLocale());
  const [takeHome, setTakeHome] = useState(usual);
  const money = useMoney(takeHome);

  /** A step people recognise: 20, 200, 2,000, whatever suits the currency. */
  const step = 10 ** Math.floor(Math.log10(usual)) / 50;

  const things = (Object.keys(prices) as PriceKey[]).sort((a, b) => prices[a] - prices[b]);

  return (
    <section className="cost">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-10 px-(--gutter)">
        <h2 className="heading">{title}</h2>

        <div className="grid w-full gap-x-6 gap-y-1 sm:w-[440px]">
          <label htmlFor="pay" className="text-foreground-soft">
            {t("pay")}
          </label>
          <output htmlFor="pay" className="col-start-2 text-right text-foreground-soft">
            {t("rate", { amount: money.amount(Math.round(money.perHour * 100) / 100) })}
          </output>
          <span className="tabular text-[clamp(34px,3.2vw,46px)] leading-tight font-semibold tracking-[-0.04em]">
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

      <dl className="cost-list mt-12 pl-(--gutter) sm:mt-20 lg:mt-28">
        {things.map((key, index) => {
          const hours = money.hoursFor(prices[key]);
          const label = money.priceDuration(key);
          const lines = Math.floor(hours / LINE_HOURS);

          return (
            <div key={key} className="cost-row" data-extra={EXTRA.includes(key) || undefined}>
              <dt>{names(key)}</dt>
              <dd className="tabular text-foreground-soft">{money.price(key)}</dd>
              <dd
                className="cost-bar"
                data-size={lines ? "folded" : hours >= ROOMY_HOURS ? "roomy" : undefined}
                style={
                  {
                    "--ems": figureEms(label),
                    "--lines": lines,
                    "--rest": (hours / LINE_HOURS - lines).toFixed(4),
                  } as CSSProperties
                }
              >
                {index === 0
                  ? MARKS.map((mark) => (
                      <span
                        key={mark}
                        aria-hidden="true"
                        className="cost-mark"
                        style={{ left: `${(mark / LINE_HOURS) * 100}%` }}
                      >
                        {units("hours", { value: format.number(mark) })}
                      </span>
                    ))
                  : null}
                <i />
                <b>{label}</b>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
