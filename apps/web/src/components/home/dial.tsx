import { useId, type CSSProperties } from "react";

import { LINE_HOURS } from "@/lib/money";

/** Where the innermost ring starts, out of the outermost one's 100. */
const INNER = 58;

/** To whole ticks: at least one, and never one short of a full ring. */
function wholeTicks(rounds: number) {
  const ticks = Math.max(1, Math.round(rounds * 72));
  return (ticks % 72 === 71 ? ticks + 1 : ticks) / 72;
}

/**
 * Hours of work as a watch would mark them: a tick for every ten minutes,
 * twelve hours to a ring, and the rings filling from the inside out. It runs
 * from one foot to the other, so it can join a price to the hours it costs.
 */
export function Dial({
  hours = 0,
  rings,
  className = "",
}: {
  hours?: number;
  rings: number;
  className?: string;
}) {
  const id = useId();
  const pitch = (100 - INNER) / rings;

  return (
    <svg
      viewBox="-100 -100 200 100"
      aria-hidden="true"
      className={`dial ${className}`}
      strokeWidth={(pitch * 0.72).toFixed(2)}
    >
      {Array.from({ length: rings }, (_, ring) => {
        const radius = (INNER + (ring + 0.5) * pitch).toFixed(2);
        const arc = `M-${radius} 0A${radius} ${radius} 0 0 1 ${radius} 0`;
        const lit = Math.min(1, Math.max(0, wholeTicks(hours / LINE_HOURS) - ring));

        return (
          <g key={ring} style={{ "--lit": lit.toFixed(4), "--ring": ring } as CSSProperties}>
            <path d={arc} pathLength={72} className="ticks" />
            {hours ? (
              <>
                <mask id={`${id}${ring}`} maskUnits="userSpaceOnUse" x={-110} y={-110} width={220} height={120}>
                  <path d={arc} pathLength={1} className="dial-reach" />
                </mask>
                <path
                  d={arc}
                  pathLength={72}
                  mask={`url(#${id}${ring})`}
                  className="ticks ticks-lit"
                />
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/** The same ticks along a straight line of twelve hours, lit as far as `lit`, from 0 to 1. */
export function Ticks({ lit }: { lit: number }) {
  const line = (className: string) => (
    <svg aria-hidden="true" className={className}>
      <line x1="0" x2="100%" y1="50%" y2="50%" pathLength={72} className="ticks" />
    </svg>
  );

  return (
    <span className="tick-line" style={{ "--lit": wholeTicks(lit).toFixed(4) } as CSSProperties}>
      {line("")}
      {line("tick-line-lit")}
    </span>
  );
}
