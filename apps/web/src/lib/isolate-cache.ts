/**
 * A cache that lives as long as the Worker isolate and keeps only values that
 * have finished loading, never a load still in flight.
 *
 * workerd ties a promise to the request that created it. If that request ends
 * first, for example because a crawler gave up on it, the promise can never
 * settle, and every later request that awaits it fails with "This promise was
 * created by a request that has since ended". A cached in-flight promise
 * would also outlive its own cleanup, since a `.catch` on it never runs, so
 * the cache would hand the dead promise to every request until the isolate is
 * recycled. Keeping finished values only means each request awaits work it
 * started itself.
 *
 * The cost is that requests arriving together on a cold isolate each load the
 * value once, until the first of them stores it. A load that fails is not
 * remembered, so the next request tries again.
 */
export function settledCache<T>() {
  const values = new Map<string, T>();

  return async function cached(key: string, load: () => Promise<T>): Promise<T> {
    if (values.has(key)) {
      return values.get(key) as T;
    }

    const value = await load();
    values.set(key, value);
    return value;
  };
}
