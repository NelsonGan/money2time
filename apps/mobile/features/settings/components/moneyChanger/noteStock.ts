// The colours of the Multi currency page: the paper and ink of each currency's
// notes, and the machine that changes them.

export interface NoteStock {
  /** Left to right, as printed with two inks in one trough. */
  paper: readonly [string, string];
  /** The engraving, the figures and everything else printed. */
  ink: string;
}

type StockName =
  | 'blue'
  | 'violet'
  | 'green'
  | 'sepia'
  | 'rose'
  | 'orange'
  | 'teal'
  | 'red'
  | 'gold'
  | 'slate';

const LIGHT: Record<StockName, NoteStock> = {
  blue: { paper: ['#DDE6F8', '#E9DDF3'], ink: '#33418C' },
  violet: { paper: ['#EADDF4', '#F6DDE8'], ink: '#61388F' },
  green: { paper: ['#DCEBDA', '#EEF0D6'], ink: '#27583A' },
  sepia: { paper: ['#F1E4CE', '#F6DCCB'], ink: '#6E4824' },
  rose: { paper: ['#F8DDDC', '#F6E2EE'], ink: '#8E2F43' },
  orange: { paper: ['#FBDDC4', '#FBEAC6'], ink: '#8A4513' },
  teal: { paper: ['#D3ECE9', '#DDE8F6'], ink: '#1B5961' },
  red: { paper: ['#F9D9CF', '#F8E3D0'], ink: '#9A2F22' },
  gold: { paper: ['#F6E7B9', '#F3EFD2'], ink: '#6B4E0E' },
  slate: { paper: ['#DFE5EA', '#E8E3EC'], ink: '#3D4A5C' },
};

const DARK: Record<StockName, NoteStock> = {
  blue: { paper: ['#2A3558', '#3A3058'], ink: '#C3CFF8' },
  violet: { paper: ['#3B2D55', '#4C2E46'], ink: '#DEC8F7' },
  green: { paper: ['#233E2F', '#353F27'], ink: '#B4E2BD' },
  sepia: { paper: ['#443524', '#4D3624'], ink: '#EFD2A8' },
  rose: { paper: ['#4D2E36', '#4B2E43'], ink: '#F8C4CB' },
  orange: { paper: ['#4F3622', '#4E4122'], ink: '#FCCFA6' },
  teal: { paper: ['#1F4244', '#283A51'], ink: '#A9E1E1' },
  red: { paper: ['#502C24', '#4F3824'], ink: '#FBC2B1' },
  gold: { paper: ['#473C1D', '#433F27'], ink: '#F2DC95' },
  slate: { paper: ['#313942', '#3A3542'], ink: '#CFD9E4' },
};

/** The colour of a note people know the currency by, where there is one. */
const STOCK_OF: Record<string, StockName> = {
  AED: 'violet',
  AUD: 'gold',
  BDT: 'green',
  BRL: 'teal',
  CAD: 'red',
  CHF: 'blue',
  CNY: 'red',
  DKK: 'gold',
  EUR: 'slate',
  GBP: 'teal',
  HKD: 'red',
  IDR: 'orange',
  INR: 'violet',
  JPY: 'sepia',
  KRW: 'gold',
  MOP: 'sepia',
  MXN: 'rose',
  MYR: 'blue',
  NOK: 'sepia',
  NZD: 'orange',
  PHP: 'orange',
  PKR: 'red',
  PLN: 'green',
  RUB: 'orange',
  SEK: 'violet',
  SGD: 'violet',
  THB: 'rose',
  TRY: 'rose',
  TWD: 'blue',
  UAH: 'gold',
  USD: 'green',
  VND: 'teal',
  ZAR: 'orange',
};

export const NOTE_STOCKS = { light: LIGHT, dark: DARK };
const STOCK_NAMES = Object.keys(LIGHT) as StockName[];

/** The same colour on every visit, also for a currency without one of its own. */
export function noteStock(code: string, isDark: boolean): NoteStock {
  const letters = [...code].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7);
  const name = STOCK_OF[code] ?? STOCK_NAMES[letters % STOCK_NAMES.length]!;
  return (isDark ? DARK : LIGHT)[name];
}

/** The money changer's machine: a matte casing with the board let into it. */
export interface Machine {
  casing: readonly [string, string];
  /** The light along its top edge, and the shade under its foot. */
  rim: string;
  base: string;
  slot: string;
  /** On the casing. */
  print: string;
  key: string;
  keyEdge: string;
  keyInk: string;
  board: string;
  /** The shade its edge casts on it. */
  recess: string;
  rule: string;
  /** A flap's upper and lower half, and the gap they fold at. */
  flap: string;
  flapLow: string;
  fold: string;
  digit: string;
  /** Small print on the board. */
  soft: string;
  /** What the user set by hand. */
  mark: string;
}

const LIGHT_MACHINE: Machine = {
  casing: ['#F5EDDF', '#E9DFCC'],
  rim: '#FFFCF4',
  base: '#D6C8AF',
  slot: '#3A332B',
  print: '#675B4C',
  key: '#FFFBF3',
  keyEdge: '#D6C8AF',
  keyInk: '#4A4036',
  board: '#FFFCF5',
  recess: 'rgba(122, 100, 58, 0.2)',
  rule: '#EFE6D6',
  flap: '#F3EBDC',
  flapLow: '#EADFCB',
  fold: '#D3C5AB',
  digit: '#3A332B',
  soft: '#786B59',
  mark: '#99560B',
};

const DARK_MACHINE: Machine = {
  casing: ['#343B4B', '#292F3D'],
  rim: '#4A5266',
  base: '#181C25',
  slot: '#080A0E',
  print: '#AEB7C6',
  key: '#454D61',
  keyEdge: '#1C212B',
  keyInk: '#EEF1F6',
  board: '#12161E',
  recess: 'rgba(0, 0, 0, 0.5)',
  rule: '#232936',
  flap: '#2E3543',
  flapLow: '#262C39',
  fold: '#0B0D12',
  digit: '#F4F1E8',
  soft: '#98A2B3',
  mark: '#F0BE6C',
};

export function machineOf(isDark: boolean): Machine {
  return isDark ? DARK_MACHINE : LIGHT_MACHINE;
}
