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

/** Three ways to log without typing, as three films. One plays at a time, in front of the others. */
export function Logging() {
  const t = useTranslations("home.logging");
  const [active, setActive] = useState<LoggingMethod>("receiptScan");
  const [seen, setSeen] = useState(false);
  /** How much of the film has played, from 0 to 1. */
  const [played, setPlayed] = useState(0);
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

  const show = (method: LoggingMethod) => {
    setActive(method);
    setPlayed(0);
  };

  /** Plays a film from its start, or pauses the one that is playing. */
  const pick = (method: LoggingMethod) => {
    const playing = video.current;
    paused.current = method === active && playing !== null && !playing.paused;
    if (method !== active || !playing) {
      show(method);
      setSeen(true);
    } else if (playing.paused) {
      playing.play().catch(() => {});
    } else {
      playing.pause();
    }
  };

  return (
    <section id="logging" className="panel on-ink logging">
      <h2 className="heading">{t("title")}</h2>

      <ul ref={films} className="shelf films">
        {LOGGING_METHODS.map((method, index) => {
          const film = LOGGING_VIDEOS[method];
          const playing = method === active;

          return (
            <li key={method} data-place={(index - LOGGING_METHODS.indexOf(active) + 3) % 3}>
              {/* For a mouse or a finger. The title below is the same button for everyone else. */}
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => pick(method)}
                className="film"
              >
                {seen && playing ? (
                  <video
                    ref={video}
                    src={film.src}
                    poster={film.poster}
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    onTimeUpdate={({ currentTarget: { currentTime, duration } }) =>
                      setPlayed(duration ? currentTime / duration : 0)
                    }
                    /* No loop: each clip hands over to the next, unless less motion is asked for. */
                    onEnded={() => {
                      if (!prefersStill()) show(nextMethod(active));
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
              <div className="film-text">
                {playing ? <i style={{ scale: `${played} 1` }} /> : null}
                <h3 className="subheading">
                  <button
                    type="button"
                    aria-pressed={playing}
                    onClick={() => pick(method)}
                    className="text-left"
                  >
                    {t(`${method}.title`)}
                  </button>
                </h3>
                <p className="mt-2 max-w-[30em] text-pretty">{t(`${method}.body`)}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
