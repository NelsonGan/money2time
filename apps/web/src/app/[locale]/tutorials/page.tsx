import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { PageHead } from "@/components/page-head";
import { SiteShell } from "@/components/site-shell";
import { isLocale, type Locale, routing } from "@/i18n/routing";
import {
  breadcrumbLd,
  jsonLd,
  localizedUrl,
  NO_CARD,
  pageAlternates,
  pageImage,
  pageOpenGraph,
  pageTwitter,
  SITE_METADATA_BASE,
} from "@/lib/seo";
import { TUTORIALS } from "@/lib/tutorials";

import { TutorialBrowser } from "./tutorial-browser";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/tutorials">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return NO_CARD;
  }

  const t = await getTranslations({ locale, namespace: "metadata.tutorials" });
  const title = t("title");
  const description = t("description");
  const image = pageImage("/tutorials", locale, title);

  return {
    alternates: pageAlternates("/tutorials", locale),
    description,
    metadataBase: SITE_METADATA_BASE,
    openGraph: pageOpenGraph({
      description,
      image,
      locale,
      path: "/tutorials",
      title,
    }),
    title,
    twitter: pageTwitter({ description, image, locale, title }),
  };
}

export default async function Tutorials({ params }: PageProps<"/[locale]/tutorials">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("tutorials");

  // An ItemList tells a crawler these are one collection rather than a set of
  // unrelated pages, which is what earns the sitelinks under a "how do I ..."
  // query.
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t("title"),
    itemListElement: TUTORIALS.map((tutorial, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tutorial.title,
      url: localizedUrl(`/tutorials/${tutorial.id}`, locale as Locale),
    })),
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd([
            breadcrumbLd({ locale: locale as Locale, name: t("title"), path: "/tutorials" }),
            itemListLd,
          ]),
        }}
      />
      <PageHead title={t("title")} lead={t("intro")} />
      <TutorialBrowser />
    </SiteShell>
  );
}
