import { getLocale, getTranslations } from "next-intl/server";

import { StoreLinks } from "@/app/store-buttons";
import { Link } from "@/i18n/navigation";
import { appUrl, GROUPS_ORIGIN } from "@/lib/platform";

export { Header } from "./site-header";

export async function Footer({ includeTerms = true }: { includeTerms?: boolean }) {
  const t = await getTranslations("common.footer");
  const locale = await getLocale();

  const links = [
    { href: "/tutorials", label: t("tutorials") },
    { href: appUrl(locale), label: t("dashboard") },
    { href: GROUPS_ORIGIN, label: t("albums") },
    { href: "/cost-in-hours", label: t("costInHours") },
    { href: "/contact", label: t("contact") },
    { href: "/privacy", label: t("privacy") },
    { href: "/data-deletion", label: t("dataDeletion") },
    ...(includeTerms ? [{ href: "/terms", label: t("terms") }] : []),
  ];

  const link = "transition-opacity hover:opacity-60";

  return (
    <footer className="mt-auto border-t border-border px-(--gutter) py-12 text-[15px]">
      <div className="flex flex-wrap items-start justify-between gap-x-12 gap-y-10">
        <ul className="flex max-w-[46rem] flex-wrap gap-x-8 gap-y-3 font-medium">
          {links.map(({ href, label }) => (
            <li key={href}>
              {/* The dashboard and albums are on their own hosts: plain links, not localised ones. */}
              {href.startsWith("https://") ? (
                <a href={href} className={link}>
                  {label}
                </a>
              ) : (
                <Link href={href} className={link}>
                  {label}
                </Link>
              )}
            </li>
          ))}
        </ul>
        <StoreLinks location="footer" />
      </div>

      <p className="mt-12 text-[14px] text-foreground-muted">
        {t("copyright", { year: new Date().getFullYear() })}
      </p>
    </footer>
  );
}
