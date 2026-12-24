import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LegalText } from "@/components/legal-text";
import { PageHead } from "@/components/page-head";
import { SiteShell } from "@/components/site-shell";
import { Link } from "@/i18n/navigation";
import { isLocale } from "@/i18n/routing";
import { CONTACT_EMAIL } from "@/lib/contact";
import {
  NO_CARD,
  pageAlternates,
  pageOpenGraph,
  pageTwitter,
  SITE_METADATA_BASE,
} from "@/lib/seo";

type LegalSection = {
  title: string;
  paragraphs?: string[];
  lists?: string[][];
  subsections?: LegalSubsection[];
  table?: {
    headers: string[];
    rows: string[][];
  };
};

type LegalSubsection = {
  title: string;
  paragraphs?: string[];
  lists?: string[][];
};

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return NO_CARD;
  }

  const t = await getTranslations({ locale, namespace: "metadata.privacy" });
  const title = t("title");
  const description = t("description");

  return {
    alternates: pageAlternates("/privacy", locale),
    description,
    metadataBase: SITE_METADATA_BASE,
    openGraph: pageOpenGraph({
      description,
      locale,
      path: "/privacy",
      title,
    }),
    title,
    twitter: pageTwitter({ description, locale, title }),
  };
}

export default async function PrivacyPolicy({
  params,
}: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const sections = t.raw("sections") as LegalSection[];
  const links = t.raw("links") as Record<string, string>;

  return (
    <SiteShell>
      <PageHead title={t("title")} lead={t("lastUpdated")} />

      <div className="doc">
        {sections.map((section) => (
          <Section key={section.title} section={section} links={links} />
        ))}

        <section>
          <h2>{t("contact.title")}</h2>
          <div className="space-y-3">
            <p>{t("contact.body")}</p>
            <p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="link">
                {CONTACT_EMAIL}
              </a>
            </p>
            <p>
              {t("contact.formPrefix")}{" "}
              <Link href="/contact" className="link">
                {t("contact.formLink")}
              </Link>{" "}
              {t("contact.formSuffix")}
            </p>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}

function Section({
  section,
  links,
}: {
  section: LegalSection;
  links: Record<string, string>;
}) {
  return (
    <section>
      <h2>{section.title}</h2>
      <div className="space-y-3">
        {section.paragraphs?.map((paragraph) => (
          <p key={paragraph}>
            <LegalText text={paragraph} labels={links} />
          </p>
        ))}
        {section.lists?.map((items) => (
          <ul key={items.join("|")}>
            {items.map((item) => (
              <li key={item}>
                <LegalText text={item} labels={links} />
              </li>
            ))}
          </ul>
        ))}
        {section.subsections?.map((subsection) => (
          <div key={subsection.title}>
            <h3>{subsection.title}</h3>
            <div className="mt-1 space-y-2">
              {subsection.paragraphs?.map((paragraph) => (
                <p key={paragraph}>
                  <LegalText text={paragraph} labels={links} />
                </p>
              ))}
              {subsection.lists?.map((items) => (
                <ul key={items.join("|")}>
                  {items.map((item) => (
                    <li key={item}>
                      <LegalText text={item} labels={links} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
        {section.table ? (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  {section.table.headers.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {section.table.rows.map((row) => (
                  <tr key={row.join("|")}>
                    {row.map((cell) => (
                      <td key={cell}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  );
}
