"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Roll } from "@/components/home/roll";
import { figureEms } from "@/lib/figure";
import { useMoney, type PriceKey } from "@/lib/money";

/** Cheapest first in every market, so running through them only ever climbs. */
const THINGS: readonly PriceKey[] = ["coffee", "lunch", "tshirt", "groceries", "flight", "rent"];

/**
 * The page's opening, and the product in one line: a price on the left, the
 * same price in working hours on the right, and the app that does it between
 * them. It runs up from a coffee to the rent once, then stays put; picking
 * something from the list shows that instead.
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

  useEffect(() => {
    if (picked || index === THINGS.length - 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setIndex(index + 1), index === 0 ? 1500 : 850);
    return () => window.clearTimeout(timer);
  }, [index, picked]);

  const pick = (thing: number) => {
    setPicked(true);
    setIndex(thing);
  };

  const figures = THINGS.map((key) => ({
    hours: money.priceDuration(key),
    key,
    price: money.price(key),
  }));
  const widest = Math.max(
    ...figures.flatMap(({ hours, price }) => [figureEms(hours), figureEms(price)]),
  );

  return (
    <section className="opening-frame">
      <div className="opening" style={{ "--ems": widest } as CSSProperties}>
        <div className="opening-title">{title}</div>

        {/* The list says all of this in words. */}
        <p className="figure opening-price" aria-hidden="true">
          <Roll text={figures[index].price} />
        </p>
        <p className="figure opening-hours" aria-hidden="true">
          <Roll text={figures[index].hours} />
        </p>

        <ul className="opening-things">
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
        <p className="opening-rate">
          {t("rate", { amount: money.amount(Math.round(money.perHour * 100) / 100) })}
        </p>

        <div className="opening-get">{get}</div>
        <div className="opening-phone">{phone}</div>
      </div>
    </section>
  );
}
