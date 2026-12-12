/**
 * Native receipt-scan client. Uploads a stored receipt to the Cloudflare
 * Worker (https://workers-receipt-scanner.money2time.com/scan), which holds
 * the OpenRouter key, verifies RevenueCat entitlement, and meters usage.
 *
 * The image goes up as its stored bytes, a binary multipart part beside a
 * JSON `meta` field holding everything else: about a quarter fewer bytes than
 * the base64-in-JSON body apps sent before 1.10.0, and no base64 string of the
 * photo in JavaScript. It is sent with `fetch` like every other request, which
 * keeps the 90-second timeout (the native upload task gives up after 60
 * seconds of silence, inside the Worker's 70-second budget) and PostHog's
 * tracing headers. A Worker from before 1.10.0 answers that body with
 * `invalid_json`; the scan is then sent again the old way, so the app and the
 * Worker can ship in any order.
 */

import { sendSigned, signingHeaders } from '~/services/requestSigning';
import { readReceiptBase64, receiptFileForUpload } from '~/services/userAssets';
import { getErrorMessage } from '~/utils/errorHandling';
import { dayKeyFromDateLocal } from '~/utils/formatters';

import {
  ReceiptScanError,
  type ReceiptScanResponse,
  type ScanReceiptArgs,
} from './receiptScan.shared';

export * from './receiptScan.shared';

// Inference is slow (vision model) and the Worker may spend two attempts on it
// (a model failover, or its retry when the first pass comes back with no
// transactions). The Worker caps its whole request at SCAN_BUDGET_MS (70s), so
// this clears that with room for the upload of a multi-megabyte base64 image
// either side of it. Aborting earlier throws away a scan that is still coming.
const FETCH_TIMEOUT_MS = 90000;

// The Worker rejects base64 payloads over this size (MAX_IMAGE_BYTES on the
// server) — checking here fails fast instead of uploading megabytes to a 400.
const MAX_IMAGE_BASE64_BYTES = 8 * 1024 * 1024;
/** The largest file whose base64 fits under that limit. */
const MAX_IMAGE_FILE_BYTES = (MAX_IMAGE_BASE64_BYTES / 4) * 3;

function apiBaseUrl(): string | null {
  const raw = process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_RECEIPT_SCANNER?.trim();
  return raw ? raw.replace(/\/+$/, '') : null;
}

export async function scanReceipt(args: ScanReceiptArgs): Promise<ReceiptScanResponse> {
  const base = apiBaseUrl();
  if (!base) throw new ReceiptScanError('not_available', 'Receipt scanning is not configured.');
  const file = receiptFileForUpload(args.receiptRelPath);
  // Kept apart from 'server' so a local file problem is never mistaken for
  // a Worker rejection in the scan failure analytics.
  if (!file) throw new ReceiptScanError('unreadable', 'Could not read the captured receipt.');
  if (file.size > MAX_IMAGE_FILE_BYTES)
    throw new ReceiptScanError('too_large', 'The receipt photo is too large to scan.');
  const meta = {
    mime: file.mime,
    appUserId: args.appUserId,
    currency: args.currency,
    categories: args.categories,
    // The phone's own day, which a receipt without a usable date posts on
    // (the Worker's `scanToday`); its UTC day is yesterday after midnight
    // east of UTC.
    today: dayKeyFromDateLocal(new Date()),
    ...(args.mode ? { mode: args.mode } : {}),
    ...(args.accounts && args.accounts.length > 0 ? { accounts: args.accounts } : {}),
  };
  let bytes: Uint8Array;
  try {
    bytes = await file.read();
  } catch {
    throw new ReceiptScanError('unreadable', 'Could not read the captured receipt.');
  }
  const multipart = encodeMultipart(JSON.stringify(meta), bytes, file.mime);
  let body = await sendScan(base, multipart.body, multipart.contentType, args.appUserId);
  if (body === OLD_WORKER) {
    const image = await readReceiptBase64(args.receiptRelPath);
    if (!image) throw new ReceiptScanError('unreadable', 'Could not read the captured receipt.');
    body = await postScan({ image: image.base64, ...meta, mime: image.mime });
  }
  const response = body as ReceiptScanResponse;
  if (!response || !Array.isArray(response.transactions)) {
    throw new ReceiptScanError('server', 'Unexpected response from the scan service.');
  }
  return response;
}

/** A Worker that predates the multipart body: send the scan as JSON instead. */
const OLD_WORKER = Symbol('old worker');

/** `meta` (JSON) and `image` (the file's bytes) as a multipart/form-data body. */
export function encodeMultipart(
  meta: string,
  image: Uint8Array,
  mime: string,
): { body: Uint8Array<ArrayBuffer>; contentType: string } {
  let boundary = '----Money2TimeScan';
  for (let index = 0; index < 16; index += 1) {
    boundary += Math.floor(Math.random() * 36).toString(36);
  }
  const encoder = new TextEncoder();
  const head = encoder.encode(
    `--${boundary}\r\nContent-Disposition: form-data; name="meta"\r\n` +
      `Content-Type: application/json\r\n\r\n${meta}\r\n` +
      `--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="receipt"\r\n` +
      `Content-Type: ${mime}\r\n\r\n`,
  );
  const tail = encoder.encode(`\r\n--${boundary}--\r\n`);
  const body: Uint8Array<ArrayBuffer> = new Uint8Array(head.length + image.length + tail.length);
  body.set(head, 0);
  body.set(image, head.length);
  body.set(tail, head.length + image.length);
  return { body, contentType: `multipart/form-data; boundary=${boundary}` };
}

/** The multipart upload, with the same timeout and error mapping as the JSON one. */
async function sendScan(
  base: string,
  body: Uint8Array<ArrayBuffer>,
  contentType: string,
  appUserId: string,
): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await sendSigned(() =>
      fetch(`${base}/scan`, {
        method: 'POST',
        headers: { 'Content-Type': contentType, ...signingHeaders(appUserId) },
        signal: controller.signal,
        body,
      }),
    );
    if (!response.ok) {
      let payload: ErrorPayload | null = null;
      try {
        payload = (await response.json()) as ErrorPayload;
      } catch {
        // Not JSON: mapped by status below.
      }
      if (response.status === 400 && payload?.error === 'invalid_json') return OLD_WORKER;
      throw scanError(response.status, payload);
    }
    try {
      return (await response.json()) as unknown;
    } catch (err) {
      // A timeout or dropped connection while reading the body is a network
      // failure; only a body that is not JSON is the service's.
      if (controller.signal.aborted || (err as Error | null)?.name !== 'SyntaxError') throw err;
      throw new ReceiptScanError('server', 'Unexpected response from the scan service.');
    }
  } catch (err) {
    if (err instanceof ReceiptScanError) throw err;
    // AbortError / network failure.
    throw new ReceiptScanError('network', getErrorMessage(err, 'Network request failed.'));
  } finally {
    clearTimeout(timeout);
  }
}

/** Shared signed request, timeout and error mapping for receipt images. */
async function postScan(body: Record<string, unknown>): Promise<unknown> {
  const base = apiBaseUrl();
  if (!base) throw new ReceiptScanError('not_available', 'Receipt scanning is not configured.');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await sendSigned(() =>
      fetch(`${base}/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...signingHeaders(String(body.appUserId ?? '')),
        },
        signal: controller.signal,
        body: JSON.stringify(body),
      }),
    );

    if (!response.ok) {
      throw await toScanError(response);
    }
    return (await response.json()) as unknown;
  } catch (err) {
    if (err instanceof ReceiptScanError) throw err;
    // AbortError / network failure.
    throw new ReceiptScanError('network', getErrorMessage(err, 'Network request failed.'));
  } finally {
    clearTimeout(timeout);
  }
}

type ErrorPayload = { error?: string; isPro?: boolean; limit?: number };

async function toScanError(response: Response): Promise<ReceiptScanError> {
  let payload: ErrorPayload = {};
  try {
    payload = (await response.json()) as typeof payload;
  } catch {
    // ignore — fall through to status-based mapping
  }
  return scanError(response.status, payload);
}

function scanError(status: number, body: ErrorPayload | null | undefined): ReceiptScanError {
  const payload = body ?? {};
  if (status === 402 || payload.error === 'limit_reached') {
    return new ReceiptScanError('limit_reached', 'Free scan limit reached.', {
      isPro: payload.isPro,
      limit: payload.limit,
    });
  }
  if (status === 429 || payload.error === 'capacity') {
    return new ReceiptScanError('capacity', 'The scanner is busy. Please try again shortly.');
  }
  if (payload.error === 'image_too_large') {
    return new ReceiptScanError('too_large', 'The receipt photo is too large to scan.');
  }
  return new ReceiptScanError('server', payload.error ?? `Scan failed (${status}).`);
}
