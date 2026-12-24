import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { DiscordButton } from "@/app/discord-button";
import { PageHead } from "@/components/page-head";
import { SiteShell } from "@/components/site-shell";
import { isLocale } from "@/i18n/routing";
import {
  NO_CARD,
  pageAlternates,
  pageOpenGraph,
  pageTwitter,
  SITE_METADATA_BASE,
} from "@/lib/seo";
import { ContactForm } from "./contact-form";

export const runtime = "nodejs";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return NO_CARD;
  }

  const t = await getTranslations({ locale, namespace: "metadata.contact" });
  const title = t("title");
  const description = t("description");

  return {
    alternates: pageAlternates("/contact", locale),
    description,
    metadataBase: SITE_METADATA_BASE,
    openGraph: pageOpenGraph({
      description,
      locale,
      path: "/contact",
      title,
    }),
    title,
    twitter: pageTwitter({ description, locale, title }),
  };
}

export default async function ContactPage({
  params,
}: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact.page");

  return (
    <SiteShell includeTerms={false}>
      <PageHead title={t("title")} lead={t("intro")} />

      <div className="split px-(--gutter) pb-24 lg:pb-36">
        <section>
          <h2 className="subheading">{t("discordTitle")}</h2>
          <p className="mt-2 max-w-[24em] text-foreground-soft text-pretty">
            {t("discordBody")}
          </p>
          <DiscordButton
            location="contact_page"
            className="mt-4 inline-flex items-center gap-2.5 font-medium transition-opacity hover:opacity-60"
          >
            {t("discordCta")}
          </DiscordButton>
        </section>

        <section aria-label={t("formLabel")} className="max-lg:order-first">
          <ContactForm />
        </section>
      </div>
    </SiteShell>
  );
}
