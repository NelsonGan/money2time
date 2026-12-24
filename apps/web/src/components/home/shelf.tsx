"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Icon } from "@/components/icons";

/** How far apart the row's items are. */
function step(row: HTMLElement) {
  const [first, second] = row.children;
  return second.getBoundingClientRect().left - first.getBoundingClientRect().left;
}

function atEnd(row: HTMLElement) {
  return row.scrollLeft + row.clientWidth > row.scrollWidth - 8;
}

/** A heading over a row that scrolls sideways, with arrows for where there is no trackpad. */
export function Shelf({
  title,
  label,
  className = "",
  onMove,
  children,
}: {
  title: ReactNode;
  /** What the row holds, for a screen reader. */
  label: string;
  className?: string;
  /** The row came to rest with another item at its start. */
  onMove?: (index: number, by: "arrow" | "hand") => void;
  /** The row's `<li>`s. */
  children: ReactNode;
}) {
  const t = useTranslations("home.shelf");
  const row = useRef<HTMLUListElement>(null);
  const first = useRef(0);
  /** The item an arrow is scrolling to, until the row gets there. */
  const goal = useRef<number | null>(null);
  const [ends, setEnds] = useState({ finish: false, start: true });

  const settled = useEffectEvent((index: number) => {
    if (index !== first.current) onMove?.(index, goal.current === null ? "hand" : "arrow");
    first.current = index;
    goal.current = null;
  });

  useEffect(() => {
    const node = row.current;
    if (!node) return;
    let pause = 0;

    const read = () => {
      const start = node.scrollLeft < 8;
      const finish = atEnd(node);
      setEnds((was) => (was.start === start && was.finish === finish ? was : { finish, start }));
    };
    const onScroll = () => {
      read();
      // No `scrollend` in older Safari, so a pause stands in for it.
      window.clearTimeout(pause);
      pause = window.setTimeout(() => {
        // The last few items never reach the start, so the end of the row stands for the last one.
        settled(
          atEnd(node) ? node.childElementCount - 1 : Math.round(node.scrollLeft / step(node)),
        );
      }, 160);
    };

    const resized = new ResizeObserver(read);
    resized.observe(node);
    node.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      resized.disconnect();
      node.removeEventListener("scroll", onScroll);
      window.clearTimeout(pause);
    };
  }, []);

  const move = (by: 1 | -1) => {
    const node = row.current;
    if (!node) return;
    // Counted from where the last press is heading, so quick presses add up.
    const from = goal.current ?? Math.round(node.scrollLeft / step(node));
    const last = Math.ceil((node.scrollWidth - node.clientWidth) / step(node));
    goal.current = Math.min(last, Math.max(0, from + by));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({
      behavior: still ? "instant" : "smooth",
      left: goal.current * step(node),
    });
  };

  const arrow = (by: 1 | -1, disabled: boolean) => (
    <button
      type="button"
      aria-label={t(by === 1 ? "next" : "previous")}
      disabled={disabled}
      onClick={() => move(by)}
      className="grid size-12 place-items-center rounded-full border border-border transition-colors enabled:hover:border-foreground disabled:text-foreground/25"
    >
      <Icon
        name="arrowRight"
        size={20}
        strokeWidth={2}
        className={by === 1 ? undefined : "-scale-x-100"}
      />
    </button>
  );

  return (
    <>
      <div className="flex items-end justify-between gap-8 px-(--gutter)">
        {title}
        {ends.start && ends.finish ? null : (
          <div className="hidden gap-2 sm:flex">
            {arrow(-1, ends.start)}
            {arrow(1, ends.finish)}
          </div>
        )}
      </div>
      {/* In the tab order, so it can be scrolled by key. */}
      <ul ref={row} tabIndex={0} aria-label={label} className={`shelf mt-14 lg:mt-20 ${className}`}>
        {children}
      </ul>
    </>
  );
}
