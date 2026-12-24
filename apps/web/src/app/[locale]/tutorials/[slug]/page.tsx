import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { PageHead } from "@/components/page-head";
import { SiteShell } from "@/components/site-shell";
import { Link } from "@/i18n/navigation";
import { isLocale, type Locale, routing } from "@/i18n/routing";
import {
  jsonLd,
  localizedUrl,
  NO_CARD,
  pageAlternates,
  pageOpenGraph,
  pageTwitter,
  SITE_METADATA_BASE,
  SITE_NAME,
  tutorialImage,
} from "@/lib/seo";
import { media, responsiveMedia } from "@/lib/media";
import {
  getTutorial,
  TUTORIALS,
  tutorialImagePath,
  tutorialNeighbours,
} from "@/lib/tutorials";

import { TutorialMeta } from "../tutorial-meta";
import { OpenInApp } from "./open-in-app";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    TUTORIALS.map((tutorial) => ({ locale, slug: tutorial.id })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/tutorials/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const tutorial = getTutorial(slug);
  if (!isLocale(locale) || !tutorial) {
    return NO_CARD;
  }

  const t = await getTranslations({ locale, namespace: "metadata.tutorials" });
  const path = `/tutorials/${tutorial.id}` as const;
  const title = t("detailTitle", { title: tutorial.title });
  const description = tutorial.summary;
  const image = tutorialImage(tutorial);

  return {
    alternates: pageAlternates(path, locale),
    description,
    keywords: tutorial.keywords,
    metadataBase: SITE_METADATA_BASE,
    openGraph: pageOpenGraph({ description, image, locale, path, title }),
    title,
    twitter: pageTwitter({ description, image, locale, title }),
  };
}

export default async function TutorialDetail({
  params,
}: PageProps<"/[locale]/tutorials/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const tutorial = getTutorial(slug);
  if (!tutorial) {
    notFound();
  }

  const t = await getTranslations("tutorials");
  const path = `/tutorials/${tutorial.id}` as const;
  const { previous, next } = tutorialNeighbours(tutorial.id);

  // HowTo is the schema type for a numbered set of steps with pictures, which
  // is exactly what this page is, and it is what earns the step carousel in
  // search results.
  const howToLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: tutorial.title,
    description: tutorial.summary,
    // No `totalTime`: it would be a guess, and a made-up duration in structured
    // data is worse than an absent one.
    step: tutorial.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title,
      text: step.body,
      url: `${localizedUrl(path, locale as Locale)}#step-${index + 1}`,
      ...(step.image
        ? { image: media(tutorialImagePath(step.image)) }
        : step.screenshot ? { image: step.screenshot.url } : {}),
    })),
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: localizedUrl("", locale as Locale) },
      {
        "@type": "ListItem",
        position: 2,
        name: t("title"),
        item: localizedUrl("/tutorials", locale as Locale),
      },
      { "@type": "ListItem", position: 3, name: tutorial.title, item: localizedUrl(path, locale as Locale) },
    ],
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd([breadcrumb, howToLd]) }}
      />
      <PageHead title={tutorial.title} lead={tutorial.summary}>
        <TutorialMeta tutorial={tutorial} className="mt-4" />
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <OpenInApp id={tutorial.id} />
          <Link href="/tutorials" className="link font-medium">
            {t("title")}
          </Link>
        </div>
      </PageHead>

      <ol className="grid gap-x-12 gap-y-20 border-t border-border px-(--gutter) pt-16 pb-24 sm:grid-cols-2 lg:pt-24 lg:pb-36 xl:grid-cols-3">
        {tutorial.steps.map((step, index) => (
          <li
            key={`${tutorial.id}-${index}`}
            id={`step-${index + 1}`}
            className="scroll-mt-28 max-w-[380px]"
          >
            {step.image || step.screenshot ? (
              /* eslint-disable-next-line @next/next/no-img-element -- resized at the edge, see responsiveMedia */
              <img
                {...(step.image ? responsiveMedia(tutorialImagePath(step.image), 260, 90) : { src: step.screenshot?.url })}
                alt={step.title}
                width={step.screenshot?.width ?? 820}
                height={step.screenshot?.height ?? 1783}
                loading="lazy"
                decoding="async"
                sizes="300px"
                className="mb-7 block h-auto w-full max-w-[300px] rounded-[32px] border border-border"
              />
            ) : null}
            <h2 className="item-title">
              <span className="sr-only">
                {t("stepCounter", { current: index + 1, total: tutorial.steps.length })}.{" "}
              </span>
              <span aria-hidden="true" className="text-foreground-muted">
                {index + 1}{" "}
              </span>
              {step.title}
            </h2>
            <p className="mt-2 text-foreground-soft text-pretty [overflow-wrap:anywhere]">
              {step.body}
            </p>
            {step.website ? (
              <a href={step.website} target="_blank" rel="noopener noreferrer" className="link mt-2 block font-medium [overflow-wrap:anywhere]">
                {step.website.slice(0, step.website.lastIndexOf("/") + 1)}<wbr />{step.website.slice(step.website.lastIndexOf("/") + 1)}
              </a>
            ) : null}
          </li>
        ))}
      </ol>

      <div className="grid border-t border-border px-(--gutter) sm:grid-cols-2">
        {[
          { label: t("previous"), to: previous },
          { label: t("next"), to: next },
        ].map(({ label, to }) =>
          to ? (
            <Link
              key={label}
              href={`/tutorials/${to.id}`}
              className="group border-b border-border py-8 last:border-0 sm:border-0 sm:py-12 sm:even:text-right"
            >
              <span className="text-foreground-soft">{label}</span>
              <span className="subheading mt-1 block transition-opacity group-hover:opacity-60">
                {to.title}
              </span>
            </Link>
          ) : (
            <span key={label} />
          ),
        )}
      </div>
    </SiteShell>
  );
}
