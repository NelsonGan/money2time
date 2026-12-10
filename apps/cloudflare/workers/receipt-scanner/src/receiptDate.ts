// Which day a scanned receipt posts on.

// How far back a receipt's printed date is trusted; anything older posts today.
const RECEIPT_DATE_MAX_AGE_DAYS = 30;
// An app older than the `today` field sends no day of its own, so "today" is
// UTC's while the device may be up to a day ahead (and a just-printed receipt
// already carries that local date): allow a small forward window instead of
// clamping every seemingly future date.
const RECEIPT_DATE_MAX_FUTURE_DAYS = 2;
const DAY_MS = 24 * 60 * 60 * 1000;

/** `date` as a YYYY-MM-DD day key (UTC). */
function dayKeyUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * The day a scan counts as today: the phone's own (`ScanRequest.today`) when
 * it sent one within a day of UTC's, as every time zone is, else UTC's. UTC
 * alone posted a receipt without a date on yesterday between midnight and
 * 08:00 in Kuala Lumpur.
 */
export function scanToday(phoneDay: unknown, now: Date): string {
  const utc = dayKeyUtc(now);
  if (typeof phoneDay !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(phoneDay)) return utc;
  const phone = Date.parse(`${phoneDay}T00:00:00Z`);
  if (!Number.isFinite(phone)) return utc;
  return Math.abs(phone - Date.parse(`${utc}T00:00:00Z`)) <= DAY_MS ? phoneDay : utc;
}

// The date a scanned transaction should post on. The model is only asked to
// read a date off the receipt (null when absent); validation happens here, not
// in the app: keep the receipt's date when it falls between 30 days before
// `today` (`scanToday`) and 2 days after (timezone slack for older apps),
// otherwise (absent, unparsable, further in the future, or older) use today.
export function clampReceiptDate(raw: string | null, today: string): string {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return today;
  // Date.parse rejects non-calendar days (e.g. 2026-02-30) in strict ISO form.
  if (!Number.isFinite(Date.parse(`${raw}T00:00:00Z`))) return today;
  const base = Date.parse(`${today}T00:00:00Z`);
  const oldest = dayKeyUtc(new Date(base - RECEIPT_DATE_MAX_AGE_DAYS * DAY_MS));
  const newest = dayKeyUtc(new Date(base + RECEIPT_DATE_MAX_FUTURE_DAYS * DAY_MS));
  // Day-key strings compare chronologically.
  return raw > newest || raw < oldest ? today : raw;
}
