"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Roll } from "@/components/home/roll";
import { figureEms } from "@/lib/figure";
import { LINE_HOURS, useMoney, type PriceKey } from "@/lib/money";

/** Cheapest first in every market, so running through them only ever climbs. */
const THINGS: readonly PriceKey[] = ["coffee", "lunch", "tshirt", "groceries", "flight", "rent"];

/**
 * The page's opening, and the product in one line: a price on the left, the
 * same price in working hours on the right, and the app that does it between
 * them. Behind the app a field of time rises with the hours, on the scale the
 * bars further down use: a sliver for a coffee, and the rent fills it. It runs
 * up from one to the other once, then stays put; picking something from the
 * list shows that instead.
 */
export function TwoNumbers({
  title,
  phone,
  get,
}: {
  title: ReactNode;
  phone: ReactNode;
  get: ReactNode;
}) {
  const names = useTranslations("home.ticker");
  const t = useTranslations("home.cost");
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

  // On a phone the list is one line that scrolls, so it follows what is shown.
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
    level: Math.min(1, money.hoursFor(money.prices[key]) / LINE_HOURS),
    price: money.price(key),
  }));
  const widest = Math.max(
    ...figures.flatMap(({ hours, price }) => [figureEms(hours), figureEms(price)]),
  );

  const { hours, level, price } = figures[index];

  const time = (
    <div className="opening-time">
      <p className="figure opening-hours" aria-hidden="true">
        <Roll text={hours} />
      </p>
      <p className="opening-rate">
        {t("rate", { amount: money.amount(Math.round(money.perHour * 100) / 100) })}
      </p>
      <div className="opening-get">{get}</div>
    </div>
  );

  return (
    <section className="opening-frame">
      <div
        className="opening"
        style={{ "--ems": widest, "--level": level.toFixed(3) } as CSSProperties}
      >
        <div className="opening-title">{title}</div>

        {/* The list says all of this in words. */}
        <p className="figure opening-price" aria-hidden="true">
          <Roll text={price} />
        </p>

        <ul ref={list} className="opening-things">
          {figures.map(({ hours, key, price }, thing) => (
            <li key={key}>
              <button
                type="button"
                aria-pressed={thing === index}
                onClick={() => pick(thing)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") pick(thing);
                }}
              >
                {names(key)}
                <span className="sr-only">
                  : {price}, {hours}
                </span>
              </button>
            </li>
          ))}
        </ul>

        {time}
        {/* The same words in white, seen only where the field has reached them. */}
        <div className="opening-field" aria-hidden="true" inert>
          {time}
        </div>
        <div className="opening-phone">{phone}</div>
      </div>
    </section>
  );
}
