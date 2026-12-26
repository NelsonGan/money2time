import type { Bands, TaxYearFigures } from '../../lib/standard';

/** What changes between South Korea's tax years, in won. */
export interface KoreaFigures extends TaxYearFigures {
  bands: Bands;
  /** Each person: you, a spouse, parents and children with little income (소득세법 50). */
  person: number;
  senior: number;
  disabled: number;
  woman: number;
  singleParent: number;
  /** National pension: an employee's share, and the monthly pay it stops at. */
  pension: { rate: number; ceiling: number; floor: number };
  health: { rate: number; careShare: number; maxYear: number };
  employment: number;
  /** Children born by 2016: one, two, then each more. */
  child: readonly [one: number, two: number, more: number];
  /** A child born or adopted in the year: first, second, third and later. */
  birth: readonly [number, number, number];
  marriage: number;
  rent: number;
  /** Card spending: what comes off at most, and on top for markets, transport and culture. */
  cards: {
    transport: boolean;
    cultureAtAnyPay: boolean;
    basic: readonly [number, number, number];
    basicHigh: readonly [number, number, number];
    extra: number;
    extraHigh: number;
  };
}

const Y2026: KoreaFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    '소득세법 (2026.7.1.): https://www.law.go.kr/lsInfoP.do?lsiSeq=280405&efYd=20260701',
    '조세특례제한법 (2026.9.18.): https://www.law.go.kr/lsInfoP.do?lsiSeq=284389&efYd=20260918',
    'Worked examples run in the National Tax Service 2026 calculator: https://teys.hometax.go.kr/ui/ys/e/j/e/UTEYSEJ0E001.xml',
    'Contributions: 국민연금 4.75%, 건강보험 3.595%, 장기요양 0.9448/7.19 of it, 고용보험 0.9%',
  ],
  opens: '2027-01-15',
  due: '2027-02-28',
  ends: '2027-05-31',
  bands: [
    [14_000_000, 0.06],
    [50_000_000, 0.15],
    [88_000_000, 0.24],
    [150_000_000, 0.35],
    [300_000_000, 0.38],
    [500_000_000, 0.4],
    [1_000_000_000, 0.42],
    [Infinity, 0.45],
  ],
  person: 1_500_000,
  senior: 1_000_000,
  disabled: 2_000_000,
  woman: 500_000,
  singleParent: 1_000_000,
  pension: { rate: 0.0475, floor: 400_000, ceiling: 6_480_000 },
  health: { rate: 0.03595, careShare: 0.9448 / 7.19, maxYear: 55_100_880 },
  employment: 0.009,
  child: [250_000, 550_000, 400_000],
  birth: [300_000, 500_000, 700_000],
  marriage: 500_000,
  rent: 10_000_000,
  cards: {
    transport: true,
    cultureAtAnyPay: false,
    basic: [3_000_000, 3_500_000, 4_000_000],
    basicHigh: [2_500_000, 2_750_000, 3_000_000],
    extra: 3_000_000,
    extraHigh: 2_000_000,
  },
};

/** 2027: the acts passed on 22 December 2026 (소득세법 lsiSeq=292829, 조세특례제한법 lsiSeq=292831). */
const Y2027: KoreaFigures = {
  ...Y2026,
  year: 2027,
  sources: [
    '소득세법 (2027.1.1.): https://www.law.go.kr/lsInfoP.do?lsiSeq=292829',
    '조세특례제한법 (2027.1.1.): https://www.law.go.kr/lsInfoP.do?lsiSeq=292831',
    'Drafts, so left at 2026 values: employment insurance 1.0% and the pension and health ceilings from July 2027',
  ],
  opens: '2028-01-15',
  due: '2028-02-29',
  ends: '2028-05-31',
  pension: { rate: 0.05, floor: 410_000, ceiling: 6_590_000 },
  health: { ...Y2026.health, careShare: 0.9994 / 7.19 },
  birth: [0, 0, 0],
  marriage: 0,
  rent: 14_000_000,
  cards: {
    ...Y2026.cards,
    transport: false,
    cultureAtAnyPay: true,
    extra: 2_000_000,
    extraHigh: 1_000_000,
  },
};

export const KOREA_YEARS: readonly KoreaFigures[] = [Y2026, Y2027];
