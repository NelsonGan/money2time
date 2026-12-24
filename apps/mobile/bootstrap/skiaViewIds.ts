import { SkiaViewNativeId } from '@shopify/react-native-skia/src/views/SkiaViewNativeId';

/** Native code reads the ids as 32-bit integers; this leaves room to count up. */
const HIGHEST_START = 2_000_000_000;

/**
 * Skia numbers its canvases from 1000 in every JS runtime, but its native side
 * outlives a reload and drops what is drawn for a number it has already retired.
 * After the restart that applies an OTA update, as many canvases as had been
 * opened before it stayed blank: the Recurring calendar lost its binding and its
 * turning page. Each runtime starts from a number of its own instead.
 */
SkiaViewNativeId.current += Math.floor(Math.random() * HIGHEST_START);
