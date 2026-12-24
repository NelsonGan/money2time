// What a file is by the bytes it starts with, whatever its name says. Shared by
// the app's uploads (media.ts) and the assistants' (mcp/uploads.ts).

/** How much of a file's start the checks below look at. */
export const HEAD_BYTES = 1024;

const ascii = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.subarray(from, to));
const isBox = (bytes: Uint8Array, brands: Set<string>) =>
  ascii(bytes, 4, 8) === 'ftyp' && brands.has(ascii(bytes, 8, 12));

// HEIF brands a photo (not a video or an AVIF) is written with.
const HEIC = new Set(['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx', 'mif1', 'msf1']);
/** And the others, which an assistant's `.heic` may not be but the app may hold. */
const HEIF = new Set(['heif', 'hevm', 'hevs', 'avci', 'avcs', 'miaf', 'mif2', 'mif3', 'jpeg']);
const AVIF = new Set(['avif', 'avis']);

const matchers = {
  jpg: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  png: (b) => b[0] === 0x89 && ascii(b, 1, 4) === 'PNG',
  webp: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP',
  heic: (b) => isBox(b, HEIC),
  heif: (b) => isBox(b, HEIF),
  jxl: (b) => (b[0] === 0xff && b[1] === 0x0a) || ascii(b, 0, 12) === '\0\0\0\x0cJXL \r\n\x87\n',
  gif: (b) => /^GIF8[79]a/.test(ascii(b, 0, 6)),
  avif: (b) => isBox(b, AVIF),
  // Two letters alone say little: the four bytes after its size are always zero.
  bmp: (b) => ascii(b, 0, 2) === 'BM' && ascii(b, 6, 10) === '\0\0\0\0',
  // Also DNG, which phones save raw photos as.
  tiff: (b) => ['II*\0', 'MM\0*'].includes(ascii(b, 0, 4)),
  // Some PDF writers put a few bytes before the header; readers look within 1 KB.
  pdf: (b) => ascii(b, 0, HEAD_BYTES).includes('%PDF-'),
} satisfies Record<string, (head: Uint8Array) => boolean>;

export type FileType = keyof typeof matchers;

/** Whether a file starts as one of this type does. */
export const startsAs = (type: FileType, head: Uint8Array): boolean => matchers[type](head);

/** The file's type, or null when it is none of these. */
export const typeOf = (head: Uint8Array): FileType | null =>
  (Object.keys(matchers) as FileType[]).find((type) => matchers[type](head)) ?? null;

/**
 * Whether the app may store this under `path`. A PDF must be one, and anything
 * else some image, but not the one its extension names: the app keeps a photo
 * it cannot re-encode as it is, and calls a type it does not know `.png`
 * (`extensionFor` in the app's services/userAssets.ts). A refused image stops
 * every later sync of an app from before 2026-12-24, so a real photo never is.
 */
export function isStorable(path: string, head: Uint8Array): boolean {
  if (path.toLowerCase().endsWith('.pdf')) return startsAs('pdf', head);
  const type = typeOf(head);
  return type !== null && type !== 'pdf';
}
