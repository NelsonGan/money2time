import type { ReactNode } from "react";

import { Footer, Header } from "@/components/site-chrome";

import "@/app/site.css";

/** Every marketing page: the header, the page and the footer. */
export function SiteShell({
  children,
  includeTerms,
  withSectionLinks = false,
}: {
  children: ReactNode;
  includeTerms?: boolean;
  /** On for the home page, where the header's section links resolve. */
  withSectionLinks?: boolean;
}) {
  return (
    <div className="site flex min-h-svh flex-col">
      <Header withSectionLinks={withSectionLinks} />
      <main className="flex-1">{children}</main>
      <Footer includeTerms={includeTerms} />
    </div>
  );
}
