// What is on the money changer's counter: whose note, and how much it is made out
// for. Pure, so it is tested without a screen.

import type { RateTable } from '~/types';
import { parseEditableFxValue } from '~/utils/currency';

import { handyAmount } from './board';

export interface CounterState {
  /** The currency whose note was put on the counter; null for the main one. */
  picked: string | null;
  /** What each note was last set to. */
  amounts: Readonly<Record<string, number>>;
  /** An amount being typed, and the note it is typed on. */
  typing: { code: string; text: string } | null;
}

export const NEW_COUNTER: CounterState = { picked: null, amounts: {}, typing: null };

export type CounterAction =
  | { type: 'type'; code: string; text: string }
  | { type: 'endTyping' }
  | { type: 'set'; code: string; amount: number }
  | { type: 'put'; code: string | null };

/** Typing is over: what was typed stays on its note, and nothing typed changes nothing. */
function settled(state: CounterState): CounterState {
  if (!state.typing) return state;
  const { code, text } = state.typing;
  const amount = parseEditableFxValue(text);
  return {
    ...state,
    typing: null,
    amounts: amount === null ? state.amounts : { ...state.amounts, [code]: amount },
  };
}

export function counterReducer(state: CounterState, action: CounterAction): CounterState {
  switch (action.type) {
    case 'type':
      return { ...state, typing: { code: action.code, text: action.text } };
    case 'endTyping':
      return settled(state);
    case 'set': {
      const next = settled(state);
      return { ...next, amounts: { ...next.amounts, [action.code]: action.amount } };
    }
    case 'put':
      return { ...settled(state), picked: action.code };
  }
}

export interface Counter {
  /** The currency of the note that is out. */
  code: string;
  /** A round figure of its money, which is what a note starts with. */
  handy: number;
  /** What is written on it. */
  amount: number;
  /** What has been typed so far, or null when nobody is typing. */
  draft: string | null;
  /** What the board works out: the amount, or what is being typed. */
  worth: number;
}

/** The main currency's note takes over from one whose currency is gone. */
export function counterOf(
  { picked, amounts, typing }: CounterState,
  tracked: readonly string[],
  main: string,
  table: RateTable,
): Counter {
  const code = picked !== null && tracked.includes(picked) ? picked : main;
  const handy = handyAmount(code, table);
  const amount = amounts[code] ?? handy;
  const draft = typing?.code === code ? typing.text : null;
  return {
    code,
    handy,
    amount,
    draft,
    worth: draft ? (parseEditableFxValue(draft) ?? 0) : amount,
  };
}
