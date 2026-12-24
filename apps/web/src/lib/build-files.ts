/** Where every hashed script, stylesheet and font of a build is served from. */
const BUILD_FILES = "/_next/static/";

/**
 * `public/_headers` lets browsers keep build files for a year, and Static
 * Assets adds that header to a 404 as well. While a deploy is still spreading,
 * a data centre can miss a file the new page asks for, and a browser that kept
 * that 404 would show a broken page long after the file arrived. So a failed
 * build file is never stored.
 */
export function withoutStoredFailure(request: Request, response: Response): Response {
  if (response.status < 400 || !new URL(request.url).pathname.includes(BUILD_FILES)) return response;
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/**
 * Runs in the `<head>`. When a script or stylesheet the page arrived with fails
 * to load, it fetches the page's files until all of
 * them answer (for about half a minute), going past the browser's cache for any
 * that fail, and then reloads.
 *
 * React puts the stylesheets above it, and an inline script waits for those, so
 * a file can fail before anything is listening. `findFailed` looks for these
 * once the page has been read.
 *
 * Only files in the page as it arrived count: one that fails later, on a
 * navigation, must not reload a page someone is using. Two reloads in ten
 * minutes at most, and none where that cannot be remembered.
 *
 * Plain old JavaScript, because it is sent as written.
 */
export const LOAD_RECOVERY_SCRIPT = `(function () {
  var KEY = "load-recovery", WAITS = [0, 1000, 2000, 4000, 8000, 15000];
  var files = {}, arrived = false, recovering = false;
  function fileOf(el) {
    var url = el && (el.tagName === "SCRIPT" ? el.src : el.tagName === "LINK" ? el.href : "");
    return url && url.indexOf("${BUILD_FILES}") > 0 && /\\.(js|css)$/.test(url) ? url : "";
  }
  function collect() {
    document.querySelectorAll("script[src],link[href]").forEach(function (el) {
      var url = fileOf(el);
      if (url) files[url] = true;
    });
  }
  function answers(url) {
    return fetch(url).then(function (r) {
      return r.ok || fetch(url, { cache: "reload" }).then(function (again) { return again.ok; });
    }).catch(function () { return false; });
  }
  function reload() {
    try {
      var now = Date.now();
      var past = JSON.parse(sessionStorage.getItem(KEY) || "[]").filter(function (t) { return now - t < 600000; });
      if (past.length >= 2) return;
      sessionStorage.setItem(KEY, JSON.stringify(past.concat(now)));
    } catch (e) { return; }
    location.reload();
  }
  function recover(attempt) {
    if (attempt >= WAITS.length) return;
    setTimeout(function () {
      Promise.all(Object.keys(files).map(answers)).then(function (all) {
        if (all.every(Boolean)) reload(); else recover(attempt + 1);
      });
    }, WAITS[attempt]);
  }
  function failed(url) {
    if (!url || recovering || (arrived && !files[url])) return;
    recovering = true;
    collect();
    files[url] = true;
    recover(0);
  }
  function findFailed() {
    document.querySelectorAll('link[rel="stylesheet"]').forEach(function (el) {
      if (!el.sheet) failed(fileOf(el));
    });
    performance.getEntriesByType("resource").forEach(function (entry) {
      if (entry.responseStatus >= 400 && files[entry.name]) failed(entry.name);
    });
  }
  window.addEventListener("error", function (event) { failed(fileOf(event.target)); }, true);
  document.addEventListener("DOMContentLoaded", function () {
    if (!recovering) collect();
    arrived = true;
    findFailed();
  });
})();`;
