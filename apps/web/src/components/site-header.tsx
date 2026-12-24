"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { Wordmark } from "@/components/brand";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link } from "@/i18n/navigation";
import { EVENTS, trackLeaving } from "@/lib/analytics";
import { downloadTargetFromUserAgent } from "@/lib/platform";

/** On the page they belong to, so plain anchors. */
const SECTIONS = ["logging", "features"] as const;

const PAGES = [
  { href: "/tutorials", key: "tutorials" },
  { href: "/cost-in-hours", key: "costInHours" },
] as const;

/** `withSectionLinks` is on for the landing page, where the anchors resolve. */
export function Header({ withSectionLinks = false }: { withSectionLinks?: boolean }) {
  const t = useTranslations("home.nav");
  const pages = useTranslations("common.footer");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const trackDownload = (placement: "header_desktop" | "header_mobile") => {
    const target = downloadTargetFromUserAgent(window.navigator.userAgent);
    trackLeaving(EVENTS.appDownloadClicked, {
      placement,
      target,
    });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    // The wide layout has no menu and no button to close it with.
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const links = (className: string) => (
    <>
      {(withSectionLinks ? SECTIONS : []).map((section) => (
        <a key={section} href={`#${section}`} onClick={() => setOpen(false)} className={className}>
          {t(section)}
        </a>
      ))}
      {PAGES.map((page) => (
        <Link key={page.key} href={page.href} onClick={() => setOpen(false)} className={className}>
          {pages(page.key)}
        </Link>
      ))}
    </>
  );

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-background transition-colors duration-300 ${
        scrolled && !open ? "border-border" : "border-transparent"
      }`}
    >
      <div className="flex h-[72px] items-center gap-3 px-(--gutter) lg:gap-8">
        <Link href="/" aria-label="Money2Time" className="mr-auto shrink-0">
          <Wordmark className="text-[19px] sm:text-[21px]" />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {links("text-[15px] font-medium transition-opacity hover:opacity-60")}
        </nav>

        <LanguageSwitcher />
        {/* A Route Handler that redirects off-site by user agent, so it has
            to be a real navigation rather than a client-side transition. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/download"
          onClick={() => trackDownload("header_desktop")}
          className="hidden h-10 items-center rounded-full bg-foreground px-5 text-[15px] font-semibold text-background transition-colors hover:bg-foreground/80 sm:flex"
        >
          {t("download")}
        </a>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={open ? t("closeMenu") : t("openMenu")}
          className="-mr-2.5 grid size-11 place-items-center lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            width={24}
            height={24}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            aria-hidden="true"
          >
            {open ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </div>

      {open ? (
        <nav className="absolute inset-x-0 top-full flex h-[calc(100svh-72px)] flex-col overflow-y-auto bg-background px-(--gutter) pt-4 pb-8 lg:hidden">
          {links("heading border-b border-border py-5")}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/download"
            onClick={() => {
              trackDownload("header_mobile");
              setOpen(false);
            }}
            className="mt-auto flex h-14 shrink-0 items-center justify-center rounded-full bg-foreground text-[17px] font-semibold text-background"
          >
            {t("download")}
          </a>
        </nav>
      ) : null}
    </header>
  );
}
