// The parts of a RevenueCat webhook event this Worker reads
// (https://www.revenuecat.com/docs/integrations/webhooks/event-types-and-fields).
// Everything else in the body is ignored.

export type RevenueCatEvent = {
  /** RevenueCat's event id, unique per event and kept across retries. */
  id: string;
  type: string;
  appUserId: string;
  environment: string;
  store: string;
  periodType: string | null;
  productId: string | null;
  transactionId: string | null;
  countryCode: string | null;
  /** In the currency the customer paid, before store fees and with tax. */
  priceInPurchasedCurrency: number | null;
  currency: string | null;
  /** The same in US dollars. */
  priceUsd: number | null;
  isTrialConversion: boolean;
  isFamilyShare: boolean;
  purchasedAtMs: number | null;
  eventTimestampMs: number | null;
  /** Subscriber attribute values by key; deleted attributes are absent. */
  attributes: Record<string, string>;
};

function str(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** The event inside a webhook body, or null when the body is not one. */
export function parseWebhook(body: unknown): RevenueCatEvent | null {
  if (!body || typeof body !== 'object') return null;
  const event = (body as { event?: unknown }).event;
  if (!event || typeof event !== 'object') return null;
  const e = event as Record<string, unknown>;
  const id = str(e.id);
  const type = str(e.type);
  const appUserId = str(e.app_user_id);
  if (!id || !type || !appUserId) return null;

  const attributes: Record<string, string> = {};
  const raw = e.subscriber_attributes;
  if (raw && typeof raw === 'object') {
    for (const [key, entry] of Object.entries(raw as Record<string, unknown>)) {
      const value =
        entry && typeof entry === 'object' ? str((entry as { value?: unknown }).value) : null;
      if (value) attributes[key] = value;
    }
  }

  return {
    id,
    type,
    appUserId,
    environment: str(e.environment) ?? '',
    store: str(e.store) ?? '',
    periodType: str(e.period_type),
    productId: str(e.product_id),
    transactionId: str(e.transaction_id),
    countryCode: str(e.country_code)?.toUpperCase() ?? null,
    priceInPurchasedCurrency: num(e.price_in_purchased_currency),
    currency: str(e.currency)?.toUpperCase() ?? null,
    priceUsd: num(e.price),
    isTrialConversion: e.is_trial_conversion === true,
    isFamilyShare: e.is_family_share === true,
    purchasedAtMs: num(e.purchased_at_ms),
    eventTimestampMs: num(e.event_timestamp_ms),
    attributes,
  };
}
