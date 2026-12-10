"use client";

import { useSyncExternalStore } from "react";
import { CAMP_START } from "../site";

// Ticks once per second. On the server (and during hydration) the snapshot is
// null, so placeholders render instead of a wrong time.
function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}
const getSnapshot = () => Math.floor(Date.now() / 1000);
const getServerSnapshot = () => null;

// Timer Banner Div (layout.md): four cells, darker orange left to right.
const CELLS = [
  { label: "THE", unit: "Days", bg: "bg-orange" },
  { label: "COUNTDOWN", unit: "Hrs", bg: "bg-[#e63600]" },
  { label: "TO", unit: "Mins", bg: "bg-[#cd3000]" },
  { label: "HSC", unit: "Secs", bg: "bg-[#b42a00]" },
];

export default function CountdownBand() {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const remaining = now === null ? null : Math.max(0, Math.floor(CAMP_START.getTime() / 1000) - now);

  const values =
    remaining === null
      ? ["--", "--", "--", "--"]
      : [
          Math.floor(remaining / 86400),
          Math.floor((remaining % 86400) / 3600),
          Math.floor((remaining % 3600) / 60),
          remaining % 60,
        ].map(String);

  return (
    <section aria-label="Countdown to High School Camp 2027">
      <div role="timer" className="grid grid-cols-2 text-white md:grid-cols-4">
        {CELLS.map((cell, i) => (
          <div key={cell.unit} className={`flex flex-col items-center gap-3 overflow-hidden py-3 ${cell.bg}`}>
            <span aria-hidden className="font-mono text-xs font-medium tracking-[0.2em]">
              {cell.label}
            </span>
            <span className="flex flex-col items-center">
              <span className="font-display text-[clamp(2rem,2.78vw,3rem)] leading-tight tabular-nums">{values[i]}</span>
              <span className="font-sans font-semibold">{cell.unit}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
