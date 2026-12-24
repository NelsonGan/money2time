"use client";

import { createContext, useContext } from "react";

import type { SessionUser } from "./api";

/**
 * Where the album site (or the MCP host's page) is, and who is signed in:
 * shared by every screen (`AlbumApp` or `McpApp` provides it). Its own module, so the screens and the shell do
 * not import each other.
 */

export type McpRoute = { name: "mcp"; kind: "connect" | "connections"; id: string };
export type Route = McpRoute | { name: "home" } | { name: "join"; code: string } | { name: "album"; shareId: string; tab: Tab };
export type Tab = "transactions" | "insights" | "balances";

/**
 * Where an MCP page is on the MCP host (mcp.money2time.com, `McpApp`): an
 * assistant's sign-in and approval at `/connect/<id>`, the connected
 * assistants anywhere else.
 */
export function mcpRouteOf(pathname: string): McpRoute {
  const connect = /^\/connect\/([a-f0-9]{64})\/?$/.exec(pathname);
  return connect ? { name: "mcp", kind: "connect", id: connect[1] } : { name: "mcp", kind: "connections", id: "" };
}

export function routeOf(pathname: string, search: string): Route {
  const join = /^\/join\/([A-Za-z0-9_-]{1,64})\/?$/.exec(pathname);
  if (join) return { name: "join", code: join[1] };
  const album = /^\/a\/([A-Za-z0-9-]{8,64})\/?$/.exec(pathname);
  if (album) {
    const tab = new URLSearchParams(search).get("tab");
    return { name: "album", shareId: album[1], tab: tab === "insights" || tab === "balances" ? tab : tab === "breakdown" ? "insights" : "transactions" };
  }
  return { name: "home" };
}

export function pathOf(route: Route): string {
  if (route.name === "mcp") return route.kind === "connect" && route.id ? `/connect/${route.id}` : "/";
  if (route.name === "join") return `/join/${route.code}`;
  if (route.name === "album") return `/a/${route.shareId}${route.tab === "transactions" ? "" : `?tab=${route.tab}`}`;
  return "/";
}

type Site = {
  /** Undefined while the session is being asked for. */
  user: SessionUser | null | undefined;
  setUser: (user: SessionUser | null) => void;
  signOut: () => Promise<void>;
  route: Route;
  /** `replace`: the step does not get its own Back (a tab, a finished join). */
  go: (route: Route, options?: { replace?: boolean }) => void;
};

export const SiteContext = createContext<Site | null>(null);

export function useSite(): Site {
  const site = useContext(SiteContext);
  if (!site) throw new Error("useSite outside AlbumApp");
  return site;
}

