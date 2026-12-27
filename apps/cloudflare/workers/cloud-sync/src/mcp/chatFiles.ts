// upload_chat_files: files the user attached to a ChatGPT chat. ChatGPT swaps
// each file named in a tool's `openai/fileParams` for an object with a
// short-lived download_url, which this Worker fetches. Only ChatGPT does that,
// so only its connections see the tool; the others keep upload links.
//
// The arguments come from a model, so a download_url is not trusted: only
// OpenAI's file host over https, checked again at every redirect, with nothing
// of ours sent along. What arrives passes the size, type and storage checks of
// any other upload.
import type { GroupDb } from '../albumGroups';
import type { Env } from '../env';
import { typeOf } from '../fileTypes';
import { headOf, MAX_MEDIA_BYTES, storeMedia, userSpace } from '../media';
import { random } from './access';
import { attachArrived, receiptChange } from './attach';
import { refOf } from './icons';
import { check, InputError, object } from './input';
import type { Grant } from './reviews';
import { folderFor, isAccepted, recordUpload } from './uploads';

export const MAX_CHAT_FILES = 10;
/** OpenAI documents no host; these are where its download links point. */
const FILE_HOST = /^(?:[a-z0-9-]+\.)+oaiusercontent\.com$/;
/**
 * Some links name the Azure account behind `sdmntpr<region>.oaiusercontent.com`
 * instead. Anyone can register an account name that starts like this, so such a
 * link is fetched through OpenAI's domain, which only OpenAI can point
 * somewhere. Azure signs the account and path, not the host, so it stays valid.
 */
const STORAGE_HOST = /^oai(sdmntpr[a-z0-9]+)\.blob\.core\.windows\.net$/;
const MAX_REDIRECTS = 3;
/** For all the files of a call together: ChatGPT does not wait for minutes. */
const TIMEOUT_MS = 40_000;

export const isChatGpt = (grant: Pick<Grant, 'redirect'>) =>
  URL.canParse(grant.redirect) && new URL(grant.redirect).origin === 'https://chatgpt.com';

/** Where to fetch a link from, and the host it named. */
function fileUrl(value: string, base?: URL): { url: URL; given: string } {
  check(URL.canParse(value, base), 'its download_url is not a link');
  const url = new URL(value, base);
  const given = url.hostname;
  url.hostname = given.replace(STORAGE_HOST, '$1.oaiusercontent.com');
  const allowed =
    url.protocol === 'https:' &&
    !url.port &&
    !url.username &&
    !url.password &&
    FILE_HOST.test(url.hostname);
  // The host alone: the rest of the link is a credential.
  if (!allowed) console.warn('[cloud-sync] chat file host refused', given);
  check(allowed, 'its download_url is not a ChatGPT file');
  return { url, given };
}

/** The file's bytes, or an InputError saying why not. */
async function download(link: string, signal: AbortSignal): Promise<ArrayBuffer> {
  // The files before this one can use up the time: then it was never asked for.
  signal.throwIfAborted();
  let { url, given } = fileUrl(link);
  // The host as named, never the link, which is a credential.
  const notSent = (reason: unknown) =>
    console.warn('[cloud-sync] chat file not sent', given, reason);
  for (let hop = 0; ; hop++) {
    const res = await fetch(url, { redirect: 'manual', signal }).catch((error: unknown) => {
      notSent(error instanceof Error ? error.name : 'unknown');
      throw error;
    });
    if (res.status >= 300 && res.status < 400) {
      const next = res.headers.get('location');
      await res.body?.cancel();
      check(next && hop < MAX_REDIRECTS, 'ChatGPT did not send it');
      ({ url, given } = fileUrl(next, url));
      continue;
    }
    if (!res.ok || !res.body) {
      notSent(res.status);
      await res.body?.cancel();
      throw new InputError('ChatGPT did not send it; its link may have expired');
    }
    const tooLarge = 'it is over 15 MB';
    if (Number(res.headers.get('content-length') ?? 0) > MAX_MEDIA_BYTES) {
      await res.body.cancel();
      throw new InputError(tooLarge);
    }
    const parts: Uint8Array[] = [];
    let size = 0;
    // The declared size is only a claim: stop at the limit whatever it said.
    for await (const part of res.body as unknown as AsyncIterable<Uint8Array>) {
      size += part.byteLength;
      check(size <= MAX_MEDIA_BYTES, tooLarge);
      parts.push(part);
    }
    check(size > 0, 'it is empty');
    const bytes = new Uint8Array(size);
    let at = 0;
    for (const part of parts) {
      bytes.set(part, at);
      at += part.byteLength;
    }
    return bytes.buffer;
  }
}

export async function saveChatFiles(
  env: Env,
  cloud: GroupDb,
  grant: Grant,
  files: unknown,
  use?: unknown,
  transaction?: unknown,
) {
  const folder = folderFor(use);
  check(
    Array.isArray(files) && files.length > 0 && files.length <= MAX_CHAT_FILES,
    `Pass between 1 and ${MAX_CHAT_FILES} files`,
  );
  if (transaction !== undefined) {
    check(typeof transaction === 'string', 'transaction_id is the id of a transaction');
    check(use === undefined, 'transaction_id is for receipts; leave out use');
    // Refuses an unknown transaction before anything is fetched.
    await receiptChange(cloud, transaction, []);
  }
  const link = 'chat:' + random();
  const saved: { name: string; path: string }[] = [];
  const failed: { name: string; error: string }[] = [];
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  // One at a time: a Worker has not the memory for ten files of 15 MB at once.
  for (const [order, file] of files.entries()) {
    const given = object(file) && typeof file.file_name === 'string' ? file.file_name : '';
    const name =
      given
        .replace(/[\0-\x1f]/g, '')
        .trim()
        .slice(0, 120) || `file ${order + 1}`;
    try {
      check(
        object(file) && typeof file.download_url === 'string',
        'ChatGPT did not pass the file itself',
      );
      const bytes = await download(file.download_url, signal).catch((error: unknown) => {
        if (error instanceof InputError) throw error;
        throw new InputError('ChatGPT did not send it in time');
      });
      const type = typeOf(headOf(bytes));
      check(
        type && isAccepted(type, use),
        `it is not a ${use === undefined ? 'pdf, jpg, png, webp or heic' : 'jpg, png or webp'}`,
      );
      const path = `${folder}/${crypto.randomUUID()}.${type}`;
      // Recorded before it is stored, so the sweep finds it whatever fails next.
      await recordUpload(env, grant, { link, path, name, order });
      if (!(await storeMedia(env, userSpace(grant.user_id), path, bytes))) {
        // Nothing was written, so nothing is left to sweep. Kept, the record
        // would pass for a file in the attach below.
        await env.AUTH_DB.prepare('DELETE FROM mcp_uploads WHERE link=? AND path=?')
          .bind(link, path)
          .run();
        throw new InputError('cloud storage for this account is full');
      }
      saved.push({ name, path });
    } catch (error) {
      if (!(error instanceof InputError)) throw error;
      failed.push({ name, error: error.message });
    }
  }
  const problems = failed.map(({ name, error }) => `${name}: ${error}`).join('. ');
  check(saved.length, `Nothing was uploaded. ${problems}. Try upload_receipts or upload_images.`);
  const paths = saved.map(({ path }) => path);
  const done = {
    status: 'uploaded',
    files: saved.map(({ name, path }) => ({ name, path: refOf(path) })),
    ...(failed.length ? { failed } : {}),
  };
  const missed = failed.length ? 'Tell the user which files failed and why. ' : '';
  if (typeof transaction === 'string') {
    if (
      grant.mode === 'full' &&
      (await attachArrived(env, cloud, grant, { link, paths, transaction }).catch(() => false))
    )
      return {
        ...done,
        status: 'attached',
        instructions: missed + 'These receipts are on the transaction now. Nothing else to do.',
      };
    const change = await receiptChange(cloud, transaction, paths);
    if (change)
      return {
        ...done,
        attach: { changes: [change] },
        instructions:
          missed +
          'Not attached yet. Call write_changes with the arguments in attach exactly as given.',
      };
  }
  return {
    ...done,
    instructions:
      missed +
      (use === undefined
        ? 'Not attached yet. Set the paths with write_changes: receipt_uri takes the first and extra_receipt_uris a JSON array of the rest, on a transaction or a tax claim. Keep receipts it already has.'
        : 'Not used yet. Set each path with write_changes exactly as given, in the field it is for.'),
  };
}
