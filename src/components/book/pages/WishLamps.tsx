"use client";

import { useId, type CSSProperties } from "react";
import "./wishes.css";

// As many as the beads of a mala, in pairs, one on each side of the arch.
const LAMPS = 108;
const PAIRS = LAMPS / 2;

// The order the pairs are lit in, counted down from the top of the arch.
// Each goes about halfway into the widest stretch still dark, so the first
// few wishes are spread over the whole arch instead of gathered at one end.
const order = Array.from({ length: 64 }, (_, n) =>
  parseInt(n.toString(2).padStart(6, "0").split("").reverse().join(""), 2),
).filter((step) => step < PAIRS);

// An arch of radius 100 over the heading. Lamp k belongs to pair k / 2, on
// the left for even k and the right for odd. Its height runs from 0 at the
// arch's foot to 1 at the top.
const lamps = Array.from({ length: LAMPS }, (_, k) => {
  const height = 1 - (order[Math.floor(k / 2)] + 0.5) / PAIRS;
  const rise = height * (Math.PI / 2);
  const side = k % 2 === 0 ? -1 : 1;
  return {
    x: (side * 100 * Math.cos(rise)).toFixed(2),
    y: (-100 * Math.sin(rise)).toFixed(2),
    height: height.toFixed(3),
  };
});

// How many wishes there are and lamps they have lit, in words.
export function tally(count: number) {
  const wishes = count === 1 ? "1 wish" : `${count} wishes`;
  if (count >= LAMPS) return `${wishes} · every lamp lit`;
  return `${wishes} · ${count} ${count === 1 ? "lamp" : "lamps"} lit`;
}

type WishLampsProps = {
  // How many wishes there are; null until they have loaded.
  lit: number | null;
  // How many there were when the page was arrived at.
  arrived: number;
  className?: string;
};

// Every wish lights a lamp on the arch. When the page settles a light
// climbs both sides of the arch from its feet, and each lit lamp catches as
// the light reaches it; a lamp lit while the page is open, such as the
// guest's own, catches as the spark from its wish reaches it.
export function WishLamps({ lit, arrived, className = "" }: WishLampsProps) {
  const glow = useId();

  return (
    <svg
      viewBox="-106 -106 212 110"
      aria-hidden="true"
      className={`text-gold-500 ${className}`}
    >
      <defs>
        <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M-105 0A105 105 0 0 1 105 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.35"
        opacity="0.45"
      />
      <g fill="currentColor" opacity="0.45">
        {lamps.map(({ x, y }, k) => (
          <circle key={k} cx={x} cy={y} r="0.8" />
        ))}
      </g>
      <g filter={`url(#${glow})`}>
        {Boolean(lit) && (
          <g className="wish-climb" fill="none">
            <path d="M-105 0A105 105 0 0 1 0 -105" pathLength={1} />
            <path d="M105 0A105 105 0 0 0 0 -105" pathLength={1} />
          </g>
        )}
        {lamps.slice(0, lit ?? 0).map(({ x, y, height }, k) => (
          <circle
            key={k}
            cx={x}
            cy={y}
            r="1.5"
            className="wish-lamp"
            data-lamp={k}
            data-live={k >= arrived || undefined}
            style={{ "--height": height } as CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}
