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
  blue: { paper: ['#CBDDF5', '#DDE0F6'], ink: '#264A88' },
  violet: { paper: ['#DCD0F1', '#EFDAEB'], ink: '#4F2F86' },
  green: { paper: ['#CFE5CE', '#E6EDCE'], ink: '#22573A' },
  sepia: { paper: ['#E9D9C0', '#F3E0CE'], ink: '#674222' },
  rose: { paper: ['#F5D0DC', '#F3DDEC'], ink: '#8A2A52' },
  orange: { paper: ['#FAD3AF', '#FBE6C0'], ink: '#84400F' },
  teal: { paper: ['#C4E5E2', '#D5E5F3'], ink: '#17545D' },
  red: { paper: ['#F7CBC4', '#F9DDD8'], ink: '#93281F' },
  gold: { paper: ['#F3DF9F', '#F3EBC6'], ink: '#654709' },
  slate: { paper: ['#D7DEE6', '#E3DEE9'], ink: '#3A4759' },
};

const DARK: Record<StockName, NoteStock> = {
  blue: { paper: ['#22396A', '#333770'], ink: '#C3D2FA' },
  violet: { paper: ['#432F6E', '#562F57'], ink: '#E0CCFA' },
  green: { paper: ['#1C4832', '#33492A'], ink: '#B4E2BD' },
  sepia: { paper: ['#45372A', '#4F3B2E'], ink: '#EBD3B0' },
  rose: { paper: ['#5C2A46', '#552E54'], ink: '#F8C6D8' },
  orange: { paper: ['#663A14', '#624719'], ink: '#FFD2A6' },
  teal: { paper: ['#15494E', '#22425E'], ink: '#A9E1E1' },
  red: { paper: ['#642923', '#5C312A'], ink: '#FBC5B8' },
  gold: { paper: ['#50430F', '#4B4522'], ink: '#F2DC95' },
  slate: { paper: ['#313942', '#3A3542'], ink: '#CFD9E4' },
};

/** The colour of a real note people know the currency by: which one is beside it. */
const STOCK_OF: Record<string, StockName> = {
  AED: 'rose', // 100
  AUD: 'gold', // 50
  BDT: 'green', // 500
  BRL: 'teal', // 100
  CAD: 'red', // 50
  CHF: 'blue', // 100
  CNY: 'red', // 100
  DKK: 'gold', // 100
  EUR: 'blue', // 20
  GBP: 'violet', // 20
  HKD: 'red', // 100
  IDR: 'blue', // 50,000
  INR: 'violet', // 100
  JPY: 'sepia', // 10,000
  KRW: 'gold', // 50,000
  MOP: 'blue', // 100
  MXN: 'rose', // 50
  MYR: 'violet', // 100
  NOK: 'blue', // 200
  NZD: 'orange', // 5
  PHP: 'blue', // 1,000
  PKR: 'red', // 100
  PLN: 'green', // 100
  RUB: 'red', // 5,000
  SEK: 'violet', // 20
  SGD: 'orange', // 100
  THB: 'red', // 100
  TRY: 'rose', // 200
  TWD: 'blue', // 1,000
  UAH: 'gold', // 100
  USD: 'green', // any
  VND: 'teal', // 500,000
  ZAR: 'orange', // 200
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
  /** A row while it is being moved: between the board and its flaps, so that both show. */
  lifted: string;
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
  lifted: '#FAF3E6',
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
  lifted: '#1D222D',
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
