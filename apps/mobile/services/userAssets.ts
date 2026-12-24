import { Directory, File, Paths } from 'expo-file-system/next';

import { type CardTextTone, customCardDesignFileName } from '~/constants/cardDesigns';
import { getPdfThumbnailModule } from '~/modules/pdf-thumbnail';
import { newId } from '~/utils/id';

/**
 * Persistent store for user-uploaded assets, namespaced by kind under one root
 * that the backup layer walks wholesale.
 *
 *   <documentDirectory>/user-assets/
 *     account-logos/<id>.<ext>   ← accounts.logo_id
 *     album-covers/<id>.<ext>    ← albums.cover_photo_uri
 *     avatars/<id>.<ext>         ← settings.profile_avatar_uri
 *     card-designs/<id>.text-<tone>.jpg ← accounts.card_design
 *     goal-covers/<id>.<ext>     ← accounts.goal_cover_uri
 *     category-icons/<id>.<ext>  ← categories.icon, accounts.goal_emoji,
 *                                  ledgers.emoji,
 *                                  budget_templates.emoji,
 *                                  monthly_budgets.template_emoji,
 *                                  albums.icon
 *     item-icons/<id>.<ext>      ← items.icon_id
 *     payment-qr/<id>.<ext>      ← settings.payment_qr_uri
 *     receipts/<id>.<ext>        ← transactions.receipt_uri,
 *                                  receipt_splits.receipt_image_uri,
 *                                  transactions.extra_receipt_uris,
 *                                  tax_claims.receipt_uri,
 *                                  tax_claims.extra_receipt_uris
 *                                  (the two lists are JSON arrays)
 *     subscription-logos/<id>.<ext> ← recurring_rules.logo_id
 *
 * Logo/icon kinds are referenced with a `custom:` prefix followed by the path
 * relative to the user-assets root, e.g. `custom:account-logos/9f3c….png`; the
 * photo kinds store the bare relative path. Adding a kind means adding it to
 * `collectReferencedAssetPaths` in services/userAssetGc.ts, or the orphan sweep
 * will delete live files.
 */
const ROOT = 'user-assets';
const ACCOUNT_LOGOS_KIND = 'account-logos';
export const CUSTOM_LOGO_PREFIX = 'custom:';
const ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp', 'heic']);
const AVATARS_KIND = 'avatars';
const ALBUM_COVERS_KIND = 'album-covers';
const GOAL_COVERS_KIND = 'goal-covers';
const ITEM_ICONS_KIND = 'item-icons';
const CATEGORY_ICONS_KIND = 'category-icons';
const RECEIPTS_KIND = 'receipts';
const PAYMENT_QR_KIND = 'payment-qr';
const SUBSCRIPTION_LOGOS_KIND = 'subscription-logos';
const CARD_DESIGNS_KIND = 'card-designs';

export interface UserAssetBackupEntry {
  /** Path relative to the user-assets root, e.g. `account-logos/9f3c.png`. */
  path: string;
  base64: string;
}

/**
 * A user-asset file by its location instead of its bytes: what an automatic
 * backup stores beside itself (services/backupPhotos.ts), and a photo a
 * restore has downloaded and copies into place.
 */
export interface UserAssetFileEntry {
  /** Path relative to the user-assets root, e.g. `album-covers/9f3c.jpg`. */
  path: string;
  /** Where the file is now. */
  uri: string;
}

function rootDir(): Directory {
  return new Directory(Paths.document, ROOT);
}

function kindDir(kind: string): Directory {
  return new Directory(Paths.document, ROOT, kind);
}

function ensureDir(dir: Directory) {
  if (!dir.exists) dir.create({ intermediates: true });
}

/** A receipt keeps its PDF extension; any other file is stored as an image. */
function receiptExtensionFor(uri: string): string {
  return rawExtension(uri) === 'pdf' ? 'pdf' : extensionFor(uri);
}

function rawExtension(uri: string): string {
  const raw = uri.split('?')[0].split('#')[0];
  const name = raw.slice(raw.lastIndexOf('/') + 1);
  return name.includes('.') ? name.slice(name.lastIndexOf('.') + 1).toLowerCase() : '';
}

/** Whether a stored receipt (`receipts/x.pdf`) or its file uri is a PDF, not a photo. */
export function isPdfReceipt(pathOrUri?: string | null): boolean {
  return !!pathOrUri && rawExtension(pathOrUri) === 'pdf';
}

function extensionFor(uri: string): string {
  const raw = uri.split('?')[0].split('#')[0];
  const ext = raw.includes('.') ? raw.slice(raw.lastIndexOf('.') + 1).toLowerCase() : '';
  return ALLOWED_EXTENSIONS.has(ext) ? ext : 'png';
}

export function isCustomLogoId(logoId?: string | null): boolean {
  return !!logoId && logoId.startsWith(CUSTOM_LOGO_PREFIX);
}

/**
 * Normalizes a stored asset reference to its path relative to the user-assets
 * root, or null when the value is not a managed on-disk asset.
 *
 * Accepts both bare relative paths as stored on their rows
 * (`receipts/x.jpg`, `album-covers/x.jpg`, `goal-covers/x.jpg`,
 * `avatars/x.jpg`, `payment-qr/x.jpg`) and `custom:`-prefixed ids
 * (`custom:account-logos/x.png`, `custom:item-icons/x.png`). Built-in logo/icon ids (no `custom:` prefix, no
 * slash) resolve to themselves and simply never match a real file. Rejects
 * traversal and absolute paths.
 */
export function assetRelativePathFromRef(ref?: string | null): string | null {
  if (!ref) return null;
  const rel = ref.startsWith(CUSTOM_LOGO_PREFIX) ? ref.slice(CUSTOM_LOGO_PREFIX.length) : ref;
  if (!rel || rel.includes('..') || rel.startsWith('/')) return null;
  return rel;
}

/** Relative path within user-assets for a `custom:` logo id, or null. */
function relativePathFor(logoId?: string | null): string | null {
  if (!isCustomLogoId(logoId)) return null;
  const rel = logoId!.slice(CUSTOM_LOGO_PREFIX.length);
  // Guard against traversal in restored ids.
  if (rel.includes('..') || rel.startsWith('/')) return null;
  return rel;
}

/** Copies a picked image into the store and returns its `custom:` logo id. */
export function saveCustomAccountLogo(sourceUri: string): string {
  ensureDir(kindDir(ACCOUNT_LOGOS_KIND));
  const fileName = `${newId()}.${extensionFor(sourceUri)}`;
  const dest = new File(Paths.document, ROOT, ACCOUNT_LOGOS_KIND, fileName);
  new File(sourceUri).copySync(dest);
  invalidateCustomUriCache();
  return `${CUSTOM_LOGO_PREFIX}${ACCOUNT_LOGOS_KIND}/${fileName}`;
}

/** Copies a picked image into the avatar store, returning its relative path
 *  (e.g. `avatars/9f3c.jpg`) for persistence in settings. */
export function saveProfileAvatar(sourceUri: string): string {
  ensureDir(kindDir(AVATARS_KIND));
  const fileName = `${newId()}.${extensionFor(sourceUri)}`;
  const dest = new File(Paths.document, ROOT, AVATARS_KIND, fileName);
  new File(sourceUri).copySync(dest);
  return `${AVATARS_KIND}/${fileName}`;
}

/** Resolves a stored avatar relative path to an on-disk file uri, or null. */
export function getProfileAvatarUri(relativePath?: string | null): string | null {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return null;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  return file.exists ? file.uri : null;
}

/** Deletes a stored avatar file, e.g. when replacing or clearing it. */
export function deleteProfileAvatar(relativePath?: string | null) {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  if (file.exists) file.delete();
}

/** Copies a picked image into the album-cover store, returning its relative
 *  path (e.g. `album-covers/9f3c.jpg`) for persistence on the album row. */
export function saveAlbumCover(sourceUri: string): string {
  ensureDir(kindDir(ALBUM_COVERS_KIND));
  const fileName = `${newId()}.${extensionFor(sourceUri)}`;
  const dest = new File(Paths.document, ROOT, ALBUM_COVERS_KIND, fileName);
  new File(sourceUri).copySync(dest);
  return `${ALBUM_COVERS_KIND}/${fileName}`;
}

/** Resolves a stored album-cover relative path to an on-disk file uri, or null. */
export function getAlbumCoverUri(relativePath?: string | null): string | null {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return null;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  return file.exists ? file.uri : null;
}

/** Deletes a stored album-cover file, e.g. when replacing or clearing it. */
export function deleteAlbumCover(relativePath?: string | null) {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  if (file.exists) file.delete();
}

/**
 * Copies a picked image into the goal-cover store, returning its relative path
 * (e.g. `goal-covers/9f3c.jpg`) for persistence on the goal account's
 * `goal_cover_uri`. Kept as its own kind rather than sharing `album-covers`
 * because the orphan sweep is reference-counted per path: one shared folder
 * would still be correct, but a goal's photo and a trip's photo have nothing
 * to do with each other and the folder name is what makes a stray file in a
 * backup explicable.
 */
export function saveGoalCover(sourceUri: string): string {
  ensureDir(kindDir(GOAL_COVERS_KIND));
  const fileName = `${newId()}.${extensionFor(sourceUri)}`;
  const dest = new File(Paths.document, ROOT, GOAL_COVERS_KIND, fileName);
  new File(sourceUri).copySync(dest);
  return `${GOAL_COVERS_KIND}/${fileName}`;
}

/** Resolves a stored goal-cover relative path to an on-disk file uri, or null. */
export function getGoalCoverUri(relativePath?: string | null): string | null {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return null;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  return file.exists ? file.uri : null;
}

/** Deletes a stored goal-cover file, e.g. when replacing or clearing it. */
export function deleteGoalCover(relativePath?: string | null) {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  if (file.exists) file.delete();
}

/**
 * Whether a source file uri still points at something on disk.
 *
 * Callers that hand a uri produced somewhere else — another process, an App
 * Group inbox, a queue drained long after it was written — need this before
 * copying it into a store, because `File#copy` throws an opaque
 * `UnexpectedException: ... couldn't be opened because there is no such file`
 * that reads like a bug rather than the expected "it went away" (Sentry
 * MONEY2TIME-3R). Flows that pick a file and use it immediately do not.
 */
export function sourceFileExists(sourceUri: string): boolean {
  try {
    return new File(sourceUri).exists;
  } catch {
    // A malformed uri throws rather than reporting "not there"; for every
    // caller that is the same answer.
    return false;
  }
}

/** Copies a picked image or PDF into the receipt store, returning its relative
 *  path (e.g. `receipts/9f3c.jpg`, `receipts/9f3c.pdf`) for the row. `asPdf`
 *  names a PDF whose source file has no `.pdf` extension. */
export function saveReceiptImage(sourceUri: string, asPdf = false): string {
  ensureDir(kindDir(RECEIPTS_KIND));
  const fileName = `${newId()}.${asPdf ? 'pdf' : receiptExtensionFor(sourceUri)}`;
  const dest = new File(Paths.document, ROOT, RECEIPTS_KIND, fileName);
  new File(sourceUri).copySync(dest);
  return `${RECEIPTS_KIND}/${fileName}`;
}

/**
 * Duplicates an already-stored receipt file under a fresh name, returning the
 * copy's relative path. Used when one scanned photo yields several
 * transactions: each row must own its file exclusively, because deleting a
 * transaction's receipt deletes the file.
 */
export function copyReceiptImage(relativePath?: string | null): string | null {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return null;
  const source = new File(Paths.document, ROOT, ...relativePath.split('/'));
  if (!source.exists) return null;
  ensureDir(kindDir(RECEIPTS_KIND));
  const fileName = `${newId()}.${receiptExtensionFor(relativePath)}`;
  const dest = new File(Paths.document, ROOT, RECEIPTS_KIND, fileName);
  source.copySync(dest);
  return `${RECEIPTS_KIND}/${fileName}`;
}

/** Resolves a stored receipt relative path to an on-disk file uri, or null. */
export function getReceiptUri(relativePath?: string | null): string | null {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return null;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  return file.exists ? file.uri : null;
}

/** Deletes a stored receipt file, e.g. when replacing or clearing it. */
export function deleteReceiptImage(relativePath?: string | null) {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  // A PDF's preview drawings (hooks/usePdfPreview) go with it.
  if (isPdfReceipt(relativePath)) {
    void getPdfThumbnailModule()
      ?.forget(file.uri)
      .catch(() => {});
  }
  if (file.exists) file.delete();
}

const MIME_BY_EXTENSION: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  heic: 'image/heic',
  pdf: 'application/pdf',
};

/**
 * Reads a stored receipt as base64 plus its MIME type, for upload to the
 * receipt-scan API. Returns null when the path is missing/invalid or the file
 * no longer exists.
 */
export async function readReceiptBase64(
  relativePath?: string | null,
): Promise<{ base64: string; mime: string } | null> {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return null;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  if (!file.exists) return null;
  const base64 = await file.base64();
  const mime = MIME_BY_EXTENSION[receiptExtensionFor(relativePath)] ?? 'image/jpeg';
  return { base64, mime };
}

/**
 * A stored receipt's size and type, for the scan's multipart upload and the
 * receipts ZIP export, or null when the path is not a stored asset or the file
 * is gone. `read` gives its bytes.
 */
export function receiptFileForUpload(
  relativePath?: string | null,
): { mime: string; size: number; read: () => Promise<Uint8Array> } | null {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return null;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  if (!file.exists) return null;
  const mime = MIME_BY_EXTENSION[receiptExtensionFor(relativePath)] ?? 'image/jpeg';
  return { mime, size: file.size ?? 0, read: () => file.bytes() };
}

/** Copies a picked image into the payment-QR store, returning its relative path
 *  (e.g. `payment-qr/9f3c.png`) for persistence in settings. */
export function savePaymentQr(sourceUri: string): string {
  ensureDir(kindDir(PAYMENT_QR_KIND));
  const fileName = `${newId()}.${extensionFor(sourceUri)}`;
  const dest = new File(Paths.document, ROOT, PAYMENT_QR_KIND, fileName);
  new File(sourceUri).copySync(dest);
  return `${PAYMENT_QR_KIND}/${fileName}`;
}

/** Resolves a stored payment-QR relative path to an on-disk file uri, or null. */
export function getPaymentQrUri(relativePath?: string | null): string | null {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return null;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  return file.exists ? file.uri : null;
}

/** Deletes a stored payment-QR file, e.g. when replacing or clearing it. */
export function deletePaymentQr(relativePath?: string | null) {
  if (!relativePath || relativePath.includes('..') || relativePath.startsWith('/')) return;
  const file = new File(Paths.document, ROOT, ...relativePath.split('/'));
  if (file.exists) file.delete();
}

/**
 * Memoizes {@link getCustomLogoUri}, which is called during render by
 * CategoryEmoji, ItemIcon and AccountLogo. Each miss is a synchronous
 * filesystem stat, and a transaction list re-renders its rows constantly, so
 * without this a single uploaded category icon costs one stat per visible row
 * per render pass. Invalidated wholesale by anything that adds or removes a
 * file, which is rare; ids are uuid-named, so a hit can only go stale that way.
 */
const customUriCache = new Map<string, string | null>();

/**
 * Bumped whenever uploaded files are added or removed (everything that clears
 * the cache above), so components drawing an upload can redraw when it goes
 * away rather than when something unrelated happens to re-render them.
 */
let customAssetRevision = 0;
const customAssetListeners = new Set<() => void>();

/** For useSyncExternalStore: re-render when uploaded files change. */
export function subscribeCustomAssets(listener: () => void): () => void {
  customAssetListeners.add(listener);
  return () => {
    customAssetListeners.delete(listener);
  };
}

export function getCustomAssetRevision(): number {
  return customAssetRevision;
}

/** Forgets every looked-up upload and redraws them: files were added or removed. */
export function invalidateCustomUriCache() {
  customUriCache.clear();
  customAssetRevision += 1;
  for (const listener of customAssetListeners) listener();
}

/** Resolves a `custom:` logo id to an on-disk file uri, or null if missing. */
export function getCustomLogoUri(logoId?: string | null): string | null {
  const rel = relativePathFor(logoId);
  if (!rel) return null;
  const cached = customUriCache.get(rel);
  if (cached !== undefined) return cached;
  const file = new File(Paths.document, ROOT, ...rel.split('/'));
  const uri = file.exists ? file.uri : null;
  customUriCache.set(rel, uri);
  return uri;
}

/**
 * Clears one entry from the custom-uri cache. Call this when a native
 * `<Image>` reports a load failure for a uri that `getCustomLogoUri` had
 * resolved (and cached) as present — the stat and the actual read raced, or
 * the file was removed by something that didn't go through this module's
 * write paths (Sentry MONEY2TIME-R: "the file … couldn't be opened because
 * there is no such file"). The next render re-stats instead of trusting a
 * cache entry that's now proven stale.
 */
export function forgetCustomLogoUri(logoId?: string | null) {
  const rel = relativePathFor(logoId);
  if (!rel) return;
  customUriCache.delete(rel);
}

export function listCustomAccountLogos(): { id: string; uri: string }[] {
  const dir = kindDir(ACCOUNT_LOGOS_KIND);
  if (!dir.exists) return [];
  return dir
    .list()
    .filter((entry): entry is File => entry instanceof File)
    .map((file) => ({
      id: `${CUSTOM_LOGO_PREFIX}${ACCOUNT_LOGOS_KIND}/${file.name}`,
      uri: file.uri,
    }));
}

/**
 * Copies a picked image into the subscription-logo store, returning a `custom:`
 * id (e.g. `custom:subscription-logos/9f3c.png`) for persistence on a recurring
 * rule. Kept separate from the account-logo library because the two pickers
 * show different things: banks on one, streaming/telecom brands on the other.
 */
export function saveCustomSubscriptionLogo(sourceUri: string): string {
  ensureDir(kindDir(SUBSCRIPTION_LOGOS_KIND));
  const fileName = `${newId()}.${extensionFor(sourceUri)}`;
  const dest = new File(Paths.document, ROOT, SUBSCRIPTION_LOGOS_KIND, fileName);
  new File(sourceUri).copySync(dest);
  invalidateCustomUriCache();
  return `${CUSTOM_LOGO_PREFIX}${SUBSCRIPTION_LOGOS_KIND}/${fileName}`;
}

export function listCustomSubscriptionLogos(): { id: string; uri: string }[] {
  const dir = kindDir(SUBSCRIPTION_LOGOS_KIND);
  if (!dir.exists) return [];
  return dir
    .list()
    .filter((entry): entry is File => entry instanceof File)
    .map((file) => ({
      id: `${CUSTOM_LOGO_PREFIX}${SUBSCRIPTION_LOGOS_KIND}/${file.name}`,
      uri: file.uri,
    }));
}

export function deleteCustomLogo(logoId: string) {
  const rel = relativePathFor(logoId);
  if (!rel) return;
  const file = new File(Paths.document, ROOT, ...rel.split('/'));
  if (file.exists) file.delete();
  invalidateCustomUriCache();
}

/** Copies a picked image into the item-icon store, returning a `custom:` id
 *  (e.g. `custom:item-icons/9f3c.png`) for persistence on the item row. */
export function saveCustomItemIcon(sourceUri: string): string {
  ensureDir(kindDir(ITEM_ICONS_KIND));
  const fileName = `${newId()}.${extensionFor(sourceUri)}`;
  const dest = new File(Paths.document, ROOT, ITEM_ICONS_KIND, fileName);
  new File(sourceUri).copySync(dest);
  invalidateCustomUriCache();
  return `${CUSTOM_LOGO_PREFIX}${ITEM_ICONS_KIND}/${fileName}`;
}

/**
 * Copies a picked image into the category-icon store, returning a `custom:` id
 * (e.g. `custom:category-icons/9f3c.png`). Shared by categories, savings goals,
 * budget templates and albums, which all draw from one uploaded-icon library.
 */
export function saveCustomCategoryIcon(sourceUri: string): string {
  ensureDir(kindDir(CATEGORY_ICONS_KIND));
  const fileName = `${newId()}.${extensionFor(sourceUri)}`;
  const dest = new File(Paths.document, ROOT, CATEGORY_ICONS_KIND, fileName);
  new File(sourceUri).copySync(dest);
  invalidateCustomUriCache();
  return `${CUSTOM_LOGO_PREFIX}${CATEGORY_ICONS_KIND}/${fileName}`;
}

export function listCustomCategoryIcons(): { id: string; uri: string }[] {
  const dir = kindDir(CATEGORY_ICONS_KIND);
  if (!dir.exists) return [];
  return dir
    .list()
    .filter((entry): entry is File => entry instanceof File)
    .map((file) => ({
      id: `${CUSTOM_LOGO_PREFIX}${CATEGORY_ICONS_KIND}/${file.name}`,
      uri: file.uri,
    }));
}

/**
 * Copies an already-cropped card design (a JPEG from the crop screen) into the
 * card-design store, returning its `custom:` id for `accounts.card_design`. The
 * text colour is part of the file name; see customCardDesignFileName.
 */
export function saveCustomCardDesign(sourceUri: string, textTone: CardTextTone): string {
  ensureDir(kindDir(CARD_DESIGNS_KIND));
  const fileName = customCardDesignFileName(newId(), textTone);
  const dest = new File(Paths.document, ROOT, CARD_DESIGNS_KIND, fileName);
  new File(sourceUri).copySync(dest);
  invalidateCustomUriCache();
  return `${CUSTOM_LOGO_PREFIX}${CARD_DESIGNS_KIND}/${fileName}`;
}

export function listCustomCardDesigns(): { id: string; uri: string }[] {
  const dir = kindDir(CARD_DESIGNS_KIND);
  if (!dir.exists) return [];
  return dir
    .list()
    .filter((entry): entry is File => entry instanceof File)
    .map((file) => ({
      id: `${CUSTOM_LOGO_PREFIX}${CARD_DESIGNS_KIND}/${file.name}`,
      uri: file.uri,
    }));
}

export function listCustomItemIcons(): { id: string; uri: string }[] {
  const dir = kindDir(ITEM_ICONS_KIND);
  if (!dir.exists) return [];
  return dir
    .list()
    .filter((entry): entry is File => entry instanceof File)
    .map((file) => ({
      id: `${CUSTOM_LOGO_PREFIX}${ITEM_ICONS_KIND}/${file.name}`,
      uri: file.uri,
    }));
}

/**
 * Each file read last time, by path, with the size and modification time it
 * had then, so a caller that exports again and again (the Web Dashboard)
 * re-reads only the files that changed.
 */
export type UserAssetReadCache = Map<string, { stamp: string; base64: string }>;

/**
 * Reads every file under the user-assets root as base64 for inclusion in a
 * backup. Walks all kinds so future asset types are covered automatically.
 * `include` is asked about each file and each folder (its path ends in `/`);
 * a folder it refuses is not listed at all.
 */
export async function collectUserAssetsForBackup(
  include?: (path: string) => boolean,
  cache?: UserAssetReadCache,
): Promise<UserAssetBackupEntry[]> {
  const root = rootDir();
  if (!root.exists) return [];
  const out: UserAssetBackupEntry[] = [];
  const walk = async (dir: Directory, prefix: string) => {
    for (const entry of dir.list()) {
      if (entry instanceof Directory) {
        const folder = `${prefix}${entry.name}/`;
        if (!include || include(folder)) await walk(entry, folder);
      } else if (include && !include(`${prefix}${entry.name}`)) {
        continue;
      } else {
        // The orphan GC (runUserAssetGc in userAssetGc.ts) can delete a file
        // between this listing and the read below, e.g. the user deletes its
        // owning transaction while a backup is mid-walk (Sentry MONEY2TIME-R:
        // "the file ... couldn't be opened because there is no such file").
        // Skip the vanished file rather than failing the whole backup.
        const path = `${prefix}${entry.name}`;
        try {
          const stamp = cache ? `${entry.size}:${entry.modificationTime}` : '';
          const known = cache?.get(path);
          const base64 = known?.stamp === stamp ? known.base64 : await entry.base64();
          cache?.set(path, { stamp, base64 });
          out.push({ path, base64 });
        } catch (error) {
          cache?.delete(path);
          console.warn(`[userAssets] skipping vanished backup file: ${path}`, error);
        }
      }
    }
  };
  await walk(root, '');
  if (cache) {
    const kept = new Set(out.map((asset) => asset.path));
    for (const path of cache.keys()) if (!kept.has(path)) cache.delete(path);
  }
  return out;
}

/**
 * Lists every file under the user-assets root without reading it, for a backup
 * that stores its photos beside itself. `include` works as in
 * {@link collectUserAssetsForBackup}.
 */
export function listUserAssetFilesForBackup(
  include?: (path: string) => boolean,
): UserAssetFileEntry[] {
  const root = rootDir();
  if (!root.exists) return [];
  const out: UserAssetFileEntry[] = [];
  const walk = (dir: Directory, prefix: string) => {
    for (const entry of dir.list()) {
      if (entry instanceof Directory) {
        const folder = `${prefix}${entry.name}/`;
        if (!include || include(folder)) walk(entry, folder);
      } else if (!include || include(`${prefix}${entry.name}`)) {
        out.push({ path: `${prefix}${entry.name}`, uri: entry.uri });
      }
    }
  };
  walk(root, '');
  return out;
}

/**
 * Deletes every file under the user-assets root whose relative path is not in
 * `referencedPaths`, reclaiming images orphaned by deleted transactions, data
 * resets, imports, and abandoned scans. This matters because
 * {@link collectUserAssetsForBackup} walks the folder wholesale, so any orphan
 * left on disk is re-encoded into every backup forever — the dominant cause of
 * ever-growing backup sizes. Returns the number of files removed.
 *
 * Only deletes files the caller has proven unreferenced by any live row, so an
 * incomplete `referencedPaths` set risks deleting a live asset — callers must
 * collect from every asset-bearing column.
 */
export function sweepOrphanUserAssets(referencedPaths: ReadonlySet<string>): number {
  const root = rootDir();
  if (!root.exists) return 0;
  let removed = 0;
  const walk = (dir: Directory, prefix: string) => {
    for (const entry of dir.list()) {
      if (entry instanceof Directory) {
        walk(entry, `${prefix}${entry.name}/`);
      } else if (!referencedPaths.has(`${prefix}${entry.name}`)) {
        try {
          entry.delete();
          removed += 1;
        } catch {
          // Leave the file if the platform refuses the delete; a later sweep retries.
        }
      }
    }
  };
  walk(root, '');
  if (removed > 0) invalidateCustomUriCache();
  return removed;
}

/** The file a backed-up path restores to, creating its folder; null for a bad path. */
function restoreTarget(path: string): File | null {
  const parts = path.split('/').filter((part) => part && part !== '..' && part !== '.');
  if (parts.length === 0) return null;
  const fileName = parts.pop() as string;
  ensureDir(new Directory(Paths.document, ROOT, ...parts));
  return new File(Paths.document, ROOT, ...parts, fileName);
}

/**
 * Writes backed-up user assets back to disk (overwriting), creating dirs:
 * `assets` embedded as base64, `files` copied from where a restore downloaded
 * them. A file that fails to copy is skipped; the rest still land. Returns
 * how many of `files` did not, for the restore's missing-photo count.
 */
export function restoreUserAssetsFromBackup(
  assets?: UserAssetBackupEntry[],
  files?: UserAssetFileEntry[],
): number {
  if (!assets?.length && !files?.length) return 0;
  let failed = 0;
  for (const asset of assets ?? []) {
    const file = restoreTarget(asset.path);
    if (!file) continue;
    file.create({ overwrite: true });
    file.writeSync(asset.base64, { encoding: 'base64' });
  }
  for (const entry of files ?? []) {
    const file = restoreTarget(entry.path);
    if (!file) continue;
    try {
      if (file.exists) file.delete();
      new File(entry.uri).copySync(file);
    } catch (error) {
      failed += 1;
      console.warn(`[userAssets] could not restore ${entry.path}`, error);
    }
  }
  invalidateCustomUriCache();
  return failed;
}
