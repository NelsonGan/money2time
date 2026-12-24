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
 * to load, it fetches the page's files until all of them answer (for about half
 * a minute), going past the browser's cache for any that fail, and then reloads
 * if the page is broken.
 *
 * Broken means the framework's error screen is up, a starting script failed (the
 * page is drawn but dead), or a stylesheet did. A failed preload alone is not:
 * its script may load anyway, so that waits for the error screen. A page
 * someone has typed in is never reloaded, nor an unstyled one they have
 * touched, unless the error screen has already replaced it.
 *
 * React puts the stylesheets above it, and an inline script waits for those, so
 * a file can fail before anything is listening. `findRefused` and `findUnstyled`
 * look for these. A stylesheet still downloading has no `sheet` either, hence
 * the second waits for the window's `load`.
 *
 * Only files in the page as it arrived count: one that fails later, on a
 * navigation, must not reload the page. Two reloads in ten minutes at most, and
 * none where that cannot be remembered.
 *
 * Plain old JavaScript, because it is sent as written.
 */
export const LOAD_RECOVERY_SCRIPT = `(function () {
  var KEY = "load-recovery", WAITS = [0, 1000, 2000, 4000, 8000, 15000];
  var PRELOAD = 1, STYLE = 2, SCRIPT = 3;
  var files = {}, worst = 0, arrived = false, typed = false, touched = false;
  function fileOf(el) {
    var url = el && (el.tagName === "SCRIPT" ? el.src : el.tagName === "LINK" ? el.href : "");
    return url && url.indexOf("${BUILD_FILES}") > 0 && /\\.(js|css)$/.test(url) ? url : "";
  }
  function add(el) {
    var url = fileOf(el);
    var kind = el.tagName === "SCRIPT" ? SCRIPT : el.rel === "stylesheet" ? STYLE : PRELOAD;
    if (url) files[url] = Math.max(files[url] || 0, kind);
  }
  function collect() {
    document.querySelectorAll("script[src],link[href]").forEach(add);
  }
  function get(url, cache) {
    var stop = new AbortController();
    var timer = setTimeout(function () { stop.abort(); }, 8000);
    return fetch(url, { cache: cache, signal: stop.signal }).then(function (r) {
      clearTimeout(timer);
      return r.ok;
    }, function () { return false; });
  }
  function answers(url) {
    return get(url, "default").then(function (ok) { return ok || get(url, "reload"); });
  }
  function errorScreen() {
    return document.documentElement.id === "__next_error__";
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
  function finish(looks) {
    if (errorScreen()) return reload();
    if (!typed && (worst === SCRIPT || (worst === STYLE && !touched))) return reload();
    if (looks > 0) setTimeout(function () { finish(looks - 1); }, 500);
  }
  function recover(attempt) {
    if (attempt >= WAITS.length) return;
    setTimeout(function () {
      Promise.all(Object.keys(files).map(answers)).then(function (all) {
        if (all.every(Boolean)) finish(20); else recover(attempt + 1);
      });
    }, WAITS[attempt]);
  }
  function failed(url) {
    var first = !worst;
    if (first && !arrived) collect();
    if (!files[url]) return;
    worst = Math.max(worst, files[url]);
    if (first) recover(0);
  }
  function findRefused() {
    performance.getEntriesByType("resource").forEach(function (entry) {
      if (entry.responseStatus >= 400) failed(entry.name);
    });
  }
  function findUnstyled() {
    document.querySelectorAll('link[rel="stylesheet"]').forEach(function (el) {
      if (!el.sheet) failed(fileOf(el));
    });
  }
  window.addEventListener("error", function (event) {
    var url = fileOf(event.target);
    if (!url) return;
    if (!arrived) add(event.target);
    failed(url);
  }, true);
  window.addEventListener("input", function () { typed = true; }, true);
  ["pointerdown", "keydown"].forEach(function (type) {
    window.addEventListener(type, function () { touched = true; }, true);
  });
  document.addEventListener("DOMContentLoaded", function () {
    collect();
    arrived = true;
    findRefused();
  });
  window.addEventListener("load", findUnstyled);
})();`;
