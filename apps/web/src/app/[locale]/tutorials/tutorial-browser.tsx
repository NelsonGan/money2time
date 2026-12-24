"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { EVENTS, track } from "@/lib/analytics";
import { groupByCategory, searchTutorials, type Tutorial } from "@/lib/tutorials";

import { TutorialMeta } from "./tutorial-meta";

/** Guides in columns: a title, what it covers and how long it is. */
function TutorialList({ tutorials, results }: { tutorials: Tutorial[]; results?: number }) {
  return (
    <ul className="grid gap-x-12 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
      {tutorials.map((tutorial) => (
        <li key={tutorial.id}>
          <Link
            href={`/tutorials/${tutorial.id}`}
            onClick={() =>
              track(EVENTS.tutorialSelected, {
                tutorial: tutorial.id,
                source: results === undefined ? "browse" : "search",
                ...(results === undefined ? {} : { results }),
              })
            }
            className="group block"
          >
            <span className="item-title block transition-opacity group-hover:opacity-60">
              {tutorial.title}
            </span>
            <span className="mt-1 block max-w-[24em] text-foreground-soft text-pretty">
              {tutorial.summary}
            </span>
            <TutorialMeta tutorial={tutorial} className="mt-2" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The tutorial index. Search runs in the browser over the whole catalog, which
 * is a few dozen entries shipped with the page, so there is no request to make
 * and results come back as the user types.
 */
export function TutorialBrowser() {
  const t = useTranslations("tutorials");
  const [query, setQuery] = useState("");

  const results = useMemo(() => searchTutorials(query), [query]);
  // Category sections are for browsing. Once there is a query they would fight
  // the ranking, pushing a title match below a category that happens to sort
  // earlier, so a search flattens to one relevance-ordered list.
  const searching = query.trim().length > 0;

  return (
    <div className="pb-24 lg:pb-36">
      <div className="sticky top-[72px] z-20 border-y border-border bg-background">
        <label className="flex h-16 items-center gap-3 px-(--gutter)">
          <svg
            viewBox="0 0 24 24"
            width={20}
            height={20}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="shrink-0"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            // Safari draws its own clear button on a search input, which would
            // sit beside the one below.
            className="h-full w-full bg-transparent text-[19px] outline-none placeholder:text-foreground-muted [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("clear")}
              className="grid size-10 shrink-0 place-items-center transition-opacity hover:opacity-60"
            >
              <svg
                viewBox="0 0 24 24"
                width={20}
                height={20}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          ) : null}
        </label>
      </div>

      {results.length === 0 ? (
        <div className="px-(--gutter) pt-16">
          <p className="item-title">{t("emptyTitle")}</p>
          <p className="mt-1 text-foreground-soft">{t("emptyDescription")}</p>
        </div>
      ) : searching ? (
        <div className="px-(--gutter) pt-12">
          <TutorialList tutorials={results} results={results.length} />
        </div>
      ) : (
        groupByCategory(results).map(({ category, tutorials }) => (
          <section
            key={category}
            className="split border-b border-border px-(--gutter) py-14 last:border-0 lg:py-20"
          >
            <h2 className="subheading">{t(`category.${category}`)}</h2>
            <TutorialList tutorials={tutorials} />
          </section>
        ))
      )}
    </div>
  );
}
