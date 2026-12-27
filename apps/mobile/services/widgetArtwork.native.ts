import AsyncStorage from '@react-native-async-storage/async-storage';
import { ImageFormat, Skia, type SkImage } from '@shopify/react-native-skia';
import { Directory, File, Paths } from 'expo-file-system/next';
import { Image, type ImageSourcePropType, Platform } from 'react-native';

import { CATEGORY_ICON_CELL_SIZE, classifyCategoryIcon } from '~/constants/categoryIcons';
import { getOtaContext } from '~/services/otaUpdates';
import { getCustomLogoUri, getGoalCoverUri, isCustomLogoId } from '~/services/userAssets';

import type { WidgetArtwork } from './widgets/artwork';
import { SAMPLE_GOAL_COVER, sampleArtwork } from './widgets/sample';

/**
 * Writes the pictures the widgets show as files they can open. A widget runs
 * outside the app, where a bundled icon is a cell in an atlas it cannot find
 * and an upload is in a folder it may not read. So each picture is drawn once,
 * small, into the folder both sides share: the App Group on iPhone, the app's
 * own files on Android. One already there is drawn again only after an update,
 * which may have brought new art under its name.
 */

const APP_GROUP = 'group.com.nelsongan.money2time.widgets';
const FOLDER = 'widget-images';
/** Pixels, for the largest size a widget draws each at. */
const ICON_SIZE = 128;
const LOGO_SIZE = 144;
const COVER_LONGEST_SIDE = 1000;
const COVER_QUALITY = 82;
/** A dark logo's white plate, as components/ui/SubscriptionLogo.tsx draws it. */
const PLATE_RADIUS = 0.22;
const PLATED_LOGO_SCALE = 0.78;

/** Null where the two sides share nothing: an iPhone build without the App Group. */
function artworkFolder(): Directory | null {
  const root =
    Platform.OS === 'ios' ? Paths.appleSharedContainers[APP_GROUP] : new Directory(Paths.document);
  if (!root) return null;
  const folder = new Directory(root, FOLDER);
  if (!folder.exists) folder.create({ intermediates: true });
  return folder;
}

/** Since when this version of the app has been drawing them. */
const DRAWN_SINCE_STORAGE_KEY = '@m2t/widget_artwork_since/v1';

async function drawnSince(): Promise<number> {
  const version = getOtaContext().ota_bundle_id ?? '';
  const stored = await AsyncStorage.getItem(DRAWN_SINCE_STORAGE_KEY);
  const [drawnBy, since] = stored?.split(' ') ?? [];
  if (drawnBy === version) return Number(since);
  // In whole seconds, as older Android keeps a file's time.
  const now = Math.floor(Date.now() / 1000) * 1000;
  await AsyncStorage.setItem(DRAWN_SINCE_STORAGE_KEY, `${version} ${now}`);
  return now;
}

async function load(source: ImageSourcePropType | string): Promise<SkImage | null> {
  const uri = typeof source === 'string' ? source : Image.resolveAssetSource(source)?.uri;
  if (!uri) return null;
  return Skia.Image.MakeImageFromEncoded(await Skia.Data.fromURI(uri));
}

/** The atlases the icons are cut from, each decoded once for all that one write needs. */
const atlases = new Map<ImageSourcePropType, Promise<SkImage | null>>();

function loadAtlas(source: ImageSourcePropType): Promise<SkImage | null> {
  let atlas = atlases.get(source);
  if (!atlas) {
    atlas = load(source);
    atlases.set(source, atlas);
  }
  return atlas;
}

/** A square picture: part of an image, whole and centred, at `scale` of the square. */
function drawSquare(
  image: SkImage,
  size: number,
  {
    from = { x: 0, y: 0, width: image.width(), height: image.height() },
    scale = 1,
    plate = false,
  } = {},
): Uint8Array | null {
  const surface = Skia.Surface.Make(size, size);
  if (!surface) return null;
  const canvas = surface.getCanvas();
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  if (plate) {
    paint.setColor(Skia.Color('#FFFFFF'));
    const radius = size * PLATE_RADIUS;
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(0, 0, size, size), radius, radius), paint);
  }
  const fit = (size * scale) / Math.max(from.width, from.height);
  const width = from.width * fit;
  const height = from.height * fit;
  canvas.drawImageRect(
    image,
    Skia.XYWHRect(from.x, from.y, from.width, from.height),
    Skia.XYWHRect((size - width) / 2, (size - height) / 2, width, height),
    paint,
  );
  return surface.makeImageSnapshot().encodeToBytes(ImageFormat.PNG, 100);
}

async function drawIcon(ref: string): Promise<Uint8Array | null> {
  const icon = classifyCategoryIcon(ref);
  if (icon.kind === 'bundled') {
    const { atlas, column, row } = icon.source;
    const image = await loadAtlas(atlas.source);
    const cell = CATEGORY_ICON_CELL_SIZE;
    return (
      image &&
      drawSquare(image, ICON_SIZE, {
        from: { x: column * cell, y: row * cell, width: cell, height: cell },
      })
    );
  }
  const uri = icon.kind === 'custom' ? getCustomLogoUri(icon.ref) : null;
  const image = uri ? await load(uri) : null;
  return image && drawSquare(image, ICON_SIZE);
}

async function drawLogo(ref: string): Promise<Uint8Array | null> {
  if (isCustomLogoId(ref)) {
    const uri = getCustomLogoUri(ref);
    const image = uri ? await load(uri) : null;
    return image && drawSquare(image, LOGO_SIZE);
  }
  // The catalog of two thousand logos is only read by someone who has a bill.
  const { isDarkSubscriptionMark, resolveSubscriptionLogoSource } =
    await import('~/constants/subscriptionLogos');
  const source = resolveSubscriptionLogoSource(ref);
  const image = source ? await load(source) : null;
  if (!image) return null;
  const plate = isDarkSubscriptionMark(ref);
  return drawSquare(image, LOGO_SIZE, { plate, scale: plate ? PLATED_LOGO_SCALE : 1 });
}

async function drawCover(ref: string): Promise<Uint8Array | null> {
  const source =
    ref === SAMPLE_GOAL_COVER
      ? require('~/assets/news/goal-cover-japan.jpg')
      : getGoalCoverUri(ref);
  const image = source ? await load(source) : null;
  if (!image) return null;
  const shrink = Math.min(1, COVER_LONGEST_SIDE / Math.max(image.width(), image.height()));
  const width = Math.round(image.width() * shrink);
  const height = Math.round(image.height() * shrink);
  const surface = Skia.Surface.Make(width, height);
  if (!surface) return null;
  surface
    .getCanvas()
    .drawImageRect(
      image,
      Skia.XYWHRect(0, 0, image.width(), image.height()),
      Skia.XYWHRect(0, 0, width, height),
      Skia.Paint(),
    );
  return surface.makeImageSnapshot().encodeToBytes(ImageFormat.JPEG, COVER_QUALITY);
}

const DRAW = { icon: drawIcon, logo: drawLogo, cover: drawCover };

async function write(artwork: readonly WidgetArtwork[], isAll: boolean): Promise<boolean> {
  const folder = artworkFolder();
  if (!folder) return false;
  const since = await drawnSince();
  const files = folder.list().filter((entry): entry is File => entry instanceof File);
  const written = new Set(
    files.filter((file) => (file.modificationTime ?? 0) >= since).map(({ name }) => name),
  );

  let isChanged = false;
  for (const { name, kind, ref } of artwork) {
    if (written.has(name)) continue;
    try {
      const bytes = await DRAW[kind](ref);
      if (!bytes) continue;
      await new File(folder, name).write(bytes);
      isChanged = true;
    } catch {
      // Not decodable, or no room: the widget has its emoji.
    }
  }
  atlases.clear();
  if (isAll) {
    const shown = new Set([...artwork, ...sampleArtwork()].map(({ name }) => name));
    for (const file of files) {
      if (!shown.has(file.name)) file.delete();
    }
  }
  return isChanged;
}

let lastWrite: Promise<unknown> = Promise.resolve();

/**
 * Draws the pictures a snapshot names that are not there yet; true when there
 * were any. One that cannot be drawn is left out: the widget shows its emoji.
 * `isAll` says the user's widgets show no others, so the rest are deleted.
 */
export function writeWidgetArtwork(
  artwork: readonly WidgetArtwork[],
  { isAll = false } = {},
): Promise<boolean> {
  // In turn: two at once could write the same file, or delete the other's.
  const writing = lastWrite.then(() => write(artwork, isAll));
  lastWrite = writing.catch(() => undefined);
  return writing;
}
