"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Ticks } from "@/components/home/dial";
import { LINE_HOURS, marketFor, useMoney, type PriceKey } from "@/lib/money";

/** Enough to go from the cheapest to the dearest without a long list. */
const THINGS: readonly PriceKey[] = [
  "coffee",
  "lunch",
  "tshirt",
  "groceries",
  "fuel",
  "electricity",
  "flight",
  "rent",
];

/**
 * Prices drawn as the time they take, on one scale: a tick for every ten
 * minutes and a new line every twelve hours, so a coffee is a tick and the
 * rent a block of them. The visitor's own pay redraws it.
 */
export function Cost() {
  const t = useTranslations("home.cost");
  const names = useTranslations("home.ticker");
  const title = useTranslations("common.footer")("costInHours");
  const { prices, takeHome: usual } = marketFor(useLocale());
  const [takeHome, setTakeHome] = useState(usual);
  const money = useMoney(takeHome);
  const slider = useRef<HTMLInputElement>(null);

  // It can be dragged before the page's scripts are running, and that drag is never reported.
  useEffect(() => {
    if (slider.current) setTakeHome(Number(slider.current.value));
  }, []);

  /** A step people recognise: 20, 200, 2,000, whatever suits the currency. */
  const step = 10 ** Math.floor(Math.log10(usual)) / 50;

  const things = [...THINGS].sort((a, b) => prices[a] - prices[b]);

  return (
    <section className="cost">
      <div className="cost-pay">
        <h2 className="heading">{title}</h2>

        <div className="mt-8 lg:mt-12">
          <label htmlFor="pay" className="text-foreground-soft">
            {t("pay")}
          </label>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="tabular text-[clamp(32px,3vw,42px)] leading-tight font-medium tracking-[-0.035em]">
              {money.amount(takeHome)}
            </span>
            <output htmlFor="pay" className="text-foreground-soft">
              {t("rate", { amount: money.amount(Math.round(money.perHour * 100) / 100) })}
            </output>
          </div>
          <div className="pay">
            <svg aria-hidden="true">
              <line x1="0" x2="100%" y1="50%" y2="50%" pathLength={72} className="ticks" />
            </svg>
            <input
              ref={slider}
              id="pay"
              type="range"
              // Whole steps either side of the usual pay, so the slider can always return to it.
              min={usual - Math.floor((usual * 0.7) / step) * step}
              max={usual + Math.round((usual * 2) / step) * step}
              step={step}
              value={takeHome}
              aria-valuetext={money.amount(takeHome)}
              onChange={(event) => setTakeHome(Number(event.target.value))}
            />
          </div>
        </div>
      </div>

      <dl className="cost-list">
        {things.map((key) => {
          const lines = money.hoursFor(prices[key]) / LINE_HOURS;

          return (
            <div key={key}>
              <dt>{names(key)}</dt>
              <dd className="tabular text-foreground-soft">{money.price(key)}</dd>
              <dd className="tabular cost-time">{money.priceDuration(key)}</dd>
              <dd aria-hidden="true" className="cost-ticks">
                {Array.from({ length: Math.ceil(lines) }, (_, line) => (
                  <Ticks key={line} lit={Math.min(1, lines - line)} />
                ))}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
