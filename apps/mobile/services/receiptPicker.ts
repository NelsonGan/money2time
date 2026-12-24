import * as DocumentPicker from 'expo-document-picker';
import { File, FileMode } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Platform } from 'react-native';

import { I18n } from '~/lib/i18n';
import { withReportedOverlay } from '~/services/overlayPresence';
import { downscaleReceiptForStorage } from '~/services/receiptImage';
import { saveReceiptImage } from '~/services/userAssets';

/** Where a receipt comes from: the camera, the photo library, or a file (a PDF or an image). */
export type ReceiptSource = 'camera' | 'library' | 'file';

/** Cloud Sync stores files up to 15 MB (the cloud-sync Worker's `MAX_BYTES`). */
const MAX_RECEIPT_FILE_BYTES = 15 * 1024 * 1024;

/**
 * What the file picker offers. On iOS every file, checked once picked: asked
 * for PDFs by type, it let a user on iOS 27.3.1 select none of theirs.
 */
const PICKER_TYPES = Platform.OS === 'ios' ? ['*/*'] : ['application/pdf', 'image/*'];

type ReceiptFileKind = 'pdf' | 'image';

/** What a file is by its first bytes, for one whose name does not say. */
function kindFromContents(uri: string): ReceiptFileKind | null {
  try {
    const handle = new File(uri).open(FileMode.ReadOnly);
    try {
      const start = String.fromCharCode(...handle.readBytesSync(12));
      if (start.startsWith('%PDF')) return 'pdf';
      // JPEG, PNG, HEIC, WebP, GIF, TIFF and BMP.
      return /^(\xff\xd8\xff|\x89PNG|.{4}ftyp(hei|mif)|RIFF.{4}WEBP|GIF8|II\*\0|MM\0\*|BM)/s.test(
        start,
      )
        ? 'image'
        : null;
    } finally {
      handle.close();
    }
  } catch {
    return null;
  }
}

/** Whether a picked file is a PDF or an image; null for neither. */
function receiptFileKind(asset: DocumentPicker.DocumentPickerAsset): ReceiptFileKind | null {
  const type = asset.mimeType ?? '';
  const name = asset.name ?? '';
  if (type === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
  if (type.startsWith('image/') || /\.(jpe?g|png|hei[cf]|webp|gif|tiff?|bmp)$/i.test(name)) {
    return 'image';
  }
  return kindFromContents(asset.uri);
}

/**
 * Outcome of a receipt pick. Callers that offer an automatic camera→library
 * fallback should retry only on `cancelled` — `denied` and `failed` already
 * showed an alert, so retrying would double-prompt.
 */
export type PickReceiptResult =
  | { status: 'saved'; path: string }
  | { status: 'cancelled' }
  | { status: 'denied' }
  | { status: 'failed' };

/** An album pick not yet in the receipt store: the picker's temporary copy. */
export interface PickedReceiptAsset {
  uri: string;
  width: number;
  height: number;
}

/**
 * Downscale a picked or captured photo and copy it into the receipt store,
 * returning its relative path (e.g. `receipts/9f3c.jpg`). Throws when the copy
 * fails.
 */
export async function saveReceiptAsset(asset: PickedReceiptAsset): Promise<string> {
  const downscaled = await downscaleReceiptForStorage(asset.uri, {
    width: asset.width,
    height: asset.height,
  });
  return saveReceiptImage(downscaled);
}

/** Ask for camera or library access; alerts and returns false when refused. */
async function ensurePickerPermission(source: 'camera' | 'library'): Promise<boolean> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (permission.granted) return true;
  Alert.alert(I18n.t('accounts.logo.permission_title'), I18n.t('accounts.logo.permission_message'));
  return false;
}

/**
 * Request permission, launch the camera or photo library, and copy the picked
 * image into the receipt store. Returns a discriminated result: `saved` with
 * the relative path (e.g. `receipts/9f3c.jpg`), `cancelled` when the user backs
 * out, or `denied`/`failed` when permission is refused or saving throws (an
 * alert is shown in the latter two cases).
 *
 * Shared by the transaction editor, the Receipts page, and the scan flow so the
 * permission + picker + save flow lives in one place.
 */
export async function pickAndSaveReceiptImage(source: ReceiptSource): Promise<PickReceiptResult> {
  if (source === 'file') return pickAndSaveReceiptFile();
  try {
    if (!(await ensurePickerPermission(source))) return { status: 'denied' };
    const result =
      source === 'camera'
        ? await withReportedOverlay(() => ImagePicker.launchCameraAsync({ quality: 0.7 }))
        : await withReportedOverlay(() =>
            ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 }),
          );
    if (result.canceled || !result.assets?.[0]) return { status: 'cancelled' };
    return { status: 'saved', path: await saveReceiptAsset(result.assets[0]) };
  } catch {
    Alert.alert(I18n.t('accounts.logo.upload_failed'));
    return { status: 'failed' };
  }
}

export type PickReceiptsResult =
  | { status: 'saved'; paths: string[] }
  | { status: 'cancelled' }
  | { status: 'denied' }
  | { status: 'failed' };

/**
 * Like {@link pickAndSaveReceiptImage}, but the photo library and the file
 * picker take up to `limit` receipts at once (photos and PDFs), stored in the
 * order picked. The camera takes one.
 */
export async function pickAndSaveReceipts(
  source: ReceiptSource,
  limit: number,
): Promise<PickReceiptsResult> {
  const max = Math.max(1, Math.floor(limit));
  if (source === 'camera' || max === 1) {
    const result = await pickAndSaveReceiptImage(source);
    return result.status === 'saved' ? { status: 'saved', paths: [result.path] } : result;
  }
  if (source === 'file') return pickAndSaveReceiptFiles(max);
  const picked = await pickReceiptAssets(max);
  if (picked.status !== 'picked') return picked;
  const paths: string[] = [];
  try {
    for (const asset of picked.assets) paths.push(await saveReceiptAsset(asset));
  } catch {
    // The ones stored before the failure are kept, so none is left on disk
    // with nothing pointing at it.
    Alert.alert(I18n.t('accounts.logo.upload_failed'));
  }
  return paths.length > 0 ? { status: 'saved', paths } : { status: 'failed' };
}

export type PickReceiptAssetsResult =
  | { status: 'picked'; assets: PickedReceiptAsset[] }
  | { status: 'cancelled' }
  | { status: 'denied' }
  | { status: 'failed' };

/**
 * Open the photo library for up to `limit` receipts, returned in the order the
 * user picked them. Unlike {@link pickAndSaveReceiptImage} nothing is stored:
 * the scan batch saves each one with {@link saveReceiptAsset} in the
 * background, so the camera sheet can close the moment the picker does.
 */
export async function pickReceiptAssets(limit: number): Promise<PickReceiptAssetsResult> {
  try {
    if (!(await ensurePickerPermission('library'))) return { status: 'denied' };
    const result = await withReportedOverlay(() =>
      ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsMultipleSelection: true,
        selectionLimit: limit,
        orderedSelection: true,
      }),
    );
    const assets = result.canceled ? [] : (result.assets ?? []);
    if (assets.length === 0) return { status: 'cancelled' };
    return {
      status: 'picked',
      // The system picker enforces the limit; slicing guards a picker that
      // ignores it.
      assets: assets
        .slice(0, limit)
        .map((asset) => ({ uri: asset.uri, width: asset.width, height: asset.height })),
    };
  } catch {
    Alert.alert(I18n.t('accounts.logo.upload_failed'));
    return { status: 'failed' };
  }
}

/**
 * Opens the system file picker for a receipt kept as a file: a PDF (an
 * e-invoice, a hospital bill) is stored as it is, an image like a photo pick.
 * Same results as {@link pickAndSaveReceiptImage}; no permission is needed.
 */
async function pickAndSaveReceiptFile(): Promise<PickReceiptResult> {
  const result = await pickAndSaveReceiptFiles(1);
  return result.status === 'saved' ? { status: 'saved', path: result.paths[0]! } : result;
}

/**
 * The file picker for up to `limit` receipts. A PDF over Cloud Sync's size
 * limit, or a file that is neither a PDF nor an image, is skipped with an alert;
 * the others are kept.
 */
async function pickAndSaveReceiptFiles(limit: number): Promise<PickReceiptsResult> {
  const paths: string[] = [];
  try {
    const result = await withReportedOverlay(() =>
      DocumentPicker.getDocumentAsync({
        type: PICKER_TYPES,
        copyToCacheDirectory: true,
        multiple: limit > 1,
      }),
    );
    // The file picker has no limit of its own: past it, files are left out,
    // and the user is told.
    const picked = result.canceled ? [] : (result.assets ?? []);
    if (picked.length === 0) return { status: 'cancelled' };
    // Other files go first, so they take no receipt's place in the limit.
    const chosen = picked.flatMap((asset) => {
      const kind = receiptFileKind(asset);
      return kind ? [{ asset, kind }] : [];
    });
    if (chosen.length < picked.length) {
      Alert.alert(I18n.t('transactions.editor.receipt.file_wrong_type'));
    }
    if (chosen.length > limit) {
      Alert.alert(I18n.t('transactions.editor.receipt.too_many', { count: limit }));
    }
    let tooLarge = false;
    for (const { asset, kind } of chosen.slice(0, limit)) {
      if (kind === 'image') {
        paths.push(await saveReceiptAsset({ uri: asset.uri, width: 0, height: 0 }));
        continue;
      }
      // Some file providers report no size: read the copy's own.
      const size = asset.size ?? new File(asset.uri).size;
      if (size > MAX_RECEIPT_FILE_BYTES) {
        tooLarge = true;
        continue;
      }
      paths.push(saveReceiptImage(asset.uri, true));
    }
    if (tooLarge) Alert.alert(I18n.t('transactions.editor.receipt.file_too_large'));
  } catch {
    Alert.alert(I18n.t('accounts.logo.upload_failed'));
  }
  // The ones stored before a failure are kept, so none is left with nothing
  // pointing at it.
  return paths.length > 0 ? { status: 'saved', paths } : { status: 'failed' };
}
