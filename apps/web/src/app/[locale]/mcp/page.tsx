import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { McpApp } from "@/components/album/mcp-app";
import { MCP_ORIGIN } from "@/lib/platform";
import { SITE_METADATA_BASE } from "@/lib/seo";

/**
 * Served at mcp.money2time.com, whose Worker (cloud-sync) passes its pages
 * here and `src/proxy.ts` rewrites them to this route: signing in to connect
 * an assistant, and the connected assistants. Private, so out of every index.
 * In English, like the assistants guide.
 */
export const metadata: Metadata = {
  title: "Connect your assistant · Money2Time",
  description: "Sign in to connect an AI assistant to Money2Time, or manage the assistants you connected.",
  metadataBase: SITE_METADATA_BASE,
  alternates: { canonical: MCP_ORIGIN },
  robots: { index: false, follow: false },
};

export default async function McpPage({ params }: PageProps<"/[locale]/mcp">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <McpApp />;
}
