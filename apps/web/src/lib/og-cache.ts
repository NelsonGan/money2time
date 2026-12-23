/**
 * Finished social cards, kept in Cloudflare's edge cache.
 *
 * Drawing a card takes over a second of CPU, and the Worker answers before
 * Cloudflare's own cache is looked at, so without this every request for an
 * `opengraph-image` or `twitter-image` draws it again. A deploy does not clear
 * these: a redesigned card shows up within `MAX_AGE_SECONDS`.
 */
const MAX_AGE_SECONDS = 24 * 60 * 60;

type CardStore = Pick<Cache, "match" | "put">;

/** `complete` is false for a card drawn without a font it needed. */
export type DrawnCard = { complete: boolean; image: Response };

/** The data centre's cache. There is none under Node. */
function edgeStore(): CardStore | undefined {
  return (globalThis.caches as (CacheStorage & { default?: Cache }) | undefined)?.default;
}

function cardResponse(body: BodyInit | null, contentType: string | null, cacheControl: string) {
  return new Response(body, {
    headers: { "Cache-Control": cacheControl, "Content-Type": contentType ?? "image/png" },
  });
}

/**
 * The card stored under `key`, or the one `draw` makes, which is then stored.
 * `key` names the picture rather than the URL, so the Open Graph and Twitter
 * copies share one, and a query string cannot ask for a new drawing. An
 * incomplete card is sent but not stored, and a cache that fails only costs a
 * drawing.
 */
export async function cachedCard(
  key: string,
  draw: () => Promise<DrawnCard>,
  store: CardStore | undefined = edgeStore(),
): Promise<Response> {
  const cacheControl = `public, max-age=${MAX_AGE_SECONDS}`;
  const url = `https://www.money2time.com/_og-cards/${key}`;

  const stored = await store?.match(url).catch(() => undefined);
  if (stored) {
    return cardResponse(stored.body, stored.headers.get("Content-Type"), cacheControl);
  }

  const { complete, image } = await draw();
  // Read in full first: a drawing that fails part way throws here, unstored.
  const bytes = await image.arrayBuffer();
  const type = image.headers.get("Content-Type");
  if (!complete) {
    return cardResponse(bytes, type, "no-store");
  }

  await store?.put(url, cardResponse(bytes, type, cacheControl)).catch((error: unknown) => {
    console.error("Failed to store a social card.", error);
  });
  return cardResponse(bytes, type, cacheControl);
}

/**
 * For a path whose first part is not one of the site's languages. Scanners ask
 * for `/.env/opengraph-image` and the like, and get no picture drawn.
 */
export function cardNotFound() {
  return new Response("Not found", { status: 404 });
}
