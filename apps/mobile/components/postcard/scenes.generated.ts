// Made by scripts/generate-postcards.mjs. Do not edit.
//
// Lengths are points on a card 360 wide, y up from the ground. Each box has 5
// points of room round what is drawn, for its rough edge and its glow.

export type PostcardPieceKind = 'sky' | 'back' | 'fly' | 'hero' | 'side' | 'front' | 'ride';

export interface PostcardPiece {
  /** `spin` turns round its middle, and stands up with the piece it is `on`. */
  kind: PostcardPieceKind | 'spin';
  on?: PostcardPieceKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Its top left corner in the picture. */
  ax: number;
  ay: number;
}

export interface PostcardScene {
  day: number;
  night: number;
  /** The whole picture. */
  size: readonly [number, number];
  /** Top and bottom, by day. */
  sky: readonly [string, string];
  /** By day and by night. */
  ground: readonly [string, string];
  petal: { ax: number; ay: number; size: number };
  pieces: readonly PostcardPiece[];
}

export type PlaceId =
  | 'kuala-lumpur'
  | 'george-town'
  | 'singapore'
  | 'jakarta'
  | 'bangkok'
  | 'mayon'
  | 'ha-long'
  | 'fuji'
  | 'seoul'
  | 'beijing'
  | 'taipei'
  | 'hong-kong'
  | 'macau'
  | 'agra'
  | 'lahore'
  | 'dhaka'
  | 'dubai'
  | 'istanbul'
  | 'cape-town'
  | 'london'
  | 'paris'
  | 'amsterdam'
  | 'berlin'
  | 'la-mancha'
  | 'rome'
  | 'lisbon'
  | 'zermatt'
  | 'copenhagen'
  | 'stockholm'
  | 'lofoten'
  | 'warsaw'
  | 'saint-petersburg'
  | 'kyiv'
  | 'new-york'
  | 'banff'
  | 'mexico-city'
  | 'rio-de-janeiro'
  | 'sydney'
  | 'queenstown'
  | 'anywhere';

/** The chick that travels along, with the same room round it. */
export const POSTCARD_CHICK = {
  day: require('../../assets/postcards/chick-day.webp') as number,
  night: require('../../assets/postcards/chick-night.webp') as number,
  x: 6,
  y: -11,
  w: 58,
  h: 61,
};

export const POSTCARD_SCENES: Record<PlaceId, PostcardScene> = {
  'kuala-lumpur': {
    day: require('../../assets/postcards/kuala-lumpur-day.webp'),
    night: require('../../assets/postcards/kuala-lumpur-night.webp'),
    size: [270, 321],
    sky: ['#FBE3D2', '#FEF6EC'],
    ground: ['#A9A79A', '#575F7C'],
    petal: { ax: 216, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 105, y: -5, w: 270, h: 76, ax: 0, ay: 167 },
      { kind: 'fly', x: 141, y: 81, w: 64, h: 62, ax: 85, ay: 244 },
      { kind: 'hero', x: 201, y: -5, w: 94, h: 166, ax: 0, ay: 0 },
      { kind: 'side', x: 103, y: -5, w: 120, h: 88, ax: 95, ay: 0 },
      { kind: 'front', x: 285, y: -5, w: 84, h: 76, ax: 0, ay: 244 },
      { kind: 'ride', x: 69, y: -5, w: 90, h: 26, ax: 150, ay: 244 },
    ],
  },
  'george-town': {
    day: require('../../assets/postcards/george-town-day.webp'),
    night: require('../../assets/postcards/george-town-night.webp'),
    size: [302, 293],
    sky: ['#FBDFD0', '#FEF5E8'],
    ground: ['#86ACB4', '#4B6187'],
    petal: { ax: 273, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 97, y: -5, w: 272, h: 152, ax: 0, ay: 0 },
      { kind: 'fly', x: 141, y: 87, w: 54, h: 38, ax: 215, ay: 242 },
      { kind: 'hero', x: 167, y: -5, w: 134, h: 88, ax: 0, ay: 153 },
      { kind: 'side', x: 297, y: -5, w: 66, h: 52, ax: 135, ay: 153 },
      { kind: 'front', x: 155, y: -5, w: 214, h: 50, ax: 0, ay: 242 },
      { kind: 'ride', x: 65, y: -5, w: 96, h: 45, ax: 202, ay: 153 },
    ],
  },
  singapore: {
    day: require('../../assets/postcards/singapore-day.webp'),
    night: require('../../assets/postcards/singapore-night.webp'),
    size: [204, 297],
    sky: ['#D9ECEB', '#FBF7EC'],
    ground: ['#86AFB8', '#4B6289'],
    petal: { ax: 154, ay: 141, size: 20 },
    pieces: [
      { kind: 'spin', on: 'back', x: 109, y: 11, w: 76, h: 76, ax: 0, ay: 141 },
      { kind: 'back', x: 107, y: -5, w: 80, h: 94, ax: 121, ay: 0 },
      { kind: 'hero', x: 191, y: -5, w: 120, h: 140, ax: 0, ay: 0 },
      { kind: 'side', x: 295, y: -5, w: 76, h: 42, ax: 77, ay: 141 },
      { kind: 'front', x: 171, y: -5, w: 194, h: 52, ax: 0, ay: 218 },
      { kind: 'ride', x: 77, y: -5, w: 84, h: 25, ax: 0, ay: 271 },
    ],
  },
  jakarta: {
    day: require('../../assets/postcards/jakarta-day.webp'),
    night: require('../../assets/postcards/jakarta-night.webp'),
    size: [272, 313],
    sky: ['#FCE3CC', '#FEF7EA'],
    ground: ['#A9A79A', '#575F7C'],
    petal: { ax: 191, ay: 248, size: 20 },
    pieces: [
      { kind: 'back', x: 103, y: -5, w: 272, h: 84, ax: 0, ay: 163 },
      { kind: 'fly', x: 145, y: 81, w: 50, h: 54, ax: 95, ay: 248 },
      { kind: 'hero', x: 209, y: -5, w: 70, h: 162, ax: 0, ay: 0 },
      { kind: 'side', x: 271, y: -5, w: 94, h: 64, ax: 0, ay: 248 },
      { kind: 'front', x: 171, y: -5, w: 198, h: 68, ax: 71, ay: 0 },
      { kind: 'ride', x: 91, y: -5, w: 44, h: 38, ax: 146, ay: 248 },
    ],
  },
  bangkok: {
    day: require('../../assets/postcards/bangkok-day.webp'),
    night: require('../../assets/postcards/bangkok-night.webp'),
    size: [272, 312],
    sky: ['#FBE0C4', '#FEF6E8'],
    ground: ['#8FAFA8', '#4E6282'],
    petal: { ax: 247, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 99, y: -5, w: 272, h: 50, ax: 0, ay: 228 },
      { kind: 'fly', x: 141, y: 85, w: 56, h: 34, ax: 190, ay: 0 },
      { kind: 'hero', x: 189, y: -5, w: 120, h: 166, ax: 0, ay: 0 },
      { kind: 'side', x: 293, y: -5, w: 68, h: 58, ax: 121, ay: 0 },
      { kind: 'front', x: 161, y: -5, w: 200, h: 60, ax: 0, ay: 167 },
      { kind: 'ride', x: 71, y: -5, w: 106, h: 32, ax: 0, ay: 279 },
    ],
  },
  mayon: {
    day: require('../../assets/postcards/mayon-day.webp'),
    night: require('../../assets/postcards/mayon-night.webp'),
    size: [206, 285],
    sky: ['#CFE6EA', '#FDF7EA'],
    ground: ['#A3B982', '#566772'],
    petal: { ax: 181, ay: 222, size: 20 },
    pieces: [
      { kind: 'back', x: 141, y: -5, w: 206, h: 144, ax: 0, ay: 0 },
      { kind: 'fly', x: 141, y: 83, w: 40, h: 46, ax: 69, ay: 222 },
      { kind: 'side', x: 287, y: -5, w: 68, h: 62, ax: 0, ay: 222 },
      { kind: 'front', x: 163, y: -5, w: 206, h: 76, ax: 0, ay: 145 },
      { kind: 'ride', x: 79, y: -5, w: 70, h: 35, ax: 110, ay: 222 },
    ],
  },
  'ha-long': {
    day: require('../../assets/postcards/ha-long-day.webp'),
    night: require('../../assets/postcards/ha-long-night.webp'),
    size: [286, 279],
    sky: ['#D3E7E0', '#FBF6E6'],
    ground: ['#7FAFA2', '#48627E'],
    petal: { ax: 257, ay: 137, size: 20 },
    pieces: [
      { kind: 'back', x: 115, y: -5, w: 256, h: 106, ax: 0, ay: 137 },
      { kind: 'fly', x: 151, y: 91, w: 50, h: 34, ax: 0, ay: 244 },
      { kind: 'hero', x: 201, y: -5, w: 102, h: 136, ax: 0, ay: 0 },
      { kind: 'side', x: 287, y: -5, w: 82, h: 76, ax: 103, ay: 0 },
      { kind: 'front', x: 219, y: -5, w: 144, h: 32, ax: 51, ay: 244 },
      { kind: 'ride', x: 75, y: -5, w: 92, h: 76, ax: 186, ay: 0 },
    ],
  },
  fuji: {
    day: require('../../assets/postcards/fuji-day.webp'),
    night: require('../../assets/postcards/fuji-night.webp'),
    size: [334, 188],
    sky: ['#FBDCE0', '#FDF4F0'],
    ground: ['#A8B58C', '#576576'],
    petal: { ax: 300, ay: 123, size: 20 },
    pieces: [
      { kind: 'back', x: 93, y: -5, w: 264, h: 122, ax: 0, ay: 0 },
      { kind: 'hero', x: 273, y: -5, w: 60, h: 114, ax: 265, ay: 0 },
      { kind: 'front', x: 203, y: -5, w: 166, h: 64, ax: 0, ay: 123 },
      { kind: 'ride', x: 57, y: -5, w: 132, h: 25, ax: 167, ay: 123 },
    ],
  },
  seoul: {
    day: require('../../assets/postcards/seoul-day.webp'),
    night: require('../../assets/postcards/seoul-night.webp'),
    size: [224, 285],
    sky: ['#D8E6EE', '#FBF4E8'],
    ground: ['#A9A79A', '#575F7C'],
    petal: { ax: 177, ay: 145, size: 20 },
    pieces: [
      { kind: 'back', x: 123, y: -5, w: 224, h: 144, ax: 0, ay: 0 },
      { kind: 'fly', x: 147, y: 79, w: 37, h: 54, ax: 139, ay: 145 },
      { kind: 'hero', x: 227, y: -5, w: 138, h: 78, ax: 0, ay: 145 },
      { kind: 'front', x: 159, y: -5, w: 90, h: 60, ax: 0, ay: 224 },
      { kind: 'ride', x: 77, y: -5, w: 72, h: 29, ax: 91, ay: 224 },
    ],
  },
  beijing: {
    day: require('../../assets/postcards/beijing-day.webp'),
    night: require('../../assets/postcards/beijing-night.webp'),
    size: [412, 172],
    sky: ['#FBE0CE', '#FEF6EA'],
    ground: ['#B9AD98', '#5D627C'],
    petal: { ax: 387, ay: 109, size: 20 },
    pieces: [
      { kind: 'back', x: 97, y: -5, w: 272, h: 108, ax: 0, ay: 0 },
      { kind: 'fly', x: 141, y: 83, w: 56, h: 54, ax: 201, ay: 109 },
      { kind: 'hero', x: 195, y: -5, w: 120, h: 108, ax: 273, ay: 0 },
      { kind: 'front', x: 167, y: -5, w: 200, h: 62, ax: 0, ay: 109 },
      { kind: 'ride', x: 53, y: -5, w: 128, h: 25, ax: 258, ay: 109 },
    ],
  },
  taipei: {
    day: require('../../assets/postcards/taipei-day.webp'),
    night: require('../../assets/postcards/taipei-night.webp'),
    size: [270, 305],
    sky: ['#F6DDE2', '#FDF5EC'],
    ground: ['#9DAF86', '#536273'],
    petal: { ax: 201, ay: 254, size: 20 },
    pieces: [
      { kind: 'back', x: 99, y: -5, w: 270, h: 84, ax: 0, ay: 169 },
      { kind: 'fly', x: 141, y: 73, w: 60, h: 60, ax: 59, ay: 0 },
      { kind: 'hero', x: 209, y: -5, w: 58, h: 168, ax: 0, ay: 0 },
      { kind: 'side', x: 283, y: -5, w: 72, h: 54, ax: 120, ay: 0 },
      { kind: 'front', x: 169, y: -5, w: 200, h: 50, ax: 0, ay: 254 },
      { kind: 'ride', x: 79, y: -5, w: 74, h: 29, ax: 193, ay: 0 },
    ],
  },
  'hong-kong': {
    day: require('../../assets/postcards/hong-kong-day.webp'),
    night: require('../../assets/postcards/hong-kong-night.webp'),
    size: [274, 303],
    sky: ['#F8DAD0', '#FDF3E8'],
    ground: ['#7FA6AC', '#485E82'],
    petal: { ax: 91, ay: 260, size: 20 },
    pieces: [
      { kind: 'back', x: 95, y: -5, w: 274, h: 106, ax: 0, ay: 153 },
      { kind: 'fly', x: 147, y: 87, w: 50, h: 34, ax: 204, ay: 0 },
      { kind: 'hero', x: 191, y: -5, w: 114, h: 152, ax: 0, ay: 0 },
      { kind: 'side', x: 279, y: -5, w: 90, h: 42, ax: 0, ay: 260 },
      { kind: 'ride', x: 77, y: -5, w: 88, h: 76, ax: 115, ay: 0 },
    ],
  },
  macau: {
    day: require('../../assets/postcards/macau-day.webp'),
    night: require('../../assets/postcards/macau-night.webp'),
    size: [196, 245],
    sky: ['#FAE4C6', '#FEF7E8'],
    ground: ['#C2B8A4', '#616882'],
    petal: { ax: 150, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 145, y: -5, w: 50, h: 138, ax: 0, ay: 0 },
      { kind: 'hero', x: 199, y: -5, w: 98, h: 120, ax: 51, ay: 0 },
      { kind: 'side', x: 285, y: -5, w: 82, h: 54, ax: 0, ay: 139 },
      { kind: 'front', x: 171, y: -5, w: 196, h: 50, ax: 0, ay: 194 },
      { kind: 'ride', x: 83, y: -5, w: 66, h: 29, ax: 83, ay: 139 },
    ],
  },
  agra: {
    day: require('../../assets/postcards/agra-day.webp'),
    night: require('../../assets/postcards/agra-night.webp'),
    size: [272, 265],
    sky: ['#FBDCC2', '#FEF5E6'],
    ground: ['#B9C08E', '#5E6A79'],
    petal: { ax: 219, ay: 208, size: 20 },
    pieces: [
      { kind: 'back', x: 97, y: -5, w: 272, h: 74, ax: 0, ay: 133 },
      { kind: 'fly', x: 141, y: 73, w: 56, h: 60, ax: 165, ay: 0 },
      { kind: 'hero', x: 179, y: -5, w: 164, h: 132, ax: 0, ay: 0 },
      { kind: 'front', x: 149, y: -5, w: 218, h: 56, ax: 0, ay: 208 },
      { kind: 'ride', x: 89, y: -5, w: 46, h: 40, ax: 222, ay: 0 },
    ],
  },
  lahore: {
    day: require('../../assets/postcards/lahore-day.webp'),
    night: require('../../assets/postcards/lahore-night.webp'),
    size: [266, 310],
    sky: ['#D9E8E2', '#FBF6E8'],
    ground: ['#9DB386', '#536473'],
    petal: { ax: 235, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 103, y: -5, w: 266, h: 98, ax: 0, ay: 152 },
      { kind: 'fly', x: 141, y: 87, w: 54, h: 36, ax: 209, ay: 251 },
      { kind: 'hero', x: 199, y: -5, w: 74, h: 151, ax: 0, ay: 0 },
      { kind: 'side', x: 275, y: -5, w: 82, h: 68, ax: 75, ay: 0 },
      { kind: 'front', x: 161, y: -5, w: 208, h: 58, ax: 0, ay: 251 },
      { kind: 'ride', x: 77, y: -5, w: 76, h: 52, ax: 158, ay: 0 },
    ],
  },
  dhaka: {
    day: require('../../assets/postcards/dhaka-day.webp'),
    night: require('../../assets/postcards/dhaka-night.webp'),
    size: [274, 215],
    sky: ['#CFE6E2', '#FBF6E6'],
    ground: ['#7FAC9E', '#48607C'],
    petal: { ax: 252, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 123, y: -5, w: 244, h: 70, ax: 0, ay: 93 },
      { kind: 'fly', x: 145, y: 81, w: 54, h: 36, ax: 199, ay: 164 },
      { kind: 'hero', x: 191, y: -5, w: 154, h: 92, ax: 0, ay: 0 },
      { kind: 'front', x: 171, y: -5, w: 198, h: 50, ax: 0, ay: 164 },
      { kind: 'ride', x: 79, y: -5, w: 96, h: 68, ax: 155, ay: 0 },
    ],
  },
  dubai: {
    day: require('../../assets/postcards/dubai-day.webp'),
    night: require('../../assets/postcards/dubai-night.webp'),
    size: [272, 290],
    sky: ['#FBD9BC', '#FEF3E0'],
    ground: ['#7FB4BC', '#49648A'],
    petal: { ax: 241, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 99, y: -5, w: 272, h: 62, ax: 0, ay: 170 },
      { kind: 'fly', x: 141, y: 85, w: 64, h: 40, ax: 197, ay: 233 },
      { kind: 'hero', x: 209, y: -5, w: 66, h: 169, ax: 0, ay: 0 },
      { kind: 'side', x: 279, y: -5, w: 78, h: 54, ax: 162, ay: 0 },
      { kind: 'front', x: 171, y: -5, w: 196, h: 56, ax: 0, ay: 233 },
      { kind: 'ride', x: 73, y: -5, w: 94, h: 74, ax: 67, ay: 0 },
    ],
  },
  istanbul: {
    day: require('../../assets/postcards/istanbul-day.webp'),
    night: require('../../assets/postcards/istanbul-night.webp'),
    size: [272, 275],
    sky: ['#F8D9D4', '#FDF3E8'],
    ground: ['#7FA8B8', '#485F88'],
    petal: { ax: 158, ay: 224, size: 20 },
    pieces: [
      { kind: 'back', x: 99, y: -5, w: 272, h: 80, ax: 0, ay: 143 },
      { kind: 'fly', x: 141, y: 77, w: 60, h: 50, ax: 0, ay: 224 },
      { kind: 'hero', x: 221, y: -5, w: 52, h: 142, ax: 0, ay: 0 },
      { kind: 'side', x: 295, y: -5, w: 62, h: 70, ax: 53, ay: 0 },
      { kind: 'front', x: 163, y: -5, w: 136, h: 52, ax: 116, ay: 0 },
      { kind: 'ride', x: 73, y: -5, w: 96, h: 40, ax: 61, ay: 224 },
    ],
  },
  'cape-town': {
    day: require('../../assets/postcards/cape-town-day.webp'),
    night: require('../../assets/postcards/cape-town-night.webp'),
    size: [278, 215],
    sky: ['#CFE4F0', '#FBF6EA'],
    ground: ['#A9A79A', '#575F7C'],
    petal: { ax: 188, ay: 172, size: 20 },
    pieces: [
      { kind: 'back', x: 87, y: -5, w: 278, h: 116, ax: 0, ay: 0 },
      { kind: 'fly', x: 145, y: 85, w: 32, h: 29, ax: 155, ay: 172 },
      { kind: 'side', x: 195, y: -5, w: 154, h: 42, ax: 0, ay: 172 },
      { kind: 'front', x: 171, y: -5, w: 198, h: 54, ax: 0, ay: 117 },
      { kind: 'ride', x: 91, y: -5, w: 64, h: 30, ax: 199, ay: 117 },
    ],
  },
  london: {
    day: require('../../assets/postcards/london-day.webp'),
    night: require('../../assets/postcards/london-night.webp'),
    size: [142, 407],
    sky: ['#D9E1EA', '#FAF4EA'],
    ground: ['#9C9C9A', '#525A7A'],
    petal: { ax: 91, ay: 265, size: 20 },
    pieces: [
      { kind: 'spin', on: 'back', x: 128, y: 6, w: 90, h: 90, ax: 0, ay: 265 },
      { kind: 'back', x: 127, y: -5, w: 92, h: 102, ax: 45, ay: 0 },
      { kind: 'hero', x: 213, y: -5, w: 44, h: 171, ax: 0, ay: 0 },
      { kind: 'side', x: 245, y: -5, w: 122, h: 92, ax: 0, ay: 172 },
      { kind: 'front', x: 163, y: -5, w: 70, h: 50, ax: 0, ay: 356 },
      { kind: 'ride', x: 83, y: -5, w: 68, h: 43, ax: 71, ay: 356 },
    ],
  },
  paris: {
    day: require('../../assets/postcards/paris-day.webp'),
    night: require('../../assets/postcards/paris-night.webp'),
    size: [132, 398],
    sky: ['#FADFCF', '#FEF5EA'],
    ground: ['#8FB0C4', '#4E638E'],
    petal: { ax: 93, ay: 254, size: 20 },
    pieces: [
      { kind: 'back', x: 117, y: -5, w: 128, h: 88, ax: 0, ay: 165 },
      { kind: 'fly', x: 149, y: 79, w: 40, h: 51, ax: 77, ay: 0 },
      { kind: 'hero', x: 207, y: -5, w: 76, h: 164, ax: 0, ay: 0 },
      { kind: 'side', x: 277, y: -5, w: 92, h: 70, ax: 0, ay: 254 },
      { kind: 'front', x: 175, y: -5, w: 132, h: 44, ax: 0, ay: 325 },
      { kind: 'ride', x: 79, y: -5, w: 92, h: 27, ax: 0, ay: 370 },
    ],
  },
  amsterdam: {
    day: require('../../assets/postcards/amsterdam-day.webp'),
    night: require('../../assets/postcards/amsterdam-night.webp'),
    size: [312, 251],
    sky: ['#D3E5EE', '#FBF6EA'],
    ground: ['#7F9FB0', '#475B84'],
    petal: { ax: 275, ay: 107, size: 20 },
    pieces: [
      { kind: 'back', x: 107, y: -5, w: 262, h: 106, ax: 0, ay: 0 },
      { kind: 'fly', x: 135, y: 107, w: 46, h: 32, ax: 263, ay: 0 },
      { kind: 'hero', x: 177, y: -5, w: 62, h: 94, ax: 103, ay: 107 },
      { kind: 'spin', on: 'hero', x: 157, y: 22, w: 102, h: 102, ax: 0, ay: 107 },
      { kind: 'side', x: 247, y: -5, w: 108, h: 78, ax: 166, ay: 107 },
      { kind: 'front', x: 163, y: -5, w: 202, h: 40, ax: 0, ay: 210 },
      { kind: 'ride', x: 69, y: -5, w: 90, h: 26, ax: 203, ay: 210 },
    ],
  },
  berlin: {
    day: require('../../assets/postcards/berlin-day.webp'),
    night: require('../../assets/postcards/berlin-night.webp'),
    size: [224, 263],
    sky: ['#DCE4E6', '#FBF5E8'],
    ground: ['#A4A39C', '#555E7C'],
    petal: { ax: 168, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 189, y: -5, w: 40, h: 169, ax: 0, ay: 0 },
      { kind: 'hero', x: 225, y: -5, w: 126, h: 102, ax: 41, ay: 0 },
      { kind: 'front', x: 145, y: -5, w: 224, h: 56, ax: 0, ay: 170 },
      { kind: 'ride', x: 71, y: -5, w: 96, h: 35, ax: 0, ay: 227 },
    ],
  },
  'la-mancha': {
    day: require('../../assets/postcards/la-mancha-day.webp'),
    night: require('../../assets/postcards/la-mancha-night.webp'),
    size: [302, 277],
    sky: ['#CFE2EF', '#FDF4E2'],
    ground: ['#C9A964', '#636165'],
    petal: { ax: 273, ay: 119, size: 20 },
    pieces: [
      { kind: 'back', x: 95, y: -5, w: 272, h: 86, ax: 0, ay: 119 },
      { kind: 'fly', x: 141, y: 93, w: 50, h: 36, ax: 211, ay: 206 },
      { kind: 'hero', x: 217, y: -5, w: 62, h: 108, ax: 119, ay: 0 },
      { kind: 'spin', on: 'hero', x: 189, y: 10, w: 118, h: 118, ax: 0, ay: 0 },
      { kind: 'side', x: 301, y: -5, w: 44, h: 68, ax: 255, ay: 0 },
      { kind: 'spin', on: 'side', x: 287, y: 4, w: 72, h: 72, ax: 182, ay: 0 },
      { kind: 'front', x: 159, y: -5, w: 210, h: 44, ax: 0, ay: 206 },
      { kind: 'ride', x: 57, y: -5, w: 126, h: 25, ax: 0, ay: 251 },
    ],
  },
  rome: {
    day: require('../../assets/postcards/rome-day.webp'),
    night: require('../../assets/postcards/rome-night.webp'),
    size: [282, 235],
    sky: ['#FBDCC0', '#FEF5E6'],
    ground: ['#BBA68A', '#5E5F75'],
    petal: { ax: 257, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 107, y: -5, w: 262, h: 84, ax: 0, ay: 99 },
      { kind: 'fly', x: 141, y: 83, w: 54, h: 38, ax: 202, ay: 0 },
      { kind: 'hero', x: 191, y: -5, w: 142, h: 84, ax: 59, ay: 0 },
      { kind: 'side', x: 311, y: -5, w: 58, h: 98, ax: 0, ay: 0 },
      { kind: 'front', x: 155, y: -5, w: 210, h: 50, ax: 0, ay: 184 },
      { kind: 'ride', x: 95, y: -5, w: 48, h: 30, ax: 211, ay: 184 },
    ],
  },
  lisbon: {
    day: require('../../assets/postcards/lisbon-day.webp'),
    night: require('../../assets/postcards/lisbon-night.webp'),
    size: [200, 268],
    sky: ['#CDE3EE', '#FDF5E6'],
    ground: ['#A8B7B9', '#58678B'],
    petal: { ax: 176, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 83, y: -5, w: 200, h: 78, ax: 0, ay: 103 },
      { kind: 'fly', x: 141, y: 87, w: 56, h: 40, ax: 0, ay: 227 },
      { kind: 'hero', x: 195, y: -5, w: 86, h: 102, ax: 0, ay: 0 },
      { kind: 'side', x: 279, y: -5, w: 88, h: 64, ax: 87, ay: 0 },
      { kind: 'front', x: 171, y: -5, w: 196, h: 44, ax: 0, ay: 182 },
      { kind: 'ride', x: 93, y: -5, w: 56, h: 37, ax: 57, ay: 227 },
    ],
  },
  zermatt: {
    day: require('../../assets/postcards/zermatt-day.webp'),
    night: require('../../assets/postcards/zermatt-night.webp'),
    size: [200, 272],
    sky: ['#CBE0F0', '#F9F6F0'],
    ground: ['#9DB886', '#536674'],
    petal: { ax: 176, ay: 148, size: 20 },
    pieces: [
      { kind: 'back', x: 137, y: -5, w: 200, h: 147, ax: 0, ay: 0 },
      { kind: 'fly', x: 145, y: 83, w: 34, h: 31, ax: 141, ay: 148 },
      { kind: 'side', x: 281, y: -5, w: 88, h: 56, ax: 0, ay: 215 },
      { kind: 'front', x: 159, y: -5, w: 140, h: 66, ax: 0, ay: 148 },
      { kind: 'ride', x: 73, y: -5, w: 98, h: 26, ax: 89, ay: 215 },
    ],
  },
  copenhagen: {
    day: require('../../assets/postcards/copenhagen-day.webp'),
    night: require('../../assets/postcards/copenhagen-night.webp'),
    size: [226, 286],
    sky: ['#D5E4EE', '#FBF4E6'],
    ground: ['#7F9CB0', '#475A83'],
    petal: { ax: 197, ay: 130, size: 20 },
    pieces: [
      { kind: 'back', x: 183, y: -5, w: 148, h: 129, ax: 0, ay: 0 },
      { kind: 'fly', x: 141, y: 85, w: 54, h: 42, ax: 63, ay: 215 },
      { kind: 'hero', x: 175, y: -5, w: 196, h: 84, ax: 0, ay: 130 },
      { kind: 'side', x: 191, y: -5, w: 74, h: 88, ax: 149, ay: 0 },
      { kind: 'front', x: 287, y: -5, w: 62, h: 70, ax: 0, ay: 215 },
      { kind: 'ride', x: 77, y: -5, w: 94, h: 32, ax: 118, ay: 215 },
    ],
  },
  stockholm: {
    day: require('../../assets/postcards/stockholm-day.webp'),
    night: require('../../assets/postcards/stockholm-night.webp'),
    size: [266, 306],
    sky: ['#D3E4F0', '#FCF3E2'],
    ground: ['#7A9AB2', '#455984'],
    petal: { ax: 235, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 103, y: -5, w: 266, h: 44, ax: 0, ay: 220 },
      { kind: 'fly', x: 141, y: 87, w: 54, h: 40, ax: 180, ay: 0 },
      { kind: 'hero', x: 193, y: -5, w: 102, h: 158, ax: 0, ay: 0 },
      { kind: 'side', x: 287, y: -5, w: 76, h: 74, ax: 103, ay: 0 },
      { kind: 'front', x: 153, y: -5, w: 216, h: 60, ax: 0, ay: 159 },
      { kind: 'ride', x: 69, y: -5, w: 92, h: 40, ax: 0, ay: 265 },
    ],
  },
  lofoten: {
    day: require('../../assets/postcards/lofoten-day.webp'),
    night: require('../../assets/postcards/lofoten-night.webp'),
    size: [302, 309],
    sky: ['#CFDDEA', '#F6EFE6'],
    ground: ['#5F8296', '#394D75'],
    petal: { ax: 273, ay: 0, size: 20 },
    pieces: [
      { kind: 'sky', x: 55, y: 57, w: 222, h: 120, ax: 0, ay: 139 },
      { kind: 'back', x: 99, y: -5, w: 272, h: 138, ax: 0, ay: 0 },
      { kind: 'fly', x: 141, y: 91, w: 50, h: 36, ax: 157, ay: 260 },
      { kind: 'side', x: 209, y: -5, w: 156, h: 48, ax: 0, ay: 260 },
      { kind: 'front', x: 161, y: -5, w: 62, h: 32, ax: 208, ay: 260 },
      { kind: 'ride', x: 79, y: -5, w: 70, h: 44, ax: 223, ay: 139 },
    ],
  },
  warsaw: {
    day: require('../../assets/postcards/warsaw-day.webp'),
    night: require('../../assets/postcards/warsaw-night.webp'),
    size: [382, 248],
    sky: ['#DCE8EC', '#FCF4E2'],
    ground: ['#ABA596', '#585F7A'],
    petal: { ax: 91, ay: 213, size: 20 },
    pieces: [
      { kind: 'back', x: 97, y: -5, w: 272, h: 113, ax: 109, ay: 0 },
      { kind: 'fly', x: 141, y: 83, w: 64, h: 44, ax: 316, ay: 128 },
      { kind: 'hero', x: 189, y: -5, w: 108, h: 127, ax: 0, ay: 0 },
      { kind: 'side', x: 283, y: -5, w: 90, h: 70, ax: 225, ay: 128 },
      { kind: 'front', x: 141, y: -5, w: 224, h: 84, ax: 0, ay: 128 },
      { kind: 'ride', x: 73, y: -5, w: 90, h: 34, ax: 0, ay: 213 },
    ],
  },
  'saint-petersburg': {
    day: require('../../assets/postcards/saint-petersburg-day.webp'),
    night: require('../../assets/postcards/saint-petersburg-night.webp'),
    size: [182, 318],
    sky: ['#E6DCEB', '#FCF0E4'],
    ground: ['#7F9BB0', '#475983'],
    petal: { ax: 154, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 99, y: -5, w: 146, h: 72, ax: 0, ay: 137 },
      { kind: 'fly', x: 145, y: 87, w: 50, h: 36, ax: 103, ay: 0 },
      { kind: 'hero', x: 199, y: -5, w: 102, h: 136, ax: 0, ay: 0 },
      { kind: 'side', x: 287, y: -5, w: 86, h: 52, ax: 0, ay: 265 },
      { kind: 'front', x: 183, y: -5, w: 182, h: 54, ax: 0, ay: 210 },
      { kind: 'ride', x: 75, y: -5, w: 94, h: 32, ax: 87, ay: 265 },
    ],
  },
  kyiv: {
    day: require('../../assets/postcards/kyiv-day.webp'),
    night: require('../../assets/postcards/kyiv-night.webp'),
    size: [266, 263],
    sky: ['#CFE3F0', '#FDF5DE'],
    ground: ['#C9B45E', '#636563'],
    petal: { ax: 217, ay: 206, size: 20 },
    pieces: [
      { kind: 'back', x: 103, y: -5, w: 266, h: 58, ax: 0, ay: 147 },
      { kind: 'fly', x: 141, y: 85, w: 56, h: 40, ax: 125, ay: 0 },
      { kind: 'hero', x: 199, y: -5, w: 124, h: 146, ax: 0, ay: 0 },
      { kind: 'front', x: 153, y: -5, w: 216, h: 56, ax: 0, ay: 206 },
      { kind: 'ride', x: 77, y: -5, w: 82, h: 34, ax: 182, ay: 0 },
    ],
  },
  'new-york': {
    day: require('../../assets/postcards/new-york-day.webp'),
    night: require('../../assets/postcards/new-york-night.webp'),
    size: [252, 322],
    sky: ['#F8DECF', '#FDF4E8'],
    ground: ['#9C9C9A', '#525A7A'],
    petal: { ax: 215, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 117, y: -5, w: 252, h: 118, ax: 0, ay: 169 },
      { kind: 'hero', x: 211, y: -5, w: 54, h: 168, ax: 0, ay: 0 },
      { kind: 'side', x: 161, y: -5, w: 48, h: 99, ax: 55, ay: 0 },
      { kind: 'front', x: 257, y: -5, w: 110, h: 80, ax: 104, ay: 0 },
      { kind: 'ride', x: 89, y: -5, w: 56, h: 33, ax: 0, ay: 288 },
    ],
  },
  banff: {
    day: require('../../assets/postcards/banff-day.webp'),
    night: require('../../assets/postcards/banff-night.webp'),
    size: [284, 241],
    sky: ['#CFE2F0', '#FAF4EA'],
    ground: ['#6FAFB5', '#426186'],
    petal: { ax: 144, ay: 202, size: 20 },
    pieces: [
      { kind: 'back', x: 95, y: -5, w: 274, h: 134, ax: 0, ay: 0 },
      { kind: 'fly', x: 141, y: 89, w: 60, h: 38, ax: 0, ay: 202 },
      { kind: 'side', x: 263, y: -5, w: 66, h: 64, ax: 217, ay: 135 },
      { kind: 'front', x: 153, y: -5, w: 216, h: 66, ax: 0, ay: 135 },
      { kind: 'ride', x: 77, y: -5, w: 82, h: 28, ax: 61, ay: 202 },
    ],
  },
  'mexico-city': {
    day: require('../../assets/postcards/mexico-city-day.webp'),
    night: require('../../assets/postcards/mexico-city-night.webp'),
    size: [424, 171],
    sky: ['#F9DCC6', '#FEF5E4'],
    ground: ['#B9A893', '#5D6079'],
    petal: { ax: 335, ay: 108, size: 20 },
    pieces: [
      { kind: 'back', x: 93, y: -5, w: 274, h: 96, ax: 147, ay: 0 },
      { kind: 'fly', x: 139, y: 77, w: 64, h: 54, ax: 217, ay: 108 },
      { kind: 'hero', x: 191, y: -5, w: 146, h: 107, ax: 0, ay: 0 },
      { kind: 'front', x: 151, y: -5, w: 216, h: 62, ax: 0, ay: 108 },
      { kind: 'ride', x: 91, y: -5, w: 52, h: 31, ax: 282, ay: 108 },
    ],
  },
  'rio-de-janeiro': {
    day: require('../../assets/postcards/rio-de-janeiro-day.webp'),
    night: require('../../assets/postcards/rio-de-janeiro-night.webp'),
    size: [226, 255],
    sky: ['#CDE6EC', '#FDF4DE'],
    ground: ['#DCC796', '#6C6F7E'],
    petal: { ax: 183, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 183, y: -5, w: 182, h: 126, ax: 0, ay: 0 },
      { kind: 'fly', x: 141, y: 77, w: 64, h: 52, ax: 0, ay: 202 },
      { kind: 'side', x: 107, y: -5, w: 100, h: 50, ax: 65, ay: 202 },
      { kind: 'front', x: 163, y: -5, w: 206, h: 74, ax: 0, ay: 127 },
      { kind: 'ride', x: 95, y: -5, w: 58, h: 34, ax: 166, ay: 202 },
    ],
  },
  sydney: {
    day: require('../../assets/postcards/sydney-day.webp'),
    night: require('../../assets/postcards/sydney-night.webp'),
    size: [380, 152],
    sky: ['#CBE3F0', '#FCF5E4'],
    ground: ['#6E9FB8', '#415A86'],
    petal: { ax: 360, ay: 0, size: 20 },
    pieces: [
      { kind: 'back', x: 93, y: -5, w: 230, h: 80, ax: 0, ay: 0 },
      { kind: 'fly', x: 141, y: 79, w: 62, h: 52, ax: 207, ay: 81 },
      { kind: 'hero', x: 217, y: -5, w: 128, h: 67, ax: 231, ay: 0 },
      { kind: 'front', x: 163, y: -5, w: 206, h: 70, ax: 0, ay: 81 },
      { kind: 'ride', x: 71, y: -5, w: 94, h: 37, ax: 270, ay: 81 },
    ],
  },
  queenstown: {
    day: require('../../assets/postcards/queenstown-day.webp'),
    night: require('../../assets/postcards/queenstown-night.webp'),
    size: [274, 248],
    sky: ['#CFE0F0', '#FAF3EA'],
    ground: ['#6C9DB5', '#405A85'],
    petal: { ax: 246, ay: 125, size: 20 },
    pieces: [
      { kind: 'back', x: 93, y: -5, w: 274, h: 124, ax: 0, ay: 0 },
      { kind: 'fly', x: 145, y: 91, w: 50, h: 36, ax: 195, ay: 125 },
      { kind: 'side', x: 203, y: -5, w: 168, h: 44, ax: 99, ay: 188 },
      { kind: 'front', x: 175, y: -5, w: 194, h: 62, ax: 0, ay: 125 },
      { kind: 'ride', x: 69, y: -5, w: 98, h: 59, ax: 0, ay: 188 },
    ],
  },
  anywhere: {
    day: require('../../assets/postcards/anywhere-day.webp'),
    night: require('../../assets/postcards/anywhere-night.webp'),
    size: [274, 211],
    sky: ['#D3E6EC', '#FDF6E8'],
    ground: ['#9DB386', '#536473'],
    petal: { ax: 203, ay: 154, size: 20 },
    pieces: [
      { kind: 'back', x: 95, y: -5, w: 274, h: 66, ax: 0, ay: 87 },
      { kind: 'fly', x: 219, y: 69, w: 56, h: 74, ax: 201, ay: 0 },
      { kind: 'fly', x: 137, y: 83, w: 70, h: 42, ax: 79, ay: 154 },
      { kind: 'side', x: 267, y: -5, w: 78, h: 56, ax: 0, ay: 154 },
      { kind: 'front', x: 171, y: -5, w: 200, h: 86, ax: 0, ay: 0 },
      { kind: 'ride', x: 87, y: -5, w: 52, h: 34, ax: 150, ay: 154 },
    ],
  },
};
