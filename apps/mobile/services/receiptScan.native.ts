/**
 * Native receipt-scan client. Uploads a stored receipt to the Cloudflare
 * Worker (https://workers-receipt-scanner.money2time.com/scan), which holds
 * the OpenRouter key, verifies RevenueCat entitlement, and meters usage.
 *
 * The image goes up as it is stored, a binary multipart part uploaded by the
 * native file system (with everything else in a JSON `meta` field): about a
 * quarter fewer bytes than the base64-in-JSON body apps sent before 1.10.0,
 * and the image never passes through JavaScript. A Worker from before then
 * answers that body with `invalid_json`; the scan is then sent again the old
 * way (fetch, base64 in JSON), so the app and the Worker can ship in any order.
 */

import {
  createUploadTask,
  FileSystemSessionType,
  FileSystemUploadType,
} from 'expo-file-system/legacy';

import { signingHeaders } from '~/services/requestSigning';
import { readReceiptBase64, receiptFileForUpload } from '~/services/userAssets';
import { getErrorMessage } from '~/utils/errorHandling';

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
    ...(args.mode ? { mode: args.mode } : {}),
    ...(args.accounts && args.accounts.length > 0 ? { accounts: args.accounts } : {}),
  };
  let body = await uploadScan(base, file, meta);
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

/** The multipart upload: the stored file natively, its details as JSON. */
async function uploadScan(
  base: string,
  file: { uri: string; mime: string },
  meta: Record<string, unknown>,
): Promise<unknown> {
  const task = createUploadTask(`${base}/scan`, file.uri, {
    httpMethod: 'POST',
    sessionType: FileSystemSessionType.FOREGROUND,
    uploadType: FileSystemUploadType.MULTIPART,
    fieldName: 'image',
    mimeType: file.mime,
    parameters: { meta: JSON.stringify(meta) },
    headers: signingHeaders(String(meta.appUserId ?? '')),
  });
  const timeout = setTimeout(
    () => void task.cancelAsync().catch(() => undefined),
    FETCH_TIMEOUT_MS,
  );
  let result: Awaited<ReturnType<typeof task.uploadAsync>>;
  try {
    result = await task.uploadAsync();
  } catch (err) {
    throw new ReceiptScanError('network', getErrorMessage(err, 'Network request failed.'));
  } finally {
    clearTimeout(timeout);
  }
  // Cancelled by the timeout.
  if (!result) throw new ReceiptScanError('network', 'Network request timed out.');
  const payload = parseJson(result.body);
  if (result.status === 400 && (payload as { error?: string } | null)?.error === 'invalid_json') {
    return OLD_WORKER;
  }
  if (result.status < 200 || result.status >= 300) {
    throw scanError(result.status, payload as ErrorPayload | null);
  }
  if (payload === undefined) {
    throw new ReceiptScanError('server', 'Unexpected response from the scan service.');
  }
  return payload;
}

/** The parsed body, or undefined when it is not JSON. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/** Shared signed request, timeout and error mapping for receipt images. */
async function postScan(body: Record<string, unknown>): Promise<unknown> {
  const base = apiBaseUrl();
  if (!base) throw new ReceiptScanError('not_available', 'Receipt scanning is not configured.');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(`${base}/scan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...signingHeaders(String(body.appUserId ?? '')),
      },
      signal: controller.signal,
      body: JSON.stringify(body),
    });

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
