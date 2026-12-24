"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useFormatter, useTranslations } from "next-intl";

import { Dial } from "@/components/home/dial";
import { Roll } from "@/components/home/roll";
import { figureEms } from "@/lib/figure";
import { LINE_HOURS, useMoney, type PriceKey } from "@/lib/money";

/** Cheapest first in every market, so running through them only ever climbs. */
const THINGS: readonly PriceKey[] = ["coffee", "lunch", "tshirt", "groceries", "flight", "rent"];

/**
 * The page's opening, and the product in one line: a price on one side, the
 * same price in working hours on the other, and a dial of ten-minute ticks
 * that joins the two over the app that does it. It runs up from a coffee to
 * the rent once, then stays put; picking something shows that instead.
 */
export function TwoNumbers({ phone }: { phone: ReactNode }) {
  const names = useTranslations("home.ticker");
  const t = useTranslations("home.cost");
  const units = useTranslations("home.units");
  const format = useFormatter();
  const money = useMoney();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(false);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (picked || index === THINGS.length - 1) return;
    // Where less motion is asked for, straight to where it would come to rest.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = still
      ? window.setTimeout(() => setIndex(THINGS.length - 1), 0)
      : window.setTimeout(() => setIndex(index + 1), index === 0 ? 1500 : 850);
    return () => window.clearTimeout(timer);
  }, [index, picked]);

  // Where the list does not fit it scrolls, so it follows what is shown.
  useEffect(() => {
    const row = list.current;
    const shown = row?.children[index] as HTMLElement | undefined;
    if (!row || !shown) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({
      behavior: still ? "instant" : "smooth",
      left: shown.offsetLeft - (row.clientWidth - shown.offsetWidth) / 2,
    });
  }, [index]);

  const pick = (thing: number) => {
    setPicked(true);
    setIndex(thing);
  };

  const figures = THINGS.map((key) => ({
    hours: money.priceDuration(key),
    key,
    length: money.hoursFor(money.prices[key]),
    price: money.price(key),
  }));
  const widest = Math.max(
    ...figures.flatMap(({ hours, price }) => [figureEms(hours), figureEms(price)]),
  );

  const { hours, key, length, price } = figures[index];
  const rings = Math.ceil(Math.max(...figures.map((figure) => figure.length)) / LINE_HOURS);

  return (
    <div className="scene-frame panel">
      <div
        className="scene"
        style={
          { "--ems": widest, "--level": Math.min(1, length / 72).toFixed(3) } as CSSProperties
        }
      >
        <Dial hours={length} rings={rings} />
        {[3, 6, 9].map((mark) => (
          <span
            key={mark}
            aria-hidden="true"
            className="scene-mark"
            style={{ "--turn": `${mark * 15 - 90}deg` } as CSSProperties}
          >
            {units("hours", { value: format.number(mark) })}
          </span>
        ))}

        <div className="scene-phone">{phone}</div>

        {/* The list says all of this in words. */}
        <div className="scene-side" aria-hidden="true">
          <p className="figure">
            <Roll text={price} />
          </p>
          <p>{names(key)}</p>
        </div>
        <div className="scene-side" aria-hidden="true">
          <p className="figure text-primary">
            <Roll text={hours} />
          </p>
          <p>{t("rate", { amount: money.amount(Math.round(money.perHour * 100) / 100) })}</p>
        </div>

        <ul ref={list} className="scene-things">
          {figures.map((figure, thing) => (
            <li key={figure.key}>
              <button
                type="button"
                aria-pressed={thing === index}
                onClick={() => pick(thing)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") pick(thing);
                }}
              >
                {names(figure.key)}
                <span className="sr-only">
                  : {figure.price}, {figure.hours}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
