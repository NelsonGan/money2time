import { bindings, defineConfig, defineWorker, triggers } from "cf/config";

/**
 * The one Worker that serves www.money2time.com, the Web Dashboard at
 * app.money2time.com and groups (shared albums) at group.money2time.com.
 * vinext builds it with Vite, and `cf` deploys it from this file, so this is where every binding, domain and runtime flag lives. There
 * is no `wrangler.jsonc`.
 */
export default defineConfig({
  accountId: "1807480618facf8aedfbbe714a0707b7",
  worker: defineWorker({
    name: "money2time-workers-web",
    entrypoint: "./src/worker.ts",
    compatibilityDate: "2026-10-27",

    /* The Node built-ins the server expects (`Buffer` in the OG cards), and `process.env`. */
    compatibilityFlags: ["nodejs_compat"],

    /*
     * A file in the build output is served straight from Static Assets, with
     * `public/_headers` applied, and everything else reaches the Worker: every
     * page, and a build file that is missing, so its 404 is not cached
     * (`src/worker.ts`). An excluded path (`"!/_next/static/*"`) would answer
     * that 404 itself, with the year-long header.
     *
     * The files listed here go through the Worker although they exist.
     * `/_vinext/static-cache/*` is where the prerendered pages are kept, so
     * nobody can fetch a raw cache file; the others are the rest of the output's
     * root, which gets the `next.config.ts` headers. Add any new file in
     * `public/` that needs those headers or the host rules.
     */
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/_vinext/*", "/favicon.png", "/vinext-client-entry-manifest.json"],
    },

    /*
     * `www` is the site, `app` the Web Dashboard and `group` groups (shared
     * albums); `src/proxy.ts` tells them apart. Each is a custom domain, so
     * Cloudflare keeps its DNS record. A deploy detaches any custom domain
     * left off this list.
     */
    domains: ["www.money2time.com", "app.money2time.com", "group.money2time.com"],

    /*
     * The apex only `308`s to `www` (`src/proxy.ts`). It reaches the Worker
     * through this route, which runs on the originless `AAAA 100::` record,
     * proxied, that the zone keeps for it.
     */
    triggers: [triggers.fetch({ pattern: "money2time.com/*", zone: "money2time.com" })],

    /*
     * No `*.workers.dev` copy and no preview URLs: either would publish a
     * second, complete copy of the site and the dashboard under a name no
     * canonical mentions, and the dashboard's relay accepts only its own
     * origins anyway.
     */
    workersDev: false,
    previewUrls: false,

    observability: { enabled: true },

    env: {
      /* Build output, and the prerendered pages vinext reads back from it. */
      ASSETS: bindings.assets(),
      /*
       * The cloud-sync Worker (apps/cloudflare/workers/cloud-sync): accounts
       * and shared albums, for group.money2time.com's API (`src/app/api`).
       * A binding rather than a fetch, so it runs in the same place and the
       * visitor's address reaches the Worker's rate limits.
       */
      CLOUD_SYNC: bindings.worker({ worker: "money2time-workers-cloud-sync" }),
    },
  }),
});
