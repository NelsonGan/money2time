import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system/next';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { withReportedOverlay } from '~/services/overlayPresence';
import { newId } from '~/utils/id';

import { discardAttachment, discardCacheFile } from './attachmentFiles';
import {
  type AttachmentProblem,
  type ChatAttachment,
  IMAGE_COMPRESS,
  IMAGE_MAX_EDGE,
  MAX_PDF_BYTES,
  pdfProblem,
} from './attachmentRules';
import { unlockPdf } from './pdfUnlock';

/** Picking photos and PDFs for a question (the rules are in attachmentRules.ts). */

export type AttachmentSource = 'camera' | 'library' | 'file';

type PickAttachmentsResult =
  | { status: 'picked'; attachments: ChatAttachment[] }
  | { status: 'cancelled' }
  | { status: 'denied' }
  | { status: 'problem'; problem: AttachmentProblem; name: string }
  /** A PDF that needs its password: ask for it, then `unlockPdf(uri, password)`. */
  | { status: 'locked'; name: string; uri: string };

/** The attachment for a PDF that opens: picked as is, or an unlocked copy. */
export function pdfAttachment(name: string, uri: string, size: number): ChatAttachment {
  return { id: newId(), kind: 'pdf', name, mime: 'application/pdf', uri, size };
}

// ── Picking ──────────────────────────────────────────────────────────────────

/** A photo scaled to IMAGE_MAX_EDGE and saved as a JPEG, as a temporary file. */
async function shrinkPhoto(
  uri: string,
  name: string,
  known: { width?: number; height?: number } = {},
): Promise<ChatAttachment> {
  let width = known.width ?? 0;
  let height = known.height ?? 0;
  let context = ImageManipulator.manipulate(uri);
  if (!(width > 0 && height > 0)) {
    const decoded = await context.renderAsync();
    ({ width, height } = decoded);
    context = ImageManipulator.manipulate(decoded);
  }
  const scale = Math.min(1, IMAGE_MAX_EDGE / Math.max(width, height));
  if (scale < 1) {
    context.resize(width >= height ? { width: IMAGE_MAX_EDGE } : { height: IMAGE_MAX_EDGE });
  }
  const image = await context.renderAsync();
  const out = await image.saveAsync({ compress: IMAGE_COMPRESS, format: SaveFormat.JPEG });
  // The picker's full-size copy is not needed once the shrunk one exists.
  if (out.uri !== uri) discardCacheFile(uri);
  return {
    id: newId(),
    kind: 'image',
    name,
    mime: 'image/jpeg',
    uri: out.uri,
    size: new File(out.uri).size ?? 0,
    width: out.width,
    height: out.height,
  };
}

async function pickPhotos(
  source: 'camera' | 'library',
  room: number,
): Promise<PickAttachmentsResult> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return { status: 'denied' };
  const result = await withReportedOverlay(() =>
    source === 'camera'
      ? ImagePicker.launchCameraAsync({ quality: 0.9 })
      : ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.9,
          allowsMultipleSelection: room > 1,
          selectionLimit: room,
          orderedSelection: true,
        }),
  );
  const picked = result.canceled ? [] : (result.assets ?? []);
  // A picker that ignores the limit: the extra photos' copies go at once.
  picked.slice(room).forEach((extra) => discardCacheFile(extra.uri));
  const assets = picked.slice(0, room);
  if (!assets.length) return { status: 'cancelled' };
  const attachments: ChatAttachment[] = [];
  for (const asset of assets) {
    const name = asset.fileName?.trim() || fileNameOf(asset.uri);
    try {
      attachments.push(await shrinkPhoto(asset.uri, name, asset));
    } catch {
      attachments.forEach(discardAttachment);
      assets.forEach((other) => discardCacheFile(other.uri));
      return { status: 'problem', problem: 'unreadable', name };
    }
  }
  return { status: 'picked', attachments };
}

/** A file's own name when the picker gives none (a camera photo): the last part of its path. */
function fileNameOf(uri: string): string {
  const last = uri.split(/[?#]/)[0].split('/').filter(Boolean).pop() ?? '';
  try {
    return decodeURIComponent(last) || last;
  } catch {
    return last;
  }
}

async function pickFile(): Promise<PickAttachmentsResult> {
  const result = await withReportedOverlay(() =>
    DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'image/*'],
      copyToCacheDirectory: true,
      multiple: false,
    }),
  );
  const asset = result.canceled ? null : result.assets?.[0];
  if (!asset) return { status: 'cancelled' };
  const name = asset.name?.trim() || fileNameOf(asset.uri);
  const pdf = asset.mimeType === 'application/pdf' || /\.pdf$/i.test(name);
  // The picker's copy goes unless it is the attachment itself or the locked
  // PDF still to be opened (the screen discards that one).
  let keepCopy = false;
  try {
    if (!pdf) return { status: 'picked', attachments: [await shrinkPhoto(asset.uri, name)] };
    const file = new File(asset.uri);
    // Some providers report no size: the copy's own says.
    const size = asset.size ?? file.size ?? 0;
    if (size > MAX_PDF_BYTES) return { status: 'problem', problem: 'too_large', name };
    const problem = pdfProblem(await file.bytes());
    if (problem === 'locked') {
      // Locked only against changes, it opens with no password: no need to ask.
      const open = await unlockPdf(asset.uri, '');
      if (open.status === 'unlocked') {
        return { status: 'picked', attachments: [pdfAttachment(name, open.uri, open.size)] };
      }
      if (open.status === 'problem') return { status: 'problem', problem: open.problem, name };
      keepCopy = true;
      return { status: 'locked', name, uri: asset.uri };
    }
    if (problem) return { status: 'problem', problem, name };
    keepCopy = true;
    return { status: 'picked', attachments: [pdfAttachment(name, asset.uri, size)] };
  } catch {
    return { status: 'problem', problem: 'unreadable', name };
  } finally {
    if (!keepCopy) discardCacheFile(asset.uri);
  }
}

/**
 * Opens the camera, the photo library (up to `room` photos) or the file
 * picker (one PDF or image) and returns what can be attached, or why not.
 * Nothing is stored yet: the files stay temporary copies until asked.
 */
export async function pickAttachments(
  source: AttachmentSource,
  room: number,
): Promise<PickAttachmentsResult> {
  if (room <= 0) return { status: 'cancelled' };
  try {
    return source === 'file' ? await pickFile() : await pickPhotos(source, room);
  } catch {
    return { status: 'problem', problem: 'unreadable', name: '' };
  }
}
