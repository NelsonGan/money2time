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

type DeletionSection = {
  title: string;
  paragraphs?: string[];
  lists?: string[][];
  subsections?: Array<{
    title: string;
    paragraphs?: string[];
    lists?: string[][];
  }>;
  table?: {
    headers: string[];
    rows: string[][];
  };
};

const DELETION_MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
  "Data Deletion Request",
)}`;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/data-deletion">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return NO_CARD;
  }

  const t = await getTranslations({
    locale,
    namespace: "metadata.dataDeletion",
  });
  const title = t("title");
  const description = t("description");

  return {
    alternates: pageAlternates("/data-deletion", locale),
    description,
    metadataBase: SITE_METADATA_BASE,
    openGraph: pageOpenGraph({
      description,
      locale,
      path: "/data-deletion",
      title,
    }),
    title,
    twitter: pageTwitter({ description, locale, title }),
  };
}

export default async function DataDeletion({
  params,
}: PageProps<"/[locale]/data-deletion">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dataDeletion");
  const sections = t.raw("sections") as DeletionSection[];
  const links = t.raw("links") as Record<string, string>;

  return (
    <SiteShell>
      <PageHead title={t("title")} lead={t("intro")}>
        <p className="mt-4 text-foreground-muted">{t("lastUpdated")}</p>
      </PageHead>

      <div className="doc">
        {sections.map((section) => (
          <Section key={section.title} section={section} links={links} />
        ))}

        <section>
          <h2>{t("contact.title")}</h2>
          <div className="space-y-3">
            <p>{t("contact.body")}</p>
            <p>
              <a href={DELETION_MAILTO} className="link">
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
  section: DeletionSection;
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
          <ol key={items.join("|")}>
            {items.map((item) => (
              <li key={item}>
                <LegalText text={item} labels={links} />
              </li>
            ))}
          </ol>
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
                <ol key={items.join("|")}>
                  {items.map((item) => (
                    <li key={item}>
                      <LegalText text={item} labels={links} />
                    </li>
                  ))}
                </ol>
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
