// Made by scripts/generate-banknotes.mjs. Do not edit.
import type { PlaceId } from '~/components/postcard/scenes.generated';

/** The note everything is drawn for, in points. */
export const NOTE_WIDTH = 362;
export const NOTE_HEIGHT = 176;

/** The picture's place on it. */
export const PICTURE = {
  width: 190.58,
  height: 128,
  right: 16,
  bottom: 16,
};

/** The frame and the woven lines, the same on every note. */
export const PLATE: number = require('~/assets/banknotes/plate.webp');

export const ENGRAVINGS: Record<PlaceId, number> = {
  'kuala-lumpur': require('~/assets/banknotes/kuala-lumpur.webp'),
  'george-town': require('~/assets/banknotes/george-town.webp'),
  singapore: require('~/assets/banknotes/singapore.webp'),
  jakarta: require('~/assets/banknotes/jakarta.webp'),
  bangkok: require('~/assets/banknotes/bangkok.webp'),
  mayon: require('~/assets/banknotes/mayon.webp'),
  'ha-long': require('~/assets/banknotes/ha-long.webp'),
  fuji: require('~/assets/banknotes/fuji.webp'),
  seoul: require('~/assets/banknotes/seoul.webp'),
  beijing: require('~/assets/banknotes/beijing.webp'),
  taipei: require('~/assets/banknotes/taipei.webp'),
  'hong-kong': require('~/assets/banknotes/hong-kong.webp'),
  macau: require('~/assets/banknotes/macau.webp'),
  agra: require('~/assets/banknotes/agra.webp'),
  lahore: require('~/assets/banknotes/lahore.webp'),
  dhaka: require('~/assets/banknotes/dhaka.webp'),
  dubai: require('~/assets/banknotes/dubai.webp'),
  istanbul: require('~/assets/banknotes/istanbul.webp'),
  'cape-town': require('~/assets/banknotes/cape-town.webp'),
  london: require('~/assets/banknotes/london.webp'),
  paris: require('~/assets/banknotes/paris.webp'),
  amsterdam: require('~/assets/banknotes/amsterdam.webp'),
  berlin: require('~/assets/banknotes/berlin.webp'),
  'la-mancha': require('~/assets/banknotes/la-mancha.webp'),
  rome: require('~/assets/banknotes/rome.webp'),
  lisbon: require('~/assets/banknotes/lisbon.webp'),
  zermatt: require('~/assets/banknotes/zermatt.webp'),
  copenhagen: require('~/assets/banknotes/copenhagen.webp'),
  stockholm: require('~/assets/banknotes/stockholm.webp'),
  lofoten: require('~/assets/banknotes/lofoten.webp'),
  warsaw: require('~/assets/banknotes/warsaw.webp'),
  'saint-petersburg': require('~/assets/banknotes/saint-petersburg.webp'),
  kyiv: require('~/assets/banknotes/kyiv.webp'),
  'new-york': require('~/assets/banknotes/new-york.webp'),
  banff: require('~/assets/banknotes/banff.webp'),
  'mexico-city': require('~/assets/banknotes/mexico-city.webp'),
  'rio-de-janeiro': require('~/assets/banknotes/rio-de-janeiro.webp'),
  sydney: require('~/assets/banknotes/sydney.webp'),
  queenstown: require('~/assets/banknotes/queenstown.webp'),
  anywhere: require('~/assets/banknotes/anywhere.webp'),
};

/** The same in small, for a note up to `SMALL_WIDTH` points wide. */
export const SMALL_WIDTH = 160;
export const SMALL_PLATE: number = require('~/assets/banknotes/plate-small.webp');

export const SMALL_ENGRAVINGS: Record<PlaceId, number> = {
  'kuala-lumpur': require('~/assets/banknotes/kuala-lumpur-small.webp'),
  'george-town': require('~/assets/banknotes/george-town-small.webp'),
  singapore: require('~/assets/banknotes/singapore-small.webp'),
  jakarta: require('~/assets/banknotes/jakarta-small.webp'),
  bangkok: require('~/assets/banknotes/bangkok-small.webp'),
  mayon: require('~/assets/banknotes/mayon-small.webp'),
  'ha-long': require('~/assets/banknotes/ha-long-small.webp'),
  fuji: require('~/assets/banknotes/fuji-small.webp'),
  seoul: require('~/assets/banknotes/seoul-small.webp'),
  beijing: require('~/assets/banknotes/beijing-small.webp'),
  taipei: require('~/assets/banknotes/taipei-small.webp'),
  'hong-kong': require('~/assets/banknotes/hong-kong-small.webp'),
  macau: require('~/assets/banknotes/macau-small.webp'),
  agra: require('~/assets/banknotes/agra-small.webp'),
  lahore: require('~/assets/banknotes/lahore-small.webp'),
  dhaka: require('~/assets/banknotes/dhaka-small.webp'),
  dubai: require('~/assets/banknotes/dubai-small.webp'),
  istanbul: require('~/assets/banknotes/istanbul-small.webp'),
  'cape-town': require('~/assets/banknotes/cape-town-small.webp'),
  london: require('~/assets/banknotes/london-small.webp'),
  paris: require('~/assets/banknotes/paris-small.webp'),
  amsterdam: require('~/assets/banknotes/amsterdam-small.webp'),
  berlin: require('~/assets/banknotes/berlin-small.webp'),
  'la-mancha': require('~/assets/banknotes/la-mancha-small.webp'),
  rome: require('~/assets/banknotes/rome-small.webp'),
  lisbon: require('~/assets/banknotes/lisbon-small.webp'),
  zermatt: require('~/assets/banknotes/zermatt-small.webp'),
  copenhagen: require('~/assets/banknotes/copenhagen-small.webp'),
  stockholm: require('~/assets/banknotes/stockholm-small.webp'),
  lofoten: require('~/assets/banknotes/lofoten-small.webp'),
  warsaw: require('~/assets/banknotes/warsaw-small.webp'),
  'saint-petersburg': require('~/assets/banknotes/saint-petersburg-small.webp'),
  kyiv: require('~/assets/banknotes/kyiv-small.webp'),
  'new-york': require('~/assets/banknotes/new-york-small.webp'),
  banff: require('~/assets/banknotes/banff-small.webp'),
  'mexico-city': require('~/assets/banknotes/mexico-city-small.webp'),
  'rio-de-janeiro': require('~/assets/banknotes/rio-de-janeiro-small.webp'),
  sydney: require('~/assets/banknotes/sydney-small.webp'),
  queenstown: require('~/assets/banknotes/queenstown-small.webp'),
  anywhere: require('~/assets/banknotes/anywhere-small.webp'),
};
