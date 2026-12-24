"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { api, type SessionUser } from "./api";
import { Loading } from "./album-app";
import { McpScreen } from "./mcp-screen";
import { mcpRouteOf, pathOf, SiteContext, type McpRoute, type Route } from "./site";

/**
 * mcp.money2time.com's pages, which the cloud-sync Worker passes to this
 * site: one page that reads where it is from the address.
 *
 *   /connect/<id>  an assistant asking to connect: sign in, choose its access, approve
 *   /              the connected assistants
 *
 * It signs in as the groups site does, with a session of its own on this host.
 */
export function McpApp() {
  const [user, setUser] = useState<SessionUser | null | undefined>(undefined);
  const [route, setRoute] = useState<McpRoute | null>(null);

  useEffect(() => {
    const read = () => setRoute(mcpRouteOf(window.location.pathname));
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  useEffect(() => {
    let live = true;
    api
      .session()
      .then((value) => live && setUser(value))
      .catch(() => live && setUser(null));
    return () => {
      live = false;
    };
  }, []);

  // Only MCP pages are here: anywhere else (the wordmark's home) is the connected assistants.
  const go = useCallback((next: Route, options: { replace?: boolean } = {}) => {
    const target: McpRoute = next.name === "mcp" ? next : { name: "mcp", kind: "connections", id: "" };
    const path = pathOf(target);
    if (options.replace) window.history.replaceState(null, "", path);
    else window.history.pushState(null, "", path);
    setRoute(target);
    if (!options.replace) window.scrollTo({ top: 0 });
  }, []);

  const signOut = useCallback(async () => {
    await api.signOut().catch(() => undefined);
    setUser(null);
  }, []);

  const site = useMemo(() => (route ? { user, setUser, signOut, route, go } : null), [go, route, signOut, user]);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      {site && route && user !== undefined ? (
        <SiteContext.Provider value={site}>
          <McpScreen key={pathOf(route)} route={route} />
        </SiteContext.Provider>
      ) : (
        <Loading />
      )}
    </div>
  );
}
