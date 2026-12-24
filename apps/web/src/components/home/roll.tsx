"use client";

import { useState, type CSSProperties } from "react";

/**
 * Digits one by one, so each can move on its own; a unit or a currency sign
 * whole, because its letters may join or stack.
 */
const pieces = (text: string) => text.match(/\d|[^\d]+/g) ?? [];

/** A figure that rolls up to the next one when it changes. */
export function Roll({ text }: { text: string }) {
  const [shown, setShown] = useState<{ text: string; last?: string }>({ text });
  if (text !== shown.text) setShown({ last: shown.text, text });

  const layer = (value: string, roll?: "in" | "out") => (
    <span key={`${value}-${roll}`} data-roll={roll}>
      {pieces(value).map((piece, index) => (
        <i key={index} style={{ "--i": index } as CSSProperties}>
          {piece}
        </i>
      ))}
    </span>
  );

  return (
    <span className="roll">
      {shown.last ? layer(shown.last, "out") : null}
      {layer(shown.text, shown.last ? "in" : undefined)}
    </span>
  );
}
