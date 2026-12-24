"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import {
  LOGGING_METHODS,
  LOGGING_VIDEOS,
  type LoggingMethod,
} from "@/components/home/logging-videos";

/** The three run as a loop, so the section plays itself through. */
function nextMethod(current: LoggingMethod): LoggingMethod {
  const index = LOGGING_METHODS.indexOf(current);
  return LOGGING_METHODS[(index + 1) % LOGGING_METHODS.length];
}

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Three ways to log without typing, as three films. One plays at a time. */
export function Logging() {
  const t = useTranslations("home.logging");
  const [active, setActive] = useState<LoggingMethod>("receiptScan");
  const [seen, setSeen] = useState(false);
  const films = useRef<HTMLUListElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** The visitor paused it, so only they start it again. */
  const paused = useRef(false);

  // Nothing downloads or plays until the films are on screen, and the one
  // playing waits while they are off it. Where less motion is asked for, they
  // only play when picked.
  useEffect(() => {
    const node = films.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          video.current?.pause();
        } else if (!prefersStill() && !paused.current) {
          setSeen(true);
          video.current?.play().catch(() => {});
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  /** Plays a film from its start, or pauses the one that is playing. */
  const pick = (method: LoggingMethod) => {
    const playing = video.current;
    paused.current = method === active && playing !== null && !playing.paused;
    if (method !== active || !playing) {
      setActive(method);
      setSeen(true);
    } else if (playing.paused) {
      playing.play().catch(() => {});
    } else {
      playing.pause();
    }
  };

  return (
    <section id="logging" className="border-t border-border py-24 lg:py-36">
      <h2 className="heading max-w-[11em] px-(--gutter)">{t("title")}</h2>

      <ul ref={films} className="shelf mt-14 lg:mt-20">
        {LOGGING_METHODS.map((method) => {
          const film = LOGGING_VIDEOS[method];

          return (
            <li key={method}>
              <button
                type="button"
                aria-pressed={method === active}
                aria-label={t(`${method}.tab`)}
                onClick={() => pick(method)}
                className="block aspect-[9/16] w-full overflow-hidden rounded-[20px] bg-foreground *:size-full *:object-cover"
              >
                {seen && method === active ? (
                  <video
                    ref={video}
                    src={film.src}
                    poster={film.poster}
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    /* No loop: each clip hands over to the next, unless less motion is asked for. */
                    onEnded={() => {
                      if (!prefersStill()) setActive(nextMethod(active));
                    }}
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- the clip's own first frame
                  <img
                    src={film.poster}
                    alt=""
                    width={720}
                    height={1280}
                    loading="lazy"
                    decoding="async"
                  />
                )}
              </button>
              <h3 className="item-title mt-6">{t(`${method}.title`)}</h3>
              <p className="mt-2 max-w-[27em] text-foreground-soft text-pretty">
                {t(`${method}.body`)}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
